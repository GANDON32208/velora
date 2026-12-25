const tau = Math.PI * 2;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const ease = "cubic-bezier(.23,1,.32,1)";

// The first and last few degrees are a wind-up and a small settling motion.
export function rotation(p) {
  const ramp = (x) => (1 - Math.cos(Math.PI * x)) / 2;
  if (p < 0.12) return -0.017 * ramp(p / 0.12);
  if (p > 0.88) return 1 + 0.017 * ramp((1 - p) / 0.12);
  return -0.017 + 1.034 * ramp((p - 0.12) / 0.76);
}

export function reveal(elements, delay = 0, offset = 8) {
  Array.from(elements).forEach((el, i) => {
    el.getAnimations()
      .filter((a) => a.id === "reveal")
      .forEach((a) => a.cancel());
    el.animate(
      [
        { opacity: 0, transform: `translateY(${offset}px)` },
        { opacity: 1, transform: "none" },
      ],
      {
        id: "reveal",
        delay: delay + Math.round(48 * Math.log2(i + 1)),
        duration: delay ? 250 : 400,
        easing: ease,
        fill: "backwards",
      },
    );
  });
}

export function inspect(stage, motion, update) {
  const main = document.querySelector("main"),
    zoomButton = document.querySelector("#zoom"),
    shadow = document.querySelector("#shadow");
  const state = { yaw: 0, pitch: 0, zoom: 0 };
  let zoomed = false,
    drag = null,
    hoverX = 0,
    hoverY = 0,
    velocity = 0,
    previous = 0;
  function zoom(value) {
    zoomed = value;
    hoverX = hoverY = 0;
    main.classList.toggle("inspecting", value);
    document.querySelector("article").inert = value;
    zoomButton.setAttribute("aria-pressed", String(value));
    zoomButton.title = value ? "Уменьшить часы" : "Увеличить часы";
    zoomButton.setAttribute("aria-label", zoomButton.title);
    update();
  }
  zoomButton.onclick = () => zoom(!zoomed);
  addEventListener("keydown", (e) => {
    if (zoomed && e.key === "Escape" && !document.querySelector("dialog").open)
      zoom(false);
  });
  stage.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      t: e.timeStamp,
      start: state.yaw,
      axis: null,
      scale: tau / (stage.clientWidth * 0.85),
    };
    velocity = 0;
  });
  stage.addEventListener("pointermove", (e) => {
    if (drag) {
      if (e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.axis && Math.hypot(dx, dy) > 5)
        drag.axis =
          Math.abs(dx) > Math.abs(dy) || e.pointerType === "mouse" ? "x" : "y";
      if (drag.axis !== "x") return;
      stage.classList.add("dragging");
      state.yaw = drag.start + dx * drag.scale;
      velocity = clamp(
        ((e.clientX - drag.lastX) * drag.scale * 1000) /
          Math.max(8, e.timeStamp - drag.t),
        -10,
        10,
      );
      drag.lastX = e.clientX;
      drag.t = e.timeStamp;
    } else if (
      e.pointerType === "mouse" &&
      !motion.matches &&
      !state.pins?.length
    ) {
      const r = stage.getBoundingClientRect();
      hoverX = ((e.clientX - r.left) / r.width - 0.5) * 0.42;
      hoverY = ((e.clientY - r.top) / r.height - 0.5) * 0.26;
    } else return;
    update();
  });
  stage.addEventListener("pointerleave", () => {
    hoverX = hoverY = 0;
    update();
  });
  function release(e) {
    if (drag?.id !== e.pointerId) return;
    if (
      !drag.axis &&
      e.type === "pointerup" &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6
    )
      zoom(!zoomed);
    if (e.timeStamp - drag.t > 80 || e.type !== "pointerup") velocity = 0;
    state.yaw -= tau * Math.round((state.yaw + velocity * 0.06) / tau);
    stage.classList.remove("dragging");
    drag = null;
    hoverX = hoverY = 0;
    update();
  }
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    stage.addEventListener(event, release);
  function step(t) {
    const dt = clamp((t - previous) / 1000, 0.001, 0.033);
    previous = t;
    const target = Number(zoomed);
    if (motion.matches) {
      state.zoom = target;
      state.pitch = 0;
      if (!drag) state.yaw = velocity = 0;
      return false;
    }
    state.zoom += (target - state.zoom) * (1 - Math.exp(-dt * 12));
    if (Math.abs(target - state.zoom) < 0.001) state.zoom = target;
    if (drag) return state.zoom !== target;
    state.pitch += (hoverY - state.pitch) * (1 - Math.exp(-dt * 14));
    // Integrate the release spring in short steps even on slow displays.
    const steps = Math.ceil(dt * 120),
      h = dt / steps;
    for (let i = 0; i < steps; i++) {
      velocity += ((hoverX - state.yaw) * 230 - velocity * 24) * h;
      state.yaw += velocity * h;
    }
    if (Math.abs(state.pitch - hoverY) < 0.0005) state.pitch = hoverY;
    if (Math.abs(state.yaw - hoverX) < 0.0005 && Math.abs(velocity) < 0.005) {
      state.yaw = hoverX;
      velocity = 0;
    }
    return (
      state.zoom !== target || state.yaw !== hoverX || state.pitch !== hoverY
    );
  }
  function pose(angle) {
    const z = state.zoom;
    const dx = (innerWidth / 2 - stage.offsetLeft) * z,
      dy = (innerHeight / 2 - stage.offsetTop) * z;
    const scale = Math.min(1.93, (1.92 * innerWidth) / stage.clientWidth);
    stage.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${1 + (scale - 1) * z})`;
    const side = Math.sin(angle + state.yaw - 0.36 * (1 - z));
    shadow.style.transform = `translateX(${side * 10}%) scaleX(${1 + 0.32 * side * side}) scaleY(${1 + state.pitch})`;
    shadow.style.opacity = (1 - z) * (0.95 - 0.28 * Math.abs(side));
  }
  function reset(value = false) {
    velocity = state.pitch = state.yaw = 0;
    drag = null;
    stage.classList.remove("dragging");
    zoom(value);
  }
  return { step, pose, state, reset };
}
