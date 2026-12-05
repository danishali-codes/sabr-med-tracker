// Publish the public information site and verify one coherent screenshot set.
// Never silently mix new screenshots with older screens.
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, 'dist');
const publicDir = join(here, 'public');
const html = readFileSync(join(publicDir, 'index.html'), 'utf8');
const shots = [...html.matchAll(/data-shot="([^"]+)"\s+src="(\/shots\/([^/]+)\/[^"]+)"/g)];
const shotCount = [...html.matchAll(/data-shot=/g)].length;
const versions = new Set(shots.map(([, , , version]) => version));
if (!shotCount || shots.length !== shotCount || versions.size !== 1) {
  throw new Error('Expected one complete, versioned website screenshot set');
}
const [version] = versions;
for (const [, name, url] of shots) {
  if (url !== `/shots/${version}/${name}.webp` || !existsSync(join(publicDir, url.slice(1)))) {
    throw new Error(`Missing or mismatched Sabr screenshot: ${name}`);
  }
}

rmSync(dist, { recursive: true, force: true });
cpSync(publicDir, dist, { recursive: true });
console.log(`Built dist/ with ${shots.length} native Sabr screenshots from v${version}`);
