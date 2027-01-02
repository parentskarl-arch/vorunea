/* Mobile-viewport visual check of the birth-chart result page. */
const { chromium } = require("/Users/likai/WorkBuddy/2026-12-28-10-50-18/tmp/pwcli/node_modules/playwright-core");

(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--disable-gpu", "--disable-gpu-compositing"],
  });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const page = await ctx.newPage();

  for (const [locale, city] of [["en", "Shanghai"], ["zh", "上海"]]) {
    await page.goto(`http://localhost:3000/${locale}/birth-chart`, { waitUntil: "networkidle", timeout: 60000 });
    await page.fill("#birthDate", "1995-06-15");
    await page.fill("#birthTime", "14:30");
    await page.fill("#city", city);
    await page.waitForTimeout(1200);
    // pick the first city suggestion
    const suggestion = page.locator("form div.absolute button, form div[class*='absolute'] button").first();
    await suggestion.click();
    await page.waitForTimeout(300);
    await page.click("button[type=submit]");
    // wait for result wheel / reading to render
    await page.waitForSelector("h2", { timeout: 30000 });
    await page.waitForTimeout(4000); // allow async reading to settle
    const path = `/tmp/mobile-result-${locale}.png`;
    await page.screenshot({ path, fullPage: true });
    console.log(`saved ${path} — title: ${await page.title()}`);
  }

  await browser.close();
})().catch((e) => {
  console.error("FAIL:", e.message);
  process.exit(1);
});
