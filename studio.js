import { photo } from "./assets.js";
const $ = (s) => document.querySelector(s);
const pressed = (el, on) => el.setAttribute("aria-pressed", String(on));
const parts = [
  [
    "Задняя крышка",
    "Закрывает механизм со стороны запястья.",
    [0, -1.25, -3.5],
  ],
  [
    "Механизм",
    "Условная схема передачи движения от пружины к стрелкам.",
    [0, 1.25, -1.6],
  ],
  ["Корпус", "Удерживает механизм и соединяет его с браслетом.", [0, -1.85, 0]],
  [
    "Циферблат",
    "На нём расположены часовые метки и окно даты.",
    [0, 1.32, 1.56],
  ],
  ["Стрелки", "Показывают местное время на вашем устройстве.", [0, 0, 3]],
  ["Стекло", "Защищает циферблат и стрелки.", [0, 1, 4.34]],
];

export function studio({
  models,
  inspection,
  update,
  go,
  hidePanel,
  render,
  current,
  likes,
}) {
  const state = inspection.state,
    content = $("#content"),
    modal = $("dialog");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let night = false,
    mode = "",
    focus = null,
    previous = 0,
    camera;
  $("#night").onclick = () => {
    night = !night;
    pressed($("#night"), night);
    $("main").classList.toggle("night", night);
    update();
  };
  const swatches = models.map(([name, , , , , , colors], i) => {
    const b = document.createElement("button");
    b.title = name;
    b.setAttribute("aria-label", name);
    b.style.setProperty("--color", colors[0]);
    b.onclick = () => go(i);
    $("#swatches").append(b);
    return b;
  });
  const caption = $("#caption");
  const crown = document.createElement("button");
  crown.id = "wind";
  crown.hidden = true;
  crown.setAttribute("aria-label", "Повернуть заводную головку");
  $("main").append(crown);
  let startY;
  state.winding = 0;
  function wind(delta) {
    state.winding += delta;
    update();
  }
  crown.onpointerdown = (e) => {
    crown.setPointerCapture(e.pointerId);
    startY = e.clientY;
  };
  crown.onpointermove = (e) => {
    if (
      !crown.hasPointerCapture(e.pointerId) ||
      Math.abs(startY - e.clientY) < 10
    )
      return;
    wind((e.clientY - startY) * 0.012);
    startY = e.clientY;
  };
  crown.onclick = () => wind(0.34);
  function study(next = "") {
    mode = next;
    focus = null;
    caption.replaceChildren();
    $("#pins").replaceChildren();
    state.pins = [];
    for (const id of ["macro", "layers"]) pressed($("#" + id), mode === id);
    if (!next) return;
    inspection.reset(true);
    const model = models[current()];
    const list =
      mode === "layers"
        ? parts
        : [
            ["Циферблат", model[4], [0, 0.45, 0.36]],
            [
              "Головка",
              "Нажмите на головку или проведите по ней вверх и вниз.",
              [2.28, 0, 0],
            ],
            [
              "Браслет",
              model[5] + " · крепление к корпусу.",
              [-0.45, -2.36, 0],
            ],
          ];
    const info = document.createElement("p");
    info.textContent =
      mode === "layers"
        ? "Схема механизма. Выберите деталь."
        : "Выберите точку для увеличения.";
    const keys = document.createElement("div");
    caption.append(keys, info);
    for (const [name, description, xyz] of list) {
      const button = document.createElement("button"),
        key = document.createElement("button");
      button.setAttribute("aria-label", name);
      button.title = key.textContent = name;
      $("#pins").append(button);
      keys.append(key);
      state.pins.push({ button, xyz });
      function explain() {
        info.textContent = description;
      }
      if (mode === "layers")
        for (const el of [button, key]) el.onmouseenter = el.onfocus = explain;
      button.onclick = key.onclick = () => {
        explain();
        focus = focus === xyz ? null : xyz;
        [...keys.children].forEach((k, i) => {
          const active = state.pins[i].xyz === focus;
          pressed(k, active);
          pressed(state.pins[i].button, active);
        });
        update();
      };
    }
  }
  for (const id of ["macro", "layers"]) $("#" + id).onclick = () => study(id);
  $("#reset").onclick = () => {
    study();
    inspection.reset();
    $("#zoom").focus({ preventScroll: true });
  };
  if (!render.portrait)
    $("#macro").hidden = $("#layers").hidden = $("#night").hidden = true;
  function step(t) {
    if (mode && !$("main").classList.contains("inspecting")) study();
    const k = motion.matches
      ? 1
      : 1 - Math.exp(-Math.min(65, t - previous) / 92);
    previous = t;
    let active = false;
    const close = mode === "macro" && focus;
    const targets = {
      night: +night,
      spread: +(mode === "layers"),
      focusX: close ? focus[0] : 0,
      focusY: close ? focus[1] : 0,
      magnify: close ? 1.16 : 0,
    };
    for (const [name, goal] of Object.entries(targets)) {
      state[name] ??= 0;
      state[name] += (goal - state[name]) * k;
      if (Math.abs(state[name] - goal) < 0.001) state[name] = goal;
      else active = true;
    }
    crown.hidden = !(close && focus[0] === 2.28 && state.magnify > 1);
    $("#pins").hidden =
      !!close ||
      state.zoom < 0.97 ||
      Math.abs(state.spread - targets.spread) > 0.02;
    return active;
  }
  function display(i) {
    swatches.forEach((el, j) => pressed(el, i === j));
    const hash = "#" + models[i][0].toLowerCase();
    if (location.hash !== hash) history.replaceState(null, "", hash);
    if (mode) study(mode);
  }
  function gallery(tab = 0) {
    modal.classList.add("wide");
    content.innerHTML = `<div class="tabs">${["Все", "Избранное", "Сравнить"].map((text, i) => `<button aria-pressed="${i === tab}">${text}</button>`).join("")}</div><div id="list"></div>`;
    const list = $("#list");
    [...$(".tabs").children].forEach(
      (b, i) =>
        (b.onclick = () => {
          gallery(i);
          $(".tabs").children[i].focus();
        }),
    );
    if (tab === 2) {
      list.className = "pair";
      const pair = [current(), (current() + 1) % models.length];
      function compare() {
        list.innerHTML = pair
          .map((index, j) => {
            const [name, material, size, depth, , strap] = models[index];
            return `<section><select aria-label="Модель ${j + 1}">${models.map(([n], i) => `<option value="${i}" ${i === index ? "selected" : ""} ${i === pair[1 - j] ? "disabled" : ""}>${n}</option>`).join("")}</select><button aria-label="Открыть ${name}"><img alt="" src="${photo(index)}"></button>${[
              ["Диаметр", size + " мм"],
              ["Корпус", material],
              ["Браслет", strap],
              ["Водозащита", depth + " м"],
              ["Механизм", "Автоподзавод"],
            ]
              .map(([k, v]) => `<div><small>${k}</small>${v}</div>`)
              .join("")}</section>`;
          })
          .join("");
        [...list.children].forEach((section, j) => {
          section.querySelector("button").onclick = () => hidePanel(pair[j]);
          section.querySelector("select").onchange = (e) => {
            pair[j] = Number(e.target.value);
            compare();
            list.children[j].querySelector("select").focus();
          };
        });
      }
      compare();
      return;
    }
    models.forEach(([name, material, size, , , , colors], i) => {
      if (tab && !likes().includes(i)) return;
      const b = document.createElement("button");
      b.style.setProperty("--tone", colors[0]);
      b.innerHTML = `<img src="${photo(i)}" alt=""><span>${name}${likes().includes(i) ? " ♥" : ""}</span><small>${material} · ${size} мм</small>`;
      b.onclick = () => hidePanel(i);
      list.append(b);
    });
    if (!list.children.length)
      list.innerHTML =
        "<p>Нажмите на сердце рядом с коллекцией, чтобы сохранить модель на этом устройстве.</p>";
  }
  function stopCamera() {
    camera?.getTracks().forEach((track) => track.stop());
    camera = null;
  }
  modal.addEventListener("close", stopCamera);
  addEventListener("pagehide", stopCamera);
  function fitting() {
    const i = current(),
      size = Number(models[i][2]);
    const image = render.portrait(i);
    update();
    $("#title").textContent = models[i][0] + " · " + size + " мм";
    content.innerHTML = `<div id="fit"><video playsinline muted autoplay></video><div id="arm"><div id="band"><img src="${image}" alt="${models[i][0]}"></div></div></div>
      <label for="measure">Обхват запястья <output></output></label><input id="measure" type="range" min="130" max="230" value="170" step="5">
      <p><small id="hint">Приблизительная посадка. Форма запястья у каждого своя.</small></p><button id="camera">Примерить с камерой</button>`;
    $("#band").style.setProperty(
      "--metal",
      ["#afaead", "#808a93", "#262424", "#c69750", "#c4c5cb", "#212123",
        "#b8b6c2", "#87929d", "#661e29", "#103c33"][i],
    );
    modal.scrollTop = 0;
    const range = $("#measure"),
      fit = $("#fit"),
      video = $("video"),
      toggle = $("#camera");
    range.oninput = () => {
      $("#content output").value = range.value / 10 + " см";
      $("#arm").style.width = (range.value / 230) * 100 + "%";
      $("#band").style.width =
        (100 * size) / (range.value * 0.36 * 0.868) + "%";
    };
    range.oninput();
    toggle.onclick = async () => {
      if (camera) {
        stopCamera();
        fitting();
        return;
      }
      toggle.disabled = true;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (!modal.open || !fit.isConnected) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        camera = stream;
        video.srcObject = stream;
        fit.classList.add("live");
        toggle.textContent = "Выключить камеру";
        $("#hint").textContent =
          "Расположите руку вертикально между линиями. Совмещение ручное, видео остаётся на устройстве.";
      } catch {
        if (fit.isConnected)
          $("#hint").textContent =
            "Камера недоступна. Проверьте разрешение браузера и подключение HTTPS.";
      } finally {
        toggle.disabled = false;
      }
    };
  }
  function details() {
    const actions = document.createElement("div");
    actions.className = "actions";
    content.append(actions);
    function add(text, fn) {
      const b = document.createElement("button");
      b.textContent = text;
      b.onclick = fn;
      actions.append(b);
    }
    if (render.portrait) {
      add("Детали крупно", () => hidePanel(() => study("macro")));
      add("Устройство", () => hidePanel(() => study("layers")));
      add("Примерить", fitting);
    }
    add("Сравнить", () => {
      $("#title").textContent = "Коллекция";
      gallery(2);
      modal.scrollTop = 0;
    });
  }
  return {
    step,
    display,
    gallery,
    details,
  };
}
