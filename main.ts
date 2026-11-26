// Hartono Household Budget — entry hand-in program (Node 22, standard library only).
//
// Copies app/ and screenshots/ from this repository into the output
// directory and writes dossier.json with exactly what buildDossier
// from vendor/makefun-frontend.ts returns for them. Deterministic:
// the same repository always writes the same bytes.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-frontend.ts';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src).sort();
  for (const name of entries) {
    const from = join(src, name);
    const to = join(dest, name);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      cpSync(from, to);
    }
  }
}

function main(): void {
  const root = process.cwd();
  const appDir = join(root, 'app');
  const shotsDir = join(root, 'screenshots');

  if (!existsSync(appDir) || !statSync(appDir).isDirectory()) {
    throw new Error('app/: no such directory in the repository root');
  }
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
    throw new Error('screenshots/: no such directory in the repository root');
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Start clean so a stale file from an earlier run can never leak in.
  rmSync(join(OUTPUT_DIR, 'app'), { recursive: true, force: true });
  rmSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true, force: true });
  rmSync(join(OUTPUT_DIR, 'dossier.json'), { force: true });

  copyTree(appDir, join(OUTPUT_DIR, 'app'));
  copyTree(shotsDir, join(OUTPUT_DIR, 'screenshots'));

  const dossier = buildDossier(OUTPUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
}

main();
