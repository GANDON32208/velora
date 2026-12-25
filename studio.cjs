const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: [
      "--enable-unsafe-swiftshader",
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    const shot = (name) => p.screenshot({ path: `node_modules/${name}.png` });
    const click = (s) => p.locator(s).click();
    await p.goto(pathToFileURL("index.html").href + "#luna");
    assert.equal(await p.textContent("h1"), "Luna");
    await click("#like");
    await p.reload();
    await shot("phone");
    await click("#menu");
    await shot("grid");
    await click("text=Избранное");
    assert.equal(await p.locator("#list button").count(), 1);
    await click("text=Сравнить");
    await p.locator("select").first().selectOption("2");
    assert.match(await p.innerText(".pair"), /39 мм/);
    await click("#close");
    await click("#night");
    await shot("night");
    await click("#night");
    await click("#details");
    await click("text=Примерить");
    await shot("fit");
    await click("#camera");
    await p.waitForSelector(".live");
    const track = await p.evaluateHandle(
      () => document.querySelector("video").srcObject.getTracks()[0],
    );
    await click("#close");
    await p.waitForFunction((t) => t.readyState === "ended", track);
    await click("#zoom");
    await click("#layers");
    await shot("parts");
    assert.equal(await p.locator("#pins button").count(), 6);
    await click("#macro");
    await click('#pins [aria-label="Головка"]');
    assert.equal(await p.locator("#sound").count(), 0);
    await click("#wind");
    await shot("crown");
    await click("#reset");
    await click('#swatches [aria-label="Nero"]');
    await p.waitForFunction(
      () => document.querySelector("h1").textContent === "Nero",
    );
    assert.deepEqual(errors, []);
    console.log("Velora studio OK");
  } finally {
    await browser.close();
  }
})();
