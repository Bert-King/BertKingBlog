const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
  });
  try {
    const p = await browser.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const base = process.env.BLOG_URL || "http://localhost:4192";
    await p.goto(base + "/kids/math/");
    await p.getByRole("button", { name: /20 以内/ }).click();
    await p.setViewportSize({width:390,height:844});
    await p.getByRole("button", { name: "出发，收集星星 →" }).click();
    for (let i = 0; i < 10; i++) {
      const q = await p.locator(".equation").getAttribute("aria-label");
      const [a, op, b] = q.split(/\s+/);
      const n = op === "+" ? +a + +b : +a - +b;
      assert.equal(await p.locator('.operand').nth(0).locator('.fruit').count(), +a);
      assert.equal(await p.locator('.operand').nth(1).locator('.fruit').count(), +b);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if (i === 0) {
        const buttons = p.locator(".answers button");
        for (let j = 0; j < 4; j++) {
          if (+(await buttons.nth(j).innerText()) !== n) {
            await buttons.nth(j).click();
            break;
          }
        }
        await p.locator(".hint").waitFor();
      }
      await p
        .locator(".answers")
        .getByRole("button", { name: String(n), exact: true })
        .click();
      assert.equal(await p.locator('.result-number .fruit').count(), n);
      await p
        .getByRole("button", {
          name: i === 9 ? "领取探险徽章 ✨" : "下一颗星星 →",
        })
        .click();
    }
    await p.getByRole("heading", { name: "星球被你点亮啦！" }).waitFor();
    assert.equal(await p.locator(".board li").count(), 1);
    const saved = await p.evaluate(() =>
      localStorage.getItem("bertking-math-v1")
    );
    assert.equal(JSON.parse(saved).records[0].firstCorrect, 9);
    await p.reload();
    await p.getByRole("button", { name: /20 以内/ }).click();
    assert.equal(await p.locator(".board li").count(), 1);
    await p.setViewportSize({ width: 390, height: 844 });
    assert(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    );
    await p.getByRole("button", { name: "Switch to English" }).click();
    await p.getByRole("heading", { name: "🪐 Math Planet" }).waitFor();
    await p.getByRole("link", { name: "← Back to Kids’ Park" }).click();
    await p.getByRole("link", { name: /Math Planet/ }).click();
    await p.getByRole("heading", { name: "🪐 Math Planet" }).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "PASS: park entry, full round, wrong-answer hint, persistence, mobile overflow, English, no browser errors"
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
