// Double Bloom — spot the difference. Entry program (Node 22+, standard
// library only): copies the static game in game/ and the screenshots in
// screenshots/ beside this file into the output directory, then writes
// dossier.json with the vendored make.fun library so the judge can read
// the entry. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output;
// with neither set, it writes to ./out beside this file.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//   then serve game/ with any static server and open game/index.html

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, 'out');

// The grader mounts a writable output directory (possibly read-only
// parents elsewhere), so: create it if needed, clear only its contents,
// and never remove or chmod the directory itself.
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The dossier is byte-for-byte what buildDossier writes from the copied
// game/ and screenshots/ under this competition's caps.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Make every handed-in file world-readable, whatever umask we ran under.
function chmodTree(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) chmodTree(path);
    else chmodSync(path, 0o644);
  }
}
chmodTree(outDir);

console.log(`Double Bloom handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outDir}`);
