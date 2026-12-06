// Hand-in program for The Last Light of Gull Rock (Node 22, standard library only).
// The repository beside this file holds the playable game under game/ and its
// screenshots under screenshots/. This program copies both to the output
// directory and writes dossier.json there with the vendored make.fun library,
// so the judge reads exactly the files the browser plays.
//
// In the grader the output directory is /output. Locally, MAKEFUN_OUTPUT_DIR
// stands in for it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Every input path is resolved relative to this script, never to the working
// directory, so the program runs the same from any folder. Both grader runs
// must write identical bytes: the copy is plain and buildDossier is
// deterministic for a fixed directory.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's gate: the text cap shapes the dossier bytes, the
// rest refuse early anything the scorer would refuse (screenshot count and
// size, game file count and total bytes, path length).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shotsSource = join(repoRoot, 'screenshots');
  if (existsSync(shotsSource)) {
    cpSync(shotsSource, join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

copyEntryTree();
writeDossier();
