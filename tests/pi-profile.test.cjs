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
  const window = { contextWindow: 655360 };
  assert.deepEqual(JSON.parse(read('models.json')), {
    providers: { 'sub2api-mixed': { modelOverrides: {
      'deepseek-flash': window, 'k3.1-pro': window, 'k3.2-flash': window,
    } } },
  });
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
