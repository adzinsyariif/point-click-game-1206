// Game state: where Wren stands, what she carries, what the world remembers.
// Flags carry the puzzle chain and Elias's memory; the renderer and the
// puzzle rules only read and write through these helpers.

import { SCENE_IDS } from './config.js';

export function createGameState() {
  return {
    scene: SCENE_IDS.LANTERN,
    player: { x: 640, y: 520, targetX: null, targetY: null, facing: 1, walkPhase: 0, pending: null },
    verb: 'use',
    selectedItem: null,
    inventory: [],
    flags: {
      metElias: false,
      heardCrankHint: false,
      heardOilHint: false,
      heardLensHint: false,
      teaGiven: false,
      hasKey: false,
      boathouseOpen: false,
      lensClean: false,
      reservoirFull: false,
      crankFitted: false,
      beaconLit: false,
      letterRead: false,
      crankTaken: false,
      clothTaken: false,
      kettleTaken: false,
      oilTaken: false,
    },
    dialogue: null,
    thought: null,
    hover: null,
    screen: 'title',
    muted: false,
    elapsed: 0,
    winShownAt: 0,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  const at = state.inventory.indexOf(itemId);
  if (at >= 0) state.inventory.splice(at, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function replaceItem(state, fromId, toId) {
  const at = state.inventory.indexOf(fromId);
  if (at >= 0) state.inventory[at] = toId;
  else giveItem(state, toId);
  if (state.selectedItem === fromId) state.selectedItem = toId;
}

export function sayDialogue(state, speaker, text) {
  state.dialogue = { speaker, text, until: performance.now() + 5200 };
  state.thought = null;
}

export function thinkThought(state, text) {
  state.thought = { text, until: performance.now() + 4200 };
  state.dialogue = null;
}

export function clearSpeech(state) {
  state.dialogue = null;
  state.thought = null;
}

export function speechVisible(state, now) {
  if (state.dialogue && now < state.dialogue.until) return state.dialogue;
  if (state.thought && now < state.thought.until) return state.thought;
  return null;
}

export function goToScene(state, sceneId, entryX) {
  state.scene = sceneId;
  state.player.x = entryX;
  state.player.y = 520;
  state.player.targetX = null;
  state.player.targetY = null;
  state.player.pending = null;
  state.selectedItem = null;
  state.hover = null;
}

export function puzzleProgress(state) {
  let done = 0;
  if (state.flags.lensClean) done += 1;
  if (state.flags.reservoirFull) done += 1;
  if (state.flags.crankFitted) done += 1;
  return done;
}

export function beaconReady(state) {
  return state.flags.lensClean && state.flags.reservoirFull && state.flags.crankFitted;
}
