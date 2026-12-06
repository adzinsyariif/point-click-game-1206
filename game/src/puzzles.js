// Puzzle rules: what each verb does on each hotspot, with or without a
// selected inventory item. The chain is story-driven — tea unlocks memory,
// memory unlocks the key, the key unlocks the oil — and every step answers
// at once with speech, sound and a flag the rest of the game can read.

import { beaconReady, giveItem, hasItem, removeItem, replaceItem, sayDialogue, thinkThought } from './state.js';
import { eliasLookLine, eliasTalkLine, letterText, winThought, wrenThoughtFor } from './dialogue.js';

function refuse(state, audio, text) {
  thinkThought(state, text);
  if (audio) audio.thud();
}

function succeed(state, audio, text, isDialogue) {
  if (isDialogue) sayDialogue(state, 'Wren', text);
  else thinkThought(state, text);
  if (audio) audio.chime();
}

export function applyLook(state, hotspot, audio) {
  if (hotspot.id === 'elias') {
    thinkThought(state, eliasLookLine(state));
    if (audio) audio.blip();
    return;
  }
  if (hotspot.id === 'letter') {
    state.flags.letterRead = true;
    sayDialogue(state, 'Letter', letterText());
    if (audio) audio.paper();
    return;
  }
  thinkThought(state, wrenThoughtFor(hotspot.id, state));
  if (audio) audio.blip();
}

export function applyTalk(state, hotspot, audio) {
  if (hotspot.id !== 'elias') {
    refuse(state, audio, 'No answer. It is not much for conversation.');
    return;
  }
  const first = !state.flags.metElias;
  state.flags.metElias = true;
  state.flags.heardCrankHint = true;
  state.flags.heardOilHint = true;
  state.flags.heardLensHint = true;
  sayDialogue(state, 'Elias', eliasTalkLine(state));
  if (audio) audio.voice();
  if (first) {
    setTimeout(() => {
      if (!state.flags.beaconLit) thinkThought(state, 'Crank on the shore. Oil in the boathouse. Cloth for the lens. And Elias needs warmth.');
    }, 5400);
  }
}

export function applyTake(state, hotspot, audio) {
  const f = state.flags;
  if (hotspot.id === 'driftwood') {
    if (f.crankTaken) { refuse(state, audio, 'Only wet wood now. The crank is already mine.'); return; }
    f.crankTaken = true;
    giveItem(state, 'crank');
    succeed(state, audio, 'Got it — the brass crank, wedged in the driftwood.');
    return;
  }
  if (hotspot.id === 'coatHooks') {
    if (f.clothTaken) { refuse(state, audio, 'Only oilskins left. The soft cloth is in my pocket.'); return; }
    f.clothTaken = true;
    giveItem(state, 'cloth');
    succeed(state, audio, 'A soft lens cloth, folded neat. Elias keeps it for glass.');
    return;
  }
  if (hotspot.id === 'kettleSpot') {
    if (f.kettleTaken) { refuse(state, audio, 'The kettle is already with me.'); return; }
    f.kettleTaken = true;
    giveItem(state, 'kettleEmpty');
    succeed(state, audio, 'Took the kettle. Empty — rain barrel first, then the fire.');
    return;
  }
  if (hotspot.id === 'boathouse') {
    if (!f.boathouseOpen) { refuse(state, audio, 'Locked. I need the boathouse key first.'); return; }
    if (f.oilTaken) { refuse(state, audio, 'The shelf is empty now. The oil can is mine.'); return; }
    f.oilTaken = true;
    giveItem(state, 'oilcan');
    succeed(state, audio, 'The oil can, full and heavy. Careful on the rocks.');
    return;
  }
  refuse(state, audio, 'That stays where it is. It belongs to the room.');
}

export function applyUseItem(state, hotspot, itemId, audio) {
  const f = state.flags;
  if (itemId === 'cloth' && hotspot.id === 'lens') {
    if (f.lensClean) { refuse(state, audio, 'Already clear. More rubbing would only smear it.'); return true; }
    f.lensClean = true;
    succeed(state, audio, 'Slow circles… the salt lifts. The lens is clear.');
    return true;
  }
  if (itemId === 'oilcan' && hotspot.id === 'reservoir') {
    if (f.reservoirFull) { refuse(state, audio, 'Full to the brim. Any more would spill.'); return true; }
    f.reservoirFull = true;
    removeItem(state, 'oilcan');
    succeed(state, audio, 'Oil glugs in, dark and shining. The reservoir is full.');
    return true;
  }
  if (itemId === 'crank' && hotspot.id === 'crankSocket') {
    if (f.crankFitted) { refuse(state, audio, 'Fitted and wound already. It turns true.'); return true; }
    f.crankFitted = true;
    removeItem(state, 'crank');
    succeed(state, audio, 'The crank seats with a click. I wind until the spring sings.');
    return true;
  }
  if (itemId === 'key' && hotspot.id === 'boathouse') {
    if (f.boathouseOpen) { refuse(state, audio, 'Already open. The lock hangs loose.'); return true; }
    f.boathouseOpen = true;
    succeed(state, audio, 'The key turns. The boathouse door swings wide.');
    return true;
  }
  if (itemId === 'kettleEmpty' && hotspot.id === 'rainBarrel') {
    replaceItem(state, 'kettleEmpty', 'kettleFull');
    succeed(state, audio, 'Filled at the rain barrel. Cold, clean water.');
    return true;
  }
  if (itemId === 'kettleFull' && hotspot.id === 'fireplace') {
    replaceItem(state, 'kettleFull', 'kettleHot');
    succeed(state, audio, 'On the fire it goes. Steam in a minute — tea for Elias.');
    return true;
  }
  if (itemId === 'kettleHot' && hotspot.id === 'elias') {
    removeItem(state, 'kettleHot');
    f.teaGiven = true;
    f.hasKey = true;
    giveItem(state, 'key');
    sayDialogue(state, 'Elias', 'Ah — warmth. Thank you, Wren. Here: the boathouse key. Oil can is on the shelf inside. Mind the step.');
    if (audio) audio.chime();
    return true;
  }
  if (itemId === 'kettleEmpty' && hotspot.id === 'elias') {
    sayDialogue(state, 'Elias', 'An empty kettle helps no one, Wren. Rain barrel, then fire.');
    if (audio) audio.voice();
    return true;
  }
  if (itemId === 'kettleFull' && hotspot.id === 'elias') {
    sayDialogue(state, 'Elias', 'Cold water? Put it on the fire first, girl.');
    if (audio) audio.voice();
    return true;
  }
  return false;
}

export function applyUseBare(state, hotspot, audio) {
  const f = state.flags;
  if (hotspot.id === 'lever') {
    if (f.beaconLit) { thinkThought(state, winThought()); if (audio) audio.chime(); return; }
    if (!beaconReady(state)) {
      const missing = [];
      if (!f.lensClean) missing.push('a clean lens');
      if (!f.reservoirFull) missing.push('oil in the reservoir');
      if (!f.crankFitted) missing.push('the crank fitted');
      refuse(state, audio, `The lever will not move. It still wants ${missing.join(', ')}.`);
      return;
    }
    f.beaconLit = true;
    state.screen = 'won';
    state.winShownAt = performance.now();
    sayDialogue(state, 'Wren', 'Light! The beam sweeps the water — and the ship turns away from the rocks.');
    if (audio) audio.beacon();
    return;
  }
  if (hotspot.id === 'boathouse' && !f.boathouseOpen) {
    if (hasItem(state, 'key')) {
      f.boathouseOpen = true;
      succeed(state, audio, 'The key turns. The boathouse door swings wide.');
      return;
    }
    refuse(state, audio, 'Locked fast. Elias keeps the key — if he can remember where.');
    return;
  }
  if (hotspot.id === 'boathouse' && f.boathouseOpen) {
    applyTake(state, hotspot, audio);
    return;
  }
  if (hotspot.id === 'lens' && hasItem(state, 'cloth')) { applyUseItem(state, hotspot, 'cloth', audio); return; }
  if (hotspot.id === 'reservoir' && hasItem(state, 'oilcan')) { applyUseItem(state, hotspot, 'oilcan', audio); return; }
  if (hotspot.id === 'crankSocket' && hasItem(state, 'crank')) { applyUseItem(state, hotspot, 'crank', audio); return; }
  if (hotspot.id === 'rainBarrel' && hasItem(state, 'kettleEmpty')) { applyUseItem(state, hotspot, 'kettleEmpty', audio); return; }
  if (hotspot.id === 'fireplace' && hasItem(state, 'kettleFull')) { applyUseItem(state, hotspot, 'kettleFull', audio); return; }
  if (hotspot.id === 'elias') { applyTalk(state, hotspot, audio); return; }
  if (hotspot.id === 'driftwood' || hotspot.id === 'coatHooks' || hotspot.id === 'kettleSpot') { applyTake(state, hotspot, audio); return; }
  thinkThought(state, wrenThoughtFor(hotspot.id, state));
  if (audio) audio.blip();
}

export function resolveHotspot(state, hotspot, audio) {
  if (hotspot.exitTo) return 'exit';
  if (state.selectedItem) {
    const used = applyUseItem(state, hotspot, state.selectedItem, audio);
    if (used) { state.selectedItem = null; return 'done'; }
    refuse(state, audio, 'That does not go together. Think like a keeper, Wren.');
    state.selectedItem = null;
    return 'done';
  }
  if (state.verb === 'look') applyLook(state, hotspot, audio);
  else if (state.verb === 'take') applyTake(state, hotspot, audio);
  else if (state.verb === 'talk') applyTalk(state, hotspot, audio);
  else applyUseBare(state, hotspot, audio);
  return 'done';
}

export function solutionSteps() {
  return [
    'Talk to Elias in the cottage to learn what the beacon needs.',
    'Take the kettle, fill it at the rain barrel on the shore, heat it at the fireplace.',
    'Give the hot kettle to Elias; he remembers and hands over the boathouse key.',
    'Take the brass crank from the driftwood and the soft cloth from the coat hooks.',
    'Unlock the boathouse and take the oil can.',
    'In the Lantern Room: clean the lens with the cloth, fill the reservoir with oil, fit the crank.',
    'Pull the lighting lever to relight the beacon.',
  ];
}
