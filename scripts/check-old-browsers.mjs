#!/usr/bin/env node
// Keeps the site working on phones and computers from before 2022 (Chrome 88, Safari 15).
//   node scripts/check-old-browsers.mjs      (also run by check-trust.mjs)
// Those browsers stop a whole script on a wait outside a function, cannot use an import map,
// and have no .at(), Object.hasOwn, structuredClone, findLast or toSorted.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const NEW = /\.at\s*\(|\bObject\s*\.\s*hasOwn\b|\bstructuredClone\b|\.findLast(?:Index)?\s*\(|\.to(?:Sorted|Reversed|Spliced)\s*\(|\bstatic\s*\{/;
// A .at() in the 3D library is its own (a point along a ray), so vendor files are only checked for their imports.
function look(name, code) {
  const words = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
  const found = words.match(NEW);
  if (found) problems.push(`${name}: uses ${found[0]}, which browsers from before 2022 do not have`);
  // Compiled as an ordinary script, a wait outside a function is a fault, as it is in those browsers.
  try { new vm.Script(code); } catch (e) { problems.push(`${name}: ${e.message}`); }
}
function imports(name, code, folder) {
  for (const [, to] of code.matchAll(/(?:^\s*(?:import\b|export\b|\})[^'"]*?\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/gm)) {
    if (/^https?:/.test(to)) continue;
    if (!/^[./]/.test(to)) { problems.push(`${name}: imports '${to}' by name; give the file's address`); continue; }
    const file = to.startsWith('/') ? join(root, to) : resolve(folder, to);
    if (!existsSync(file.split('?')[0])) problems.push(`${name}: imports ${to}, which is not there`);
  }
}
let scripts = 0;
for (const file of readdirSync(root).filter((f) => /\.html$/.test(f))) {
  const html = readFileSync(join(root, file), 'utf8');
  if (/type=["']?importmap/i.test(html)) problems.push(`${file}: has an import map`);
  for (const [, attrs, code] of html.matchAll(/<script\b((?:"[^"]*"|'[^']*'|[^>"'])*)>([\s\S]*?)<\/script>/gi)) {
    if (!code.trim() || /type=["']?(application|importmap|speculationrules|text\/(?!javascript))/i.test(attrs)) continue;
    scripts++;
    look(`${file} script ${scripts}`, code);
    imports(file, code, root);
  }
}
for (const file of readdirSync(root).filter((f) => /\.js$/.test(f))) { scripts++; look(file, readFileSync(join(root, file), 'utf8')); }
const parts = join(root, 'vendor');
for (const file of readdirSync(parts, { recursive: true }).filter((f) => /\.js$/.test(f) && !/\.min\.js$/.test(f))) {
  imports(`vendor/${file}`, readFileSync(join(parts, file), 'utf8'), dirname(join(parts, file)));
}
if (problems.length) {
  console.error(`Older browsers check failed (${problems.length}):\n - ` + problems.join('\n - '));
  process.exit(1);
}
console.log(`Older browsers check passed: ${scripts} scripts.`);
