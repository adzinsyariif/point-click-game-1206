// Painting only: game state in, pixels out. Each scene is drawn with a
// clear focal point (the lens, the fire, the boathouse), characters read by
// silhouette, and the UI — dialogue, verbs, inventory, cursor — stays in the
// same night palette so a screenshot reads at a glance.

import { FIELD, FONT_LABEL, FONT_UI, ITEMS, PALETTE, SCENE_IDS, VERBS } from './config.js';
import { hotspotsFor, sceneTitle } from './scenes.js';
import { puzzleProgress, speechVisible } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_HELP = 'help';
export const SCREEN_WON = 'won';

const VERB_Y = 648;
const VERB_H = 44;
const INV_Y = 600;
const INV_H = 48;

export function verbButtonRect(index) {
  return { x: 24 + index * 112, y: VERB_Y, w: 100, h: VERB_H };
}

export function inventorySlotRect(index) {
  return { x: 500 + index * 72, y: INV_Y, w: 64, h: INV_H };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, lit) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, PALETTE.nightTop);
  grad.addColorStop(0.55, PALETTE.nightMid);
  grad.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(244,234,210,0.85)';
  const stars = [[90, 60], [240, 110], [420, 50], [700, 80], [920, 55], [1120, 120], [580, 140], [1010, 90]];
  for (const [sx, sy] of stars) ctx.fillRect(sx, sy, 3, 3);
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.arc(1150, 85, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.nightTop;
  ctx.beginPath();
  ctx.arc(1132, 75, 30, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = 'rgba(255,233,168,0.16)';
    ctx.beginPath();
    ctx.moveTo(640, 200);
    ctx.lineTo(1280, 90);
    ctx.lineTo(1280, 330);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSea(ctx, t) {
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(0, 430, FIELD.width, 160);
  ctx.strokeStyle = 'rgba(184,212,226,0.55)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row += 1) {
    const y = 460 + row * 32;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      const yy = y + Math.sin((x / 90) + t * 1.4 + row) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawShip(ctx, lit, t) {
  const x = lit ? 1080 : 1010 + Math.sin(t * 0.4) * 8;
  const y = 400;
  ctx.fillStyle = '#101c28';
  ctx.beginPath();
  ctx.moveTo(x - 70, y);
  ctx.lineTo(x + 70, y);
  ctx.lineTo(x + 48, y + 22);
  ctx.lineTo(x - 48, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 4, y - 52, 8, 52);
  ctx.fillStyle = lit ? '#ffe9a8' : '#d9a441';
  ctx.beginPath();
  ctx.arc(x, y - 56, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `13px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText(lit ? 'mail ship — safe' : 'mail ship', x, y + 42);
}

function drawFloor(ctx, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, FIELD.floorY - 30, FIELD.width, FIELD.height - FIELD.floorY + 30);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, FIELD.floorY - 30, 3, 90);
}

function drawLens(ctx, state, t) {
  const cx = 640;
  const cy = 220;
  const lit = state.flags.beaconLit;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(cx - 150, cy + 90, 300, 26);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 150, cy + 90, 300, 6);
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 190);
  glow.addColorStop(0, lit ? 'rgba(255,233,168,0.95)' : 'rgba(159,216,232,0.35)');
  glow.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.lensGlass;
  ctx.beginPath();
  ctx.arc(cx, cy, 105, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(34,48,60,0.35)';
  ctx.lineWidth = 3;
  for (const r of [70, 40]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = lit ? PALETTE.lensGlow : '#5b7d92';
  ctx.beginPath();
  ctx.arc(cx, cy, 24 + (lit ? Math.sin(t * 3) * 3 : 0), 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.lensClean) {
    ctx.fillStyle = 'rgba(120,140,150,0.5)';
    ctx.beginPath();
    ctx.arc(cx - 30, cy - 20, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 15px ${FONT_LABEL}`;
    ctx.textAlign = 'center';
    ctx.fillText('fogged', cx, cy + 145);
  } else {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 15px ${FONT_LABEL}`;
    ctx.textAlign = 'center';
    ctx.fillText(lit ? 'lit!' : 'clean', cx, cy + 145);
  }
}

function drawReservoir(ctx, state) {
  const x = 820;
  const y = 300;
  ctx.fillStyle = PALETTE.rockDark;
  roundRect(ctx, x, y, 150, 130, 12);
  ctx.fill();
  ctx.fillStyle = state.flags.reservoirFull ? '#3a2c14' : '#5b6b78';
  roundRect(ctx, x + 18, y + 30, 114, 80, 8);
  ctx.fill();
  ctx.fillStyle = state.flags.reservoirFull ? PALETTE.brassBright : PALETTE.uiMuted;
  ctx.font = `bold 14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.reservoirFull ? 'FULL' : 'DRY', x + 75, y + 74);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.fillText('Oil Reservoir', x + 75, y + 152);
}

function drawCrankSocket(ctx, state) {
  const x = 320;
  const y = 320;
  ctx.fillStyle = PALETTE.woodMid;
  roundRect(ctx, x, y, 130, 110, 10);
  ctx.fill();
  ctx.fillStyle = '#1c140c';
  ctx.beginPath();
  ctx.arc(x + 65, y + 55, 26, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.crankFitted) {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + 65, y + 55);
    ctx.lineTo(x + 105, y + 25);
    ctx.stroke();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.arc(x + 108, y + 22, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.crankFitted ? 'Crank fitted' : 'Crank Socket', x + 65, y + 132);
}

function drawLever(ctx, state) {
  const x = 1020;
  const y = 300;
  ctx.fillStyle = PALETTE.rockDark;
  roundRect(ctx, x, y + 90, 110, 70, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 55, y + 95);
  ctx.lineTo(x + (state.flags.beaconLit ? 80 : 30), y + 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.scarfRed;
  ctx.beginPath();
  ctx.arc(x + (state.flags.beaconLit ? 80 : 30), y + 10, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Lighting Lever', x + 55, y + 182);
}

function drawLogbook(ctx) {
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 140, 380, 150, 90, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('LOGBOOK', 215, 420);
  ctx.font = `13px ${FONT_LABEL}`;
  ctx.fillText('Keeper Logbook', 215, 490);
}

function drawWindowStorm(ctx, state, t) {
  ctx.fillStyle = '#0e2233';
  roundRect(ctx, 1060, 90, 170, 180, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodMid;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(184,212,226,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const rx = 1075 + i * 20;
    const ry = 100 + ((t * 90 + i * 37) % 150);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8, ry + 22);
    ctx.stroke();
  }
  ctx.fillStyle = '#101c28';
  ctx.beginPath();
  ctx.moveTo(1110, 225);
  ctx.lineTo(1180, 225);
  ctx.lineTo(1168, 238);
  ctx.lineTo(1122, 238);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1142, 198, 5, 27);
  ctx.fillStyle = state.flags.beaconLit ? '#ffe9a8' : '#d9a441';
  ctx.beginPath();
  ctx.arc(1145, 195, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `11px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('mail ship', 1145, 256);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Storm Window', 1145, 290);
}

function drawStairs(ctx, x, y, label) {
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 4; i += 1) ctx.fillRect(x + i * 8, y + 60 - i * 16, 110, 14);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 60, y + 130);
}

function drawLanternRoom(ctx, state, t) {
  drawSky(ctx, state.flags.beaconLit);
  ctx.fillStyle = '#24384a';
  ctx.fillRect(0, 60, FIELD.width, 470);
  ctx.fillStyle = 'rgba(255,233,168,0.08)';
  ctx.fillRect(0, 60, FIELD.width, 470);
  drawFloor(ctx, '#3a2c1e');
  drawLens(ctx, state, t);
  drawReservoir(ctx, state);
  drawCrankSocket(ctx, state);
  drawLever(ctx, state);
  drawLogbook(ctx);
  drawWindowStorm(ctx, state, t);
  drawStairs(ctx, 60, 430, 'Stairs ↓ Cottage');
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 20px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('The Lantern Room — Gull Rock', 24, 42);
}

function drawFireplace(ctx, t) {
  ctx.fillStyle = '#5a3a28';
  roundRect(ctx, 180, 260, 220, 220, 10);
  ctx.fill();
  ctx.fillStyle = '#1c1008';
  roundRect(ctx, 220, 330, 140, 120, 8);
  ctx.fill();
  const flick = Math.sin(t * 9) * 6;
  ctx.fillStyle = PALETTE.fireOrange;
  ctx.beginPath();
  ctx.moveTo(255, 445);
  ctx.quadraticCurveTo(290, 360 + flick, 325, 445);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(270, 445);
  ctx.quadraticCurveTo(290, 390 - flick, 310, 445);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Fireplace', 290, 502);
}

function drawToolbox(ctx) {
  ctx.fillStyle = PALETTE.scarfRed;
  roundRect(ctx, 820, 380, 160, 90, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(820, 415, 160, 8);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Toolbox', 900, 490);
}

function drawKettleSpot(ctx, state) {
  if (state.flags.kettleTaken) {
    ctx.fillStyle = PALETTE.uiMuted;
    ctx.font = `14px ${FONT_LABEL}`;
    ctx.textAlign = 'center';
    ctx.fillText('Kettle (taken)', 755, 450);
    return;
  }
  ctx.fillStyle = '#8fa3b3';
  ctx.beginPath();
  ctx.arc(755, 390, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b6b78';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(755, 372, 26, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Kettle', 755, 450);
}

function drawCoatHooks(ctx, state) {
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(1000, 200, 150, 18);
  ctx.fillStyle = PALETTE.eliasCoat;
  roundRect(ctx, 1015, 218, 44, 110, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.coatYellow;
  roundRect(ctx, 1075, 218, 44, 110, 8);
  ctx.fill();
  if (!state.flags.clothTaken) {
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 1082, 260, 30, 26, 4);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Coat Hooks', 1075, 368);
}

function drawLetterTable(ctx) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(380, 430, 170, 16);
  ctx.fillRect(395, 446, 14, 60);
  ctx.fillRect(520, 446, 14, 60);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 410, 398, 110, 34, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `13px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('✉  letter', 465, 420);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.fillText('Letter on Table', 465, 490);
}

function drawCottage(ctx, state, t) {
  ctx.fillStyle = '#2e2418';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#3d2f1f';
  ctx.fillRect(0, 60, FIELD.width, 470);
  drawFloor(ctx, '#4a3220');
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 20px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText("Keeper's Cottage", 24, 42);
  drawFireplace(ctx, t);
  drawToolbox(ctx);
  drawKettleSpot(ctx, state);
  drawCoatHooks(ctx, state);
  drawLetterTable(ctx);
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 60, 300, 130, 210, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(165, 410, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Door → Shore', 125, 530);
  drawStairs(ctx, 1060, 420, 'Stairs ↑ Lantern');
}

function drawBoathouse(ctx, state) {
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 880, 230, 240, 250, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodMid;
  ctx.beginPath();
  ctx.moveTo(860, 235);
  ctx.lineTo(1000, 165);
  ctx.lineTo(1140, 235);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.flags.boathouseOpen ? '#120c06' : '#2c1c10';
  roundRect(ctx, 930, 300, 140, 180, 6);
  ctx.fill();
  if (!state.flags.boathouseOpen) {
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, 985, 375, 30, 36, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 13px ${FONT_LABEL}`;
    ctx.textAlign = 'center';
    ctx.fillText('LOCK', 1000, 398);
  } else if (!state.flags.oilTaken) {
    ctx.fillStyle = PALETTE.scarfRed;
    roundRect(ctx, 975, 360, 50, 70, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `bold 12px ${FONT_LABEL}`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 1000, 398);
  }
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Boathouse Door', 1000, 502);
}

function drawShore(ctx, state, t) {
  drawSky(ctx, state.flags.beaconLit);
  drawSea(ctx, t);
  drawShip(ctx, state.flags.beaconLit, t);
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, 530);
  ctx.lineTo(320, 470);
  ctx.lineTo(700, 510);
  ctx.lineTo(1280, 480);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rockLight;
  ctx.beginPath();
  ctx.ellipse(300, 500, 150, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(190, 480);
  ctx.lineTo(410, 460);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(220, 495);
  ctx.lineTo(390, 480);
  ctx.stroke();
  if (!state.flags.crankTaken) {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(290, 462);
    ctx.lineTo(325, 438);
    ctx.stroke();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.arc(328, 435, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('Driftwood', 300, 540);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.beginPath();
  ctx.moveTo(90, 380);
  ctx.lineTo(340, 380);
  ctx.lineTo(305, 425);
  ctx.lineTo(125, 425);
  ctx.closePath();
  ctx.fill();
  ctx.fillText('Rowboat', 215, 450);
  ctx.fillStyle = '#6e4a2c';
  ctx.beginPath();
  ctx.ellipse(565, 235, 80, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(565, 215, 30, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.fireOrange;
  ctx.beginPath();
  ctx.moveTo(590, 212);
  ctx.lineTo(608, 218);
  ctx.lineTo(590, 222);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.fillText('Gull Nest', 565, 275);
  ctx.fillStyle = PALETTE.woodMid;
  roundRect(ctx, 700, 380, 130, 120, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.seaFoam;
  ctx.fillRect(712, 392, 106, 14);
  ctx.fillStyle = PALETTE.uiText;
  ctx.fillText('Rain Barrel', 765, 522);
  ctx.fillStyle = 'rgba(159,216,232,0.6)';
  ctx.beginPath();
  ctx.ellipse(475, 510, 90, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.fillText('Rock Pool', 475, 560);
  drawBoathouse(ctx, state);
  ctx.fillStyle = PALETTE.uiText;
  ctx.fillText('Path → Cottage', 1140, 560);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 20px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('Rocky Shore', 24, 42);
}

function drawWren(ctx, state, t) {
  const p = state.player;
  const bob = p.targetX !== null ? Math.abs(Math.sin(p.walkPhase)) * 5 : Math.sin(t * 2) * 1.5;
  const x = p.x;
  const y = p.y - bob;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, p.y + 52, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#24384a';
  ctx.fillRect(x - 16, y + 18, 12, 34);
  ctx.fillRect(x + 5, y + 18, 12, 34);
  ctx.fillStyle = PALETTE.coatYellow;
  roundRect(ctx, x - 24, y - 42, 48, 66, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.scarfRed;
  ctx.fillRect(x - 24, y - 40, 48, 12);
  ctx.fillStyle = PALETTE.skinTone;
  ctx.beginPath();
  ctx.arc(x, y - 58, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c1e';
  ctx.beginPath();
  ctx.arc(x, y - 66, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 13px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('WREN', x, y - 84);
}

function drawElias(ctx, state, t) {
  const x = 605;
  const y = 400 + Math.sin(t * 1.6) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 72, 36, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.eliasCoat;
  roundRect(ctx, x - 28, y - 50, 56, 105, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.skinTone;
  ctx.beginPath();
  ctx.arc(x, y - 68, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 58);
  ctx.lineTo(x + 14, y - 58);
  ctx.lineTo(x, y - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.eliasHat;
  ctx.fillRect(x - 26, y - 86, 52, 10);
  ctx.fillRect(x - 16, y - 102, 32, 18);
  if (state.flags.teaGiven) {
    ctx.fillStyle = PALETTE.paper;
    roundRect(ctx, x + 30, y - 20, 26, 20, 4);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 13px ${FONT_LABEL}`;
  ctx.textAlign = 'center';
  ctx.fillText('ELIAS', x, y - 112);
}

function drawHotspotHints(ctx, state) {
  for (const h of hotspotsFor(state.scene)) {
    const isHover = state.hover && state.hover.id === h.id;
    ctx.strokeStyle = isHover ? PALETTE.hotspotGlow : 'rgba(255,217,122,0.45)';
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, h.x, h.y, h.w, h.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawItemIcon(ctx, itemId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === 'crank') {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(10, -10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.arc(13, -13, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'cloth') {
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -16, -12, 32, 24, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.seaFoam;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (itemId.startsWith('kettle')) {
    ctx.fillStyle = '#8fa3b3';
    ctx.beginPath();
    ctx.arc(0, 4, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5b6b78';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -6, 12, Math.PI, 0);
    ctx.stroke();
    if (itemId === 'kettleHot') {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -16);
      ctx.quadraticCurveTo(-2, -24, -6, -30);
      ctx.stroke();
    }
  } else if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.scarfRed;
    ctx.beginPath();
    ctx.arc(-8, -14, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'oilcan') {
    ctx.fillStyle = PALETTE.scarfRed;
    roundRect(ctx, -12, -16, 24, 32, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `bold 10px ${FONT_LABEL}`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 4);
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawSpeech(ctx, state, now) {
  const speech = speechVisible(state, now);
  if (!speech) return;
  const isDialogue = Boolean(speech.speaker);
  const label = isDialogue ? speech.speaker : 'Wren thinks';
  const boxX = 180;
  const boxY = 468;
  const boxW = 920;
  ctx.fillStyle = 'rgba(244,234,210,0.97)';
  roundRect(ctx, boxX, boxY, boxW, 92, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.scarfRed;
  roundRect(ctx, boxX + 16, boxY + 10, 150, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 14px ${FONT_LABEL}`;
  ctx.textAlign = 'left';
  ctx.fillText(label, boxX + 26, boxY + 27);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `italic 19px ${FONT_UI}`;
  const lines = wrapText(ctx, speech.text, boxW - 40);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, boxX + 20, boxY + 58 + i * 24));
}

function drawUiBar(ctx, state) {
  ctx.fillStyle = PALETTE.uiBar;
  ctx.fillRect(0, 592, FIELD.width, 128);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.fillRect(0, 592, FIELD.width, 3);
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.font = `bold 12px ${FONT_LABEL}`;
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 500, 605);
  for (let i = 0; i < 5; i += 1) {
    const r = inventorySlotRect(i);
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#3a2c14' : '#24384a';
    roundRect(ctx, r.x, r.y + 8, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassBright : 'rgba(159,180,196,0.5)';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + 32);
      ctx.fillStyle = PALETTE.uiText;
      ctx.font = `11px ${FONT_LABEL}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].short, r.x + r.w / 2, r.y + 66);
    } else {
      ctx.fillStyle = 'rgba(159,180,196,0.5)';
      ctx.font = `11px ${FONT_LABEL}`;
      ctx.textAlign = 'center';
      ctx.fillText('empty', r.x + r.w / 2, r.y + 38);
    }
  }
  VERBS.forEach((verb, i) => {
    const r = verbButtonRect(i);
    const active = state.verb === verb.id && !state.selectedItem;
    ctx.fillStyle = active ? PALETTE.brass : '#24384a';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = active ? PALETTE.ink : PALETTE.uiText;
    ctx.font = `bold 16px ${FONT_LABEL}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} ${verb.label}`, r.x + r.w / 2, r.y + 28);
  });
  const done = puzzleProgress(state);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.textAlign = 'left';
  ctx.fillText(`Beacon: ${done}/3 ready`, 24, 624);
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.font = `12px ${FONT_LABEL}`;
  ctx.fillText(sceneTitle(state.scene), 24, 642);
  ctx.textAlign = 'right';
  ctx.fillText(state.muted ? 'M: sound off' : 'M: sound on · H: help · P: pause', 1256, 624);
  if (state.selectedItem) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = `bold 14px ${FONT_LABEL}`;
    ctx.textAlign = 'right';
    ctx.fillText(`Use ${ITEMS[state.selectedItem].name} on…`, 1256, 642);
  }
}

function drawCursor(ctx, state, mouse) {
  if (!mouse) return;
  const label = state.hover
    ? (state.selectedItem ? `Use ${ITEMS[state.selectedItem].short} on ${state.hover.name}` : `${VERBS.find((v) => v.id === state.verb).label} ${state.hover.name}`)
    : (state.selectedItem ? `Use ${ITEMS[state.selectedItem].short}…` : 'Walk');
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = `bold 14px ${FONT_LABEL}`;
  const w = ctx.measureText(label).width + 20;
  const lx = Math.min(mouse.x + 14, FIELD.width - w - 8);
  const ly = Math.max(mouse.y - 34, 8);
  ctx.fillStyle = 'rgba(11,22,32,0.92)';
  roundRect(ctx, lx, ly, w, 26, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'left';
  ctx.fillText(label, lx + 10, ly + 18);
}

function drawTitle(ctx, t) {
  drawSky(ctx, false);
  ctx.fillStyle = 'rgba(11,22,32,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 56px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('The Last Light of Gull Rock', 640, 190);
  ctx.font = `italic 22px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillText('A point-and-click adventure in three rooms and one storm', 640, 235);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = `18px ${FONT_LABEL}`;
  const lines = [
    'The beacon is dark. The mail ship is coming.',
    'Clean the lens. Fill the reservoir. Find the crank. Pull the lever.',
    '',
    'Click hotspots to walk and use them · Keys 1–4 choose verbs',
    'Click an inventory object, then a hotspot, to use it there',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 300 + i * 30));
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, 490, 490, 300, 58, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 22px ${FONT_LABEL}`;
  ctx.fillText('Click to begin', 640, 527);
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.font = `14px ${FONT_LABEL}`;
  ctx.fillText('Mouse + keyboard · sound on for chimes · H for help', 640, 590);
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(11,22,32,0.88)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 240, 110, 800, 470, 16);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 28px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('How to play', 640, 165);
  ctx.font = `17px ${FONT_LABEL}`;
  ctx.textAlign = 'left';
  const lines = [
    '• Click a dashed hotspot: Wren walks there and acts at once.',
    '• The cursor always names what will answer back.',
    '• Verbs: 1 Look · 2 Take · 3 Use · 4 Talk (or click the buttons).',
    '• Inventory: click an object to select it, then click a hotspot.',
    '• Elias remembers. Talk to him again after you help him.',
    '• Exits: stairs and doors move between the three scenes.',
    '• Goal: lens clean + reservoir full + crank fitted, then the lever.',
    '• P pause · M mute · H help · Space also starts / restarts.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 300, 215 + i * 36));
  ctx.textAlign = 'center';
  ctx.font = `bold 16px ${FONT_LABEL}`;
  ctx.fillText('Click or press H to return', 640, 540);
}

function drawWon(ctx, state, t) {
  drawLanternRoom(ctx, state, t);
  drawWren(ctx, state, t);
  ctx.fillStyle = 'rgba(11,22,32,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 300, 170, 680, 300, 16);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 36px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('The light is lit.', 640, 240);
  ctx.font = `18px ${FONT_LABEL}`;
  const lines = [
    'The beam sweeps the water. The mail ship turns, safe,',
    'and Elias’s logbook gets its last line of the night:',
    '“Beacon relit by Wren. Ship safe. Storm passing.”',
    '',
    'Thank you for playing The Last Light of Gull Rock.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 285 + i * 30));
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, 490, 500, 300, 54, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 20px ${FONT_LABEL}`;
  ctx.fillText('Click to play again', 640, 534);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * (canvas.width / rect.width);
    const py = (clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  function draw(state, mouse, now) {
    const t = now / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (state.screen === SCREEN_TITLE) {
      drawTitle(ctx, t);
      drawCursor(ctx, state, mouse);
      return;
    }
    if (state.screen === SCREEN_HELP) {
      drawHelp(ctx);
      drawCursor(ctx, state, mouse);
      return;
    }
    if (state.screen === SCREEN_WON) {
      drawWon(ctx, state, t);
      drawCursor(ctx, state, mouse);
      return;
    }
    if (state.scene === SCENE_IDS.LANTERN) drawLanternRoom(ctx, state, t);
    else if (state.scene === SCENE_IDS.COTTAGE) {
      drawCottage(ctx, state, t);
      drawElias(ctx, state, t);
    } else drawShore(ctx, state, t);
    drawHotspotHints(ctx, state);
    drawWren(ctx, state, t);
    drawSpeech(ctx, state, now);
    drawUiBar(ctx, state);
    if (state.screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(11,22,32,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.paper;
      ctx.font = `bold 36px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.fillText('Paused — press P to resume', 640, 360);
    }
    drawCursor(ctx, state, mouse);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
