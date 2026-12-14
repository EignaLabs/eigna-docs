import * as THREE from "three";
import { approach, clamp, type SceneBuilder } from "@/components/three/engine";

const LANES = [-2.7, 0, 2.7] as const;

/** One prompt, one gate, three lanes: to your own model, masked to an outside app, and one that stays shut. */
export const firewall: SceneBuilder = (set) => {
  // the prompt on your side
  const prompt = set.part([-4.9, 0, 0], 0);
  const promptBody = set.surface("body");
  const secret = set.surface("deep", "sand");
  const plain = set.surface("deep", "ice");
  set.box(prompt, [1.35, 0.2, 2.9], [0, 0.1, 0], promptBody, 0.08);
  set.box(prompt, [0.16, 2.05, 2.5], [-0.3, 1.18, 0], promptBody, 0.07);
  const rows = [
    { w: 1.8, s: plain },
    { w: 1.35, s: secret },
    { w: 1.6, s: secret },
    { w: 0.9, s: plain },
  ].map(({ w, s }, i) => set.box(prompt, [0.03, 0.16, w], [-0.2, 1.82 - i * 0.36, 1.0 - w / 2], s, 0.012));
  set.anchor("prompt", -5.3, 0, 2.0);

  // the gate: a wall with three openings
  const gate = set.part([0, 0, 0], 0.22);
  const gateBody = set.surface("body");
  const frames = LANES.map((z, i) => ({ z, surface: set.surface("deep", (["ice", "sand", "oxide"] as const)[i]) }));
  set.box(gate, [0.7, 0.16, 8.9], [0, 0.08, 0], gateBody, 0.07);
  set.box(gate, [0.42, 0.5, 8.7], [0, 2.25, 0], gateBody, 0.1);
  for (const z of [-4.05, -1.35, 1.35, 4.05]) set.box(gate, [0.42, 2.1, 0.6], [0, 1.15, z], gateBody, 0.1);
  for (const { z, surface } of frames) set.box(gate, [0.1, 0.05, 1.7], [0.18, 1.98, z], surface, 0.02);
  // what closes the openings: a comb that masks, a door that stops
  const combSurface = set.surface("body", "sand");
  const comb = [0, 1, 2, 3, 4].map((i) => set.box(gate, [0.07, 1.75, 0.07], [0, 1.05, LANES[1] - 0.64 + i * 0.32], combSurface, 0.03));
  const doorSurface = set.surface("body", "oxide");
  const door = set.box(gate, [0.16, 1.8, 2.05], [0, 1.02, LANES[2]], doorSurface, 0.05);
  set.anchor("gate", 0.7, 0, 4.95);

  // your own model
  const model = set.part([4.6, 0, LANES[0]], 0.42);
  const modelBase = set.surface("body");
  const modelFigure = set.surface("body");
  set.box(model, [1.7, 0.22, 1.7], [0, 0.11, 0], modelBase, 0.08);
  const lenses = set.figure(model, 2.45, 0.44, modelFigure);
  set.anchor("model", 5.85, 0.5, LANES[0] - 0.8);

  // an outside app
  const app = set.part([4.6, 0, LANES[1]], 0.52);
  const appBody = set.surface("body");
  const appFace = set.surface("deep", "sand");
  set.box(app, [1.7, 0.2, 1.7], [0, 0.1, 0], appBody, 0.08);
  set.box(app, [1.15, 1.05, 1.15], [0, 0.74, 0], appBody, 0.14);
  set.box(app, [0.6, 0.02, 0.6], [0, 1.275, 0], appFace, 0.008);
  set.anchor("app", 5.85, 0.15, LANES[1] - 0.8);

  // nothing stands at the end of the third lane
  const empty = set.part([4.6, 0, LANES[2]], 0.6);
  const emptyBody = set.surface("body");
  set.box(empty, [1.7, 0.2, 1.7], [0, 0.1, 0], emptyBody, 0.08);
  set.anchor("blocked", 5.85, 0, LANES[2] - 0.8);

  const inRails = LANES.map((z) => set.rail(z === 0 ? [[-4.1, 0, 0], [-0.4, 0, 0]] : [[-4.1, 0, z * 0.4], [-2.6, 0, z * 0.4], [-2.6, 0, z], [-0.4, 0, z]], (["ice", "sand", "oxide"] as const)[LANES.indexOf(z)], 0));
  const outRails = LANES.map((z) => set.rail([[0.4, 0, z], [3.7, 0, z]], "ice", 0));

  // the words on their way: bright before the gate, dark blocks behind it when they are masked
  const words = [0, 1, 2].map((i) => {
    const g = new THREE.Group();
    set.root.add(g);
    const surface = set.surface("body", "sand");
    const mask = set.surface("deep", "sand");
    const open = set.box(g, [0.62, 0.3, 0.3], [0, 0.3, 0], surface, 0.1);
    const masked = set.box(g, [0.4, 0.4, 0.4], [0, 0.34, 0], mask, 0.04);
    return { g, surface, mask, open, masked, offset: i / 3 };
  });
  let doorY = 1.02;

  return {
    frame: { w: 14.6, h: 8.6, x: 0.35, y: 0.5 },
    narrow: { w: 12.4, h: 8.8, x: -0.15, y: 0.4 },
    update({ t, dt, k, mode, theme, still }) {
      const [own, masked, blocked] = k;
      promptBody.lit = 0.1;
      secret.glow = 0.55;
      plain.glow = 0.3;
      rows.forEach((row, i) => {
        row.scale.z = still ? 1 : 1 + Math.sin(t * 0.8 + i) * 0.03;
      });

      frames.forEach(({ surface }, i) => {
        surface.glow = 0.04 + k[i] * 0.95;
      });
      combSurface.lit = masked;
      comb.forEach((bar, i) => {
        bar.position.y = 1.05 + (still ? 0 : Math.sin(t * 1.6 + i * 0.8) * 0.05 * masked);
      });
      doorY = still ? 1.02 + (1 - blocked) * 0.5 : approach(doorY, 1.02 + (1 - blocked) * 0.5, 7, dt);
      door.position.y = doorY;
      doorSurface.lit = blocked;
      modelFigure.lit = own;
      modelBase.lit = own * 0.16;
      lenses.forEach((lens, i) => {
        lens.rotation.y = still ? 0 : Math.sin(t * 0.6 + i * 0.35) * 0.2 * own;
      });
      appBody.lit = masked * 0.85;
      appFace.glow = masked * 0.4;

      inRails.forEach((rail, i) => {
        rail.strength = k[i];
        rail.update(t, theme);
      });
      outRails.forEach((rail, i) => {
        rail.strength = i === 2 ? 0 : k[i];
        rail.update(t, theme);
      });

      const seen = Math.max(...k);
      for (const word of words) {
        const way = still ? 0.2 + word.offset * 0.7 : (t * 0.15 + word.offset) % 1;
        // a stopped word waits at the door and fades
        const stop = mode === 2;
        const at = stop ? Math.min(way * 0.9, 0.43) : way;
        const inside = at < 0.5;
        const p = inside ? inRails[mode].at(at / 0.5) : outRails[mode].at((at - 0.5) / 0.5);
        word.g.position.set(p.x, 0, p.z);
        word.g.rotation.y = p.alongX ? 0 : Math.PI / 2;
        const closed = mode === 1 && !inside;
        word.open.visible = !closed;
        word.masked.visible = closed;
        const ends = clamp(Math.min(way / 0.07, (1 - way) / 0.07));
        word.g.scale.setScalar(Math.max(0.0001, ends * (0.5 + 0.5 * clamp(seen * 2 - 1))));
        word.surface.lit = 1;
        word.surface.glow = 0.04;
        word.mask.glow = 0.05;
      }
    },
  };
};
