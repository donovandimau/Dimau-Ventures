#!/usr/bin/env node
// Run from a trusted checkout. Checks the committed HEAD, never the working copy.
// Example: node scripts/check-release.mjs origin/main
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}
const base = git('rev-parse', '--verify', '--end-of-options', (process.argv[2] || 'origin/main') + '^{commit}');
const head = git('rev-parse', '--verify', 'HEAD');
console.log('Checking committed revision', head, 'against', base);
git('merge-tree', '--write-tree', base, head);
assert.equal(git('merge-base', base, head), base, 'Update the branch with the latest base before checking the release');
const dir = mkdtempSync(join(tmpdir(), 'ventures-release-'));
const cwd = join(dir, 'checkout');
let attached = false;
try {
  git('worktree', 'add', '--quiet', '--detach', cwd, head);
  attached = true;
  const run = (...args) => execFileSync(process.execPath, args, {cwd, stdio:'inherit'});
  run('--check', 'ventures.js');
  run('--check', 'sw.js');
  run('scripts/check-trust.mjs');
  run('scripts/check-sw-version.mjs', base);
  const source = readFileSync(join(cwd,'ventures.js'), 'utf8');
  const list = source.match(/const films\s*=\s*\[([^\]]+)\]/);
  assert.ok(list, 'Missing homepage film list');
  const names = Array.from(list[1].matchAll(/['"]([a-z0-9-]+)['"]/g), m => m[1]);
  assert.equal(names.length, 6);
  assert.equal(new Set(names).size, 6);
  for (const name of names) {
    const path = 'media/stories/' + name + '.mp4';
    const {streams} = JSON.parse(execFileSync('ffprobe', ['-v','error','-show_streams','-of','json',path], {cwd,encoding:'utf8'}));
    const video = streams.find(s => s.codec_name === 'h264');
    const voice = streams.find(s => s.codec_name === 'aac');
    assert.ok(video && voice && Number(video.duration) > 0 && Number(voice.duration) > 0, path + ' requires H.264 video and AAC narration');
    assert.ok(Math.abs(video.duration - voice.duration) < 0.25, path + ' track durations differ');
    execFileSync('ffmpeg', ['-v','error','-xerror','-nostdin','-i',path,'-map','0:v:0','-map','0:a:0','-f','null','-'], {cwd,stdio:'inherit'});
  }
  console.log('Local release checks passed for', head, 'including six decoded films and audio tracks.');
} finally {
  if (attached) git('worktree', 'remove', '--force', cwd);
  rmSync(dir, {recursive:true, force:true});
}
