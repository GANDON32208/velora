import { photo } from "./assets.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const tau = Math.PI * 2;
function texture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"));
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function studio() {
  const env = texture(2048, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 2048, 260);
    const colors = [
      "888",
      "111",
      "fff",
      "fff",
      "888",
      "222",
      "111",
      "aaa",
      "eee",
      "eee",
      "333",
      "111",
      "555",
      "fff",
      "fff",
      "888",
      "111",
      "111",
      "ccc",
      "444",
      "eee",
      "fff",
      "333",
      "111",
      "777",
      "fff",
      "999",
      "333",
      "222",
      "eee",
      "888",
    ];
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), "#" + v));
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1024);
    c.fillStyle = "#101115";
    c.fillRect(0, 600, 2048, 90);
    c.fillRect(0, 120, 2048, 80);
    c.fillStyle = "#ffffff";
    c.fillRect(0, 265, 2048, 65);
    c.fillRect(0, 780, 2048, 165);
  });
  env.mapping = T.EquirectangularReflectionMapping;
  return env;
}
function dial(id, depth) {
  return texture(1536, 1536, (c) => {
    c.translate(768, 768);
    c.rotate(-Math.PI / 2);
    const g = c.createConicGradient(0.34, 0, 0),
      colors = [
        ["37030c", "b02130", "650915", "32040d", "9d1424", "500511"],
        ["041221", "24699b", "072944", "020f1d", "155487", "011934"],
        ["693d20", "ffd898", "c58e57", "754b30", "ffe6b0", "a4753e"],
        ["03211b", "148164", "0d5136", "031c18", "0c7354", "063a2c"],
        ["929aaa", "ffffff", "dbdfe5", "a0abba", "ffffff", "c8d1dc"],
        ["060608", "47474c", "19191e", "030304", "353537", "151517"],
        ["3b214f", "8d6bb8", "4d2b70", "1b1028", "a185c9", "5d3b83"],
        ["141b25", "626974", "39434e", "10151c", "68717a", "313b48"],
        ["63251f", "e88778", "9a4038", "35131a", "f49a8b", "7c2b2c"],
        ["092c25", "37816d", "1f5f50", "061b18", "479981", "205548"],
      ][id];
    [...colors, colors[0]].forEach((v, i) => g.addColorStop(i / 6, "#" + v));
    c.fillStyle = g;
    c.fillRect(-768, -768, 1536, 1536);
    for (let i = 0; i < 8000; i++) {
      c.rotate(tau / 8000);
      c.fillStyle = Math.random() > 0.5 ? "#fff1" : "#0002";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, 768);
      c.lineTo(0.76, 768);
      c.fill();
    }
    if (!id)
      for (let y = -768; y < 768; y += 21) {
        c.fillStyle = "#0003";
        c.fillRect(-768, y, 1536, 4);
        c.fillStyle = "#fff2";
        c.fillRect(-768, y + 4, 1536, 1);
      }
    if (id === 1)
      for (let i = 0; i < 40; i++) {
        c.beginPath();
        c.strokeStyle = "#fff3";
        c.arc(0, 0, 440 + i * 4, 0, tau);
        c.stroke();
      }
    if (id === 6 || id === 7) {
      for (let i = 0; i < 120; i++) {
        c.fillStyle = i % 2 ? "#fff4" : "#0005";
        c.fillRect(-2, -690, 4, i % 5 ? 170 : 230);
        c.rotate(tau / 120);
      }
    }
    if (id === 8 || id === 9) {
      c.lineWidth = 4;
      for (let y = -790; y < 790; y += 36) {
        c.beginPath();
        for (let x = -768; x <= 768; x += 8)
          c.lineTo(x, y + 16 * Math.sin(x / 52));
        c.strokeStyle = "#0004";
        c.stroke();
        c.translate(0, 5);
        c.strokeStyle = "#fff2";
        c.stroke();
        c.translate(0, -5);
      }
    }
    const shade = c.createRadialGradient(0, 0, 610, 0, 0, 768);
    shade.addColorStop(0, "#0000");
    shade.addColorStop(1, "#000c");
    c.fillStyle = shade;
    c.fillRect(-768, -768, 1536, 1536);
    if (id === 3) {
      for (let i = -768; i < 768; i += 32) {
        c.fillStyle = "#0005";
        c.fillRect(i, -768, 4, 1536);
        c.fillRect(-768, i, 1536, 4);
        c.fillStyle = "#fff2";
        c.fillRect(i + 4, -768, 2, 1536);
        c.fillRect(-768, i + 4, 1536, 2);
      }
    }
    c.fillStyle = id === 4 ? "#17253c" : id === 2 ? "#231709" : "#ffffee";
    if (id === 4) {
      c.font = "88px Georgia";
      c.textAlign = "center";
      for (const numeral of [
        "XII",
        "I",
        "II",
        "",
        "IV",
        "V",
        "VI",
        "VII",
        "VIII",
        "IX",
        "X",
        "XI",
      ]) {
        c.fillText(numeral, 0, -547);
        c.rotate(tau / 12);
      }
    }
    c.textAlign = "center";
    c.font = "54px Georgia";
    c.fillText("V E L O R A", 0, -307);
    c.font = "bold 76px Georgia";
    c.fillText("V", 0, -388);
    c.font = "28px Arial";
    c.fillText("A U T O M A T I C", 0, 326);
    c.font = "23px Arial";
    c.fillText(depth + " M", 0, 373);
    if (id === 5) c.fillStyle = "#ff4936";
    for (let i = 0; i < 60; i++) {
      c.fillRect(-2, -743, i % 5 ? 4 : 9, i % 5 ? 29 : 44);
      c.rotate(tau / 60);
    }
    c.fillStyle = "#161312";
    c.fillRect(455, -54, 140, 108);
    c.fillStyle = "#fcf5e9";
    c.fillRect(461, -48, 128, 96);
  });
}
const secondColor = [
  "#eeeae2",
  "#ff8229",
  "#552e18",
  "#ffda78",
  "#154ca1",
  "#ff3821",
  "#edcaff", "#ffcc26", "#ffd591", "#8ce1c5",
];
function angles(time) {
  const seconds = time.getSeconds(),
    minutes = time.getMinutes() + seconds / 60;
  return [
    (((time.getHours() % 12) + minutes / 60) * tau) / 12,
    (minutes * tau) / 60,
    (seconds * tau) / 60,
  ];
}
function build(id, depth, design = {}) {
  const root = new T.Group(),
    batches = new Map();
  const metal = (color, roughness = 0.21, metalness = 0.96) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const base = [
    0xe2e1df, 0x7e8993, 0xffbe82, 0xf4c16b, 0xf3f5ff, 0x414044,
    0xe3e0ed, 0x87929d, 0xffb19a, 0x34534c,
  ][id],
    steel = metal(design.metal || base),
    polish = metal(design.metal || base, 0.085),
    edge = metal(0xf3f1e9, 0.115),
    dark = metal(0x252528, 0.36),
    black = metal(0x090a0c, 0.42, 0.32),
    lume = new T.MeshBasicMaterial({ color: 0xfffce6 });
  const noise = texture(512, 512, (c) => {
    for (let y = 0; y < 512; y++) {
      c.fillStyle = `rgba(0,0,0,${Math.random() * 0.22})`;
      c.fillRect(0, y, 512, 1);
    }
  });
  steel.bumpMap = noise;
  steel.bumpScale = 0.035;
  // Long studio reflections and fine brushed grain on the case and links.
  for (const mat of [steel, polish, edge])
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
   vec2 p=vViewPosition.xy;
   float u=p.x*.92-p.y*.42+normal.x*1.9;
   float band=.65+.38*sin(u*3.4)+.18*cos(u*6.7);
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   outgoingLight*=max(.12,band+.38*smoothstep(.62,.99,sin(u*2.3+.4))) * (.88+.24*grain);
   vec3 reflected=reflect(vec3(0.,0.,-1.),normal);
   float strip=dot(reflected,normalize(vec3(.78,.48,.24)))+.055*p.x;
   outgoingLight+=vec3(.68,.69,.72)*pow(max(0.,1.-abs(strip-.42)),24.)*(1.-roughnessFactor);
   #include <opaque_fragment>`,
      );
    };
  let moving = null;
  const layers = {};
  function flush(name) {
    const group = (layers[name] ||= new T.Group());
    for (const [mat, list] of batches)
      group.add(new T.Mesh(mergeGeometries(list), mat));
    batches.clear();
    root.add(group);
  }
  function part(geo, mat, x, y, z, a = 0, rx = 0) {
    if (geo.index) geo = geo.toNonIndexed();
    geo.rotateZ(a);
    geo.translate(x, y, z);
    geo.rotateX(rx);
    if (moving) {
      moving.add(new T.Mesh(geo, mat));
      return;
    }
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push(geo);
  }
  function box(w, h, d, r, ...rest) {
    part(new RoundedBoxGeometry(w, h, d, 1, r), ...rest);
  }
  function disc(r, h, z, mat, x = 0, y = 0, n = 128, a = 0) {
    part(
      new T.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2),
      mat,
      x,
      y,
      z,
      a,
    );
  }
  function ring(r, z, d, mat) {
    part(new T.TorusGeometry(r, d, 10, 144), mat, 0, 0, z);
  }
  // Each link follows the tangent of the bracelet's curved return.
  const start = 0.655,
    count = 30,
    step = (tau - 2 * start) / count;
  function link(w, h, d, r, m, x, a, offset) {
    const y = 3.98 * Math.sin(a),
      z = 2.52 * Math.cos(a) - 2.52,
      tilt = -Math.atan2(2.52 * Math.sin(a), 3.98 * Math.cos(a));
    const geo = new RoundedBoxGeometry(w, h, d, 1, r);
    geo.translate(0, 0, offset);
    geo.rotateX(tilt);
    part(geo, m, x, y, z);
  }
  const strap = id === 8 ? metal(0x661e29, 0.64, 0.04)
    : id === 9 ? metal(0x103c33, 0.64, 0.04) : black;
  for (let j = 0; j < count; j++) {
    const a = start + step * (j + 0.5),
      w = 1.68 + 0.57 * Math.exp(-Math.min(j, count - j - 1) * 0.26),
      h = step * Math.hypot(3.98 * Math.cos(a), 2.52 * Math.sin(a));
    link(w * 0.96, h + 0.02, 0.22, 0.04, dark, 0, a, -0.09);
    if (design.band === 'rubber' || (!design.band && [2,5,8,9].includes(id))) {
      link(w, h + 0.022, 0.32, 0.046, strap, 0, a, 0);
      if (id === 5 || id === 9)
        for (const s of [-1, 1])
          link(w * 0.82, 0.052, 0.048, 0.016, dark, 0, a + s * 0.022, 0.16);
      continue;
    }
    for (const s of [-1, 1]) {
      link(
        w * 0.309,
        h - 0.009,
        0.33,
        0.052,
        id === 3 ? edge : steel,
        s * w * 0.345,
        a,
        0,
      );
      link(w * 0.064, h - 0.013, 0.35, 0.022, polish, s * w * 0.159, a, 0.009);
    }
    link(
      w * 0.244,
      h - 0.013,
      0.373,
      0.044,
      id === 1 || id === 6 ? dark : steel,
      0,
      a,
      0.012,
    );
  }
  for (const s of [-1, 1]) {
    box(2.49, 1.22, 0.59, 0.14, steel, 0, s * 1.89, -0.14, 0, -s * 0.18);
    for (const x of [-0.86, 0.86])
      box(0.58, 1.12, 0.38, 0.075, polish, x, s * 1.94, 0.015, 0, -s * 0.16);
  }
  flush("strap");
  // Fade just the bracelet during the travelling exploded view. The case
  // shares the same metals, so it needs its own opaque material instances.
  const band = layers.strap.children.map((mesh) => {
    const material = mesh.material.clone();
    material.onBeforeCompile = mesh.material.onBeforeCompile;
    return { mesh, original: mesh.material, material };
  });
  disc(2.12, 0.54, -0.13, steel);
  flush("case");
  disc(2.075, 0.07, -0.415, polish);
  disc(1.83, 0.14, -0.51, dark);
  disc(1.74, 0.16, -0.54, steel);
  ring(1.55, -0.625, 0.035, polish);
  disc(1.19, 0.03, -0.628, dark);
  ring(1.14, -0.65, 0.026, edge);
  for (let s of [-1, 1])
    box(0.12, 1.22, 0.06, 0.02, polish, s * 0.255, 0, -0.665, -s * 0.43);
  if(design.text){
    const engraving=texture(1024,256,c=>{
      c.font='500 112px Georgia';c.textAlign='center';c.fillStyle='#f6ddaf';
      c.fillText(design.text,512,166,970);
    });
    part(new T.PlaneGeometry(1.94,.485).rotateY(Math.PI),new T.MeshBasicMaterial({map:engraving,transparent:true}),0,-.83,-.71);
  }
  flush("back");
  const sides = [8, 12, 96, 10, 96, 8, 12, 8, 96, 10][id];
  function bezel(radius, z, depth, bevel, mat) {
    const shape = new T.Shape();
    for (let i = 0; i < sides; i++) {
      const a = ((i + 0.5) * tau) / sides,
        x = radius * Math.cos(a),
        y = radius * Math.sin(a);
      if (!i) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const hole = new T.Path();
    hole.absarc(0, 0, 1.73, 0, tau, true);
    shape.holes.push(hole);
    part(
      new T.ExtrudeGeometry(shape, {
        depth,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 3,
        curveSegments: 72,
      }),
      mat,
      0,
      0,
      z,
    );
  }
  bezel(2.17, 0.08, 0.16, 0.078, polish);
  bezel(2.12, 0.265, 0.115, 0.063, id === 1 ? dark : steel);
  ring(1.697, 0.398, 0.035, polish);
  ring(1.644, 0.346, 0.037, dark);
  ring(1.608, 0.337, 0.016, edge);
  if (!id || id === 5)
    for (let i = 0; i < 8; i++) {
      const a = (tau * (i + 0.5)) / 8,
        x = 1.942 * Math.cos(a),
        y = 1.942 * Math.sin(a);
      disc(0.097, 0.014, 0.444, dark, x, y, 6, a);
      disc(0.084, 0.015, 0.452, edge, x, y, 6, a);
      box(0.134, 0.018, 0.009, 0.003, black, x, y, 0.462, a);
    }
  flush("case");
  for (let i = 0; i < 13; i++)
    part(
      new T.CylinderGeometry(
        i % 2 ? 0.244 : 0.22,
        i % 2 ? 0.244 : 0.22,
        0.033,
        48,
      ).rotateZ(Math.PI / 2),
      i % 2 ? polish : steel,
      2.08 + i * 0.028,
      0,
      0,
    );
  for (let j = 0; j < 28; j++) {
    const a = (tau * j) / 28;
    box(
      0.31,
      0.022,
      0.022,
      0.004,
      j % 2 ? steel : dark,
      2.25,
      0.245 * Math.cos(a),
      0.245 * Math.sin(a),
    );
  }
  // Inlaid V on the end of the crown, visible during the close-up.
  part(new T.CylinderGeometry(.182,.182,.014,64).rotateZ(Math.PI/2),polish,2.441,0,0);
  part(new T.TorusGeometry(.177,.009,8,64).rotateY(Math.PI/2),dark,2.449,0,0);
  for (const side of [-1,1]) {
    box(.009,.241,.027,.004,dark,2.452,0,side*.052,0,side*.44);
    box(.009,.1,.021,.004,dark,2.452,.065,side*.022,0,side*.44);
  }
  flush("crown");
  layers.crown.position.z = -0.036;
  const face = dial(design.face ?? id, depth),
    dialMat = new T.MeshBasicMaterial({ map: face });
  disc(1.635, 0.026, 0.274, dialMat);
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    for (const offset of i === 0 ? [-0.077, 0.077] : [0]) {
      const point = (r) => [r * Math.sin(a) + offset, r * Math.cos(a)];
      if (id === 1 || id === 7 || id === 9) {
        disc(0.092, 0.045, 0.314, edge, ...point(1.345));
        disc(0.067, 0.047, 0.32, lume, ...point(1.345));
        continue;
      }
      const h = id === 4 ? 0.095 : i === 3 ? 0.17 : 0.3,
        r = 1.476 - h / 2;
      box(
        0.119,
        h,
        0.055,
        0.014,
        id === 2 || id === 4 ? black : id === 3 ? polish : edge,
        ...point(r),
        0.317,
        -a,
      );
      if (id === 4) box(0.043, 0.065, 0.01, 0.002, lume, ...point(r), 0.35, -a);
      else box(0.062, h - 0.052, 0.012, 0.004, lume, ...point(r), 0.35, -a);
    }
  }
  flush("dial");
  const pointer = design.color ? metal(design.color,.16,.6) : edge;
  function hand(a, h, w, z) {
    const x = Math.sin(a) * h * 0.45,
      y = Math.cos(a) * h * 0.45;
    box(w + 0.02, h, 0.02, 0.008, black, x, y, z, -a);
    box(w, h, 0.034, 0.012, pointer, x, y, z + 0.018, -a);
    box(w * 0.48, h * 0.72, 0.009, 0.003, lume, x, y, z + 0.04, -a);
  }
  const hands = [new T.Group(), new T.Group(), new T.Group()];
  moving = hands[0];
  hand(0, 1.03, 0.139, 0.365);
  moving = hands[1];
  hand(0, 1.4, 0.096, 0.421);
  moving = hands[2];
  box(
    0.024,
    1.9,
    0.016,
    0.005,
    new T.MeshBasicMaterial({ color: design.color || secondColor[id] }),
    0,
    0.5,
    0.49,
  );
  moving = null;
  let day;
  root.setTime = (time) => {
    hands.forEach((h) => (h.visible = !!time));
    if (!time) return;
    angles(time).forEach((a, i) => (hands[i].rotation.z = -a));
    if (day === time.getDate()) return;
    day = time.getDate();
    const c = face.image.getContext("2d");
    c.fillStyle = "#fcf5e9";
    c.fillRect(461, -48, 128, 96);
    c.fillStyle = "#111";
    c.font = "bold 70px Arial";
    c.fillText(String(day), 525, 26);
    face.needsUpdate = true;
  };
  disc(0.104, 0.13, 0.46, polish);
  disc(0.053, 0.03, 0.534, dark);
  flush("hands");
  layers.hands.add(...hands);
  const crystal = new T.MeshPhysicalMaterial({
    roughness: .09,
    clearcoat: 1,
    clearcoatRoughness: .06,
    color: 0xbfefff,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });
  disc(1.64, 0.06, 0.59, crystal);
  ring(1.64, 0.59, 0.018, edge);
  flush("glass");
  const brass = metal(0xeab96b, 0.28);
  disc(1.59, 0.13, -0.1, dark);
  ring(1.5, 0, 0.06, polish);
  flush('movement');
  const wheels=[];
  for (const [x, y, r] of [
    [-0.58, 0.35, 0.66],
    [0.58, 0.48, 0.43],
    [0.34, -0.58, 0.55],
    [-0.68, -0.72, 0.3],
  ]) {
    disc(r, 0.08, 0, brass, x, y);
    disc(r * 0.78, 0.08, 0.02, dark, x, y);
    for (let k = 0; k < 24; k++) {
      const a = (k * tau) / 24;
      box(
        0.115,
        0.055,
        0.07,
        0.008,
        brass,
        x + r * Math.cos(a),
        y + r * Math.sin(a),
        0,
        a,
      );
      if (k % 4 === 0)
        box(
          r,
          0.06,
          0.05,
          0.008,
          brass,
          x + r * 0.5 * Math.cos(a),
          y + r * 0.5 * Math.sin(a),
          0.07,
          a,
        );
    }
    disc(0.11, 0.12, 0.06, polish, x, y);
    const start=layers.movement.children.length;
    flush('movement');
    const wheel=new T.Group();
    wheel.position.set(x,y,0);
    for(const mesh of layers.movement.children.slice(start)){
      mesh.position.set(-x,-y,0);wheel.add(mesh);
    }
    layers.movement.add(wheel); wheels.push(wheel);
  }
  const spring=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:360},(_,i)=>{
    const r=.05+i*.0006;return new T.Vector3(r*Math.cos(i*.093),r*Math.sin(i*.093),.14);
  })),new T.LineBasicMaterial({color:0xffedc8}));
  wheels[3].add(spring);
  root.work = ({phase, charge, cut, back})=>{
    wheels.forEach((wheel,i)=>wheel.rotation.z=i===3?Math.sin(phase*12)*1.1:phase*[1,-1,1][i]);
    spring.scale.setScalar(1-charge*.4);
    if(back || cut) layers.strap.visible=false;
    if(cut){
      for(const name of ['case','dial','hands','crown','back','glass']) layers[name].visible=false;
      layers.movement.visible=true;
    }
  };
  root.configure = (spread, night, winding, ride) => {
    for(const name of ['case','dial','hands','crown','back']) layers[name].visible=true;
    layers.crown.rotation.x = winding;
    layers.strap.visible = spread < 0.4;
    for (const { mesh, original, material } of band) {
      material.transparent = true;
      material.opacity = 1 - Math.min(1, spread / 0.4);
      mesh.material = ride && spread > 0 ? material : original;
    }
    layers.movement.visible = spread > 0.01;
    layers.glass.visible = spread > 0.01 || !!ride?.lamp || !!ride?.flight;
    layers.back.position.z = -2.85 * spread;
    layers.movement.position.z = -1.6 * spread;
    layers.dial.position.z = 1.28 * spread;
    layers.hands.position.z = 2.55 * spread;
    layers.glass.position.z = 3.75 * spread;
    dialMat.color.setScalar(1 - 0.96 * night);
    lume.color.setHex(0xfffce6).lerp(new T.Color(0x73ffdc), night);
  };
  root.position.z = 2.26;
  return root;
}
import { passage } from './passage.js';
export function viewer(canvas, collection) {
  const context = canvas.getContext('webgl2', {antialias:true,alpha:true});
  if (!context) throw new Error('WebGL 2 unavailable, using image previews');
  const renderer = new T.WebGLRenderer({
      canvas,
      context,
      antialias: true,
      alpha: true,
    }),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 60);
  camera.position.z = 20;
  scene.environment = studio();
  scene.environmentIntensity = 1.32;
  const key = new T.DirectionalLight(0xfffaff, 2.1);
  key.position.set(-5, 7, 4);
  scene.add(key);
  const pivot = new T.Group(),
    axis = new T.Group();
  scene.add(axis);
  axis.add(pivot);
  axis.rotation.z = -0.425;
  axis.rotation.x = 0.19;
  const models = [];
  let size = 0, height = 0;
  // Keep the outgoing watch in one GPU texture while both models turn in sync.
  const previous = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  const overlay = new T.Scene();
  const blend = new T.ShaderMaterial({
    uniforms: { outgoing: { value: previous.texture } },
    vertexShader: `varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `uniform sampler2D outgoing; varying vec2 coord;
      void main(){gl_FragColor=texture2D(outgoing,coord);
      #include <colorspace_fragment>
      }`,
    depthWrite: false,
    depthTest: false,
    transparent: true,
    blending: T.CustomBlending,
    blendSrc: T.ConstantAlphaFactor,
    blendDst: T.OneMinusConstantAlphaFactor,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), blend);
  quad.frustumCulled = false;
  overlay.add(quad);
  const warmup = new T.WebGLRenderTarget(16, 16);
  let fly;
  function select(index, time) {
    if (!models[index]) {
      models[index] = build(index, collection[index][3]);
      pivot.add(models[index]);
    }
    models.forEach((m, i) => (m.visible = i === index));
    models[index].setTime(time);
  }
  function render(
    index,
    angle,
    time,
    incoming = index,
    mix = 0,
    {
      yaw = 0,
      pitch = 0,
      zoom = 0,
      spread = 0,
      night = 0,
      focusX = 0,
      focusY = 0,
      magnify = 0,
      pins,
      winding = 0,
      ride,
    } = {},
  ) {
    const ratio = ride?.exporting ? 1 : render.economy ? .85 : Math.min(2, Math.max(1.3, devicePixelRatio), 2350 / Math.max(innerWidth, innerHeight));
    const px = ride ? Math.round(ride.w * ratio) : Math.min(
      1750,
      Math.round(
        canvas.clientWidth *
          Math.max(1.5, devicePixelRatio) *
          (zoom > 0 ? 1.93 : 1),
      ),
    );
    const py = ride ? Math.round(ride.h * ratio) : px;
    if (px !== size || py !== height) {
      size = px;
      height = py;
      renderer.setSize(size, height, false);
    }
    camera.left = camera.bottom = -5;
    camera.right = camera.top = 5;
    camera.position.set(0, 0, 20);
    pivot.rotation.y = angle + yaw - 0.36 * (1 - zoom) + spread * 1.04;
    pivot.position.set(-focusX - 2.26 * Math.sin(1.04 * spread), -focusY, 0);
    camera.zoom = 1 + magnify - spread * 0.47;
    scene.environmentIntensity = 1.32 * (1 - 0.97 * night);
    scene.environmentRotation.set(0,yaw * 0.55 + pitch * 0.3,0);
    key.intensity = 2.1 * (1 - 0.95 * night);
    axis.rotation.x = 0.19 * (1 - zoom) + pitch;
    axis.rotation.z = -0.425 * (1 - zoom) + spread * 0.26;
    if (ride) {
      // Place the chosen point of the rotating model at a screen-space anchor.
      const { w, h, x, y, unit, roll, focus } = ride;
      axis.rotation.set(pitch, 0, roll);
      pivot.rotation.y = yaw;
      pivot.position.set(0, 0, 0);
      const origin = pivot.localToWorld(new T.Vector3(focus, 0, 2.26));
      camera.zoom = 1;
      camera.right = w / (2 * unit);
      camera.left = -camera.right;
      camera.top = h / (2 * unit);
      camera.bottom = -camera.top;
      camera.position.set(origin.x + (w / 2 - x) / unit, origin.y + (y - h / 2) / unit, 20);
    }
    camera.updateProjectionMatrix();
    key.position.set(-5 + 2.5 * Math.sin(pivot.rotation.y), 7 + pitch * 4, 4);
    if(ride?.lamp){
      const [x,y]=ride.lamp;
      key.position.set(10*x,10*y,4);key.intensity=4;
      scene.environmentRotation.y+=x*2;
      scene.environmentRotation.x=y*1.4;
    }
    const overlap = mix > 0 && mix < 1 && incoming !== index;
    if (overlap) {
      previous.setSize(size, size);
      select(index, time);
      models[index].configure(spread, night, winding);
      renderer.setRenderTarget(previous);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    }
    if(custom)custom.visible=!!ride?.custom;
    let active;
    if(ride?.custom){
      models.forEach(m=>m.visible=false);
      active=custom;active.setTime(time);
    }else{
      select(mix > 0 ? incoming : index, time);
      active = models[mix > 0 ? incoming : index];
    }
    active.configure(spread, night, winding, ride);
    if(ride?.work)active.work(ride.work);
    const flight = ride?.flight;
    if (flight?.opacity > 0) {
      fly ??= passage(scene.environment);
      if (flight.opacity < 1) {
        previous.setSize(size,height);
        renderer.setRenderTarget(previous);
        renderer.render(scene,camera);
        renderer.setRenderTarget(null);
      }
      fly(renderer,size/height,flight.progress,flight.time);
      if (flight.opacity < 1) {
        blend.blendAlpha = 1-flight.opacity;
        renderer.autoClear = false;
        renderer.render(overlay,camera);
        renderer.autoClear = true;
      }
    } else renderer.render(scene, camera);
    if (ride) {
      return (x, y, z) => {
        const v = active.localToWorld(new T.Vector3(x, y, z)).project(camera);
        return [(v.x + 1) * ride.w / 2, (1 - v.y) * ride.h / 2];
      };
    }
    if (pins?.length) {
      const rect = canvas.getBoundingClientRect();
      for (const { button, xyz } of pins) {
        const v = active.localToWorld(new T.Vector3(...xyz)).project(camera);
        button.style.left = rect.left + ((v.x + 1) * rect.width) / 2 + "px";
        button.style.top = rect.top + ((1 - v.y) * rect.height) / 2 + "px";
      }
    }
    if (overlap) {
      blend.blendAlpha = 1 - mix;
      renderer.autoClear = false;
      renderer.render(overlay, camera);
      renderer.autoClear = true;
    }
  }
  let custom;
  render.design=(index,options)=>{
    if(custom){
      pivot.remove(custom);
      custom.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.bumpMap?.dispose();o.material?.dispose()});
    }
    custom=build(index,collection[index][3],options);pivot.add(custom);
  };
  render.portrait = (index) => {
    render(index, 0, new Date(), index, 0, { zoom: 1 });
    return canvas.toDataURL();
  };
  render.prepare = (index) => {
    if (models[index]) return;
    select(index, new Date());
    renderer.setRenderTarget(warmup);
    renderer.render(scene, camera);
    renderer.render(overlay, camera);
    renderer.setRenderTarget(null);
  };
  return render;
}
// Project the live dial onto the same resting pose on devices without WebGL.
export function fallback(stage, collection) {
  const layer = document.createElement("canvas");
  layer.width = layer.height = 960;
  stage.append(layer);
  const c = layer.getContext("2d");
  const pose = new T.Matrix4()
    .makeRotationFromEuler(new T.Euler(0.19, 0, -0.425))
    .multiply(new T.Matrix4().makeRotationY(-0.36)).elements;
  const images = collection.map((_, i) => {
    const pic = new Image();
    pic.src = photo(i);
    return pic;
  });
  let current;
  function paint(index, time) {
    const image = images[index];
    current = index;
    if (!image.complete) {
      image.onload = () => {
        if (current === index) paint(index, new Date());
      };
      return;
    }
    c.clearRect(0, 0, 960, 960);
    c.drawImage(image, 0, 0, 960, 960);
    c.save();
    c.translate(480, 480);
    c.scale(96, 96);
    function plane(z) {
      c.transform(
        pose[0],
        -pose[1],
        -pose[4],
        pose[5],
        pose[8] * z,
        -pose[9] * z,
      );
    }
    c.save();
    plane(2.547);
    c.fillStyle = "#111";
    c.font = "bold 0.15px Arial";
    c.textAlign = "center";
    c.fillText(String(time.getDate()), 1.118, 0.055);
    c.restore();
    angles(time).forEach((a, i) => {
      c.save();
      plane(2.625 + i * 0.06);
      c.rotate(a);
      const length = [0.98, 1.33, 1.45][i];
      c.strokeStyle = i === 2 ? secondColor[index] : "#252525";
      c.lineWidth = [0.15, 0.11, 0.024][i];
      c.beginPath();
      c.moveTo(0, i === 2 ? 0.45 : 0);
      c.lineTo(0, -length);
      c.stroke();
      if (i !== 2) {
        c.strokeStyle = "#fffae8";
        c.lineWidth *= 0.7;
        c.stroke();
      }
      c.restore();
    });
    c.restore();
  }
  return (
    index,
    angle,
    time,
    incoming = index,
    mix = 0,
    { yaw = 0, pitch = 0, zoom = 0, ride } = {},
  ) => {
    paint(mix >= 0.5 ? incoming : index, time);
    if (ride) {
      const { unit, x, y, focus } = ride;
      const project = (u, v, z) => [
        x + unit * (pose[0] * (u - focus) + pose[4] * v + pose[8] * z),
        y - unit * (pose[1] * (u - focus) + pose[5] * v + pose[9] * z),
      ];
      const [cx, cy] = project(0, 0, -2.26);
      layer.style.width = layer.style.height = `${10 * unit}px`;
      layer.style.transform = `translate(${cx - 5 * unit}px,${cy - 5 * unit}px)`;
      layer.style.opacity = 1;
      return project;
    }
    layer.style.width = layer.style.height = '';
    layer.style.opacity = 1 - Math.sin(mix * Math.PI);
    layer.style.transform = `perspective(1600px) translateX(${zoom * 7}%) rotateZ(${zoom * 0.425}rad) rotateX(${pitch}rad) rotateY(${angle + yaw}rad)`;
  };
}
