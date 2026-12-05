import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'site-output');
const homepage = await readFile(resolve(root, 'index.html'), 'utf8');
const routes = [...homepage.matchAll(/<a class="panel" href="([^"]+\/index\.html)"/g)]
  .map((match) => decodeURIComponent(match[1]));
if (!routes.length || new Set(routes).size !== routes.length || routes.some((route) => route.split('/').length !== 2 || route.startsWith('.'))) {
  throw new Error('Invalid or duplicate project routes.');
}

await rm(output, { recursive: true, force: true });
for (const file of [
  'index.html', 'docs/reengineering-projects.csv', 'assets/theme.css', 'assets/catalog.css',
  'assets/catalog.js', 'assets/tools.js', 'assets/phase-one.js', 'assets/fernet.js',
  'assets/phase-one-dependencies.js', 'assets/phase-two.js', 'assets/phase-three.js', 'assets/phase-three-special.js', 'assets/phase-three.css', 'assets/phase-four.js', 'assets/phase-four.css', 'assets/phase-five.js', 'assets/phase-five-algorithms.js', 'assets/phase-five.css', 'assets/phase-six.js', 'assets/phase-six-dashboards.js', 'assets/phase-six.css', 'assets/phase-seven.js', 'assets/phase-seven-motion.js', 'assets/phase-seven.css', 'assets/phase-eight.js', 'assets/phase-eight-motion.js', 'assets/phase-eight.css', 'qr_code_generator/CREDITS.txt', 'assets/phase-one-dependencies/THIRD-PARTY-NOTICES.txt', ...routes,
]) {
  const destination = resolve(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await cp(resolve(root, file), destination);
}
console.log('Built ' + routes.length + ' runnable project routes.');
