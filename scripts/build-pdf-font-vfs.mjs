import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fontDir = path.join(root, 'includes/assets/lib/pdfmake/fonts');
const outputDir = path.join(root, 'includes/assets/lib/pdfmake');

function buildVfs(outputName, fontNames, required = true) {
  const available = fontNames.filter((name) => existsSync(path.join(fontDir, name)));
  if (required && available.length !== fontNames.length) {
    throw new Error('Missing required PDF font files: ' + fontNames.filter((name) => !available.includes(name)).join(', '));
  }
  const outputPath = path.join(outputDir, outputName);
  if (available.length === 0) {
    if (existsSync(outputPath)) unlinkSync(outputPath);
    return;
  }
  const vfs = Object.fromEntries(available.map((name) => [name, readFileSync(path.join(fontDir, name)).toString('base64')]));
  const source = 'this.pdfMake = this.pdfMake || {}; this.pdfMake.vfs = Object.assign(this.pdfMake.vfs || {}, ' + JSON.stringify(vfs) + ');\n';
  writeFileSync(outputPath, source);
}

buildVfs('vfs_fonts_thai.js', ['Sarabun-Regular.ttf', 'Sarabun-Bold.ttf', 'Sarabun-Italic.ttf', 'Sarabun-BoldItalic.ttf']);
async function buildRemoteVfs(outputName, fontName, url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not download PDF font ' + fontName + ': HTTP ' + response.status);
  }
  const vfs = { [fontName]: Buffer.from(await response.arrayBuffer()).toString('base64') };
  const source = 'this.pdfMake = this.pdfMake || {}; this.pdfMake.vfs = Object.assign(this.pdfMake.vfs || {}, ' + JSON.stringify(vfs) + ');\\n';
  writeFileSync(path.join(outputDir, outputName), source);
}

buildVfs('vfs_fonts_thai.js', ['Sarabun-Regular.ttf', 'Sarabun-Bold.ttf', 'Sarabun-Italic.ttf', 'Sarabun-BoldItalic.ttf']);
await buildRemoteVfs(
  'vfs_fonts_japanese.js',
  'NotoSansJP-Regular.otf',
  'https://raw.githubusercontent.com/notofonts/noto-cjk/523d033d6cb47f4a80c58a35753646f5c3608a78/Sans/SubsetOTF/JP/NotoSansJP-Regular.otf'
);
