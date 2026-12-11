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

test('global instruction templates keep host-specific sections and rendered paths', () => {
  const pi = read('pi/AGENTS.md'), codex = read('templates/AGENTS.md');
  for (const heading of ['Working preferences', 'Local environment', 'Tool calls', 'Development and workflow', 'Answers']) {
    assert.equal(pi.split(`# ${heading}\n`).length - 1, 1, heading);
  }
  for (const text of [pi, codex]) {
    assert.ok(text.includes('{{CONDA_PATH}}'));
    assert.ok(text.includes('{{PYTHON_PATH}}'));
  }
  assert.match(pi, /Scale verification to the scope and risk of the change/);
  assert.match(pi, /Keep claims within the available evidence/);
  assert.match(pi, /Prefer `codemode` to batch independent tool calls/);
  for (const heading of ['Development', 'Answering and Writing']) {
    assert.equal(codex.split(`# ${heading}\n`).length - 1, 1, heading);
  }
  assert.match(codex, /Do not add unrelated improvements, speculative features, or future-proof abstractions/);
  assert.match(codex, /concrete failure modes, trust boundaries, or existing guarantees/);
  assert.match(codex, /do not invent evidence or strengthen certainty/i);
  assert.match(codex, /State claims and scope directly/);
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
  const routing = read('pi/routing.toml');
  assert.doesNotMatch(routing, /^(?:version|profile)\s*=|^\[orchestrator\]/m);
  for (const name of ['coding', 'search', 'verify', 'reasoning', 'general']) {
    assert.ok(routing.includes(`[roles.${name}]\ntemplate = "${name}"\ndescription = "`), name);
  }
  assert.match(routing, /\[templates\.search\]\ntools = \["read", "grep", "find", "ls", "ext:pi-web-access-lean\/web_access", "ext:builtin:codemode\/codemode"\]/);
  assert.match(read('setup.md'), /All Router parents and roles read the live `<router-checkout>\/AGENTS.md`/);
  assert.match(read('setup.md'), /If the shared file is already customized or used by Pi, preserve it/);
});
