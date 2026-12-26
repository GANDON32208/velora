const fs = require("node:fs");
const read = (file) => fs.readFileSync(file, "utf8");
const data = (file, type) =>
  `data:${type};base64,${fs.readFileSync(file).toString("base64")}`;
require("esbuild").buildSync({
  entryPoints: ["main.js"],
  bundle: true,
  minify: true,
  outfile: "site.js",
});

const photos = fs
  .readdirSync(".")
  .filter((name) => /^\d+\.png$/.test(name))
  .sort((a, b) => parseInt(a) - parseInt(b))
  .map((file) => data(file, "image/png"));
const script = read("site.js").replace(/<\/script/gi, "<\\/script");
const standalone = read("index.html")
  .replace(/<link rel="stylesheet" href="([\w.]+)"\s*\/>/g, (_, file) => {
    const css = read(file).replace(
      /url\(([\w.]+\.woff2)\)/g,
      (_, font) => `url(${data(font, "font/woff2")})`,
    );
    return `<style>${css}</style>`;
  })
  .replace(
    '<script src="site.js"></script>',
    () =>
      `<script>window.veloraPhotos=${JSON.stringify(photos)};\n${script}</script>`,
  );
const licenses = [
  "three-LICENSE.txt",
  "cormorant-garamond-OFL.txt",
  "manrope-OFL.txt",
];
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync(
  "dist/index.html",
  standalone + `\n<!--\n${licenses.map(read).join("\n")}\n-->`,
);
