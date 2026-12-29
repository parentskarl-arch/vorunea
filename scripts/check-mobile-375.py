"""375px mobile viewport audit via Chrome DevTools Protocol (no external deps)."""

import base64
import json
import os
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
BASE = "http://127.0.0.1:3000"
PORT = 9223
OUT = ROOT / "tmp" / "375check"

PAGES = [
    ("en-home", "/en"),
    ("zh-home", "/zh"),
    ("en-birth-chart", "/en/birth-chart"),
    ("zh-birth-chart", "/zh/birth-chart"),
    ("en-horoscope", "/en/horoscope"),
    ("zh-horoscope", "/zh/horoscope"),
    ("en-horoscope-weekly", "/en/horoscope/weekly"),
    ("zh-horoscope-weekly", "/zh/horoscope/weekly"),
    ("en-horoscope-monthly", "/en/horoscope/monthly"),
    ("zh-horoscope-monthly", "/zh/horoscope/monthly"),
    ("en-daily-draw", "/en/daily-draw"),
    ("zh-daily-draw", "/zh/daily-draw"),
    ("en-ai-astrologer", "/en/ai-astrologer"),
    ("zh-ai-astrologer", "/zh/ai-astrologer"),
    ("en-compatibility", "/en/compatibility"),
    ("zh-compatibility", "/zh/compatibility"),
    ("en-privacy", "/en/privacy"),
    ("en-terms", "/en/terms"),
    ("zh-terms", "/zh/terms"),
    ("en-start", "/en/start"),
    ("en-zodiac-aries", "/en/zodiac/aries"),
]


class CDP:
    def __init__(self, url: str):
        host_port, path = url.removeprefix("ws://").split("/", 1)
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=15)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET /{path} HTTP/1.1\r\nHost: {host_port}\r\nUpgrade: websocket\r\n"
            f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        if b"101" not in buf.split(b"\r\n", 1)[0]:
            raise RuntimeError("WebSocket handshake failed")
        self.next_id = 1

    def _send_frame(self, payload: bytes):
        mask = os.urandom(4)
        length = len(payload)
        header = bytes([0x81])
        if length < 126:
            header += bytes([0x80 | length])
        elif length < 65536:
            header += bytes([0x80 | 126]) + struct.pack(">H", length)
        else:
            header += bytes([0x80 | 127]) + struct.pack(">Q", length)
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        self.sock.sendall(header + mask + masked)

    def _read_exact(self, n: int) -> bytes:
        out = b""
        while len(out) < n:
            chunk = self.sock.recv(n - len(out))
            if not chunk:
                raise RuntimeError("WebSocket closed")
            out += chunk
        return out

    def _recv_frame(self) -> bytes:
        b1, b2 = self._read_exact(2)
        length = b2 & 0x7F
        if length == 126:
            length = struct.unpack(">H", self._read_exact(2))[0]
        elif length == 127:
            length = struct.unpack(">Q", self._read_exact(8))[0]
        if b2 & 0x80:
            mask = self._read_exact(4)
            data = self._read_exact(length)
            return bytes(b ^ mask[i % 4] for i, b in enumerate(data))
        return self._read_exact(length)

    def call(self, method: str, params: dict | None = None) -> dict:
        cid = self.next_id
        self.next_id += 1
        self._send_frame(json.dumps({"id": cid, "method": method, "params": params or {}}).encode())
        while True:
            msg = json.loads(self._recv_frame())
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(f"{method}: {msg['error']}")
                return msg.get("result", {})

    def close(self):
        self.sock.close()


def wait_for_cdp():
    for _ in range(60):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/list", timeout=1) as r:
                tabs = json.load(r)
            page = next((t for t in tabs if t.get("type") == "page"), None)
            if page:
                return page["webSocketDebuggerUrl"]
        except Exception:
            time.sleep(0.2)
    raise RuntimeError("Chrome CDP did not start")


AUDIT_JS = r"""
(() => {
  const vw = window.innerWidth;
  const de = document.documentElement;
  const overflow = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vw + 1 || r.left < -1) {
      overflow.push({
        tag: el.tagName.toLowerCase(),
        cls: (el.className && typeof el.className === 'string') ? el.className.slice(0, 80) : '',
        left: Math.round(r.left),
        right: Math.round(r.right),
        text: (el.textContent || '').trim().slice(0, 40)
      });
    }
  }
  const smallTargets = [];
  for (const el of document.querySelectorAll('button, input, select, a')) {
    const labeled = (el.type === 'checkbox' || el.type === 'radio') && el.closest('label');
    const r = (labeled || el).getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.height < 40) smallTargets.push({ tag: el.tagName.toLowerCase(), h: Math.round(r.height), text: (el.textContent || '').trim().slice(0, 30) });
  }
  return {
    innerWidth: vw,
    scrollWidth: Math.max(de.scrollWidth, document.body.scrollWidth),
    overflow: overflow.slice(0, 8),
    smallTargets: smallTargets.slice(0, 8),
    manifest: document.querySelector('link[rel="manifest"]')?.getAttribute('href') || null,
    themeColor: document.querySelector('meta[name="theme-color"]')?.getAttribute('content') || null
  };
})()
"""


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    profile = ROOT.parent / "astra-chrome-profile-375"
    profile.mkdir(parents=True, exist_ok=True)
    proc = subprocess.Popen(
        [
            CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
            "--no-first-run", "--no-default-browser-check",
            f"--user-data-dir={profile}", f"--remote-debugging-port={PORT}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        cdp = CDP(wait_for_cdp())
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 375, "height": 812, "deviceScaleFactor": 2, "mobile": True,
        })
        cdp.call("Emulation.setTouchEmulationEnabled", {"enabled": True})
        failures = 0
        for name, path in PAGES:
            cdp.call("Page.navigate", {"url": BASE + path})
            time.sleep(0.9)
            res = cdp.call("Runtime.evaluate", {"expression": AUDIT_JS, "returnByValue": True})
            if "value" not in res.get("result", {}):
                # Page still hydrating or load raced; give it one slower retry.
                time.sleep(2.0)
                res = cdp.call("Runtime.evaluate", {"expression": AUDIT_JS, "returnByValue": True})
            if "value" not in res.get("result", {}):
                raise RuntimeError(
                    f"audit JS failed on {name}: {json.dumps(res.get('result', res))[:600]}"
                )
            data = res["result"]["value"]
            shot = cdp.call("Page.captureScreenshot", {"format": "png"})
            (OUT / f"{name}.png").write_bytes(base64.b64decode(shot["data"]))
            ok = (
                data["scrollWidth"] <= data["innerWidth"] + 1
                and not data["overflow"]
                and not data["smallTargets"]
                and data["manifest"] == "/manifest.webmanifest"
                and data["themeColor"] == "#0A0E1E"
            )
            if not ok:
                failures += 1
            print(f"{'PASS' if ok else 'FAIL'} {name}: vw={data['innerWidth']} scrollW={data['scrollWidth']} "
                  f"overflow={len(data['overflow'])} smallTargets={len(data['smallTargets'])} "
                  f"manifest={data['manifest']} theme={data['themeColor']}")
            if data["overflow"]:
                print("  overflow:", json.dumps(data["overflow"], ensure_ascii=False))
            if data["smallTargets"]:
                print("  small:", json.dumps(data["smallTargets"], ensure_ascii=False))
        # Daily Draw end-to-end interaction: check-in, free draw, paid extra draws, insufficient balance.
        cdp.call("Page.navigate", {"url": BASE + "/en"})
        time.sleep(0.6)
        cdp.call("Runtime.evaluate", {
            "expression": "localStorage.removeItem('astra.points.v1'); localStorage.removeItem('astra.daily-draw.v1');",
            "returnByValue": True,
        })
        cdp.call("Page.navigate", {"url": BASE + "/en/daily-draw"})

        def wait_until(expression: str, timeout: float = 15.0):
            deadline = time.time() + timeout
            while time.time() < deadline:
                val = cdp.call("Runtime.evaluate", {"expression": expression, "returnByValue": True})["result"].get("value")
                if val:
                    return True
                time.sleep(0.25)
            return False

        # Wait for client hydration (the SSR baseline disables interactive buttons).
        wait_until("""(() => {
          const b = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('Check in'));
          return Boolean(b && !b.disabled && Object.keys(b).some(k => k.startsWith('__reactFiber')));
        })()""")
        click_js = """(label) => {
          const btn = Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes(label));
          if (!btn || btn.disabled) return false;
          btn.click();
          return true;
        }"""
        def click(label):
            return cdp.call("Runtime.evaluate", {
                "expression": f"({click_js})({json.dumps(label)})",
                "returnByValue": True,
            })["result"]["value"]

        def balance():
            raw = cdp.call("Runtime.evaluate", {
                "expression": "JSON.parse(localStorage.getItem('astra.points.v1') || 'null')",
                "returnByValue": True,
            })["result"]["value"]
            return None if raw is None else raw["balance"]

        steps = [
            ("checkin", "Check in", 30),
            ("free draw", "Draw today's free card", 35),
            ("extra draw 1", "Draw again", 25),
            ("extra draw 2", "Draw again", 15),
            ("extra draw 3", "Draw again", 5),
        ]
        interaction_ok = True
        for name, label, expected in steps:
            clicked_ok = click(label)
            wait_until(f"JSON.parse(localStorage.getItem('astra.points.v1') || 'null')?.balance === {expected}")
            actual = balance()
            step_ok = clicked_ok and actual == expected
            interaction_ok = interaction_ok and step_ok
            print(f"{'PASS' if step_ok else 'FAIL'} daily-draw-{name}: balance={actual} expected={expected}")
        blocked = cdp.call("Runtime.evaluate", {
            "expression": """(() => {
              const btn = Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes('Draw again'));
              return Boolean(btn && btn.disabled && document.body.innerText.includes('Not enough Starlight'));
            })()""",
            "returnByValue": True,
        })["result"]["value"]
        history = cdp.call("Runtime.evaluate", {
            "expression": "JSON.parse(localStorage.getItem('astra.daily-draw.v1') || 'null')",
            "returnByValue": True,
        })["result"]["value"]
        history_ok = bool(history and history["indexes"] == [1, 2, 3, 4])
        interaction_ok = interaction_ok and blocked and history_ok
        print(f"{'PASS' if interaction_ok else 'FAIL'} daily-draw-insufficient: blocked={blocked} history={history['indexes'] if history else None}")
        if not interaction_ok:
            failures += 1

        # iOS Safari home-screen hint: appears once, dismisses, and stays dismissed in-session.
        cdp.call("Network.enable")
        cdp.call("Network.setUserAgentOverride", {
            "userAgent": (
                "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
                "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
            )
        })
        cdp.call("Page.navigate", {"url": BASE + "/en"})
        wait_until("Boolean(document.querySelector('aside[aria-label=\"Keep Vorunea on your home screen\"]'))")
        shown = cdp.call("Runtime.evaluate", {
            "expression": "Boolean(document.querySelector('aside[aria-label=\"Keep Vorunea on your home screen\"]'))",
            "returnByValue": True,
        })["result"]["value"]
        clicked = cdp.call("Runtime.evaluate", {
            "expression": """(() => {
              const btn = document.querySelector('aside[aria-label="Keep Vorunea on your home screen"] button[aria-label]');
              if (!btn) return false;
              btn.click();
              return true;
            })()""",
            "returnByValue": True,
        })["result"]["value"]
        time.sleep(0.3)
        dismissed = clicked and not cdp.call("Runtime.evaluate", {
            "expression": "Boolean(document.querySelector('aside[aria-label=\"Keep Vorunea on your home screen\"]'))",
            "returnByValue": True,
        })["result"]["value"]
        print(f"{'PASS' if shown and dismissed else 'FAIL'} ios-install-hint: shown={shown} dismiss={dismissed}")
        if not (shown and dismissed):
            failures += 1
        cdp.close()
        print(f"total={len(PAGES) + 8} failures={failures}")
        sys.exit(1 if failures else 0)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()


if __name__ == "__main__":
    main()
