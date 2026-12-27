import { viewer, fallback } from "./watch.js";
import { studio } from "./studio.js";
import { createRide } from "./ride.js";
import {atelier} from './atelier.js';
import { inspect, rotation, reveal } from "./interaction.js";
const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  stage = $("#stage"),
  modal = $("dialog"),
  motion = matchMedia("(prefers-reduced-motion: reduce)");
const models = [
  [
    "Rosso",
    "Сталь",
    "41",
    "100",
    "Рубиновый циферблат с горизонтальным рельефом. Восемь винтов подчёркивают грани стального безеля.",
    "Стальной",
    ["#bc3743", "#730e1b", "#240409"],
  ],
  [
    "Oceano",
    "Титан",
    "43",
    "200",
    "Синий циферблат с концентрическими кругами и крупными светящимися метками. Оранжевая секундная стрелка выделяется на тёмном фоне.",
    "Титановый",
    ["#3279a0", "#103e61", "#041221"],
  ],
  [
    "Ambra",
    "Розовое золото",
    "39",
    "50",
    "Тонкие часовые метки и круглый корпус обрамляют циферблат оттенка шампанского. Чёрный ремешок собран из отдельных звеньев.",
    "Каучуковый",
    ["#b87747", "#6b3927", "#1e100c"],
  ],
  [
    "Selva",
    "Золото",
    "40",
    "100",
    "Изумрудный циферблат с рельефом в клетку. Золотые звенья браслета чередуются с полированной сталью.",
    "Сталь и золото",
    ["#258268", "#0b4b38", "#031c17"],
  ],
  [
    "Luna",
    "Сталь",
    "38",
    "50",
    "Серебристый циферблат с римскими цифрами. Тонкая синяя секундная стрелка проходит над тёмными метками.",
    "Стальной",
    ["#9aa9c1", "#4e6078", "#101826"],
  ],
  [
    "Nero",
    "Керамика",
    "42",
    "200",
    "Матовый чёрный корпус и рифлёный ремешок. Красная секундная стрелка и минутная шкала контрастируют с графитовым циферблатом.",
    "Каучуковый",
    ["#63575c", "#29262e", "#09090d"],
  ],
  [
    "Aurora", "Сталь", "40", "100",
    "Серебристые лучи расходятся по краю фиолетового циферблата. В центре стального браслета проходит полоса тёмных звеньев.",
    "Стальной", ["#8865ac", "#42235d", "#13091e"],
  ],
  [
    "Cenere", "Титан", "42", "200",
    "На графитовом циферблате выделяются круглые светящиеся метки и жёлтая секундная стрелка. Безель имеет восемь граней.",
    "Титановый", ["#81878f", "#3d4650", "#11151a"],
  ],
  [
    "Corallo", "Розовое золото", "39", "50",
    "Коралловый циферблат с тонкими волнами обрамляет круглый безель из розового золота. Ремешок выполнен из бордового каучука.",
    "Каучуковый", ["#d87567", "#803b3a", "#291217"],
  ],
  [
    "Ombra", "Керамика", "41", "100",
    "На тёмно-зелёном циферблате волны меняют оттенок от малахитового до почти чёрного. Секундная стрелка окрашена в мятный цвет.",
    "Каучуковый", ["#4c897a", "#174039", "#061613"],
  ],
];
const count = models.length;
for (const model of models) {
  const stop = document.createElement("div");
  stop.className = "stop";
  document.body.append(stop);
}
$("#total").textContent = String(count).padStart(2, "0");
let render;
try {
  render = viewer(canvas, models);
} catch (error) {
  console.warn(error);
  canvas.hidden = true;
  render = fallback(stage, models);
}
let likes = [];
try {
  const saved = JSON.parse(localStorage.velora || "[]");
  if (Array.isArray(saved))
    likes = saved.filter((i) => Number.isInteger(i) && i >= 0 && i < count);
} catch {}
const fmt = (n) => String(n).padStart(2, "0"),
  clamp = (x) => Math.max(0, Math.min(count - 1, x)),
  wrap = (x) => (x + count) % count,
  current = () => clamp(Math.round(scrollY / innerHeight));
let shown = -1,
  destination = current(),
  frame = 0,
  direction = 1,
  spinStart = null,
  transition = null;
const inspection = inspect(stage, motion, update);
const lab = studio({
  models,
  inspection,
  update,
  go,
  hidePanel,
  render,
  current: () => shown,
  likes: () => likes,
});
const ride = createRide({render, models, motion, update, openModel: go});
function startRide(i) {
  transition = spinStart = null;
  inspection.reset();
  if ($("#night").getAttribute("aria-pressed") === 'true') $("#night").click();
  if (shown !== i) display(i);
  destination = i;
  history.replaceState(null, '', '#tour-' + models[i][0].toLowerCase());
  ride.enter(i);
}
$("#startRide").onclick = () => startRide(shown);
function readLink() {
  const hash = location.hash.slice(1).toLowerCase();
  const index = models.findIndex(
    (m) => m[0].toLowerCase() === hash.replace(/^tour-/, ''),
  );
  if (!hash || hash.startsWith('tour-')) return startRide(Math.max(0,index));
  if (index >= 0) go(index);
}
const workshop=atelier({models,render,update,current:()=>shown,go,motion});
readLink();
addEventListener("hashchange", readLink);
function favorite() {
  const active = likes.includes(shown);
  $("#like").setAttribute("aria-pressed", active);
  $("#like").setAttribute(
    "aria-label",
    active ? "Убрать из избранного" : "Добавить в избранное",
  );
}
function display(i) {
  shown = i;
  lab.display(i);
  favorite();
  const [name, material, size] = models[i];
  const title = $("article h1");
  title.setAttribute("aria-label", name);
  title.replaceChildren(
    ...Array.from(name, (letter) => {
      const span = document.createElement("span");
      span.textContent = letter;
      return span;
    }),
  );
  if (!motion.matches) {
    reveal(title.children, 0, 16);
    reveal([$("#spec")], 140, 9);
  }
  $("#ref").textContent = "VELORA   /   N° " + fmt(i + 1);
  $("#spec").textContent = `${material}   ·   ${size} мм   ·   Автоподзавод`;
  $("#num").textContent = fmt(i + 1);
  $("#scroll span").textContent =
    i === count - 1 ? "В начало" : "Листайте вниз";
}
function draw(t) {
  frame = 0;
  if(workshop.active)return workshop.draw(t);
  if (ride.active) return ride.draw();
  const inspecting = inspection.step(t);
  if (shown < 0 || motion.matches) {
    if (shown !== destination) display(destination);
    transition = null;
    spinStart = null;
  }
  if (!transition && destination !== shown) {
    render.prepare?.(destination);
    transition = {
      from: shown,
      to: destination,
      direction,
      speed: 1,
      elapsed: 0,
      last: null,
    };
  }
  let from = shown,
    to = shown,
    fraction = 0,
    angle = 0;
  if (transition) {
    const turn = transition;
    // One turn per selection. A late frame must not skip the handover.
    const dt =
      turn.last === null ? 0 : Math.min(40, Math.max(0, t - turn.last));
    turn.last = t;
    const reverse = destination === turn.from;
    turn.speed += ((reverse ? -1 : 1) - turn.speed) * (1 - Math.exp(-dt / 40));
    turn.elapsed = Math.max(0, Math.min(1100, turn.elapsed + turn.speed * dt));
    fraction = (1 - Math.cos((Math.PI * turn.elapsed) / 1100)) / 2;
    angle = turn.direction * rotation(turn.elapsed / 1100);
    from = turn.from;
    to = turn.to;
    if ((!reverse && turn.elapsed === 1100) || (reverse && !turn.elapsed))
      transition = null;
  }
  const i = fraction < 0.5 ? from : to;
  if (i !== shown) display(i);
  ["light", "mid", "dark"].forEach((name, k) =>
    document.documentElement.style.setProperty(
      "--" + name,
      `color-mix(in srgb, ${models[from][6][k]} ${100 - fraction * 100}%, ${models[to][6][k]})`,
    ),
  );
  $("article").style.opacity =
    Math.max(0, 1 - inspection.state.zoom * 2) *
    Math.min(1, Math.abs(fraction - 0.5) * 4);
  const head = from + (to - from) * (1 - (1 - fraction) ** 2),
    tail = from + (to - from) * fraction ** 2;
  $("i b").style.transform =
    `translateX(${(Math.min(head, tail) * 100) / count}%) scaleX(${(1 + Math.abs(head - tail)) / count})`;
  let extra = 0;
  if (spinStart !== null) {
    const p = Math.min(1, (t - spinStart) / 1250);
    extra = rotation(p);
    if (p === 1) spinStart = null;
  }
  const mix =
    (1 -
      Math.cos(Math.PI * Math.max(0, Math.min(1, (fraction - 0.35) / 0.3)))) /
    2;
  const radians = (angle + extra) * 2 * Math.PI;
  inspection.pose(radians);
  const adjusting = lab.step(t);
  render(from, radians, new Date(), to, mix, inspection.state);
  if (
    adjusting ||
    inspecting ||
    transition ||
    shown !== destination ||
    spinStart !== null
  )
    update();
}
function update() {
  if (!frame) frame = requestAnimationFrame(draw);
}
function select(i) {
  if (destination === wrap(i)) return;
  direction = Math.sign(i - destination);
  destination = wrap(i);
  // Before the blend starts a newer choice can replace the unseen watch.
  if (
    transition &&
    transition.elapsed < 350 &&
    destination !== transition.from
  ) {
    render.prepare?.(destination);
    transition.to = destination;
  }
  update();
}
function go(i) {
  if (ride.active) {
    ride.exit();
    destination = wrap(i);
    display(destination);
    prepareCollection();
    update();
  }
  select(i);
  scrollTo({ top: destination * innerHeight, behavior: "instant" });
}
let wheelTime = -1000,
  delta = 0,
  handled = false;
addEventListener(
  "wheel",
  (e) => {
    if (workshop.active || ride.active || e.ctrlKey || modal.open || Math.abs(e.deltaY) <= Math.abs(e.deltaX))
      return;
    e.preventDefault();
    const now = performance.now(),
      idle = now - wheelTime;
    wheelTime = now;
    if (idle > 160 || Math.sign(delta) !== Math.sign(e.deltaY)) {
      delta = 0;
      handled = false;
    }
    delta += e.deltaY;
    if (!handled && Math.abs(delta) >= 1) {
      handled = true;
      go(clamp(current() + Math.sign(delta)));
    }
  },
  { passive: false },
);
addEventListener("scroll", () => ride.active ? update() : select(current()), { passive: true });
// A fast flick should advance one model, regardless of native scroll momentum.
let swipe = null;
$("main").addEventListener("pointerdown", (e) => {
  if (ride.active || e.pointerType === "mouse") return;
  swipe = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
});
addEventListener("pointercancel", () => {
  swipe = null;
});
addEventListener("pointerup", (e) => {
  if (!swipe || swipe.id !== e.pointerId) return;
  const dy = swipe.y - e.clientY,
    dx = swipe.x - e.clientX;
  swipe = null;
  if (Math.abs(dy) > Math.max(36, Math.abs(dx)))
    go(clamp(destination + Math.sign(dy)));
});
addEventListener("resize", () => {
  if(workshop.active)return update();
  if (ride.active) return ride.resize();
  go(destination);
  update();
});
motion.addEventListener("change", update);
$("#home").onclick = () => {
  if (ride.active) return ride.seek(0);
  inspection.reset();
  go(0);
};
$("#prev").onclick = () => go(current() - 1);
$("#next").onclick = $("#scroll").onclick = () => go(current() + 1);
$("#turn").onclick = () => {
  if (spinStart === null) {
    spinStart = performance.now();
    update();
  }
};
$("#like").onclick = () => {
  likes = likes.includes(shown)
    ? likes.filter((i) => i !== shown)
    : [...likes, shown];
  favorite();
  const heart = $("#like svg");
  heart.getAnimations().forEach((a) => a.cancel());
  if (!motion.matches && likes.includes(shown))
    heart.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(.85)" },
        { transform: "scale(1.27)" },
        { transform: "scale(.96)" },
        { transform: "scale(1)" },
      ],
      { duration: 400, easing: "ease" },
    );
  try {
    localStorage.velora = JSON.stringify(likes);
  } catch {}
};
let closing = false;
function showPanel(trigger) {
  trigger.setAttribute("aria-expanded", "true");
  const origin = trigger.getBoundingClientRect();
  modal.classList.add("measuring");
  modal.style.transition = "none";
  modal.showModal();
  modal.scrollTop = 0;
  const box = modal.getBoundingClientRect();
  const x = origin.left + origin.width / 2 - box.left - box.width / 2;
  const y = origin.top + origin.height / 2 - box.top - box.height / 2;
  modal.style.setProperty(
    "--source",
    `translate(${x}px,${y}px) scale(${origin.width / box.width},${origin.height / box.height})`,
  );
  modal.classList.remove("measuring");
  modal.getBoundingClientRect();
  modal.style.removeProperty("transition");
  modal.classList.add("visible");
  if (!motion.matches)
    reveal(modal.querySelectorAll("#content button,dl div"), 100, 8);
}
async function hidePanel(next) {
  if (closing || !modal.open) return;
  closing = true;
  modal.classList.remove("visible");
  for (const button of [$("#details"), $("#menu")])
    button.setAttribute("aria-expanded", "false");
  await Promise.allSettled(modal.getAnimations().map((a) => a.finished));
  modal.close();
  closing = false;
  if (typeof next === "function") next();
  else if (next !== undefined) go(next);
}
$("#close").onclick = () => hidePanel();
modal.oncancel = (e) => {
  e.preventDefault();
  hidePanel();
};
modal.onclick = (e) => {
  const r = modal.getBoundingClientRect();
  if (
    e.target === modal &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    hidePanel();
};
$("#menu").onclick = () => {
  $("#title").textContent = "Коллекция";
  lab.gallery();
  showPanel($("#menu"));
};
$("#details").onclick = () => {
  modal.classList.remove("wide");
  const [name, material, size, depth, text, strap] = models[shown];
  $("#title").textContent = name;
  $("#content").innerHTML = `<p>${text}</p><dl>${[
    ["Корпус", material],
    ["Диаметр", size + " мм"],
    ["Механизм", "Автоподзавод"],
    ["Браслет", strap],
    ["Водозащита", depth + " м"],
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join("")}</dl><small>Концептуальная модель Velora</small>`;
  lab.details();
  showPanel($("#details"));
};
addEventListener("keydown", (e) => {
  if (modal.open || workshop.active) return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (!ride.active && e.key === "Escape") $("#reset").click();
  if (e.code === "KeyF" && !e.repeat) {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }
  if (ride.active) return ride.key(e);
  if (
    [
      "ArrowDown",
      "ArrowRight",
      "PageDown",
      "ArrowLeft",
      "ArrowUp",
      "PageUp",
    ].includes(e.key)
  ) {
    e.preventDefault();
    go(
      current() +
        (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key) ? 1 : -1),
    );
  }
});
draw(performance.now());
// The overview only needs one model. Warm the full set once the catalog opens.
let prepared = false;
function prepareCollection() {
  if (!render.prepare || prepared) return;
  prepared = true;
  const queue = Array.from({ length: count - 1 }, (_, i) =>
    wrap(destination + (i % 2 ? -1 : 1) * Math.ceil((i + 1) / 2)),
  );
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 100));
  function prepareNext() {
    if (
      !workshop.active && !transition &&
      !frame &&
      spinStart === null &&
      !modal.open &&
      !document.hidden
    )
      render.prepare(queue.shift());
    if (queue.length) setTimeout(() => idle(prepareNext), 100);
  }
  idle(prepareNext);
}
if (!ride.active) prepareCollection();
// Redraw just the clock between interactions, aligned to local seconds.
function tick() {
  if (!document.hidden && !frame) {
    if (workshop.active || ride.active) update();
    else render(shown, 0, new Date(), shown, 0, inspection.state);
  }
  setTimeout(tick, 1000 - (Date.now() % 1000));
}
setTimeout(tick, 1000 - (Date.now() % 1000));
document.addEventListener("visibilitychange", update);
