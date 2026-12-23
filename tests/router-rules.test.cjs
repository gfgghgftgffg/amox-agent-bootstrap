'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replaceAll('\r\n', '\n');

test('both hosts install anti-defensive-writing as explicit-only without duplicate Skill trees', () => {
  for (const name of ['setup.md', 'setup_for_pi.md']) {
    const text = read(name);
    assert.ok(text.includes('https://github.com/Kiterlin/anti-defensive-writing'), name);
    assert.match(text, /Set `disable-model-invocation: true` in `anti-defensive-writing`/);
    assert.match(text, /only the root `SKILL.md` and license/);
    assert.match(text, /Leave `disable-model-invocation` absent or `false` in `create-readme`, `design-taste-frontend` and `humanizer`/i);
  }
});

test('instruction templates expose the installer path placeholders', () => {
  for (const file of ['pi/AGENTS.md', 'templates/AGENTS.md']) {
    const text = read(file);
    assert.ok(text.includes('{{CONDA_PATH}}'), file);
    assert.ok(text.includes('{{PYTHON_PATH}}'), file);
  }
});

test('Pi setup uses the npm Router and preserves the Codex installer', () => {
  assert.doesNotMatch(read('pi/AGENTS.md'), /pi-task-router|tr_\*|Task Router for Pi/);
  const guide = read('setup_for_pi.md');
  for (const value of [
    'npm:@gfgghgftgffg/pi-task-router-lean', '<agent-dir>/routing.toml',
    'packageAgents', 'task-router-native-*', 'only its generated',
    'op: "choices"', '/skill:task-routing', 'Do not add a Router block',
  ]) assert.ok(guide.includes(value), value);
  assert.doesNotMatch(guide, /cli\.mjs|--host pi|<router-checkout>/);
  assert.match(guide, /Router package’s \x60AGENTS\.md\x60 untouched/);
  assert.doesNotMatch(guide, /matches the rendered template|Router 0\.1\.1/);
  assert.match(guide, /v1 child-context service/);
  const routing = read('pi/routing.toml');
  assert.doesNotMatch(routing, /^(?:version|profile)\s*=|^\[orchestrator\]/m);
  for (const name of ['coding', 'search', 'verify', 'reasoning', 'general']) {
    assert.ok(routing.includes(`[roles.${name}]\ntemplate = "${name}"\ndescription = "`), name);
  }
  assert.match(routing, /\[templates\.search\]\ntools = \["read", "grep", "find", "ls", "ext:pi-web-access-lean\/web_access", "ext:builtin:codemode\/codemode"\]/);
  assert.match(read('setup.md'), /All Router parents and roles read the live `<router-checkout>\/AGENTS.md`/);
  assert.match(read('setup.md'), /If the shared file is already customized or used by Pi, preserve it/);
});
