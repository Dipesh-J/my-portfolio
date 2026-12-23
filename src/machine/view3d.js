import {
  BackSide, BoxGeometry, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight,
  InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, Path,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Scene, ShaderMaterial, ShadowMaterial, Shape, SphereGeometry,
  TorusGeometry, TubeGeometry, Curve, Vector3, WebGLRenderer,
} from "three";
import { NOTCHES } from "./track";

const MAX = 110;
const TONES = { idle: new Color("#ffffff"), job: new Color("#0a24ff"), person: new Color("#f01c00") };
const flip = p => new Vector3(p.x, -p.y, p.z);

class Points extends Curve {
  constructor(list) { super(); this.list = list; }
  getPoint(t, out = new Vector3()) {
    const f = t * (this.list.length - 1), i = Math.min(this.list.length - 2, Math.floor(f));
    return out.lerpVectors(this.list[i], this.list[i + 1], f - i);
  }
}

/** A photo-studio environment: a few soft boxes, so steel and paint have something to reflect. */
function studio(renderer, bounce) {
  const scene = new Scene();
  // Dark corners between bright boxes are what make steel look like steel.
  const room = new Mesh(new SphereGeometry(30, 24, 16), new MeshBasicMaterial({ side: BackSide, vertexColors: true }));
  const spots = room.geometry.attributes.position, tint = [], c = new Color();
  for (let i = 0; i < spots.count; i++) {
    const y = spots.getY(i) / 30, back = spots.getZ(i) < -6;
    c.set(y > 0.25 ? "#f7f3ea" : y > -0.12 ? "#4a4438" : "#1d160a");
    if (back) c.lerp(new Color(bounce), 0.6);
    tint.push(c.r, c.g, c.b);
  }
  room.geometry.setAttribute("color", new Float32BufferAttribute(tint, 3));
  scene.add(room);
  const light = (w, h, x, y, z, power, color = "#ffffff") => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); scene.add(m);
  };
  light(8, 4, 4, 9, 5, 7);
  light(1.6, 9, -9, 3, 5, 6);
  light(1.2, 6, 9, 1, 5, 3);
  light(7, 1.1, -1, 3, 10, 5);
  light(10, 4, 0, -8, 1, 0.9, bounce);
  const pmrem = new PMREMGenerator(renderer);
  const map = pmrem.fromScene(scene, 0.015).texture;
  pmrem.dispose();
  return map;
}

/** A renderer whose wall plane (z = 0) matches the page pixel for pixel and catches shadows. */
export function createStage(canvas, { width, height, left = 0, bounce, shade, strength, ratio = 2, glow = 0.8, sunlight = 2.2 }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
  renderer.setSize(width, height, false);
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  scene.environment = studio(renderer, bounce);
  scene.environmentIntensity = glow;

  const wall = new Mesh(new PlaneGeometry(width, height), new ShadowMaterial({ color: shade, opacity: strength }));
  wall.position.set(width / 2, -height / 2, 0);
  wall.receiveShadow = true;
  const cx = (left + width) / 2, cy = -height / 2;
  const sun = new DirectionalLight("#fffaf0", sunlight);
  sun.position.set(cx + 360, cy + 560, 760);
  sun.target.position.set(cx, cy, 0);
  sun.castShadow = true;
  const reach = Math.max(width - left, height) / 2 + 60;
  Object.assign(sun.shadow.camera, { left: -(width - left) / 2 - 90, right: (width - left) / 2 + 90, top: reach, bottom: -reach, near: 100, far: 2600 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 2.6;
  sun.shadow.normalBias = 0.6;
  scene.add(wall, sun, sun.target, new HemisphereLight("#ffffff", bounce, 0.35));

  // The eye can move anywhere, but the wall always lines up with the page.
  const camera = new PerspectiveCamera();
  function look(x, y, z) {
    const near = 200, k = near / z;
    camera.projectionMatrix.makePerspective(-x * k, (width - x) * k, y * k, (y - height) * k, near, 5000);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.position.set(x, -y, z);
    camera.updateMatrixWorld();
  }
  function dispose() {
    scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); });
    scene.environment.dispose();
    renderer.dispose();
  }
  return { renderer, scene, look, dispose, render: () => renderer.render(scene, camera) };
}

export const steelBall = () => new MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: 0.05 });
export const glossBall = () => new MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.85 });

export function createView(canvas, track, { width, height }) {
  const stage = createStage(canvas, {
    width, height, left: Math.max(0, track.segments.tube.points[0].x - 260 * track.u),
    bounce: "#ffc21a", shade: "#4a2a00", strength: 0.34,
  });
  const { renderer, scene } = stage;

  const { u, r, wheel, bars, trays, segments } = track;
  const steel = new MeshStandardMaterial({ color: "#f3f5f8", metalness: 1, roughness: 0.16 });
  const ink = new MeshPhysicalMaterial({ color: "#17140c", roughness: 0.35, clearcoat: 0.6 });
  const white = new MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.38, clearcoat: 0.5 });
  const paint = new MeshPhysicalMaterial({ color: "#ffb300", roughness: 0.4, clearcoat: 0.7 });
  // Clear in the middle and bright at the edges, the way a glass tube looks from the side.
  const glass = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    vertexShader: "varying vec3 n; varying vec3 v; void main(){ vec4 p = modelMatrix * vec4(position, 1.); n = normalize(mat3(modelMatrix) * normal); v = normalize(cameraPosition - p.xyz); gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: "varying vec3 n; varying vec3 v; void main(){ vec3 m = normalize(n); if (dot(m, v) < 0.) m = -m; float edge = 1. - dot(m, v); float shine = smoothstep(.9, .99, dot(m, normalize(vec3(-.62, .1, .78)))) * .75 + smoothstep(.96, .995, dot(m, normalize(vec3(.7, .1, .7)))) * .4; gl_FragColor = vec4(1., .99, .95, clamp(.07 + pow(edge, 3.) * .75 + shine, 0., .9)); }",
  });

  const add = (geometry, material, { cast = true, at, parent = scene } = {}) => {
    const m = new Mesh(geometry, material);
    m.castShadow = cast; m.receiveShadow = material !== glass;
    if (at) m.position.copy(at);
    parent.add(m);
    return m;
  };
  const helper = new Object3D();
  const many = (geometry, material, list) => {
    const mesh = new InstancedMesh(geometry, material, list.length);
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };
  /** Matrix for a unit cylinder stretched between two points. */
  const between = (a, b, thick) => {
    const d = new Vector3().subVectors(b, a);
    return new Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize()), new Vector3(thick, d.length(), thick));
  };
  const rod = new CylinderGeometry(1, 1, 1, 10);

  // Rails, cross ties and the pins that hold them to the page.
  const wire = Math.max(1.5, 2.5 * u), half = r * 0.66, drop = Math.sqrt((r + wire) ** 2 - half ** 2);
  const ties = [], pins = [], plates = [];
  const pin = p => {
    pins.push(between(p, new Vector3(p.x, p.y, 0), wire * 0.95));
    plates.push(new Matrix4().compose(new Vector3(p.x, p.y, 2 * u), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(0, 0, 1)), new Vector3(7 * u, 4 * u, 7 * u)));
  };
  function rails(seg, { from = 0, to = seg.length, pinEvery = 118 * u } = {}) {
    const a = [], b = [];
    let tie = 0, support = 30 * u;
    seg.points.forEach((p, i) => {
      if (seg.at[i] < from || seg.at[i] > to) return;
      const c = flip(p), up = new Vector3(seg.ups[i].x, -seg.ups[i].y, seg.ups[i].z);
      const q = flip(seg.points[Math.min(i + 1, seg.points.length - 1)]), o = flip(seg.points[Math.max(0, i - 1)]);
      const side = new Vector3().crossVectors(q.sub(o).normalize(), up).normalize();
      const base = c.addScaledVector(up, -drop);
      a.push(base.clone().addScaledVector(side, half));
      b.push(base.clone().addScaledVector(side, -half));
      const s = seg.at[i];
      if (s >= tie) { ties.push(between(a[a.length - 1], b[b.length - 1], wire * 0.62)); tie = s + 19 * u; }
      const inLoop = seg.loop && s > seg.loop.from + 10 * u && s < seg.loop.to - 10 * u;
      if (s >= support && !inLoop) { pin(base.clone().addScaledVector(up, -1)); support = s + pinEvery; }
    });
    [a, b].forEach(line => add(new TubeGeometry(new Points(line), line.length, wire, 9), steel));
  }
  rails(segments.first);
  rails(segments.second, { to: segments.second.length - 8 * u });
  rails(segments.third, { from: 10 * u, to: segments.third.length - 2 });
  rails(segments.last, { from: 6 * u, to: segments.last.length - 14 * u });
  rails(segments.reject, { to: segments.reject.length * 0.17, pinEvery: 40 * u });

  // Glass lifts: one carries jobs up, one drops the ones that need a person.
  function pipe(seg, from, to, collars) {
    const line = seg.points.filter((_, i) => seg.at[i] >= from && seg.at[i] <= to).map(flip);
    const shell = add(new TubeGeometry(new Points(line), Math.min(160, line.length), r * 1.32, 28), glass, { cast: false });
    shell.renderOrder = 3;
    for (const t of collars) {
      const i = Math.round((line.length - 1) * t);
      const ring = add(new TorusGeometry(r * 1.4, wire * 1.15, 10, 36), steel, { at: line[i] });
      const dir = new Vector3().subVectors(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)]).normalize();
      ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), dir);
      if (t > 0 && t < 0.92) pin(line[i].clone().add(new Vector3(0, 0, -r * 1.4)));
    }
  }
  pipe(segments.tube, 0, segments.tube.length, [0.02, 0.24, 0.47, 0.7, 0.875, 1]);
  pipe(segments.reject, segments.reject.length * 0.2, segments.reject.length, [0, 0.33, 0.66, 1]);
  const base = add(new CylinderGeometry(r * 2, r * 2.3, r * 2.2, 40), ink, { at: flip(segments.tube.points[0]).add(new Vector3(0, -r * 0.9, 0)) });
  base.receiveShadow = true;

  // Scanner: marbles pass through the ring and it shows the answer.
  const scanner = new MeshStandardMaterial({ color: "#17140c", roughness: 0.3, emissive: "#000000" });
  const ring = add(new TorusGeometry(r * 2.15, 5.2 * u, 16, 48), scanner, { at: flip(track.scanner) });
  ring.rotation.y = Math.PI / 2 - 0.35;
  pin(flip(track.scanner).add(new Vector3(0, r * 2.15, 0)));

  // The wheel, cut from one plate with a notch for each marble.
  const plate = new Shape();
  const notch = r * 1.14, rim = wheel.r + r * 0.42;
  const bite = Math.acos((wheel.r ** 2 + rim ** 2 - notch ** 2) / (2 * wheel.r * rim));
  for (let k = 0; k < NOTCHES; k++) {
    const a = k * Math.PI * 2 / NOTCHES, next = a + Math.PI * 2 / NOTCHES;
    const at = angle => [Math.cos(angle) * rim, Math.sin(angle) * rim];
    if (!k) plate.moveTo(...at(a - bite));
    const cx = Math.cos(a) * wheel.r, cy = Math.sin(a) * wheel.r;
    const [sx, sy] = at(a - bite), [ex, ey] = at(a + bite);
    plate.absarc(cx, cy, notch, Math.atan2(sy - cy, sx - cx), Math.atan2(ey - cy, ex - cx), true);
    plate.absarc(0, 0, rim, a + bite, next - bite, false);
  }
  for (let k = 0; k < 5; k++) {
    const hole = new Path(), a = (k + 0.5) * Math.PI * 2 / 5;
    hole.absarc(Math.cos(a) * wheel.r * 0.46, Math.sin(a) * wheel.r * 0.46, wheel.r * 0.19, 0, Math.PI * 2, true);
    plate.holes.push(hole);
  }
  const disc = new Group();
  disc.position.set(wheel.x, -wheel.y, wheel.z);
  scene.add(disc);
  const body = add(new ExtrudeGeometry(plate, { depth: 13 * u, bevelSize: 2 * u, bevelThickness: 2 * u, bevelSegments: 4, curveSegments: 20 }), white, { parent: disc });
  body.position.z = -8 * u;
  const hub = add(new CylinderGeometry(15 * u, 15 * u, 34 * u, 40), ink, { parent: disc });
  hub.rotation.x = Math.PI / 2;
  const cap = add(new CylinderGeometry(6 * u, 6 * u, 40 * u, 24), steel, { parent: disc });
  cap.rotation.x = Math.PI / 2;
  pins.push(between(new Vector3(wheel.x, -wheel.y, wheel.z), new Vector3(wheel.x, -wheel.y, 0), 7 * u));
  for (const z of [-half, half]) {
    const arc = [];
    for (let a = 1.62; a <= 4.55; a += 0.06) arc.push(new Vector3(wheel.x + Math.cos(a) * (wheel.r + r + wire * 1.6), -wheel.y - Math.sin(a) * (wheel.r + r + wire * 1.6), wheel.z + z));
    add(new TubeGeometry(new Points(arc), 90, wire, 9), steel);
    if (z < 0) [6, 24, 42].forEach(i => pin(arc[i]));
  }

  // Approval gate.
  const gate = new Group();
  gate.position.copy(flip(track.gateAt)).add(new Vector3(r * 1.25, r * 3.3, 0));
  scene.add(gate);
  const arm = add(new CapsuleGeometry(3.6 * u, r * 4, 6, 14), ink, { parent: gate });
  arm.position.y = -r * 2;
  add(new SphereGeometry(8.5 * u, 28, 20), paint, { parent: gate });
  const post = add(rod, steel);
  post.applyMatrix4(between(gate.position.clone(), new Vector3(gate.position.x, gate.position.y, 0), wire * 0.95));

  // Chime bars.
  const chimes = bars.map((b, i) => {
    const bar = add(new CapsuleGeometry(8 * u, (88 - i * 9) * u, 8, 24), white.clone(), { at: flip(b).add(new Vector3(0, -r - 8 * u, 0)) });
    bar.rotation.x = Math.PI / 2;
    bar.userData.y = bar.position.y;
    pin(bar.position.clone().add(new Vector3(0, -4 * u, -18 * u)));
    return bar;
  });

  // Trays with a glass front.
  for (const [name, t] of Object.entries(trays)) {
    const w = t.right - t.left, d = r * 2.7, h = t.floor - t.top, cx = (t.left + t.right) / 2, th = 5 * u;
    const mat = name === "person" ? white : ink;
    add(new BoxGeometry(w + th * 2, th, d), mat, { at: new Vector3(cx, -t.floor - th / 2, t.z) });
    for (const side of [t.left - th / 2, t.right + th / 2]) add(new BoxGeometry(th, h, d), mat, { at: new Vector3(side, -(t.floor + t.top) / 2, t.z) });
    const front = add(new BoxGeometry(w, h * 0.8, 1.5 * u), glass, { cast: false, at: new Vector3(cx, -t.floor + h * 0.4, t.z + d / 2) });
    front.renderOrder = 4;
    pins.push(between(new Vector3(t.left + 12 * u, -t.floor, t.z), new Vector3(t.left + 12 * u, -t.floor, 0), wire), between(new Vector3(t.right - 12 * u, -t.floor, t.z), new Vector3(t.right - 12 * u, -t.floor, 0), wire));
  }

  many(rod, steel, ties); many(rod, steel, pins); many(new CylinderGeometry(1, 1, 1, 24), steel, plates);

  // Marbles: glossy paint while they carry a job, plain steel once it is rejected.
  const ball = new SphereGeometry(r, 36, 26);
  const steelBalls = new InstancedMesh(ball, steelBall(), 40);
  const jobBalls = new InstancedMesh(ball, glossBall(), MAX);
  for (const m of [steelBalls, jobBalls]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); }
  jobBalls.setColorAt(0, TONES.job);

  function draw(sim) {
    disc.rotation.z = -sim.wheelAngle;
    gate.visible = post.visible = !!sim.gated;
    gate.rotation.z = sim.gate * 1.25;
    scanner.emissive.set(sim.scanOk ? "#1433ff" : "#ff2200").multiplyScalar(sim.scan * 2.2);
    chimes.forEach((bar, i) => { bar.position.y = bar.userData.y - Math.sin(sim.hits[i] * Math.PI) * 6 * u; bar.material.emissive.set("#1433ff").multiplyScalar(sim.hits[i] * 0.9); });
    let a = 0, b = 0;
    for (const m of sim.marbles) {
      helper.position.set(m.pos.x, -m.pos.y, m.pos.z);
      helper.scale.setScalar(Math.max(0.001, m.size));
      helper.updateMatrix();
      if (m.tone === "idle") { if (a < 40) steelBalls.setMatrixAt(a++, helper.matrix); }
      else if (b < MAX) { jobBalls.setMatrixAt(b, helper.matrix); jobBalls.setColorAt(b++, TONES[m.tone]); }
    }
    steelBalls.count = a; jobBalls.count = b;
    steelBalls.instanceMatrix.needsUpdate = true; jobBalls.instanceMatrix.needsUpdate = true;
    jobBalls.instanceColor.needsUpdate = true;
    stage.render();
  }

  return { draw, look: (x, y) => stage.look(x, y, track.eye.z), dispose: stage.dispose, setRatio: ratio => renderer.setPixelRatio(ratio) };
}
