import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');

const staticDirectories = ['assets', 'Protfolio'];
const staticFiles = [
  'main.js',
  'site-shell.js',
  'portfolio-data.js',
  'style.css',
  'tailwind-about.css',
  'robots.txt',
  '_headers',
  'favicon.png',
  'favicon.webp',
  'logo-black.png',
  'logo-black.webp',
  'logo-white.webp',
];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.html')) {
    fs.copyFileSync(path.join(rootDir, entry.name), path.join(distDir, entry.name));
  }
}

for (const fileName of staticFiles) {
  const srcPath = path.join(rootDir, fileName);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(distDir, fileName));
  }
}

for (const dirName of staticDirectories) {
  const srcDir = path.join(rootDir, dirName);
  if (fs.existsSync(srcDir)) {
    fs.cpSync(srcDir, path.join(distDir, dirName), { recursive: true });
  }
}

console.log('Build complete: Static site output written to dist/');
