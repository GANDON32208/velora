const $ = (s) => document.querySelector(s);
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2);
const range = (t, a, b) => clamp((t - a) / (b - a));
const stops = [0, 2.35, 4, 6, 8, 10];
const names = [
  "Обзор",
  "Циферблат",
  "Головка",
  "Механизм",
  "Ночной режим",
  "Финал",
];
// time, yaw, pitch, roll, desktop x, units per height, focus x, separation,
// night light, portrait units per height. Repeated poses give each detail a hold.
const shots = [
  [0, -0.39, 0.22, -0.44, 0.641, 0.099, 0, 0, 0, 0.057],
  [1.2, -0.16, 0.08, -0.27, 0.674, 0.135, 0, 0, 0, 0.069],
  [2.22, -0.12, -0.15, -0.16, 0.741, 0.249, 0, 0, 0, 0.119],
  [2.65, -0.12, -0.15, -0.16, 0.741, 0.249, 0, 0, 0, 0.119],
  [3.72, -1.31, 0.09, 0.16, 0.808, 0.331, 2.2, 0, 0, 0.161],
  [4.29, -1.31, 0.09, 0.16, 0.808, 0.331, 2.2, 0, 0, 0.161],
  [5.75, -1.13, -0.13, -0.31, 0.694, 0.091, 0, 1, 0, 0.049],
  [6.45, -1.13, -0.13, -0.31, 0.694, 0.091, 0, 1, 0, 0.049],
  [7.62, 0.09, 0.07, 0.04, 0.678, 0.163, 0, 0, 1, 0.111],
  [8.35, 0.09, 0.07, 0.04, 0.678, 0.163, 0, 0, 1, 0.111],
  [9.34, -0.32, 0.14, -0.36, 0.652, 0.099, 0, 0, 0.48, 0.057],
  [10, -0.32, 0.14, -0.36, 0.652, 0.099, 0, 0, 0.48, 0.057],
];
function sample(time) {
  const i = Math.max(
    1,
    shots.findIndex(([at]) => at >= time),
  );
  const a = shots[i - 1],
    b = shots[i];
  const progress = range(time, a[0], b[0]);
  const f = i === 1 ? progress : ease(progress);
  return b.map((n, j) => a[j] + (n - a[j]) * f);
}

// A single soft-light texture, lit by the selected model's three colours.
function fabric() {
  const canvas = document.createElement("canvas");
  const w = (canvas.width = 720),
    h = (canvas.height = 440);
  const c = canvas.getContext("2d"),
    image = c.createImageData(w, h);
  const fold = (x, width) => Math.exp(-((x / width) ** 2));
  for (let j = 0; j < h; j++) {
    const y = j / h;
    for (let i = 0; i < w; i++) {
      const x = i / w,
        u = y + 0.73 * x + 0.1 * Math.sin(4 * x + 1) - 0.09 * x * x;
      const v = y - 0.18 * x - 0.25 * Math.cos(3.6 * x + 0.8);
      const light =
        103 +
        58 * fold(u - 0.37, 0.15) -
        86 * fold(u - 0.46, 0.075) +
        129 * fold(u - 0.83, 0.175) -
        76 * fold(u - 0.98, 0.094) +
        78 * fold(u - 1.19, 0.18) -
        80 * fold(u - 1.38, 0.11) +
        (42 * fold(v - 0.42, 0.09) - 86 * fold(v - 0.58, 0.13)) * (1 - x) -
        80 * fold(y - 0.935, 0.04) * fold(x - 0.64, 0.17);
      const n = 4 * (j * w + i);
      image.data[n] = image.data[n + 1] = image.data[n + 2] = light;
      image.data[n + 3] = 232;
    }
  }
  c.putImageData(image, 0, 0);
  $("#silk").append(canvas);
}

function roll(slot, value, direction, instant) {
  const prev = slot.lastElementChild;
  if (prev?.textContent === value) return;
  const next = document.createElement("span");
  next.textContent = value;
  if (instant || !prev) return slot.replaceChildren(next);
  const set = (el, dir) => {
    el.style.opacity = dir ? "0" : "1";
    el.style.transform = `translateY(${100 * dir}%)`;
  };
  set(prev, -direction);
  set(next, direction);
  slot.append(next);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (slot.lastElementChild === next) set(next, 0);
    }),
  );
  setTimeout(() => prev.remove(), 320);
}

export function createRide({ render, models, motion, update, openModel }) {
  const root = document.documentElement,
    story = $("#story"),
    labels = $("#annotations");
  const trace = $("#trace path"),
    rail = $("#rail span"),
    digits = $("#digits");
  const back = $("#backRide"),
    next = $("#nextRide"),
    hint = $("#hintRide");
  const daylight = $("#daylight"),
    clock = $("#daylight output");
  const webgl = !!render.portrait;
  let active = false,
    index = 0,
    time = 0,
    last = -1,
    passages,
    tags,
    distance,
    intro = [];
  const markers = names.map((name, i) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", !webgl && i === 3 ? "Браслет" : name);
    button.onclick = () => seek(i);
    $("#markers").append(button);
    return button;
  });
  const links = [...$("#chapters").children];
  if (!webgl) {
    links[2].textContent = "Браслет";
    links[3].textContent = "Ход часов";
    markers[4].setAttribute("aria-label", "Ход часов");
  }
  for (const link of links) link.onclick = () => seek(+link.dataset.stop);
  const position = () => 10 * clamp(scrollY / distance);
  const chapter = (t) =>
    [1.7, 3.2, 4.96, 7.06, 9.22].filter((at) => at <= t).length;
  const seek = (i) =>
    scrollTo({
      top: (stops[clamp(i, 0, 5)] * distance) / 10,
      behavior: "instant",
    });
  back.onclick = () => seek(chapter(position()) - 1);
  next.onclick = () => seek(chapter(position()) + 1);
  hint.onclick = () => seek((chapter(position()) + 1) % 6);
  function key(e) {
    const direction = { ArrowRight: 1, ArrowLeft: -1, PageDown: 1, PageUp: -1 }[
      e.key
    ];
    if (direction) {
      e.preventDefault();
      seek(chapter(position()) + direction);
    }
  }
  function measure() {
    distance = Math.max(1, (root.scrollHeight - innerHeight) * 0.96);
    for (const tag of tags) {
      tag.half = tag.el.offsetWidth / 2 + 9;
      tag.height = tag.el.offsetHeight;
    }
  }
  function enter(i) {
    active = true;
    index = i;
    time = 0;
    last = -1;
    root.classList.add("touring");
    const [name, metal, size, depth, description, strap, colors] = models[i];
    ["light", "mid", "dark"].forEach((k, j) =>
      root.style.setProperty("--" + k, colors[j]),
    );
    if (!$("#silk canvas")) fabric();
    const arrow =
      '<svg viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
    const scenes = [
      [
        "Автоматические часы",
        name,
        `<p class="specs">${metal}<span>${size} мм</span><span>${depth} м</span></p><button class="action">О модели ${arrow}</button>`,
        0,
        1.2,
      ],
      [
        name + " / " + size + " мм",
        "Циферблат",
        `<p>${description}</p>`,
        2.12,
        2.69,
      ],
      [
        metal + " / " + size + " мм",
        "Заводная головка",
        "<p>Насечки по краю помогают захватить головку пальцами и точно выставить время.</p>",
        3.62,
        4.34,
      ],
      webgl
        ? [
            "Автоподзавод",
            "Механизм",
            "<p>Под циферблатом скрыта система шестерён. Она передаёт движение от пружины к стрелкам.</p>",
            5.56,
            6.56,
          ]
        : [
            name,
            "Браслет",
            `<p>Браслет: ${strap.toLowerCase()}. Материал корпуса: ${metal.toLowerCase()}.</p>`,
            5.56,
            6.56,
          ],
      [
        name + " / " + (webgl ? "Ночной режим" : "Ход часов"),
        webgl ? "После заката" : "Ход часов",
        `<p>${webgl ? "Когда свет гаснет, на циферблате остаются светящиеся метки и стрелки." : "Прокручивайте страницу, чтобы перевести стрелки с четырёх часов дня на десять вечера."}</p>`,
        7.53,
        8.46,
      ],
      [
        "Velora / " + name,
        "Ваше время",
        `<p>${name} снова показывает местное время.</p><button class="action">Открыть коллекцию ${arrow}</button><button>Рассмотреть ${name}</button>`,
        9.22,
        10,
      ],
    ];
    story.replaceChildren();
    passages = scenes.map(([label, heading, text, start, end], k) => {
      const el = document.createElement("div");
      el.className = "passage";
      el.style.setProperty(
        "--name-size",
        `${Math.min(14, 77 / name.length)}vw`,
      );
      const title = k ? "h2" : "h1";
      el.innerHTML = `<div class="kicker">${label}</div><${title}>${heading}</${title}>${text}`;
      [...el.children].forEach((child, j) =>
        child.style.setProperty("--delay", `${j * 80}ms`),
      );
      story.append(el);
      return { el, start, end };
    });
    const [details, collection, model] = story.querySelectorAll("button");
    collection.onclick = () => $("#menu").click();
    details.onclick = model.onclick = () => openModel(index);
    labels.replaceChildren();
    tags = [
      ["Окно даты", [1.12, 0, 0.34], 2.21, 2.7],
      ["Безель", [-1.33, -1.26, 0.4], 2.33, 2.7],
      ["Насечки", [2.23, 0, 0.2], 3.71, 4.31],
      ...(webgl
        ? [
            ["Механизм", [0, 0.9, -1.6], 5.76, 6.45],
            ["Стекло", [0, 0.72, 4.34], 5.89, 6.45],
            ["Светящиеся метки", [1.17, -0.67, 0.35], 7.68, 8.37],
          ]
        : []),
    ].map(([text, point, start, end]) => {
      const el = document.createElement("div");
      el.innerHTML = `<span>${text}</span>`;
      labels.append(el);
      return { el, point, start, end };
    });
    scrollTo(0, 0);
    measure();
    document.fonts.ready.then(() => {
      if (active) {
        measure();
        update();
      }
    });
    intro.forEach((a) => a.cancel());
    if (!motion.matches) {
      intro = [
        ["header", 0, -14],
        [".passage:first-child", 180, 28],
        ["#rail", 350, 0],
        ["#transport", 510, 16],
      ].map(([selector, delay, y]) =>
        $(selector).animate(
          [
            {
              opacity: 0,
              translate: `0 ${y}px`,
              filter: y > 20 ? "blur(10px)" : "none",
            },
            { opacity: 1, translate: "0 0", filter: "none" },
          ],
          {
            delay,
            duration: 1000,
            easing: "cubic-bezier(.2,.8,.2,1)",
            fill: "backwards",
          },
        ),
      );
    }
    update();
  }
  function exit() {
    active = false;
    intro.forEach((a) => a.cancel());
    root.classList.remove("touring");
    story.replaceChildren();
    labels.replaceChildren();
  }
  function resize() {
    const progress = position();
    measure();
    scrollTo(0, (progress * distance) / 10);
    update();
  }
  // While the crown turns, set the watch to the start of the light study.
  // The last rotation brings both hands back to local time, in either direction.
  function dialTime(t) {
    const now = new Date();
    const f = range(t, 5.6, 8.55);
    const minutes = 16 * 60 + Math.round(360 * f);
    const alpha = range(t, 5.32, 5.6) * (1 - range(t, 8.55, 8.85));
    daylight.style.opacity = alpha;
    daylight.classList.toggle("active", alpha > 0);
    $("#markers").inert = alpha > 0 && innerWidth <= Math.max(960, innerHeight);
    if (t <= 3.7 || t >= 9.25) return now;
    daylight.style.setProperty("--at", `${f * 100}%`);
    const stamp = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
    if (clock.textContent !== stamp) clock.textContent = stamp;
    const local = now.getHours() * 60 + now.getMinutes();
    const difference = (minutes - local + 1440) % 720;
    const shift =
      t < 5.6
        ? difference * ease(range(t, 3.7, 5.6))
        : t > 8.55
          ? difference + (720 - difference) * ease(range(t, 8.55, 9.25))
          : difference;
    now.setHours(0, (local + Math.round(shift)) % 720, now.getSeconds());
    return now;
  }
  function draw() {
    const target = position(),
      reduced = motion.matches;
    time += (target - time) * 0.085;
    if (Math.abs(time - target) < 0.0005 || reduced) time = target;
    const k = chapter(time),
      t = reduced ? stops[k] : time;
    if (time > 1.2 || reduced) intro.forEach((a) => a.cancel());
    const [, yaw, pitch, roll, cx, scale, focus, spread, night, small] =
      sample(t);
    const w = innerWidth,
      h = innerHeight,
      portrait = w <= h;
    const unit = portrait
      ? Math.min(h, w * 2.14) * small
      : Math.min(h, w / 1.52) * scale;
    const ride = {
      w,
      h,
      unit,
      x: w * (portrait ? 0.5 + 0.043 * spread : cx),
      y: h * (portrait ? 0.339 : 0.505),
      roll,
      focus,
    };
    if (!webgl && !portrait && focus) ride.unit *= 1 - 0.26 * focus;
    const winding =
      Math.PI * 2 * (ease(range(t, 3.1, 3.72)) + ease(range(t, 4.29, 5.75)));
    const project = render(index, 0, dialTime(t), index, 0, {
      ride,
      yaw,
      pitch,
      spread,
      night,
      winding,
    });
    $("#silk").style.setProperty("--dusk", ease(range(t, 6.52, 7.66)));
    rail.style.top = `${time * 10}%`;
    if (k !== last) {
      rollDigits(k, reduced);
      last = k;
    }
    for (const { el, start, end } of passages) {
      const final = start === 9.22;
      const fadeIn = final ? +(t >= start) : range(t, start - 0.4, start);
      const fadeOut = range(t, end, end + 0.45);
      const opacity = fadeIn * (1 - fadeOut);
      el.style.visibility = opacity ? "visible" : "hidden";
      el.inert = opacity < 0.5;
      el.style.opacity = opacity;
      if (final) el.classList.toggle("finish", !!opacity);
      if (!opacity) continue;
      el.style.translate = `0 ${(1 - fadeIn) * 24 - fadeOut * 30}px`;
      el.style.filter = opacity < 1 ? `blur(${8 * (1 - opacity)}px)` : "none";
    }
    for (const { el, start, end, point, half, height } of tags) {
      el.classList.toggle("visible", t >= start && t < end);
      if (t < start - 0.4 || t > end + 0.4) continue;
      const [x, y] = project(...point);
      el.style.left = `${clamp(x, half, w - half)}px`;
      el.style.top = `${clamp(y, height + 54, h * 0.88)}px`;
    }
    const light = range(t, 9.5, 10);
    trace.style.opacity = Math.min(1, light * 3);
    if (light) {
      const points = Array.from({ length: 121 }, (_, j) => {
        const a = Math.PI * (0.5 - j / 60);
        return project(1.697 * Math.cos(a), 1.697 * Math.sin(a), 0.425).join(
          ",",
        );
      });
      trace.setAttribute("d", "M" + points.join(" L"));
      trace.style.strokeDashoffset = 1 - ease(light);
    }
    if (time !== target) update();
  }
  function rollDigits(k, reduced) {
    roll(digits, "0" + (k + 1), Math.sign(k - last), reduced || last < 0);
    const current = [0, 1, 1, 3, 4, 4][k];
    for (const [j, button] of markers.entries()) {
      if (j === k) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    }
    for (const link of links) {
      if (+link.dataset.stop === current)
        link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    }
    hint.lastElementChild.textContent = k === 5 ? "В начало" : "Листайте вниз";
    hint.classList.toggle("end", k === 5);
    back.disabled = k === 0;
    next.disabled = k === 5;
  }
  return {
    enter,
    exit,
    draw,
    resize,
    key,
    seek,
    get active() {
      return active;
    },
  };
}
