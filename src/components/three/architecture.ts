import * as THREE from "three";
import { approach, type SceneBuilder } from "@/components/three/engine";

/** Your device in front, and three places at the back: your models, your Bots, outside plugins. A rail leads to each. */
export const architecture: SceneBuilder = (set) => {
  // the device: a laptop, its screen towards the reader
  const device = set.part([-3.7, 0, 3.5], 0);
  const shell = set.surface("body");
  const inner = set.surface("deep");
  const screenGlow = set.surface("deep", "ice");
  device.rotation.y = Math.PI / 2;
  set.box(device, [2.5, 0.13, 1.7], [0, 0.1, 0], shell, 0.06);
  set.box(device, [2.1, 0.02, 0.72], [0, 0.172, -0.16], inner, 0.01);
  set.box(device, [0.74, 0.02, 0.42], [0, 0.172, 0.52], inner, 0.01);
  const lid = new THREE.Group();
  lid.position.set(0, 0.15, -0.82);
  lid.rotation.x = -0.3;
  device.add(lid);
  set.box(lid, [2.5, 1.62, 0.09], [0, 0.82, 0], shell, 0.045);
  set.box(lid, [2.32, 1.44, 0.02], [0, 0.82, 0.05], inner, 0.01);
  const lines = [0.95, 1.45, 0.7].map((w, i) => set.box(lid, [w, 0.1, 0.02], [-0.86 + w / 2, 1.2 - i * 0.28, 0.068], screenGlow, 0.01));
  set.anchor("device", -3.7, 0, 5.15);

  // your models: the Eigna symbol on its plinth
  const models = set.part([0.5, 0, -4.7], 0.28);
  const modelBase = set.surface("body");
  const modelFigure = set.surface("body");
  set.box(models, [1.9, 0.22, 1.9], [0, 0.11, 0], modelBase, 0.09);
  set.box(models, [1.5, 0.12, 1.5], [0, 0.28, 0], modelBase, 0.05);
  const lenses = set.figure(models, 2.75, 0.52, modelFigure);
  set.anchor("models", 1.95, 0.75, -5.4);

  // your Bots: three towers, each on a base of its own
  const bots = [0, 1, 2].map((i) => {
    const group = set.part([2.1 + i * 0.78, 0, -1.72 - i * 0.78], 0.42 + i * 0.08);
    const surface = set.surface("body");
    const face = set.surface("deep", "ice");
    set.box(group, [0.82, 0.12, 0.82], [0, 0.06, 0], surface, 0.05);
    set.box(group, [0.6, 1.05, 0.6], [0, 0.66, 0], surface, 0.1);
    set.box(group, [0.34, 0.05, 0.02], [0, 0.95, 0.305], face, 0.01);
    set.box(group, [0.02, 0.05, 0.34], [0.305, 0.95, 0], face, 0.01);
    return { group, surface, face };
  });
  set.anchor("bots", 4.75, 0.5, -3.45);

  // the line nobody crosses: a low wall in front of the plugins
  const wall = set.part([4.25, 0, 0.35], 0.5);
  const wallSurface = set.surface("body");
  wall.rotation.y = Math.PI / 4;
  set.box(wall, [3.5, 0.34, 0.1], [0, 0.17, 0], wallSurface, 0.05);

  // outside plugins: four plugs in one tray
  const plugins = set.part([5.1, 0, 1.2], 0.6);
  const tray = set.surface("body");
  plugins.rotation.y = Math.PI / 4;
  set.box(plugins, [3.1, 0.12, 0.86], [0, 0.06, 0], tray, 0.05);
  const plugs = [0, 1, 2, 3].map((i) => {
    const surface = set.surface("body");
    const g = new THREE.Group();
    g.position.set(-1.14 + i * 0.76, 0.12, 0);
    plugins.add(g);
    set.box(g, [0.54, 0.4, 0.54], [0, 0.2, 0], surface, 0.08);
    set.box(g, [0.07, 0.2, 0.07], [-0.11, 0.47, 0], surface, 0.02);
    set.box(g, [0.07, 0.2, 0.07], [0.11, 0.47, 0], surface, 0.02);
    return { g, surface };
  });
  set.anchor("plugins", 6.6, 0.2, 0.0);

  const toModels = set.rail([[-3.7, 0, 2.2], [-3.7, 0, -4.7], [-0.45, 0, -4.7]], "ice");
  const toBots = set.rail([[-2.6, 0, 2.9], [-0.6, 0, 2.9], [-0.6, 0, -1.72], [1.68, 0, -1.72]], "ice");
  const toPlugins = set.rail([[-2.6, 0, 3.9], [3.3, 0, 3.9], [3.3, 0, 2.6]], "ice");

  const typing = [0, 0, 0];
  return {
    frame: { w: 15.8, h: 8, x: 0.35, y: 0.75 },
    narrow: { w: 13.4, h: 9, x: -0.55, y: 0.75 },
    update({ t, dt, k, theme, still }) {
      const [model, bot, plugin] = k;
      shell.lit = 0.12;
      lines.forEach((line, i) => {
        typing[i] = still ? 1 : approach(typing[i], 0.55 + 0.45 * Math.sin(t * 0.9 + i * 1.7), 3, dt);
        line.scale.x = typing[i];
      });
      screenGlow.glow = 0.7;

      modelBase.lit = model * 0.16;
      modelFigure.lit = model;
      lenses.forEach((lens, i) => {
        lens.rotation.y = still ? 0 : Math.sin(t * 0.6 + i * 0.35) * 0.2 * model;
        const band = still ? 0 : Math.max(0, Math.sin(t * 1.5 - i * 0.55)) ** 8;
        lens.scale.setScalar(1 + band * 0.05 * model);
      });
      bots.forEach(({ group, surface, face }, i) => {
        surface.lit = bot;
        face.glow = 0.12 + bot * (still ? 0.8 : 0.5 + 0.5 * Math.sin(t * 2.1 + i * 2));
        group.userData.lift = still ? 0 : bot * (0.07 + 0.05 * Math.sin(t * 1.5 + i * 1.3));
      });
      plugs.forEach(({ g, surface }, i) => {
        surface.lit = plugin;
        g.position.y = 0.12 + (still ? 0 : plugin * Math.max(0, Math.sin(t * 1.7 - i * 0.9)) ** 3 * 0.16);
      });
      wallSurface.lit = plugin * 0.35;

      toModels.strength = model;
      toBots.strength = bot;
      toPlugins.strength = plugin;
      for (const rail of [toModels, toBots, toPlugins]) rail.update(still ? 1.4 : t, theme);
    },
  };
};
