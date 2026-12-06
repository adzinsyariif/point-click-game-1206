// Input: mouse position and clicks plus keyboard verbs. Clicks are queued
// as field coordinates for main.js to resolve; hover is computed here so the
// cursor can name the hotspot under it every frame.

import { VERBS } from './config.js';
import { hotspotAt } from './scenes.js';
import { inventorySlotRect, verbButtonRect } from './render.js';

export function createInput(canvas, renderer) {
  const mouse = { x: 640, y: 360, inside: true };
  const clicks = [];
  const keys = [];

  function fieldPos(event) {
    return renderer.toField(event.clientX, event.clientY);
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = fieldPos(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => { mouse.inside = false; });
  canvas.addEventListener('pointerdown', (event) => {
    const p = fieldPos(event);
    mouse.x = p.x;
    mouse.y = p.y;
    clicks.push({ x: p.x, y: p.y });
  });
  window.addEventListener('keydown', (event) => {
    keys.push(event.key);
    if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
  });

  return {
    mouse,
    takeClicks() {
      const out = clicks.slice();
      clicks.length = 0;
      return out;
    },
    takeKeys() {
      const out = keys.slice();
      keys.length = 0;
      return out;
    },
    hoverFor(state) {
      if (state.screen !== 'play') return null;
      return hotspotAt(state.scene, mouse.x, mouse.y);
    },
    verbAt(x, y) {
      for (let i = 0; i < VERBS.length; i += 1) {
        const r = verbButtonRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return VERBS[i].id;
      }
      return null;
    },
    inventoryIndexAt(x, y) {
      for (let i = 0; i < 5; i += 1) {
        const r = inventorySlotRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y + 8 && y <= r.y + 8 + r.h) return i;
      }
      return -1;
    },
  };
}
