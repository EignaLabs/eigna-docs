import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { approach, clamp } from "@/components/three/engine";
import type { DocsTheme } from "@/lib/theme";

/**
 * The Eigna symbol in three dimensions, as on bots.eigna.ai: its seven crossings are seven solid lenses. It opens from
 * the middle crossing, turns towards the cursor with the middle first and the ends a beat later, and breathes at rest.
 * The crossing level with the cursor steps forward. A press sends a turn and a band of light through it. All motion
 * runs on elapsed time; reduced motion draws one still picture.
 */

/** Half width and half height of each crossing in the master (433.01 x 651.8), top to bottom. */
const ROWS: readonly (readonly [number, number])[] = [
  [95.75, 25.9],
  [167.55, 25.28],
  [204.8, 25.19],
  [216.5, 25.17],
  [204.8, 25.19],
  [167.55, 25.28],
  [95.75, 25.9],
];
const HEIGHT = 4.2;
const S = HEIGHT / 651.8;
const STEP = 100 * S;
const MID = 3;

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;
/** Runs past its end and settles back. */
const easeOutBack = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

export function mountFigure(host: HTMLElement, options: { theme: DocsTheme; light: boolean }): { setTheme: (theme: DocsTheme) => void; dispose: () => void } {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let { theme } = options;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.light ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 1);
  key.position.set(5, 4, 7);
  const rim = new THREE.DirectionalLight(0x9db6cc, 1);
  rim.position.set(-4, 5, -6);
  const fill = new THREE.DirectionalLight(0xcfe0ef, 1);
  fill.position.set(-6, -2, 4);
  const group = new THREE.Group();
  scene.add(key, rim, fill, group);

  const lenses = ROWS.map(([hw, hh], i) => {
    const w = hw * S;
    const h = hh * S * 1.45;
    const k = 0.07;
    const points: THREE.Vector2[] = [];
    for (let j = 0; j <= 48; j += 1) {
      const t = -1 + (2 * j) / 48;
      points.push(new THREE.Vector2(Math.max(0.0001, w * (1 - (Math.sqrt(t * t + k * k) - k) / (Math.sqrt(1 + k * k) - k))), t * h));
    }
    const geometry = new THREE.LatheGeometry(points, options.light ? 96 : 160);
    geometry.scale(1, 1, 0.62);
    geometry.computeVertexNormals();
    const material = new THREE.MeshPhysicalMaterial({ clearcoat: 1 });
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return { mesh, material, y: (MID - i) * STEP, yaw: 0, pitch: 0, z: 0 };
  });

  const exposure = () => (theme === "dark" ? 1.05 : 1.12);
  const applyTheme = () => {
    const dark = theme === "dark";
    key.intensity = dark ? 1.1 : 2.2;
    rim.intensity = dark ? 2.6 : 1.4;
    rim.color.set(dark ? 0x9db6cc : 0xdfe8f0);
    fill.intensity = dark ? 0.45 : 0.9;
    for (const { material } of lenses) {
      material.color.set(dark ? 0x1b1d21 : 0x2a2d33);
      material.metalness = dark ? 0.88 : 0.82;
      material.roughness = dark ? 0.3 : 0.26;
      material.clearcoatRoughness = dark ? 0.16 : 0.12;
      material.envMapIntensity = dark ? 1.05 : 1.35;
    }
  };
  applyTheme();

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, over: 0, overT: 0, row: MID, moved: -10 };
  const ice = new THREE.Color(0x9db6cc);
  const born = performance.now();
  let last = born;
  let clock = 0;
  let greeted = -10;
  let visible = true;
  let frame = 0;

  function draw(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock = (now - born) / 1000;
    const t = clock;
    // out of the dark and from far back; the light rises as it arrives, then the cursor takes over
    const arrive = still ? 1 : easeOutExpo(clamp(t / 2.2));
    const rise = still ? 1 : easeOutCubic(clamp((t - 0.1) / 1.7));
    const attend = still ? 1 : easeOutCubic(clamp((t - 1.4) / 1.2));
    const lag = pointer.tx - pointer.x;
    pointer.x = approach(pointer.x, pointer.tx, 4.4, dt);
    pointer.y = approach(pointer.y, pointer.ty, 4.4, dt);
    pointer.over = approach(pointer.over, pointer.overT, 4, dt);
    const idle = clamp((t - pointer.moved - 2.5) / 2);
    const follow = (1 - idle) * attend;
    const yaw = still ? 0.42 : pointer.x * 1.05 * follow + Math.sin(t * 0.23) * 0.38 * idle;
    const pitch = still ? 0.07 : pointer.y * 0.5 * follow + Math.sin(t * 0.31 + 1) * 0.06 * idle;
    const breathe = still ? 0 : Math.sin(t * 0.9) * 0.022;
    const since = t - greeted;

    lenses.forEach((lens, i) => {
      const out = Math.abs(i - MID);
      lens.yaw = approach(lens.yaw, yaw, 8.4 - out * 2, dt);
      lens.pitch = approach(lens.pitch, pitch, 8.4 - out * 2, dt);
      const near = Math.exp(-((i - pointer.row) ** 2) / 0.9) * pointer.over;
      lens.z = approach(lens.z, near * 0.6, 6, dt);
      const turn = clamp((since - i * 0.07) / 1.25);
      const spin = turn > 0 && turn < 1 ? easeOutCubic(turn) * Math.PI * 2 : 0;
      const hello = since >= 0 ? Math.exp(-(((since - i * 0.07 - 0.18) / 0.16) ** 2)) : 0;
      const opened = still ? 1 : clamp((t - 0.1 - out * 0.12) / 1.7);
      const unwind = still ? 0 : (1 - easeOutQuart(opened)) * Math.PI * (2.2 + out * 0.5);
      const reveal = still ? 0 : Math.exp(-(((t - 1.6 - out * 0.11) / 0.2) ** 2));
      const bend = still ? 0 : clamp(lag, -0.6, 0.6) * 0.5 * ((MID - i) / 3) * attend;
      lens.mesh.position.set(
        pointer.x * 0.2 * (1 + out * 0.45) * follow,
        lens.y * (1 + breathe) * (still ? 1 : easeOutBack(opened)) + (still ? 0 : Math.sin(t * 1.1 + i * 0.62) * 0.018) - pointer.y * 0.07 * follow,
        lens.z,
      );
      lens.mesh.scale.setScalar((0.12 + 0.88 * (still ? 1 : easeOutExpo(opened))) * (1 + near * 0.07));
      lens.mesh.rotation.set(lens.pitch, lens.yaw + spin + unwind, bend);
      lens.material.emissive.copy(ice).multiplyScalar((Math.max(hello, reveal) * 0.9 + near * 0.2) * (theme === "dark" ? 0.55 : 0.4));
    });
    group.position.z = -(1 - arrive) * 9;
    group.rotation.set((1 - arrive) * -1.1, 0, Math.sin(t * 0.17) * 0.015 - pointer.x * 0.07 * follow);
    renderer.toneMappingExposure = exposure() * (0.04 + 0.96 * rise);
    renderer.render(scene, camera);
  }

  const loop = (now: number) => {
    draw(now);
    frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const start = () => {
    if (frame || still || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };
  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2;
    camera.position.set(0, 0, Math.max(HEIGHT / 0.78, (2 * ROWS[MID][0] * S) / 0.62 / camera.aspect) / tan);
    camera.updateProjectionMatrix();
    draw(performance.now());
  };
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    pointer.tx = clamp((e.clientX - r.left - r.width / 2) / (window.innerWidth / 2), -1, 1);
    pointer.ty = clamp((e.clientY - r.top - r.height / 2) / (window.innerHeight / 2), -1, 1);
    pointer.overT = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom ? 1 : 0;
    pointer.row = clamp((((e.clientY - r.top) / r.height - 0.11) / 0.78) * 6, -1, 7);
    pointer.moved = clock;
  };
  const onLeave = () => {
    pointer.overT = 0;
  };
  const onDown = () => {
    greeted = clock;
  };

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  });
  io.observe(host);
  if (!still) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);
  }
  document.addEventListener("visibilitychange", start);
  resize();
  start();

  return {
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
      document.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", start);
      for (const { mesh, material } of lenses) {
        mesh.geometry.dispose();
        material.dispose();
      }
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
