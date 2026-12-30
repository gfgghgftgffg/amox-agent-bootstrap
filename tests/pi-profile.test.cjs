'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'pi', name), 'utf8');

test('Pi defaults and mixed-pool overrides are scoped to the intended models', () => {
  const settings = JSON.parse(read('settings.json'));
  assert.equal(settings.defaultProvider, 'sub2api-gpt-only');
  assert.equal(settings.defaultModel, 'gpt-6.3-astra');
  assert.equal(settings.defaultThinkingLevel, 'medium');
  assert.equal(JSON.parse(read('pi-high-level.json')).thinking, 'low');
  const { providers } = JSON.parse(read('models.json'));
  const flash = { input: 0.3, output: 1.2, cacheRead: 0.006, cacheWrite: 0.3 };
  const standard = { contextWindow: 655360, cost: flash };
  assert.deepEqual(providers['sub2api-mixed'].modelOverrides, {
    'deepseek-flash': standard, 'k3.2-flash': standard,
    'k3.1-pro': { contextWindow: 655360, cost: { input: 2, output: 10, cacheRead: 0.2, cacheWrite: 2 } },
    'deepseek-flash-uncensored': { cost: flash }, 'kimi-k3.2-flash': { cost: flash },
  });
  const gpt = providers['sub2api-gpt-only'].modelOverrides;
  assert.deepEqual(Object.keys(gpt).sort(), ['gpt-6.2-sol', 'gpt-6.3-astra']);
  for (const [id, factor] of [['gpt-6.2-sol', 1], ['gpt-6.3-astra', 4]]) {
    assert.deepEqual(gpt[id].cost, {
      input: 2 * factor, output: 10 * factor, cacheRead: 0.1 * factor, cacheWrite: 2.5 * factor,
      tiers: [{ inputTokensAbove: 272000, input: 4 * factor, output: 15 * factor,
        cacheRead: 0.2 * factor, cacheWrite: 5 * factor }],
    });
  }
});

test('Prompt Refine defaults resolve to the shipped rewrite and built-in review', () => {
  const config = JSON.parse(read('prompt-refine.json'));
  assert.deepEqual(config.model, { provider: 'sub2api-gpt-only', id: 'gpt-6.3-astra' });
  assert.equal(config.thinkingLevel, 'medium');
  const { entries } = JSON.parse(read('prompt-refine-preferences.json'));
  assert.deepEqual(entries.map(entry => entry.id), ['prompt-better']);
  assert.equal(entries[0].metadata.kind, 'rewrite');
  assert.ok(entries[0].body.trim());
  assert.deepEqual(JSON.parse(read('prompt-refine-global-preference-defaults.json')).preferences,
    ['global:prompt-better', 'builtin:review-points']);
});

test('the five roles select the intended model and effort for every candidate', () => {
  const astra = 'gpt-6.3-astra';
  const sol = 'gpt-6.2-sol';
  const actual = {};
  // Check the template's role tables and inline options without installing npm dependencies.
  const field = (text, key) => text.match(new RegExp(key + ' *= *"([^"]+)"'))?.[1];
  for (const table of read('routing.toml').split(/^\[roles\./m).slice(1)) {
    const role = table.split(']')[0];
    const [defaults, ...options] = table.split(/^\s*\{(?= *id *=)/m);
    for (const route of [defaults, ...options]) {
      const id = route === defaults ? 'default' : field(route, 'id');
      assert.equal(field(route, 'provider'), 'sub2api-gpt-only');
      actual[role + ':' + id] = [field(route, 'model'), field(route, 'effort')];
    }
  }
  assert.deepEqual(actual, {
    'coding:default': [astra, 'medium'], 'coding:mechanical': [sol, 'medium'],
    'coding:complex': [astra, 'high'], 'search:default': [sol, 'medium'],
    'search:research': [astra, 'medium'], 'verify:default': [astra, 'medium'],
    'verify:risky': [astra, 'high'], 'reasoning:default': [astra, 'high'],
    'reasoning:deep': [astra, 'xhigh'], 'general:default': [astra, 'medium'],
    'general:complex': [astra, 'high'],
  });
});
