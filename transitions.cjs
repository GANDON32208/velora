const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 960, height: 640 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.addInitScript(() => {
      window.framesSeen = [];
      const gl = WebGL2RenderingContext.prototype,
        clear = gl.clear;
      gl.clear = function (...args) {
        const el = document.querySelector("article");
        if (el && this.getParameter(this.DRAW_FRAMEBUFFER_BINDING) === null)
          framesSeen.push([
            performance.now(),
            document.querySelector("h1").textContent,
            Number(el.style.opacity),
          ]);
        return clear.apply(this, args);
      };
    });
    await p.goto(require("node:url").pathToFileURL("index.html").href + "#rosso");
    async function test(action, expected) {
      await p.evaluate(() => (window.framesSeen = []));
      await action();
      await p.waitForFunction(
        (name) => framesSeen.some((f) => f[1] === name && f[2] > 0.99999),
        expected.at(-1),
        { timeout: 7000 },
      );
      const frames = await p.evaluate(() => framesSeen);
      const names = [...new Set(frames.map((f) => f[1]))];
      const turning = frames.filter((f) => f[2] < 1);
      const gaps = turning.slice(1).map((f, i) => f[0] - turning[i][0]);
      console.log(
        names.join(" -> "),
        frames.length,
        "frames, max gap",
        Math.round(Math.max(...gaps)),
        "ms",
      );
      assert.deepEqual(names, expected);
      assert(frames.length >= 20);
      assert(Math.min(...frames.map((f) => f[2])) < 0.16);
    }
    const names = [
      "Rosso",
      "Oceano",
      "Ambra",
      "Selva",
      "Luna",
      "Nero",
      "Aurora", "Cenere", "Corallo", "Ombra",
      "Rosso",
    ];
    for (let i = 1; i < names.length; i++)
      await test(
        () => (i === 1 ? p.mouse.wheel(0, 100) : p.click("#next")),
        names.slice(i - 1, i + 1),
      );
    await test(async () => {
      await p.click("#menu");
      await p.locator("#list button").filter({ hasText: "Selva" }).click();
    }, ["Rosso", "Selva"]);
    await test(() => p.keyboard.press("ArrowLeft"), ["Selva", "Ambra"]);
    await test(
      () => p.evaluate(() => scrollTo(0, innerHeight * 4)),
      ["Ambra", "Luna"],
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.click("#next");
    await p.waitForFunction(
      () => document.querySelector("h1").textContent === "Nero",
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
