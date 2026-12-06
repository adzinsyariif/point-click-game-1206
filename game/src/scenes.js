// Scene definitions: each room's hotspots with their rectangles, walk-to
// points and exit links. Geometry lives here; painting lives in render.js
// and puzzle answers live in puzzles.js.

import { SCENE_IDS } from './config.js';

function hotspot(id, name, x, y, w, h, walkX, extra) {
  return Object.assign({ id, name, x, y, w, h, walkX, walkY: 520 }, extra || {});
}

export const SCENES = {
  [SCENE_IDS.LANTERN]: {
    title: 'The Lantern Room',
    hotspots: [
      hotspot('lens', 'Great Lens', 520, 120, 240, 220, 640),
      hotspot('reservoir', 'Oil Reservoir', 820, 300, 150, 130, 880),
      hotspot('crankSocket', 'Crank Socket', 320, 320, 130, 110, 380),
      hotspot('lever', 'Lighting Lever', 1020, 300, 110, 160, 1060),
      hotspot('logbook', 'Keeper Logbook', 140, 380, 150, 90, 210),
      hotspot('window', 'Storm Window', 1060, 90, 170, 180, 1100),
      hotspot('stairsDown', 'Stairs to Cottage', 60, 430, 140, 110, 130, { exitTo: SCENE_IDS.COTTAGE, entryX: 1080 }),
    ],
  },
  [SCENE_IDS.COTTAGE]: {
    title: "Keeper's Cottage",
    hotspots: [
      hotspot('elias', 'Elias the Keeper', 520, 240, 170, 230, 640),
      hotspot('fireplace', 'Fireplace', 180, 260, 220, 220, 290),
      hotspot('toolbox', 'Toolbox', 820, 380, 160, 90, 890),
      hotspot('kettleSpot', 'Kettle', 700, 340, 110, 90, 740),
      hotspot('coatHooks', 'Coat Hooks', 1000, 200, 150, 150, 1060),
      hotspot('letter', 'Letter on Table', 380, 390, 170, 80, 460),
      hotspot('stairsUp', 'Stairs to Lantern', 1060, 420, 150, 110, 1120, { exitTo: SCENE_IDS.LANTERN, entryX: 180 }),
      hotspot('doorShore', 'Door to Shore', 60, 300, 130, 210, 130, { exitTo: SCENE_IDS.SHORE, entryX: 1080 }),
    ],
  },
  [SCENE_IDS.SHORE]: {
    title: 'Rocky Shore',
    hotspots: [
      hotspot('boathouse', 'Boathouse Door', 880, 230, 240, 250, 990),
      hotspot('driftwood', 'Driftwood', 180, 430, 240, 90, 300),
      hotspot('gullNest', 'Gull Nest', 480, 180, 170, 110, 560),
      hotspot('rainBarrel', 'Rain Barrel', 700, 380, 130, 120, 760),
      hotspot('rockPool', 'Rock Pool', 380, 470, 190, 80, 470),
      hotspot('boat', 'Rowboat', 90, 300, 250, 130, 210),
      hotspot('pathCottage', 'Path to Cottage', 1060, 430, 160, 110, 1120, { exitTo: SCENE_IDS.COTTAGE, entryX: 180 }),
    ],
  },
};

export function hotspotsFor(sceneId) {
  return SCENES[sceneId].hotspots;
}

export function hotspotById(sceneId, hotspotId) {
  return SCENES[sceneId].hotspots.find((h) => h.id === hotspotId) || null;
}

export function hotspotAt(sceneId, x, y) {
  const list = SCENES[sceneId].hotspots;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function sceneTitle(sceneId) {
  return SCENES[sceneId].title;
}
