import * as THREE from "three";
import { clamp, lerp, type SceneBuilder, smooth } from "@/components/three/engine";

/** A document, the seal that closes it on your device, the edge of the device, and the storage behind it. */
export const vault: SceneBuilder = (set) => {
  // the document: a few sheets
  const papers = set.part([-4.7, 0, 2.3], 0);
  const paper = set.surface("body");
  const ink = set.surface("deep", "ice");
  papers.rotation.y = 0.06;
  const sheets = [0, 1, 2, 3].map((i) => set.box(papers, [1.5, 0.05, 1.95], [(i % 2) * 0.05, 0.05 + i * 0.075, (i % 3) * 0.04], paper, 0.02));
  [1.0, 1.0, 0.62].forEach((w, i) => {
    set.box(papers, [w, 0.012, 0.09], [-0.5 + w / 2, 0.31, -0.5 + i * 0.3], ink, 0.005);
  });
  set.anchor("document", -4.6, 0, 3.7);

  // the passkey: a pad to press
  const pad = set.part([-2.5, 0, 4.5], 0.16);
  const padBody = set.surface("body");
  const padTop = set.surface("deep", "ice");
  set.box(pad, [1.25, 0.2, 1.25], [0, 0.1, 0], padBody, 0.09);
  const button = set.box(pad, [0.82, 0.1, 0.82], [0, 0.22, 0], padTop, 0.05);
  set.anchor("passkey", -2.35, 0, 5.75);

  // the seal
  const seal = set.part([-0.9, 0, 0.1], 0.3);
  const sealBody = set.surface("body");
  const lockSurface = set.surface("body", "ice");
  set.box(seal, [2.0, 0.2, 2.0], [0, 0.1, 0], sealBody, 0.08);
  set.box(seal, [1.5, 0.82, 1.5], [0, 0.6, 0], sealBody, 0.12);
  const shackle = set.lock(seal, 1.04, lockSurface, 1.2);
  set.anchor("seal", -0.35, 0, 1.95);

  // the edge of your device
  const edge = set.part([1.0, 0, -2.05], 0.4);
  const edgeSurface = set.surface("body");
  for (const x of [-2.05, 2.05]) set.box(edge, [3.3, 0.72, 0.1], [x, 0.36, 0], edgeSurface, 0.05);

  // the storage: three tiers
  const storage = set.part([4.0, 0, -4.0], 0.52);
  const tiers = [0, 1, 2].map((i) => {
    const surface = set.surface("body");
    return { surface, mesh: set.cylinder(storage, 1.32, 0.58, [0, i * 0.66, 0], surface, 0.1) };
  });
  const seams = set.surface("deep", "sand");
  for (const y of [0.6, 1.26]) set.cylinder(storage, 1.16, 0.06, [0, y - 0.01, 0], seams, 0.01);
  set.anchor("storage", 5.2, 0, -2.8);

  const toSeal = set.rail([[-4.7, 0, 1.3], [-4.7, 0, 0.1], [-1.95, 0, 0.1]], "ice", 2);
  const toStorage = set.rail([[0.15, 0, 0.1], [1.0, 0, 0.1], [1.0, 0, -4.0], [2.6, 0, -4.0]], "ice", 2);
  const toPad = set.rail([[-1.85, 0, 4.5], [-0.9, 0, 4.5], [-0.9, 0, 1.15]], "ice", 2);

  // what travels: a sheet on the near side of the seal, a closed block on the far side
  const parcel = new THREE.Group();
  set.root.add(parcel);
  const parcelSurface = set.surface("body", "ice");
  const parcelSheet = set.box(parcel, [0.62, 0.05, 0.8], [0, 0.22, 0], parcelSurface, 0.02);
  const parcelBlock = set.box(parcel, [0.42, 0.42, 0.42], [0, 0.31, 0], parcelSurface, 0.07);

  return {
    frame: { w: 14.9, h: 6.2, x: 0.1, y: 0.1 },
    narrow: { w: 13.9, h: 8, x: 0.15, y: 0 },
    update({ t, k, mode, theme, still }) {
      const [sealing, stored, revealing] = k;
      paper.lit = Math.max(sealing, revealing);
      ink.glow = 0.1 + 0.25 * Math.max(sealing, revealing);
      sheets.forEach((sheet, i) => {
        sheet.position.y = 0.05 + i * (0.075 + revealing * 0.045);
      });

      padBody.lit = revealing * 0.25;
      const press = still ? 0 : Math.max(0, Math.sin(t * 1.5)) ** 6 * revealing;
      button.position.y = 0.22 - press * 0.06;
      padTop.glow = revealing * (0.35 + press * 0.65);

      lockSurface.lit = clamp(sealing + revealing * 0.6 + stored * 0.2);
      sealBody.lit = sealing * 0.14;
      shackle.position.y = 0.62 + 0.17 * revealing;
      shackle.rotation.y = 0.7 * revealing;
      edgeSurface.lit = 0.06;

      tiers.forEach(({ surface, mesh }, i) => {
        surface.lit = stored;
        mesh.position.y = i * (0.66 + stored * 0.1);
      });
      seams.glow = 0.05 + stored * 0.75;

      // one round of the parcel: through the seal and into storage, or the same way back
      const direction = mode === 2 ? -1 : 1;
      const present = Math.max(sealing, revealing);
      const cycle = still ? 0.2 : (t * 0.17) % 1;
      const way = direction > 0 ? cycle : 1 - cycle;
      const near = way < 0.5;
      const local = smooth(clamp(near ? way / 0.42 : (way - 0.58) / 0.42));
      const p = near ? toSeal.at(local) : toStorage.at(local);
      parcel.position.set(p.x, 0, p.z);
      const gap = clamp(Math.min(Math.abs(way - 0.5) / 0.06, way / 0.05, (1 - way) / 0.05));
      parcel.scale.setScalar(Math.max(0.0001, gap * present));
      parcelSheet.visible = near;
      parcelBlock.visible = !near;
      parcelSurface.lit = 1;
      parcelSurface.glow = near ? 0 : 0.08;

      toSeal.strength = lerp(0, 0.8, present);
      toStorage.strength = lerp(0, 0.8, present);
      toPad.strength = revealing;
      toSeal.update(still ? 1 : t, theme, { reverse: direction < 0, speed: 0.22 });
      toStorage.update(still ? 1 : t, theme, { reverse: direction < 0, speed: 0.22 });
      toPad.update(still ? 1 : t, theme);
    },
  };
};
