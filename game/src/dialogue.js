// Dialogue and memory: what Wren thinks and what Elias says. Elias answers
// from the flags, so he remembers the tea, the crank and the dark beacon.

export function eliasTalkLine(state) {
  const f = state.flags;
  if (f.beaconLit) {
    return 'You did it, Wren. Look — she turns away from the rocks. Your light, that is.';
  }
  if (!f.metElias) {
    return 'Wren? Storm took the light, girl. Lens fogged, oil dry, and my crank gone to the shore. Help an old man think.';
  }
  if (f.teaGiven && !f.hasKey) {
    return 'Tea was kind. Now — boathouse key. I keep it safe, but my hands shake too much for locks tonight.';
  }
  if (f.crankTaken && !f.crankFitted) {
    return 'That is my crank you carry. Good hands. It fits the socket left of the lens, mind.';
  }
  if (f.lensClean && !f.reservoirFull) {
    return 'Lens shines again — I can tell from here. Oil next, Wren. Boathouse keeps the can.';
  }
  if (f.reservoirFull && !f.lensClean) {
    return 'Smell of oil, good. But a fogged lens throws no light. Soft cloth, slow circles.';
  }
  if (f.lensClean && f.reservoirFull && f.crankFitted) {
    return 'Clean, full, and wound. All that is left is the lever, Wren. Pull it like you mean it.';
  }
  return 'Cold in my bones tonight. A hot drink would set my memory straight, I reckon.';
}

export function eliasLookLine(state) {
  if (state.flags.teaGiven) {
    return 'Elias, warmer now, hands steadier. He watches the window for the ship.';
  }
  return 'Elias, keeper forty years. His hands tremble; the storm worries him more than he says.';
}

export function wrenThoughtFor(hotspotId, state) {
  const f = state.flags;
  switch (hotspotId) {
    case 'lens':
      return f.lensClean
        ? 'The lens is clear. It drinks the lamplight and throws it far.'
        : 'The great lens is fogged with salt. A soft cloth would clear it.';
    case 'reservoir':
      return f.reservoirFull
        ? 'Full of oil now. It smells sharp and ready.'
        : 'Dry as a bone. The lamp cannot burn without oil.';
    case 'crankSocket':
      return f.crankFitted
        ? 'The crank sits true. The mechanism is wound and waiting.'
        : 'An empty socket. The winding crank is missing.';
    case 'lever':
      return 'The lighting lever. It only answers when lens, oil and crank are ready.';
    case 'logbook':
      return 'Forty years of weather in Elias’s hand. Tonight’s page is blank.';
    case 'window':
      return 'Rain sideways. Far out, a ship’s light feels for the channel.';
    case 'fireplace':
      return 'A good fire. It could heat a kettle in no time.';
    case 'toolbox':
      return 'Screws, twine, a bent nail. Nothing for a beacon here.';
    case 'coatHooks':
      return 'Oilskins and Elias’s spare scarf. Something soft is folded in a pocket.';
    case 'letter':
      return 'A letter, unopened. The writing is careful and young.';
    case 'boathouse':
      return f.boathouseOpen
        ? 'Open. The oil can waits inside on its shelf.'
        : 'Locked fast. The key must be somewhere dry.';
    case 'driftwood':
      return 'Wrack from the last blow. Something brass glints in the tangle.';
    case 'gullNest':
      return 'A gull guards her nest like a tiny harbourmaster.';
    case 'rainBarrel':
      return 'Rain water, cold and clean. Good for a kettle.';
    case 'rockPool':
      return 'A pool with a crab who has seen worse storms than this.';
    case 'boat':
      return 'The rowboat, hauled high. No launching tonight.';
    default:
      return 'Worth a closer look.';
  }
}

export function introThought() {
  return 'The beacon is dark and the mail ship is coming. Lens, oil, crank — then light.';
}

export function winThought() {
  return 'The light turns. Out on the water, the ship answers — safe.';
}

export function letterText() {
  return 'Dear Elias — I am taking the shore path home at first light. Keep the lamp lit for me. — M.';
}
