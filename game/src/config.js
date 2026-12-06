// Shared constants for The Last Light of Gull Rock: the playfield size, the
// night palette, type choices, verb names and inventory item labels. Every
// other module reads from here so the look stays consistent at a glance.

export const FIELD = { width: 1280, height: 720, floorY: 560 };

export const PALETTE = {
  backdrop: '#0b1620',
  nightTop: '#12283c',
  nightMid: '#1d3d56',
  seaDeep: '#16324a',
  seaFoam: '#b8d4e2',
  rockDark: '#2c3a46',
  rockLight: '#4a5d6e',
  woodDark: '#4a3220',
  woodMid: '#6e4a2c',
  woodLight: '#9a6b40',
  brass: '#d9a441',
  brassBright: '#f2c96b',
  lensGlass: '#9fd8e8',
  lensGlow: '#ffe9a8',
  coatYellow: '#e8b93b',
  scarfRed: '#c73e2e',
  skinTone: '#e8b98a',
  eliasCoat: '#3e5c4b',
  eliasHat: '#2a2f36',
  paper: '#f4ead2',
  paperDark: '#e2d3ac',
  ink: '#22303c',
  uiBar: '#1a2b3a',
  uiEdge: '#d9a441',
  uiText: '#f4ead2',
  uiMuted: '#9fb4c4',
  hotspotGlow: '#ffd97a',
  fireOrange: '#f08a2e',
  fireCore: '#ffd97a',
};

export const FONT_UI = 'Georgia, "Times New Roman", serif';
export const FONT_LABEL = 'Verdana, Geneva, sans-serif';

export const VERBS = [
  { id: 'look', label: 'Look' },
  { id: 'take', label: 'Take' },
  { id: 'use', label: 'Use' },
  { id: 'talk', label: 'Talk' },
];

export const ITEMS = {
  crank: { name: 'Brass Crank', short: 'Crank', hint: 'Heavy brass. It winds the lamp mechanism.' },
  cloth: { name: 'Soft Lens Cloth', short: 'Cloth', hint: 'Clean and soft. Made for glass.' },
  kettleEmpty: { name: 'Empty Kettle', short: 'Kettle', hint: 'Empty. It wants rain water.' },
  kettleFull: { name: 'Full Kettle', short: 'Kettle', hint: 'Full of cold rain water.' },
  kettleHot: { name: 'Hot Kettle', short: 'Kettle', hint: 'Steaming. Tea for Elias.' },
  key: { name: 'Boathouse Key', short: 'Key', hint: 'Iron, with a cork float so it cannot sink.' },
  oilcan: { name: 'Oil Can', short: 'Oil Can', hint: 'Full of lamp oil. It sloshes.' },
};

export const SCENE_IDS = { LANTERN: 'lantern', COTTAGE: 'cottage', SHORE: 'shore' };

export const WALK_SPEED = 340;
export const DIALOGUE_HOLD_MS = 4200;
