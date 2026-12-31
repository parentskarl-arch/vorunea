#!/usr/bin/env node
/**
 * Submit every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver...).
 *
 * Usage: node scripts/indexnow-submit.mjs [baseUrl]
 * Reads public/<key>.txt, so the key file must already be deployed at
 * https://<host>/<key>.txt (IndexNow verifies ownership by fetching it).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const BASE = (process.argv[2] ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://vorunea.com").replace(/\/$/, "");

const keyFile = fs.readdirSync(path.join(ROOT, "public")).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) {
  console.error("No 32-hex IndexNow key file in public/");
  process.exit(1);
}
const key = keyFile.replace(/\.txt$/, "");
const keyLocation = `${BASE}/${keyFile}`;

const res = await fetch(`${BASE}/sitemap.xml`);
if (!res.ok) {
  console.error(`sitemap fetch failed: ${res.status}`);
  process.exit(1);
}
const xml = await res.text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.startsWith(BASE));
if (urls.length === 0) {
  console.error("sitemap contained no URLs for this host");
  process.exit(1);
}

// IndexNow accepts up to 10,000 URLs per request.
const payload = { host: new URL(BASE).host, key, keyLocation, urlList: urls };
const submit = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});
console.log(`IndexNow: ${urls.length} URLs → ${submit.status} ${submit.statusText}`);
if (!submit.ok && submit.status !== 202) {
  console.error(await submit.text());
  process.exit(1);
}
