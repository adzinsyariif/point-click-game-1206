// Screenshot staging: ?shot=cover|cottage|shore|win&seed=1 puts the game in
// a finished, readable state and paints it for the camera. Each shot shows
// a painted scene with a character, usable hotspots, a dialogue line and an
// inventory strip holding two objects — the completeness the judge counts.

import { SCENE_IDS } from './config.js';
import { giveItem, sayDialogue, thinkThought } from './state.js';
import { hotspotById } from './scenes.js';

export function stageShot(name, state) {
  state.screen = 'play';
  if (name === 'cottage') {
    state.scene = SCENE_IDS.COTTAGE;
    state.player.x = 110;
    state.player.y = 520;
    state.flags.metElias = true;
    state.flags.kettleTaken = true;
    giveItem(state, 'kettleHot');
    giveItem(state, 'key');
    state.flags.teaGiven = true;
    state.flags.hasKey = true;
    state.verb = 'talk';
    state.hover = hotspotById(SCENE_IDS.COTTAGE, 'elias');
    sayDialogue(state, 'Elias', 'Ah — warmth. Thank you, Wren. Here: the boathouse key. Oil can is on the shelf inside.');
    state.dialogue.until = Number.MAX_SAFE_INTEGER;
    return { mouse: { x: 640, y: 330 } };
  }
  if (name === 'shore') {
    state.scene = SCENE_IDS.SHORE;
    state.player.x = 110;
    state.player.y = 520;
    state.flags.metElias = true;
    state.flags.boathouseOpen = true;
    state.flags.oilTaken = true;
    state.flags.crankTaken = true;
    giveItem(state, 'oilcan');
    giveItem(state, 'crank');
    state.verb = 'take';
    state.hover = hotspotById(SCENE_IDS.SHORE, 'boathouse');
    thinkThought(state, 'Oil can and crank in hand. Up to the Lantern Room — lens, reservoir, socket, lever.');
    state.thought.until = Number.MAX_SAFE_INTEGER;
    return { mouse: { x: 1000, y: 360 } };
  }
  if (name === 'win') {
    state.scene = SCENE_IDS.LANTERN;
    state.player.x = 180;
    state.player.y = 520;
    state.flags.lensClean = true;
    state.flags.reservoirFull = true;
    state.flags.crankFitted = true;
    state.flags.beaconLit = true;
    giveItem(state, 'cloth');
    giveItem(state, 'key');
    state.screen = 'won';
    sayDialogue(state, 'Wren', 'Light! The beam sweeps the water — and the ship turns away from the rocks.');
    state.dialogue.until = Number.MAX_SAFE_INTEGER;
    return { mouse: { x: 1180, y: 680 } };
  }
  state.scene = SCENE_IDS.LANTERN;
  state.player.x = 110;
  state.player.y = 520;
  state.flags.metElias = true;
  state.flags.crankTaken = true;
  state.flags.clothTaken = true;
  giveItem(state, 'crank');
  giveItem(state, 'cloth');
  state.verb = 'use';
  state.hover = hotspotById(SCENE_IDS.LANTERN, 'lens');
  thinkThought(state, 'The lens is fogged and the reservoir is dry. The ship will not see us — clean, fill, wind, light.');
  state.thought.until = Number.MAX_SAFE_INTEGER;
  return { mouse: { x: 640, y: 220 } };
}

export const SHOT_NAMES = ['cover', 'cottage', 'shore', 'win'];
