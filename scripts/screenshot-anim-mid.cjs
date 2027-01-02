const { chromium } = require("/Users/likai/WorkBuddy/2026-12-28-10-50-18/tmp/pwcli/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--disable-gpu"] });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/zh/birth-chart", { waitUntil: "networkidle", timeout: 60000 });
  await page.fill("#birthDate", "1995-06-15");
  await page.fill("#birthTime", "14:30");
  await page.fill("#city", "上海");
  await page.locator(".absolute button").first().waitFor({ state: "visible", timeout: 15000 });
  await page.locator(".absolute button").first().click();
  await page.click("button[type=submit]");
  await page.waitForSelector("h2", { timeout: 30000 });
  // mid-animation: wheel should be partially revealed, planets not all in yet
  await page.waitForTimeout(700);
  await page.screenshot({ path: "/tmp/anim-mid.png", fullPage: false });
  const planets = await page.evaluate(() => document.querySelectorAll(".cw-planet-orb").length);
  const playing = await page.evaluate(() => document.getAnimations().length);
  console.log(`mid-frame saved; planets on page: ${planets}, running animations: ${playing}`);
  await browser.close();
})().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });
