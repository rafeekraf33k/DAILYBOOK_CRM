// Builds a single, self-contained HTML file from the Vite production build
// and writes it to docs/index.html (plus docs/.nojekyll) for GitHub Pages.
//
// - Works from GitHub Pages: https://<user>.github.io/<repo>/
// - Works when downloaded and double-clicked locally (no server needed),
//   because every script is inlined instead of loaded as a separate module file.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const outDir = resolve(root, 'docs');

let html = readFileSync(resolve(dist, 'index.html'), 'utf8');

// Inline every built JS asset referenced by the generated index.html
const assetsDir = resolve(dist, 'assets');
const jsFiles = readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
for (const file of jsFiles) {
  const js = readFileSync(resolve(assetsDir, file), 'utf8');
  const escaped = js.replace(/<\/script/gi, '<\\/script');
  const tagRe = new RegExp(
    `<script[^>]*src="[^"]*${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*></script>`,
    'g'
  );
  if (!tagRe.test(html)) {
    throw new Error(`Could not find script tag for ${file} in dist/index.html`);
  }
  html = html.replace(tagRe, () => `<script type="module">\n${escaped}\n</script>`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, 'index.html'), html, 'utf8');
writeFileSync(resolve(outDir, '.nojekyll'), '', 'utf8');

console.log(`docs/index.html written (${(html.length / 1024).toFixed(1)} KB, self-contained)`);
