// THE LAST LANTERN entrypoint (Node 22, standard library only).
// The playable game is game/ — static files a desktop browser loads offline:
// a hand-drawn escape room in one frame (src/room.js renders the clockmaker's
// vault, src/state.js holds the three-lock puzzle chain, src/main.js handles
// clicks, keypad and dial, src/audio.js synthesises every sound). This
// program copies game/ and screenshots/ beside it into the output directory
// and writes dossier.json with the vendored make.fun library, byte-identical
// on every run: no clock, no randomness, sorted copies only.
// Locally: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const lastLanternEntry = 'THE LAST LANTERN';
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots')))
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Caps from the competition gate: 3-4 screenshots of at most 256 KiB, game
// tree within 993 files / 48 MiB, dossier text capped so the judge view
// stays readable.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`${lastLanternEntry}: dossier ${Buffer.byteLength(dossier)} bytes -> ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`${lastLanternEntry}: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
