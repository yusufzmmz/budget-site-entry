// Hearth & Ledger — entry program (Node 22, standard library only).
//
// The site itself is the static app/ folder next to this file: plain HTML,
// CSS and ES modules a browser opens with no build step and no network.
// This program's one job is the hand-in: copy app/ and screenshots/ into
// the output folder and write dossier.json there with the kit's vendored
// buildDossier, so the scorer can rebuild the same dossier from the same
// files and compare byte for byte. vendor/makefun-frontend.ts stays
// exactly as the kit shipped it — that comparison is the point of it.
//
// Run it locally the way the grader does, with an output folder standing
// in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The caps are the gate's own (at most 4 screenshots of 256 KiB, at most
// 993 app entries and 16 MiB, dossier text cut at 160 KiB): passing them
// here means the dossier this writes is the one the scorer writes too.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`handed in: app + screenshots + dossier.json (${dossier.length} bytes) -> ${outDir}`);
