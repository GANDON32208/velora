const { chromium } = require("playwright"),
  fs = require("node:fs");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    p.on("pageerror", console.error);
    p.on("console", (m) => console.log(m.text().slice(0, 180)));
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, opts) {
        return get.call(this, type, { ...opts, preserveDrawingBuffer: true });
      };
    });
    await p.goto(require("url").pathToFileURL("index.html").href + "#rosso");
    const names = ["Rosso", "Oceano", "Ambra", "Selva", "Luna", "Nero",
      "Aurora", "Cenere", "Corallo", "Ombra"];
    for (const [i, name] of names.entries()) {
      if (i) await p.mouse.wheel(0, 100);
      await p.waitForFunction(
        (n) => document.querySelector("h1").textContent === n,
        name,
        { timeout: 5000 },
      );
      await p.waitForTimeout(1050);
      await p.screenshot({ path: `node_modules/${i}.jpg`, quality: 90 });
      console.log(name, await p.evaluate(() => scrollY));
    }
    await p.mouse.wheel(0, -100);
    await p.waitForTimeout(1200);
    console.log(await p.locator("h1").innerText());
    await p.click("#details");
    await p.waitForTimeout(450);
    await p.screenshot({ path: "node_modules/details.jpg" });
    await p.keyboard.press("Escape");
    await p.waitForSelector("dialog", { state: "hidden", timeout: 1500 });
    await p.click("#menu");
    await p.locator("#content button").first().click();
    await p.waitForTimeout(1300);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(500);
    await p.screenshot({ path: "node_modules/phone.png" });
    const collection = await p.evaluate(async () => {
      document.querySelector("#menu").click();
      const data = [];
      for (const button of document.querySelectorAll("#content button"))
        data.push(button.textContent);
      return data;
    });
    if (collection.length !== names.length)
      throw Error("Collection incomplete");
    const code = require("esbuild").buildSync({
      entryPoints: ["watch.js"],
      bundle: true,
      globalName: "studio",
      write: false,
    }).outputFiles[0].text;
    await p.goto("about:blank");
    await p.addScriptTag({ content: code });
    await p.evaluate(() => {
      const c = document.createElement("canvas");
      c.style.width = "960px";
      document.body.append(c);
      window.draw = studio.viewer(
        c,
        [100, 200, 50, 100, 50, 200, 100, 200, 50, 100].map((d) => [null, null, null, d]),
      );
    });
    for (const i of names.keys()) {
      if (i < Number(process.argv[2] || 0)) continue;
      const data = await p.evaluate((i) => {
        draw(i, 0, null);
        return document.querySelector("canvas").toDataURL().split(",")[1];
      }, i);
      fs.writeFileSync(`${i}.png`, Buffer.from(data, "base64"));
      const thumb = await p.evaluate((i) => {
        draw(i, 0, new Date(2026, 0, 12, 10, 10, 35));
        const t = document.createElement("canvas");
        t.width = 96;
        t.height = 132;
        const ctx = t.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(document.querySelector("canvas"), -18, 0, 132, 132);
        return t.toDataURL().split(",")[1];
      }, i);
      fs.writeFileSync(`thumbnails/${i}.png`, Buffer.from(thumb, "base64"));
    }
  } finally {
    await b.close();
  }
})();
