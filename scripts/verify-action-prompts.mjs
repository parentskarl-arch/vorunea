#!/usr/bin/env node
/** Deterministic checks for the moved-forward Daily Action panel and evening check-in. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ACTION_PROMPTS } from "../src/features/horoscope/action-prompts.ts";

const BASE = process.env.ASTRA_BASE_URL ?? "http://127.0.0.1:3000";
const unescapeHtml = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
let pass = 0;
function check(name, fn) {
  fn();
  pass += 1;
  console.log(`✓ ${name}`);
}
async function checkAsync(name, fn) {
  await fn();
  pass += 1;
  console.log(`✓ ${name}`);
}

check("three challenges and evening options match the report in Chinese", () => {
  const zh = ACTION_PROMPTS.zh;
  assert.equal(zh.title, "今天只试一件小事，你的星座会分到哪一道题？");
  assert.deepEqual(zh.challenges.map((c) => [c.topic, c.title, c.action]), [
    ["合作分工", "谁又默默把活接走了？", "下次说「我来吧」之前，先问一句「咱俩怎么分？」"],
    ["表达好感", "把「下次约」变成哪一天？", "给想见的人两个选项。「周五喝杯东西，还是周日散步？」"],
    ["结束拖延", "最难的那五分钟在哪儿？", "把一直没写的开头故意写差一点。写完再决定要不要改。"],
  ]);
  assert.equal(zh.eveningQuestion, "今天那件小事，后来怎么样了？");
  assert.deepEqual(zh.eveningOptions.map((o) => [o.label, o.reply]), [
    ["做了，挺意外", "哪一步比你想的容易？下次还想再试一次吗？"],
    ["试了一半", "停在哪一步了？把下一步缩到两分钟能做到，会是什么？"],
    ["今天用不上", "翻到朋友的星座，猜猜哪句话会让对方笑出来。"],
  ]);
});

check("English is natively authored and free of Chinese characters", () => {
  const en = ACTION_PROMPTS.en;
  assert.match(en.title, /tiny move/i);
  assert.equal(en.challenges.length, 3);
  assert.equal(en.eveningOptions.length, 3);
  const blob = JSON.stringify(en);
  assert.doesNotMatch(blob, /[\u4e00-\u9fff]/);
  assert.notEqual(blob, JSON.stringify(ACTION_PROMPTS.zh));
  for (const c of en.challenges) assert.ok(c.action.length >= 25);
  for (const o of en.eveningOptions) assert.ok(o.reply.length >= 25);
});

check("panel is wired before the sky and sign cards", () => {
  const page = readFileSync("src/app/[locale]/horoscope/page.tsx", "utf8");
  const panel = readFileSync("src/components/astrology/DailyActionPanel.tsx", "utf8");
  assert.match(page, /<DailyActionPanel locale=\{lang\} date=\{date\} \/>/);
  assert.ok(page.indexOf("<DailyActionPanel") < page.indexOf("{t(\"skyTitle\")}"));
  assert.ok(page.indexOf("<DailyActionPanel") < page.indexOf("computeSignForecast(sky, sign)"));
  assert.match(panel, /ACTION_PROMPTS\[locale\]/);
  assert.match(panel, /dateOrdinal\(date\)/);
});

await checkAsync("both locales render the panel and updated guides", async () => {
  const zhMsg = JSON.parse(readFileSync("messages/zh.json", "utf8"));
  const enMsg = JSON.parse(readFileSync("messages/en.json", "utf8"));
  for (const [loc, msg] of [["zh", zhMsg], ["en", enMsg]]) {
    const res = await fetch(`${BASE}/${loc}/horoscope`);
    assert.equal(res.status, 200);
    const html = unescapeHtml(await res.text());
    for (const s of ACTION_PROMPTS[loc].challenges) {
      assert.ok(html.includes(s.title), `${loc}: ${s.title}`);
      assert.ok(html.includes(s.action), `${loc}: ${s.action}`);
    }
    assert.ok(html.includes(ACTION_PROMPTS[loc].eveningQuestion));
    assert.ok(html.includes(msg.HoroscopePage.subtitle));
    assert.ok(html.includes(msg.HoroscopePage.dateLabel));
    assert.ok(html.includes(msg.HoroscopePage.dateSubmit));
    assert.ok(html.includes(msg.HoroscopePage.signsSubtitle));
  }
});

console.log(`ACTION_PROMPTS_PASSED ${pass}`);
