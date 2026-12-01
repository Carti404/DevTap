// Regla 03 §1: ningún archivo de código fuente supera 300 líneas.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const LIMIT = 300;
const ROOTS = ['src', 'server', 'tests', 'scripts'];
const EXT = /\.(ts|tsx|css|mjs)$/;
const offenders = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (EXT.test(name)) {
      const lines = readFileSync(path, 'utf8').split('\n').length;
      if (lines > LIMIT) offenders.push(`${path}: ${lines}`);
    }
  }
}

ROOTS.forEach((root) => {
  try {
    walk(root);
  } catch {
    // carpeta opcional ausente
  }
});
if (offenders.length) {
  console.error(`Archivos con más de ${LIMIT} líneas:\n${offenders.join('\n')}`);
  process.exit(1);
}
console.log(`OK: ningún archivo supera ${LIMIT} líneas.`);
