const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");

(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const errors = [];
    function monitor(page) {
      page.setDefaultTimeout(7000);
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      page.on("requestfailed", (r) => errors.push(r.url().slice(0, 120)));
    }
    const url = pathToFileURL("index.html").href;
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    monitor(p);
    const at = (page, k) =>
      page.waitForSelector(`#markers button:nth-child(${k})[aria-current]`);
    const seek = (page, t) =>
      page.evaluate(
        (t) =>
          scrollTo(
            0,
            (document.documentElement.scrollHeight - innerHeight) * 0.096 * t,
          ),
        t,
      );
    await p.goto(url);
    await at(p, 1);
    assert.equal(await p.textContent("#story h1"), "Rosso");
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollHeight),
      8320,
    );
    await p.mouse.wheel(0, 1700);
    await at(p, 2);
    await p.click('[data-stop="4"]');
    await at(p, 3);
    await seek(p, 0);
    await at(p, 1);
    await p.click('[data-stop="3"]');
    await at(p, 4);
    await p.waitForSelector("#annotations .visible");
    assert.match(await p.textContent("#daylight output"), /^16:/);
    await p.keyboard.press("End");
    await at(p, 6);
    await p.waitForFunction(
      () =>
        document.querySelector("#trace path").style.strokeDashoffset === "0",
    );
    await p.click(".finish .action");
    assert.equal(await p.locator("#list button").count(), 10);
    await p.locator("#list button").last().click();
    await p.waitForFunction(() => location.hash === "#ombra");
    await p.click("#startRide");
    await at(p, 1);
    assert.equal(await p.textContent("#story h1"), "Ombra");
    await p.click("#story .action");
    await p.waitForSelector("article");
    assert.equal(await p.innerText("article h1"), "Ombra");
    await p.close();

    const phone = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
    monitor(phone);
    await phone.goto(url + "#tour-aurora");
    const session = await phone.context().newCDPSession(phone);
    for (let j = 0; j <= 9; j++) {
      await session.send("Input.dispatchTouchEvent", {
        type: j === 0 ? "touchStart" : j === 9 ? "touchEnd" : "touchMove",
        touchPoints: j === 9 ? [] : [{ x: 188, y: 600 - j * 40 }],
      });
    }
    await phone.waitForFunction(() => scrollY > 50);
    await phone.touchscreen.tap(190, 340);
    const times = [0, 2.35, 4, 6, 8, 10];
    for (const [i, t] of times.entries()) {
      await seek(phone, t);
      await at(phone, i + 1);
      const bounds = await phone.evaluate(() =>
        [
          ...document.querySelectorAll(
            "#annotations .visible, .passage:not([inert])",
          ),
        ].every((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.left >= 0 &&
            r.right <= innerWidth &&
            r.top >= 0 &&
            r.bottom <= innerHeight
          );
        }),
      );
      assert(bounds, `chapter ${i + 1} clips`);
    }
    await phone.click("#home");
    await at(phone, 1);
    await phone.close();
    assert.deepEqual(errors, []);
    console.log(
      "Ride: wheel, reversal, timeline, trace, catalog, touch and reduced motion OK",
    );
  } finally {
    await browser.close();
  }
})();
