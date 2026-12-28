import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'docs', 'case-study');
const dstDir = path.join(root, 'public', 'case-study');

fs.mkdirSync(dstDir, { recursive: true });

for (const file of ['CASE_STUDY.md', 'TECHNICAL_APPENDIX.md']) {
  const from = path.join(srcDir, file);
  const to = path.join(dstDir, file);
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, to);
  }
}

const srcImgs = path.join(srcDir, 'images');
const dstImgs = path.join(dstDir, 'images');
if (fs.existsSync(srcImgs)) {
  fs.mkdirSync(dstImgs, { recursive: true });
  for (const name of fs.readdirSync(srcImgs)) {
    fs.copyFileSync(path.join(srcImgs, name), path.join(dstImgs, name));
  }
}

console.log('Synced docs/case-study -> public/case-study');
