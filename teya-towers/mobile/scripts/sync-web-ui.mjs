import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '../..');
const webBuildDirectory = path.join(projectRoot, 'dist');
const htmlPath = path.join(webBuildDirectory, 'index.html');
const destination = path.join(scriptDirectory, '../src/generated/attachedUiHtml.js');

let html = await readFile(htmlPath, 'utf8');
const scriptTag = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/i);
const stylesheetTag = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/i);

if (!scriptTag || !stylesheetTag) {
  throw new Error(`Expected one bundled script and stylesheet in ${htmlPath}. Run the root Vite build first.`);
}

const scriptPath = path.join(webBuildDirectory, scriptTag[1].replace(/^\//, ''));
const stylesheetPath = path.join(webBuildDirectory, stylesheetTag[1].replace(/^\//, ''));
const [script, stylesheet] = await Promise.all([
  readFile(scriptPath, 'utf8'),
  readFile(stylesheetPath, 'utf8'),
]);

// Keep HTML's parser from treating a string inside the React bundle as the
// closing tag for the inline module script. JavaScript decodes this escape
// back to the original slash when that string is evaluated.
const safeScript = script.replace(/<\/script/gi, () => `<${String.fromCharCode(92)}x2fscript`);

html = html
  .replace(stylesheetTag[0], () => `<style>${stylesheet.replace(/<\/style/gi, () => `<${String.fromCharCode(92)}x2fstyle`)}</style>`)
  .replace(scriptTag[0], () => `<script type="module">${safeScript}</script>`)
  .replace(/<link\b[^>]*rel="icon"[^>]*>/gi, '');

await mkdir(path.dirname(destination), { recursive: true });
await writeFile(destination, `// Generated from the Teya Towers Vite UI. Rebuild with npm run build:ui.\nexport default ${JSON.stringify(html)};\n`);
console.log(`Embedded the Teya Towers UI in ${path.relative(projectRoot, destination)}.`);
