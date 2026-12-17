import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

// Mirror src/assets/images into public/assets/images so /assets/images/* resolves everywhere
const srcImagesDir = path.join(ROOT, 'src', 'assets', 'images');
const dstImagesDir = path.join(PUBLIC_DIR, 'assets', 'images');
if (fs.existsSync(srcImagesDir)) {
  fs.mkdirSync(dstImagesDir, { recursive: true });
  for (const name of fs.readdirSync(srcImagesDir)) {
    const srcFile = path.join(srcImagesDir, name);
    const dstFile = path.join(dstImagesDir, name);
    if (fs.statSync(srcFile).isFile()) {
      fs.copyFileSync(srcFile, dstFile);
    }
  }
}
