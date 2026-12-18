#!/usr/bin/env node
// Verifies the public icon family, manifest and all branded page references.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(join(root, path));
const pngs = {
  'app-icons/favicon-16.png': 16,
  'app-icons/favicon-32.png': 32,
  'app-icons/favicon-48.png': 48,
  'app-icons/apple-touch-icon.png': 180,
  'app-icons/icon-192.png': 192,
  'app-icons/icon-512.png': 512,
  'app-icons/icon-512-maskable.png': 512,
};
for (const [path, size] of Object.entries(pngs)) {
  const image = read(path);
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
  assert.equal(image.subarray(12, 16).toString(), 'IHDR', path);
  assert.equal(image.readUInt32BE(16), size, path);
  assert.equal(image.readUInt32BE(20), size, path);
}
const ico = read('favicon.ico');
assert.equal(ico.readUInt16LE(0), 0);
assert.equal(ico.readUInt16LE(2), 1);
assert.equal(ico.readUInt16LE(4), 3);
const icoSizes = [];
for (let i = 0; i < 3; i++) {
  const entry = 6 + i * 16;
  assert.equal(ico[entry], ico[entry + 1]);
  const length = ico.readUInt32LE(entry + 8);
  const offset = ico.readUInt32LE(entry + 12);
  assert.ok(length > 0 && offset + length <= ico.length);
  icoSizes.push(ico[entry]);
}
assert.deepEqual(icoSizes.sort((a, b) => a - b), [16, 32, 48]);

const manifest = JSON.parse(read('manifest.webmanifest').toString());
assert.equal(manifest.id, '/');
assert.equal(manifest.scope, '/');
assert.equal(manifest.start_url, '/');
assert.equal(manifest.name, 'Dimau Ventures Ltd');
assert.equal(manifest.display, 'standalone');
assert.deepEqual(manifest.icons.map(({ src, sizes, type, purpose }) => [src, sizes, type, purpose]), [
  ['/app-icons/icon-192.png', '192x192', 'image/png', 'any'],
  ['/app-icons/icon-512.png', '512x512', 'image/png', 'any'],
  ['/app-icons/icon-512-maskable.png', '512x512', 'image/png', 'maskable'],
]);
for (const icon of manifest.icons) {
  const path = icon.src.slice(1);
  assert.equal(icon.sizes, pngs[path] + 'x' + pngs[path]);
}

const pages = readdirSync(root).filter((name) => name.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(name));
assert.ok(pages.length >= 12, 'Expected all branded pages');
for (const page of pages) {
  const html = read(page).toString();
  const head = html.split('</head>')[0];
  // Link attributes may be reordered by the page generators.
  const links = (head.match(/<link\b[^>]*>/gi) || []).map((tag) => Object.fromEntries(
    [...tag.matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
      .map(([, name, double, single, bare]) => [name.toLowerCase(), double ?? single ?? bare])
  ));
  const byRel = (rel) => links.filter((link) => link.rel?.toLowerCase().split(/\s+/).includes(rel));
  const manifests = byRel('manifest');
  assert.equal(manifests.length, 1, page);
  assert.equal(manifests[0].href, '/manifest.webmanifest', page);
  const apple = byRel('apple-touch-icon');
  assert.equal(apple.length, 1, page);
  assert.equal(apple[0].href, '/app-icons/apple-touch-icon.png', page);
  assert.equal(apple[0].sizes, '180x180', page);
  const iconLinks = byRel('icon');
  assert.equal(iconLinks.length, 4, page);
  for (const size of [16, 32, 48]) {
    assert.ok(iconLinks.some((tag) => tag.href === '/app-icons/favicon-' + size + '.png' && tag.sizes === size + 'x' + size), page);
  }
  assert.ok(iconLinks.some((tag) => tag.href === '/favicon.ico'), page);
  for (const tag of html.match(/<script[^>]*src="\/dimau-pwa\.js[^"]*"[^>]*>/g) || []) {
    assert.ok(tag.includes('data-install="off"'), page + ': shared auto install prompt must stay disabled');
  }
  for (const block of head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(block[1]);
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      const types = (item) => [item?.['@type']].flat();
      if (types(node).includes('Organization') && node.name === manifest.name) {
        const expected = 'https://dimauventures.com/app-icons/icon-512.png';
        const { logo } = node;
        if (typeof logo === 'string') {
          assert.equal(logo, expected, page);
        } else {
          assert.ok(types(logo).includes('ImageObject'), page + ': missing or invalid organization logo');
          const urls = [logo.url, logo.contentUrl].filter((url) => url !== undefined);
          assert.ok(urls.length > 0 && urls.every((url) => url === expected), page + ': invalid logo URL');
        }
      }
      Object.values(node).forEach(visit);
    };
    visit(data);
  }
}
console.log('Icon family check passed: ' + pages.length + ' branded pages, 7 PNG exports, 3 ICO sizes, manifest and installed-app settings.');
