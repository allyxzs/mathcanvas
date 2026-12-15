import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
const root = document.querySelector<HTMLElement>("#view")!;
const r = new T.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
r.setPixelRatio(Math.min(devicePixelRatio, 2));
root.append(r.domElement);
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-6, 6, 6, -6, 0.01, 100);
const ctrl = new OrbitControls(cam, r.domElement);
cam.position.set(8, 7, 12);
ctrl.update();
ctrl.saveState();
ctrl.enablePan = false;
ctrl.minZoom = 0.3;
ctrl.maxZoom = 6;
function render() {
  r.render(scene, cam);
}
ctrl.addEventListener("change", render);
new ResizeObserver(() => {
  const { clientWidth: w, clientHeight: h } = root;
  r.setSize(w, h, false);
  cam.top = Math.max(5.8, (7 * h) / w);
  cam.bottom = -cam.top;
  cam.right = (cam.top * w) / h;
  cam.left = -cam.right;
  cam.updateProjectionMatrix();
  render();
}).observe(root);
const grid = new T.GridHelper(12, 24, 0xaeb9d4, 0xdfe4f1);
grid.position.y = -2.25;
scene.add(grid);
function line(points: T.Vector3[], color: number, parent: T.Object3D = scene) {
  const l = new T.Line(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({ color }),
  );
  parent.add(l);
  return l;
}
for (const [name, end] of [
  ["x", [6, 0, 0]],
  ["y", [0, 0, -6]],
  ["z", [0, 4, 0]],
] as const) {
  const v = new T.Vector3(...end);
  line([v.clone().negate(), v], 0x909ab6);
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.font = "italic bold 48px Georgia";
  ctx.fillStyle = "#394060";
  ctx.fillText(name, 17, 46);
  const sp = new T.Sprite(
    new T.SpriteMaterial({ map: new T.CanvasTexture(c) }),
  );
  sp.position.copy(v).multiplyScalar(1.06);
  sp.scale.setScalar(0.48);
  scene.add(sp);
}
const data = new T.Group();
scene.add(data);
let mesh: T.Mesh | undefined,
  mode = 0;
const V = T.Vector3;
export function plot(
  m: number,
  fn: (x: number, y: number, n?: number) => number,
  N: number,
  cut: number,
) {
  mode = m;
  for (const o of [...data.children] as any[]) {
    o.material.dispose();
    o.geometry.dispose();
    data.remove(o);
  }
  mesh = undefined;
  if (m === 2) {
    let sum = 0;
    const points = [];
    for (let i = 1; i <= N; i++) {
      sum += fn(0, 0, i);
      if (!isFinite(sum)) throw Error();
      points.push(new V(-4 + (8 * (i - 1)) / (N - 1), sum, 0));
    }
    line(points, 0x5146ed, data);
    data.add(
      new T.Points(
        new T.BufferGeometry().setFromPoints(points),
        new T.PointsMaterial({ color: 0x5146ed, size: 7 }),
      ),
    );
    render();
    return sum;
  }
  const pos: number[] = [],
    colors: number[] = [],
    indices: number[] = [],
    lines: number[] = [],
    edge: T.Vector3[] = [];
  const K = 96,
    palette = [0x5234bc, 0x7550fc, 0x476bff, 0x21c8ef, 0x68f8db].map(
      (c) => new T.Color(c),
    );
  for (let i = 0; i <= K; i++) {
    const x = -4 + ((cut + 4) * i) / K;
    for (let j = 0; j <= K; j++) {
      const y = -4 + (8 * j) / K,
        t = (2 * Math.PI * j) / K,
        f = fn(x, y),
        z = m === 1 ? Math.abs(f) * Math.sin(t) : f;
      const p = new V(x, z, m === 1 ? Math.abs(f) * Math.cos(t) : -y);
      const a = i * (K + 1) + j,
        b = a - K - 1;
      pos.push(...p.toArray());
      if (!isFinite(z) || Math.abs(z) > 100) {
        pos[a * 3 + 1] = NaN;
        colors.push(0, 0, 0);
        continue;
      }
      if (i === K && cut < 4) edge.push(p);
      const u = Math.max(0, Math.min(3.999, 2 + z * 0.95)),
        k = Math.floor(u);
      colors.push(
        ...palette[k]
          .clone()
          .lerp(palette[k + 1], u - k)
          .toArray(),
      );
      if (i && j && [a - 1, b, b - 1].every((q) => isFinite(pos[3 * q + 1]))) {
        indices.push(a, b, b - 1, a, b - 1, a - 1);
        if (i % 2 === 0) lines.push(a, a - 1);
        if (j % 2 === 0) lines.push(a, b);
      }
    }
  }
  if (!indices.length) {
    render();
    throw Error();
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      pos.map((x) => (isFinite(x) ? x : 0)),
      3,
    ),
  );
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  );
  data.add(mesh);
  const wire = new T.BufferGeometry();
  wire.setAttribute("position", geo.getAttribute("position"));
  wire.setIndex(lines);
  data.add(
    new T.LineSegments(
      wire,
      new T.LineBasicMaterial({
        color: 0x162985,
        transparent: true,
        opacity: 0.52,
      }),
    ),
  );
  if (m === 1) {
    for (const x of [-4, cut]) {
      const radius = Math.abs(fn(x, 0));
      if (!isFinite(radius)) continue;
      const disk = new T.Mesh(
        new T.CircleGeometry(radius, K),
        new T.MeshBasicMaterial({
          color: x === cut && cut < 4 ? 0xffac67 : 0x6864fc,
          side: T.DoubleSide,
        }),
      );
      disk.rotation.y = Math.PI / 2;
      disk.position.x = x;
      data.add(disk);
    }
  }
  if (edge.length) line(edge, 0xff4824, data);
  render();
  return 0;
}
const id = (s: string) => document.getElementById(s)!;
const out = id("coords");
root.onpointerleave = () => (out.textContent = "");
root.onpointermove = (e) => {
  out.textContent = "";
  if (!mesh || e.buttons) return;
  const ray = new T.Raycaster();
  ray.setFromCamera(
    new T.Vector2(
      (e.offsetX / root.clientWidth) * 2 - 1,
      1 - (e.offsetY / root.clientHeight) * 2,
    ),
    cam,
  );
  const hit = ray.intersectObject(mesh)[0];
  if (hit) {
    const { x, y, z } = hit.point;
    out.style.left = Math.min(e.offsetX + 12, root.clientWidth - 220) + "px";
    out.style.top = e.offsetY + "px";
    out.textContent =
      "x " + x.toFixed(2) + "  y " + (-z).toFixed(2) + "  z " + y.toFixed(2);
  }
};
id("reset").onclick = () => ctrl.reset();
for (const [button, factor] of [
  ["plus", 1.2],
  ["minus", 1 / 1.2],
] as const)
  id(button).onclick = () => {
    cam.zoom = T.MathUtils.clamp(cam.zoom * factor, 0.3, 6);
    cam.updateProjectionMatrix();
    render();
  };
id("spin").onclick = () => {
  ctrl.autoRotate = !ctrl.autoRotate;
  id("spin").setAttribute("aria-pressed", String(ctrl.autoRotate));
  r.setAnimationLoop(ctrl.autoRotate ? () => ctrl.update() : null);
};
function expand() {
  root.parentElement!.classList.toggle("big");
}
id("full").onclick = expand;
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") root.parentElement!.classList.remove("big");
});
id("export").onclick = () => {
  const c = document.createElement("canvas");
  c.width = r.domElement.width;
  c.height = r.domElement.height;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(r.domElement, 0, 0);
  const a = document.createElement("a");
  a.download = "MathCanvas.png";
  a.href = c.toDataURL();
  a.click();
};
