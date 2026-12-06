// Boot and the one loop: clicks become walks, walks become actions, and
// every action answers at once. Wren walks to the hotspot first (fast, no
// waiting), then the puzzle rules speak. Title, help, pause and win screens
// share the same loop; ?shot= stages a screenshot instead.

import { WALK_SPEED } from './config.js';
import { createGameState, goToScene, thinkThought } from './state.js';
import { hotspotAt } from './scenes.js';
import { resolveHotspot } from './puzzles.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_HELP, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { stageShot } from './shots.js';
import { introThought } from './dialogue.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const state = createGameState();
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce(message) {
  if (statusEl) statusEl.textContent = message;
}

function resetGame() {
  const fresh = createGameState();
  fresh.screen = SCREEN_PLAY;
  Object.assign(state, fresh);
  thinkThought(state, introThought());
  announce('Playing. The beacon is dark. Clean the lens, fill the reservoir, fit the crank, pull the lever.');
}

function walkToward(dt) {
  const p = state.player;
  if (p.targetX === null) return;
  const dx = p.targetX - p.x;
  const dist = Math.abs(dx);
  const step = WALK_SPEED * dt;
  if (dist <= step) {
    p.x = p.targetX;
    p.facing = dx >= 0 ? 1 : -1;
    p.targetX = null;
    const pending = p.pending;
    p.pending = null;
    if (pending) finishPending(pending);
    return;
  }
  p.facing = dx >= 0 ? 1 : -1;
  p.x += Math.sign(dx) * step;
  p.walkPhase += dt * 11;
}

function finishPending(hotspot) {
  if (hotspot.exitTo) {
    goToScene(state, hotspot.exitTo, hotspot.entryX);
    audio.blip();
    announce(`Now in ${hotspot.name}.`);
    return;
  }
  resolveHotspot(state, hotspot, audio);
  if (state.dialogue) announce(`${state.dialogue.speaker}: ${state.dialogue.text}`);
  else if (state.thought) announce(state.thought.text);
  if (state.screen === SCREEN_WON) announce('The beacon is lit. You win.');
}

function handleClick(click, input) {
  audio.unlock();
  if (state.screen === SCREEN_TITLE) {
    resetGame();
    audio.chime();
    return;
  }
  if (state.screen === SCREEN_HELP) {
    state.screen = SCREEN_PLAY;
    return;
  }
  if (state.screen === SCREEN_WON) {
    resetGame();
    audio.chime();
    return;
  }
  if (state.screen === SCREEN_PAUSED) return;
  const verbId = input.verbAt(click.x, click.y);
  if (verbId) {
    state.verb = verbId;
    state.selectedItem = null;
    audio.blip();
    return;
  }
  const invIndex = input.inventoryIndexAt(click.x, click.y);
  if (invIndex >= 0) {
    const itemId = state.inventory[invIndex];
    if (itemId) {
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      audio.blip();
      announce(state.selectedItem ? `Selected ${itemId}. Now click a hotspot.` : 'Selection cleared.');
    }
    return;
  }
  const hotspot = hotspotAt(state.scene, click.x, click.y);
  if (hotspot) {
    state.player.targetX = hotspot.walkX;
    state.player.pending = hotspot;
    state.player.facing = hotspot.walkX >= state.player.x ? 1 : -1;
    audio.step();
    return;
  }
  if (click.y < 592) {
    state.player.targetX = Math.max(60, Math.min(1220, click.x));
    state.player.pending = null;
    state.selectedItem = null;
  }
}

function handleKey(key) {
  audio.unlock();
  const k = key.toLowerCase();
  if (state.screen === SCREEN_TITLE && (k === ' ' || k === 'enter')) { resetGame(); audio.chime(); return; }
  if (state.screen === SCREEN_WON && (k === ' ' || k === 'enter')) { resetGame(); audio.chime(); return; }
  if (k === 'h') {
    state.screen = state.screen === SCREEN_HELP ? SCREEN_PLAY : SCREEN_HELP;
    return;
  }
  if (k === 'p' && (state.screen === SCREEN_PLAY || state.screen === SCREEN_PAUSED)) {
    state.screen = state.screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
    announce(state.screen === SCREEN_PAUSED ? 'Paused.' : 'Playing.');
    return;
  }
  if (k === 'm') {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    announce(state.muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;
  if (k === '1') state.verb = 'look';
  else if (k === '2') state.verb = 'take';
  else if (k === '3') state.verb = 'use';
  else if (k === '4') state.verb = 'talk';
  else if (k === 'escape') state.selectedItem = null;
  else if (k === 'arrowleft' || k === 'a') state.player.targetX = Math.max(60, state.player.x - 120);
  else if (k === 'arrowright' || k === 'd') state.player.targetX = Math.min(1220, state.player.x + 120);
  else return;
  state.selectedItem = ['1', '2', '3', '4'].includes(k) ? null : state.selectedItem;
  audio.blip();
}

function runShot(name) {
  const staged = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, staged.mouse, performance.now());
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer);
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const click of input.takeClicks()) handleClick(click, input);
    for (const key of input.takeKeys()) handleKey(key);
    state.hover = input.hoverFor(state);
    if (state.screen === SCREEN_PLAY) walkToward(dt);
    state.elapsed += dt;
    renderer.draw(state, input.mouse, now);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });
  announce('The Last Light of Gull Rock. Click to begin.');
  requestAnimationFrame(frame);
}

if (shotName) runShot(shotName);
else runGame();
