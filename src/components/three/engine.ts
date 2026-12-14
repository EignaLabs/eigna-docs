import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { DocsTheme } from "@/lib/theme";

/**
 * The 3D figures of the docs: small isometric sets of anodised aluminium, lit like the Figure on bots.eigna.ai.
 * Everything is graphite; what the chosen mode is about turns silver (graphite on white in light mode), and light
 * runs along its way. No colour is painted: the four tones appear as light only.
 */

export type LightTone = "ice" | "mineral" | "sand" | "oxide";
type V3 = [number, number, number];

const LIGHTS: Record<LightTone, number> = { ice: 0x9db6cc, mineral: 0x93ada4, sand: 0xd0b48c, oxide: 0xc97f72 };

const FINISH = {
  dark: {
    body: { color: 0x2b2e34, metalness: 0.68, roughness: 0.4 },
    deep: { color: 0x15171a, metalness: 0.6, roughness: 0.42 },
    lit: { color: 0xb4b8be, metalness: 0.86, roughness: 0.3 },
  },
  light: {
    body: { color: 0xb9bfc6, metalness: 0.5, roughness: 0.42 },
    deep: { color: 0x878f99, metalness: 0.45, roughness: 0.46 },
    lit: { color: 0x24272c, metalness: 0.7, roughness: 0.28 },
  },
} as const;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 4;
/** A critically damped step towards a value, the same at every frame rate. */
export const approach = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

/** A surface that can turn from graphite to silver, and glow. */
export class Surface {
  readonly material: THREE.MeshPhysicalMaterial;
  /** 0 is the body finish, 1 the lit one. */
  lit = 0;
  glow = 0;
  private readonly light: THREE.Color;

  constructor(
    private readonly base: "body" | "deep",
    tone: LightTone = "ice",
  ) {
    this.material = new THREE.MeshPhysicalMaterial({ clearcoat: 0.6, clearcoatRoughness: 0.28, envMapIntensity: 1 });
    this.light = new THREE.Color(LIGHTS[tone]);
  }

  apply(theme: DocsTheme) {
    const from = FINISH[theme][this.base];
    const to = FINISH[theme].lit;
    const k = this.lit;
    this.material.color.set(from.color).lerp(TMP.set(to.color), k);
    this.material.metalness = lerp(from.metalness, to.metalness, k);
    this.material.roughness = lerp(from.roughness, to.roughness, k);
    this.material.emissive.copy(this.light).multiplyScalar(this.glow * (theme === "dark" ? 0.9 : 0.55));
  }
}
const TMP = new THREE.Color();

/** The seven crossings of the Eigna symbol: half width and half height in the master drawing, top to bottom. */
const ROWS: readonly (readonly [number, number])[] = [
  [95.75, 25.9],
  [167.55, 25.28],
  [204.8, 25.19],
  [216.5, 25.17],
  [204.8, 25.19],
  [167.55, 25.28],
  [95.75, 25.9],
];

/** A way along the ground, with light that can travel on it. */
export class Rail {
  readonly group = new THREE.Group();
  readonly surface = new Surface("deep");
  private readonly beads: { mesh: THREE.Mesh; offset: number }[] = [];
  private readonly beadMaterial: THREE.MeshBasicMaterial;
  private readonly lengths: number[] = [];
  private readonly total: number;
  strength = 0;

  constructor(
    private readonly points: V3[],
    tone: LightTone = "ice",
    beads = 3,
  ) {
    const width = 0.15;
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
      this.lengths.push(length);
      const alongX = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]);
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(alongX ? length + width : width, 0.07, alongX ? width : length + width, 2, 0.03), this.surface.material);
      mesh.position.set((a[0] + b[0]) / 2, 0.035, (a[2] + b[2]) / 2);
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    this.total = this.lengths.reduce((s, l) => s + l, 0);
    this.beadMaterial = new THREE.MeshBasicMaterial({ color: LIGHTS[tone], transparent: true, opacity: 0, toneMapped: false });
    const geometry = new RoundedBoxGeometry(0.46, 0.05, 0.085, 2, 0.02);
    for (let i = 0; i < beads; i += 1) {
      const mesh = new THREE.Mesh(geometry, this.beadMaterial);
      mesh.position.y = 0.085;
      this.group.add(mesh);
      this.beads.push({ mesh, offset: i / beads });
    }
  }

  /** The place at a share of the way, and whether the way runs along x there. */
  at(t: number): { x: number; z: number; alongX: boolean } {
    let left = clamp(t) * this.total;
    for (let i = 0; i < this.lengths.length; i += 1) {
      if (left <= this.lengths[i] || i === this.lengths.length - 1) {
        const k = this.lengths[i] ? Math.min(1, left / this.lengths[i]) : 0;
        const a = this.points[i];
        const b = this.points[i + 1];
        return { x: lerp(a[0], b[0], k), z: lerp(a[2], b[2], k), alongX: Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) };
      }
      left -= this.lengths[i];
    }
    return { x: 0, z: 0, alongX: true };
  }

  update(time: number, theme: DocsTheme, options: { speed?: number; reverse?: boolean; until?: number } = {}) {
    const { speed = 0.34, reverse = false, until = 1 } = options;
    this.surface.lit = this.strength * (theme === "dark" ? 0.2 : 0.42);
    this.surface.glow = this.strength * 0.1;
    this.surface.apply(theme);
    this.beadMaterial.opacity = this.strength;
    for (const { mesh, offset } of this.beads) {
      const phase = (time * (speed / Math.max(1, this.total / 6)) + offset) % 1;
      const t = (reverse ? 1 - phase : phase) * until;
      const p = this.at(t);
      mesh.position.x = p.x;
      mesh.position.z = p.z;
      mesh.rotation.y = p.alongX ? 0 : Math.PI / 2;
      const edge = Math.min(phase, 1 - phase) / 0.08;
      mesh.scale.set(clamp(edge), 1, clamp(edge));
      mesh.visible = this.strength > 0.02;
    }
  }
}

export interface Part {
  group: THREE.Group;
  /** Seconds after the figure comes into view. */
  delay: number;
}

/** What a figure is built with. */
export class Set3D {
  readonly root = new THREE.Group();
  readonly surfaces: Surface[] = [];
  readonly rails: Rail[] = [];
  readonly parts: Part[] = [];
  readonly anchors: Record<string, THREE.Vector3> = {};

  surface(base: "body" | "deep" = "body", tone: LightTone = "ice"): Surface {
    const s = new Surface(base, tone);
    this.surfaces.push(s);
    return s;
  }

  /** A part that rises into place when the figure opens. */
  part(position: V3, delay = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(...position);
    group.userData.home = position[1];
    this.root.add(group);
    this.parts.push({ group, delay });
    return group;
  }

  rail(points: V3[], tone?: LightTone, beads?: number): Rail {
    const rail = new Rail(points, tone, beads);
    this.root.add(rail.group);
    this.rails.push(rail);
    return rail;
  }

  anchor(name: string, x: number, y: number, z: number) {
    this.anchors[name] = new THREE.Vector3(x, y, z);
  }

  box(parent: THREE.Object3D, size: V3, position: V3, surface: Surface, radius = 0.07): THREE.Mesh {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 4, Math.min(radius, Math.min(...size) / 2 - 0.001)), surface.material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  cylinder(parent: THREE.Object3D, radius: number, height: number, position: V3, surface: Surface, bevel = 0.06): THREE.Mesh {
    const b = Math.min(bevel, height / 2 - 0.001, radius / 2);
    const points = [new THREE.Vector2(0, 0), new THREE.Vector2(radius - b, 0)];
    for (let i = 0; i <= 5; i += 1) points.push(new THREE.Vector2(radius - b + Math.sin((i / 5) * (Math.PI / 2)) * b, b - Math.cos((i / 5) * (Math.PI / 2)) * b));
    for (let i = 0; i <= 5; i += 1) points.push(new THREE.Vector2(radius - b + Math.cos((i / 5) * (Math.PI / 2)) * b, height - b + Math.sin((i / 5) * (Math.PI / 2)) * b));
    points.push(new THREE.Vector2(0, height));
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(points, 72), surface.material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /** The Eigna symbol as solid lenses. It stands facing the reader, so every crossing is seen on its own. */
  figure(parent: THREE.Object3D, height: number, y: number, surface: Surface): THREE.Mesh[] {
    const s = height / 651.8;
    const stand = new THREE.Group();
    stand.rotation.y = Math.PI / 4;
    parent.add(stand);
    return ROWS.map(([hw, hh], i) => {
      const w = hw * s;
      const h = hh * s * 1.15;
      const points: THREE.Vector2[] = [];
      const k = 0.07;
      for (let j = 0; j <= 28; j += 1) {
        const t = -1 + (2 * j) / 28;
        points.push(new THREE.Vector2(Math.max(0.0001, w * (1 - (Math.sqrt(t * t + k * k) - k) / (Math.sqrt(1 + k * k) - k))), t * h));
      }
      const geometry = new THREE.LatheGeometry(points, 96);
      geometry.scale(1, 1, 0.24);
      geometry.computeVertexNormals();
      const mesh = new THREE.Mesh(geometry, surface.material);
      mesh.position.y = y + (651.8 - 25.9 - i * 100) * s;
      mesh.castShadow = true;
      stand.add(mesh);
      return mesh;
    });
  }

  /** A padlock: a body and a shackle that can lift. */
  lock(parent: THREE.Object3D, y: number, surface: Surface, scale = 1): THREE.Mesh {
    const group = new THREE.Group();
    group.position.y = y;
    group.scale.setScalar(scale);
    parent.add(group);
    const curve = new THREE.CurvePath<THREE.Vector3>();
    const r = 0.19;
    const top = 0.26;
    curve.add(new THREE.LineCurve3(new THREE.Vector3(-r, -0.2, 0), new THREE.Vector3(-r, top, 0)));
    const arc = Array.from({ length: 17 }, (_, i) => {
      const a = Math.PI - (i / 16) * Math.PI;
      return new THREE.Vector3(Math.cos(a) * r, top + Math.sin(a) * r, 0);
    });
    curve.add(new THREE.CatmullRomCurve3(arc));
    curve.add(new THREE.LineCurve3(new THREE.Vector3(r, top, 0), new THREE.Vector3(r, -0.2, 0)));
    const shackle = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.058, 14), surface.material);
    shackle.position.y = 0.62;
    shackle.castShadow = true;
    group.add(shackle);
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.58, 0.34, 4, 0.09), surface.material);
    body.position.y = 0.29;
    body.castShadow = true;
    group.add(body);
    group.rotation.y = Math.PI / 4;
    return shackle;
  }
}

export interface Built {
  /** How much of the set has to fit: width and height in units of the picture plane, and where its middle is. */
  frame: { w: number; h: number; x?: number; y?: number };
  /** The same for a phone, where fewer words stand beside the set. */
  narrow: { w: number; h: number; x?: number; y?: number };
  /** `k` says how present every mode is, from 0 to 1. `t` counts seconds, `still` is set for reduced motion. */
  update: (args: { t: number; dt: number; k: number[]; mode: number; theme: DocsTheme; still: boolean }) => void;
}

export type SceneBuilder = (set: Set3D) => Built;

export interface StageHandle {
  setMode: (mode: number) => void;
  setTheme: (theme: DocsTheme) => void;
  dispose: () => void;
}

const ELEVATION = 0.6;

export function mountStage(host: HTMLElement, build: SceneBuilder, options: { mode: number; modes: number; theme: DocsTheme; labels: Map<string, HTMLElement>; onReady: () => void }): StageHandle {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  let { mode, theme } = options;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  // small sets with thin edges: a plain screen gets more than its own pixels
  renderer.setPixelRatio(Math.max(1.6, Math.min(window.devicePixelRatio || 1, 2)));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.prepend(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  const distance = 24;
  camera.position.set(Math.cos(ELEVATION) * Math.SQRT1_2 * distance, Math.sin(ELEVATION) * distance, Math.cos(ELEVATION) * Math.SQRT1_2 * distance);
  camera.lookAt(0, 0, 0);

  const key = new THREE.DirectionalLight(0xffffff, 1);
  key.position.set(-3.5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  key.shadow.camera.left = -9;
  key.shadow.camera.right = 9;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -9;
  key.shadow.camera.far = 30;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.055;
  const rim = new THREE.DirectionalLight(0xb7c7d6, 1);
  rim.position.set(-7, 2.4, -8);
  const fill = new THREE.DirectionalLight(0xcfe0ef, 1);
  fill.position.set(8, 3, 2);
  scene.add(key, rim, fill);

  const floorMaterial = new THREE.ShadowMaterial({ opacity: 0.3 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  const set = new Set3D();
  const built = build(set);
  const turn = new THREE.Group();
  turn.add(set.root, floor);
  scene.add(turn);

  const applyTheme = () => {
    const dark = theme === "dark";
    renderer.toneMappingExposure = dark ? 1.05 : 0.98;
    scene.environmentIntensity = dark ? 0.82 : 0.95;
    key.intensity = dark ? 1.5 : 1.7;
    rim.intensity = dark ? 1.7 : 0.9;
    fill.intensity = dark ? 0.6 : 0.7;
    floorMaterial.opacity = dark ? 0.5 : 0.15;
  };
  applyTheme();

  let width = 1;
  let height = 1;
  const fit = () => {
    const { w, h, x = 0, y = 0 } = width < 620 ? built.narrow : built.frame;
    const unit = Math.max(w / width, h / height);
    camera.left = x - (unit * width) / 2;
    camera.right = x + (unit * width) / 2;
    camera.top = y + (unit * height) / 2;
    camera.bottom = y - (unit * height) / 2;
    camera.updateProjectionMatrix();
  };
  const labelWidths = new Map<HTMLElement, number>();
  const resize = () => {
    for (const el of options.labels.values()) labelWidths.set(el, (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0);
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    fit();
    if (still) draw(performance.now());
  };

  const k: number[] = Array.from({ length: options.modes }, (_, i) => Number(i === mode));
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const projected = new THREE.Vector3();
  let visible = false;
  let opened = still ? -10 : Number.POSITIVE_INFINITY;
  let frame = 0;
  let last = performance.now();
  const born = last;

  function draw(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - born) / 1000;

    for (let i = 0; i < k.length; i += 1) k[i] = still ? Number(i === mode) : approach(k[i], i === mode ? 1 : 0, 5, dt);

    pointer.x = approach(pointer.x, pointer.tx, 3.6, dt);
    pointer.y = approach(pointer.y, pointer.ty, 3.6, dt);
    turn.rotation.y = pointer.x * 0.1;
    turn.rotation.x = pointer.y * 0.035;
    turn.rotation.z = -pointer.y * 0.035;

    built.update({ t, dt, k, mode, theme, still });
    for (const s of set.surfaces) s.apply(theme);

    const since = t - opened;
    for (const { group, delay } of set.parts) {
      const p = still ? 1 : easeOut((since - delay) / 1.3);
      group.position.y = group.userData.home - (1 - p) * 0.9 + (group.userData.lift ?? 0);
      group.scale.setScalar(Math.max(0.0001, 0.6 + 0.4 * p));
      group.visible = p > 0.002;
    }
    for (const rail of set.rails) rail.group.visible = since > 0.1;

    renderer.render(scene, camera);

    for (const [name, el] of options.labels) {
      const anchor = set.anchors[name];
      if (!anchor) continue;
      projected.copy(anchor).applyMatrix4(turn.matrixWorld).project(camera);
      const half = (labelWidths.get(el) ?? 0) / 2 + 12;
      const x = ((projected.x + 1) / 2) * width;
      // on a phone the words under a part stay inside the picture
      const inside = width < 620 ? clamp(x, half, width - half) : x;
      el.style.transform = `translate(${inside}px, ${((1 - projected.y) / 2) * height}px)`;
    }
  }

  const loop = (now: number) => {
    draw(now);
    frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const start = () => {
    if (frame || still || !visible || document.hidden) return;
    last = performance.now();
    if (!Number.isFinite(opened)) opened = (last - born) / 1000;
    frame = requestAnimationFrame(loop);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  }, { threshold: 0.12 });
  io.observe(host);
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const r = host.getBoundingClientRect();
    pointer.tx = clamp((e.clientX - r.left - r.width / 2) / (window.innerWidth / 2), -1, 1);
    pointer.ty = clamp((e.clientY - r.top - r.height / 2) / (window.innerHeight / 2), -1, 1);
  };
  if (!still) window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("visibilitychange", start);

  resize();
  draw(performance.now());
  options.onReady();

  return {
    setMode(next) {
      mode = next;
      if (still) draw(performance.now());
    },
    setTheme(next) {
      theme = next;
      applyTheme();
      draw(performance.now());
    },
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", start);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose();
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
