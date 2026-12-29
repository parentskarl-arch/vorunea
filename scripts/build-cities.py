#!/usr/bin/env python3
"""Build the offline GeoNames city dataset used by Vorunea's global city search.

Source: https://download.geonames.org/export/dump/cities15000.zip (CC BY 4.0)
Attribution: GeoNames — https://www.geonames.org/
Run: python3 scripts/build-cities.py /tmp/cities15000.txt
"""
import json
import math
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CJK = re.compile(r"[\u4e00-\u9fff]")
HAN = re.compile(r"[\u4e00-\u9fff]")
NON_CHINESE_SCRIPT = re.compile(r"[\u3040-\u30ff\uac00-\ud7af]")
LATIN = re.compile(r"^[a-z0-9 .'\-]+$")
# Common traditional-only characters used to prefer Simplified Chinese display names.
TRADITIONAL_SIMPLIFIED = dict(zip(
    "貴陽紐約倫東廣灣臺學際機場鐵漢語華麗馬蘇聯蘭錫臘爾遜達維納賽羅"
    "書葉樂龍鳳飛鳥魚門聞開會萬與專頭頁體實個們來間長產務國貨運輸"
    "電車動畫館園區橋鎮縣鄉島嶼莊樓閣宮廣場",
    "贵阳纽约伦东广湾台学际机场铁汉语华丽马苏联兰锡腊尔逊达维纳赛罗"
    "书叶乐龙凤飞鸟鱼门闻开会万与专头页体实个们来间长产务国货运输"
    "电车动画馆园区桥镇县乡岛屿庄楼阁宫广场",
))
TRADITIONAL = set(TRADITIONAL_SIMPLIFIED)
# High-traffic cities where GeoNames has no usable Simplified Chinese alternate.
ZH_OVERRIDES = {
    "2657896": "苏黎世",  # Zürich
    "6173331": "温哥华",  # Vancouver
}


def to_simplified(text: str) -> str:
    return "".join(TRADITIONAL_SIMPLIFIED.get(ch, ch) for ch in text)
OLD_CITY = re.compile(
    r'\{\s*id:\s*"([^"]+)",\s*en:\s*"([^"]+)",\s*zh:\s*"([^"]+)",\s*country:\s*"([^"]+)",\s*lat:\s*(-?\d+\.?\d*),\s*lon:\s*(-?\d+\.?\d*)\s*\}'
)


def pick_chinese_name(name: str, ascii_name: str, alternates: list[str], country: str) -> str:
    # GeoNames alternates often include Japanese/Korean names; a single Han character
    # (e.g. "ホ田") is not a Chinese city name either.
    candidates = [
        c.strip()
        for c in [name, *alternates]
        if not NON_CHINESE_SCRIPT.search(c)
        and len(HAN.findall(c)) >= 2
        and 2 <= len(c.strip()) <= 24
    ]
    if not candidates:
        return ascii_name or name
    # Prefer Simplified Chinese (fewer traditional-only characters), then shorter names.
    candidates.sort(key=lambda c: (sum(ch in TRADITIONAL for ch in c), len(c)))
    return to_simplified(candidates[0])


def fold_latin(text: str) -> str:
    """Strip combining diacritics so 'Zürich' -> 'zurich', 'São Paulo' -> 'sao paulo'."""
    decomposed = unicodedata.normalize("NFD", text)
    return "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")


def build_aliases(name: str, ascii_name: str, alternates: list[str]) -> str:
    tokens: set[str] = set()

    def add(raw: str) -> None:
        value = raw.strip().lower()
        folded = fold_latin(value)
        for candidate in (value, folded):
            if candidate and LATIN.match(candidate) and 2 <= len(candidate) <= 40:
                tokens.add(candidate)

    # Local names first: GeoNames' ascii_name uses German transliteration
    # ("Zuerich", "Muenchen"), while users type "Zürich" / "München".
    for raw in [name, ascii_name, *alternates]:
        add(raw)
        if len(tokens) >= 16:
            break
    return "|".join(sorted(tokens))


def distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 6371 * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def main() -> None:
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/cities15000.txt")
    if not source.exists():
        raise SystemExit(f"GeoNames source not found: {source}")

    rows = []
    for line in source.read_text(encoding="utf-8").splitlines():
        fields = line.split("\t")
        if len(fields) < 19 or fields[6] != "P":
            continue
        geonameid = fields[0]
        name = fields[1].strip()
        ascii_name = fields[2].strip() or name
        alternates = [a.strip() for a in fields[3].split(",") if a.strip()]
        lat = round(float(fields[4]), 4)
        lon = round(float(fields[5]), 4)
        country = fields[8]
        admin1 = fields[10]
        try:
            population = int(fields[14])
        except ValueError:
            population = 0
        timezone = fields[17]
        if not timezone or "/" not in timezone and timezone != "Etc/UTC":
            continue
        zh = ZH_OVERRIDES.get(geonameid) or pick_chinese_name(name, ascii_name, alternates, country)
        aliases = build_aliases(name, ascii_name, alternates)
        rows.append([geonameid, ascii_name, zh, country, admin1, lat, lon, timezone, population, aliases])

    rows.sort(key=lambda r: (-r[8], r[1]))

    # Keep legacy slug IDs (used by earlier tests and saved links) as aliases to GeoNames IDs.
    legacy_map: dict[str, str] = {}
    try:
        import subprocess

        text = subprocess.check_output(
            ["git", "-C", str(ROOT), "show", "c985f2c:src/features/birth-chart/cities.ts"],
            text=True,
        )
        alias_by_id = {r[0]: set(r[9].split("|")) if r[9] else set() for r in rows}
        for slug, en, zh, country, lat_s, lon_s in OLD_CITY.findall(text):
            lat, lon = float(lat_s), float(lon_s)
            en_low = en.lower()
            exact = [
                r for r in rows
                if r[3] == country and (
                    r[1].lower() == en_low or r[2] == zh or en_low in alias_by_id[r[0]]
                )
            ]
            if exact:
                # Prefer the most populous exact match to avoid small administrative districts.
                legacy_map[slug] = max(exact, key=lambda r: r[8])[0]
                continue
            nearest = min(
                rows,
                key=lambda r: distance_km(lat, lon, r[5], r[6])
                + (0 if r[3] == country else 5000),
            )
            if nearest and distance_km(lat, lon, nearest[5], nearest[6]) < 60:
                legacy_map[slug] = nearest[0]
    except (subprocess.CalledProcessError, FileNotFoundError):
        pass

    out_dir = ROOT / "src/features/birth-chart/data"
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "cities.json").write_text(
        json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    (out_dir / "city-aliases.json").write_text(
        json.dumps(legacy_map, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Built {len(rows)} GeoNames cities and {len(legacy_map)} legacy slug aliases")
    print(f"cities.json size: {(out_dir / 'cities.json').stat().st_size / 1024 / 1024:.2f} MB")


if __name__ == "__main__":
    main()
