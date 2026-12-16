// Builds the extension and the userscript from src/tweet-views-back.js.
// Usage: node scripts/build.mjs [--zip]
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const src = readFileSync('src/tweet-views-back.js', 'utf8');
const manifest = JSON.parse(readFileSync('extension/manifest.json', 'utf8'));
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const { version, description } = manifest;

if (pkg.version !== version) {
  throw new Error(`Version mismatch: package.json ${pkg.version} vs manifest.json ${version}`);
}

writeFileSync('extension/content.js', src);

const header = `// ==UserScript==
// @name         Tweet Views Back
// @namespace    https://github.com/markyy8/tweet-views-back
// @version      ${version}
// @description  ${description}
// @author       markyy8
// @homepageURL  https://github.com/markyy8/tweet-views-back
// @downloadURL  https://raw.githubusercontent.com/markyy8/tweet-views-back/main/userscript/tweet-views-back.user.js
// @updateURL    https://raw.githubusercontent.com/markyy8/tweet-views-back/main/userscript/tweet-views-back.user.js
// @match        https://x.com/*
// @match        https://twitter.com/*
// @match        https://pro.x.com/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// @license      MIT
// ==/UserScript==

`;
mkdirSync('userscript', { recursive: true });
writeFileSync('userscript/tweet-views-back.user.js', header + src);
console.log(`Built v${version}: extension/content.js, userscript/tweet-views-back.user.js`);

// Everything the packaged extension needs (keep in sync with manifest.json).
const EXTENSION_FILES = ['manifest.json', 'content.js', 'toggle.js', 'popup.html', 'popup.js', 'icons'];

if (process.argv.includes('--zip')) {
  mkdirSync('dist', { recursive: true });
  const out = resolve(`dist/tweet-views-back-${version}.zip`);
  rmSync(out, { force: true });
  if (process.platform === 'win32') {
    // Windows' own bsdtar writes .zip files; GNU tar (Git Bash) cannot.
    const tar = `${process.env.SystemRoot}\\System32\\tar.exe`;
    execFileSync(tar, ['-a', '-c', '-f', out, ...EXTENSION_FILES], { cwd: 'extension', stdio: 'inherit' });
  } else {
    execFileSync('zip', ['-r', '-q', out, ...EXTENSION_FILES], { cwd: 'extension', stdio: 'inherit' });
  }
  console.log(`Packed ${out}`);
}
