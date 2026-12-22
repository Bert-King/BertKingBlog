const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      (process.env.BLOG_URL || "http://localhost:4192") + "/kids/math/"
    );
    await page.getByRole("button", { name: "出发，收集星星 →" }).click();
    async function worstQuestion() {
      await page.evaluate(() => {
        const g = document.querySelector(".math-planet").__vue__;
        g.questions.splice(g.index, 1, {
          a: 20,
          b: 0,
          op: "−",
          answer: 20,
          options: [0, 5, 10, 20],
        });
        g.reset();
      });
    }
    async function assertVisible(selector) {
      const box = await page.locator(selector).boundingBox();
      assert(
        box &&
          box.y >= 0 &&
          box.y + box.height <= (await page.evaluate(() => innerHeight)),
        `${selector} outside viewport: ${JSON.stringify(box)}`
      );
    }
    async function assertCentered() {
      const panel = await page.locator(".play-panel").boundingBox();
      const stage = await page.locator(".math-stage").boundingBox();
      const viewportWidth = await page.evaluate(() => innerWidth);
      assert(
        Math.abs(panel.x + panel.width / 2 - viewportWidth / 2) < 2,
        "panel horizontally centered"
      );
      assert(
        Math.abs(panel.y + panel.height / 2 - stage.y - stage.height / 2) < 2,
        "panel vertically centered in available space"
      );
      await assertVisible(".answers");
    }
    for (const viewport of [
      { width: 1280, height: 720 },
      { width: 1366, height: 768 },
      { width: 1024, height: 600 },
    ]) {
      await page.setViewportSize(viewport);
      await worstQuestion();
      await assertVisible(".answers");
      await assertVisible(".fullscreen-toggle");
      await page
        .locator(".answers")
        .getByRole("button", { name: "0", exact: true })
        .click();
      await assertVisible(".hint");
      await assertVisible(".answers");
      await page
        .locator(".answers")
        .getByRole("button", { name: "20", exact: true })
        .click();
      await assertVisible("button.primary");
    }
    await page.getByRole("button", { name: "全屏放大 ↗", exact: true }).click();
    await page.locator(".is-expanded").waitFor();
    assert(await page.evaluate(() => !!document.fullscreenElement));
    await assertCentered();
    await page.getByRole("button", { name: "退出全屏 ↙", exact: true }).click();
    await page.waitForFunction(
      () =>
        !document.fullscreenElement && !document.querySelector(".is-expanded")
    );
    // A rejected native request still fills the window, and Escape restores scrolling.
    await page.evaluate(() => {
      document.querySelector(".math-planet").requestFullscreen = () =>
        Promise.reject(new Error("unsupported"));
    });
    await page.getByRole("button", { name: "全屏放大 ↗", exact: true }).click();
    await page.locator(".is-expanded").waitFor();
    assert.equal(
      await page.evaluate(() => document.body.style.overflow),
      "hidden"
    );
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 1280, height: 720 },
      { width: 1024, height: 600 },
    ]) {
      await page.setViewportSize(viewport);
      await assertCentered();
    }
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector(".is-expanded"));
    assert.notEqual(
      await page.evaluate(() => document.body.style.overflow),
      "hidden"
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await worstQuestion();
    await page.getByRole("button", { name: "全屏放大 ↗", exact: true }).click();
    await assertVisible(".answers");
    await page
      .locator(".answers")
      .getByRole("button", { name: "0", exact: true })
      .click();
    await assertVisible(".hint");
    await assertCentered();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    );
    await page.getByRole("link", { name: "← 返回儿童乐园" }).click();
    assert.notEqual(
      await page.evaluate(() => document.body.style.overflow),
      "hidden"
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: 1280×720, 1366×768, 1024×600 exercise/hints/next fit; native fullscreen and fallback centering, Escape, navigation cleanup, 390px mobile, no browser errors"
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
