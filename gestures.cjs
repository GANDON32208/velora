const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const url = pathToFileURL("index.html").href + "#rosso";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url);
    const shadow = () =>
      page.locator("#shadow").evaluate((el) => el.style.transform);
    const zoom = () => page.getAttribute("#zoom", "aria-pressed");
    const start = await shadow();
    await page.mouse.move(1030, 330);
    await page.waitForTimeout(320);
    assert.notEqual(await shadow(), start);
    await page.mouse.down();
    await page.mouse.move(790, 340, { steps: 8 });
    await page.waitForTimeout(50);
    assert.notEqual(await shadow(), start);
    await page.mouse.up();
    await page.waitForTimeout(1000);
    assert.equal(await zoom(), "false");
    assert.equal(await shadow(), start);
    await page.mouse.click(820, 400);
    await page.waitForTimeout(750);
    assert.equal(await zoom(), "true");
    await page.screenshot({ path: "node_modules/zoomed.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(750);
    assert.equal(await zoom(), "false");
    await page.click("#details");
    await page.waitForTimeout(80);
    await page.keyboard.press("Escape");
    await page.waitForSelector("dialog", { state: "hidden", timeout: 1500 });
    await page.click("#details");
    await page.waitForTimeout(500);
    await page.click("#close");
    await page.waitForSelector("dialog", { state: "hidden", timeout: 1500 });
    await page.click("#like");
    assert.equal(await page.getAttribute("#like", "aria-pressed"), "true");
    await page.click("#next");
    await page.waitForTimeout(640);
    await page.click("#prev");
    await page.waitForTimeout(1300);
    assert.equal(await page.textContent("h1"), "Rosso");
    console.log(
      "Desktop: tilt, drag, return, zoom, panel, like and reversal OK",
    );
    await page.close();
    const phone = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    phone.on("pageerror", (e) => errors.push(e.message));
    await phone.goto(url);
    const c = await phone.context().newCDPSession(phone);
    async function swipe(dx, dy) {
      for (let i = 0; i <= 7; i++){
        await phone.waitForTimeout(38);
        await c.send("Input.dispatchTouchEvent", {
          type: i === 0 ? "touchStart" : i === 7 ? "touchEnd" : "touchMove",
          touchPoints:
            i === 7 ? [] : [{ x: 180 + (dx * i) / 6, y: 350 + (dy * i) / 6 }],
        });
      }
    }
    phone.on('console',m=>console.log(m.text().slice(0,140)));
    await phone.evaluate(()=>{for(const ev of ['pointerdown','pointerup','click','scroll','pointercancel'])addEventListener(ev,e=>console.log(ev,e.target.tagName,e.target.id,e.clientX,e.clientY,scrollY,document.querySelector('#zoom').getAttribute('aria-pressed')),true)});
    await swipe(155, 0);
    await phone.waitForTimeout(750);
    assert.equal(await phone.textContent("h1"), "Rosso");
    assert.equal(await phone.getAttribute("#zoom", "aria-pressed"), "false");
    await swipe(5, -210);
    await phone.waitForTimeout(1500);
    assert.equal(await phone.textContent("h1"), "Oceano");
    await phone.tap("#zoom");
    await phone.waitForTimeout(800);
    assert.equal(await phone.getAttribute("#zoom", "aria-pressed"), "true");
    await phone.screenshot({ path: "node_modules/phone-zoom.jpg" });
    await phone.touchscreen.tap(190, 390);
    await phone.waitForTimeout(750);
    assert.equal(await phone.getAttribute("#zoom", "aria-pressed"), "false");
    console.log("Mobile emulation: horizontal turn, vertical swipe, zoom OK");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
