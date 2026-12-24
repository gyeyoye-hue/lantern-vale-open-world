// Lantern Vale hand-in program.
//
// Copies the static browser game and its screenshots into the output
// directory, then asks the kit library to describe exactly what was copied.
// The grader runs this twice, so every step here is deterministic: directory
// entries are visited in sorted order and no clock or random value is read.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  )) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) copyTree(source, target);
    else if (entry.isFile()) cpSync(source, target);
  }
}

function requireDirectory(name: string): string {
  const path = join(repoRoot, name);
  if (!existsSync(path)) throw new Error(`missing ${name}/ beside main.ts`);
  return path;
}

mkdirSync(outputDir, { recursive: true });
for (const name of ['game', 'screenshots']) {
  const target = join(outputDir, name);
  rmSync(target, { recursive: true, force: true });
  copyTree(requireDirectory(name), target);
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Lantern Vale: game, screenshots and dossier.json written to ${outputDir}`);
