'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');
const skillUrl = 'https://github.com/github/awesome-copilot/tree/main/skills/create-readme';

test('codemode is additive and does not hide direct tools', () => {
  const settings = JSON.parse(read('pi/settings.json'));
  assert.deepEqual(settings.defaultTools, ['+codemode']);
  assert.notEqual(settings.codemode?.mode, 'only');
  assert.deepEqual(settings.packages, [
    'npm:@indexyz/pi-provider-sub2api',
    'npm:@narumitw/pi-btw',
    'npm:@gfgghgftgffg/pi-web-access-lean',
    'npm:@gfgghgftgffg/rpiv-todo-lean',
    'npm:@gfgghgftgffg/pi-subagents-lean',
    'npm:@gfgghgftgffg/pi-goal-x-lean',
    'npm:@gfgghgftgffg/pi-task-router-lean',
    'npm:@monotykamary/pi-retry',
    'npm:pi-tidy',
    'npm:pi-starline',
    { source: 'npm:pi-autoresearch', skills: [] },
    'npm:@gfgghgftgffg/amox-pi-sync',
    'npm:@gfgghgftgffg/amox-high-level',
  ]);
  assert.equal(settings.theme, 'catppuccin-mocha');
  assert.equal(settings.hideThinkingBlock, false);
  assert.equal(Object.hasOwn(settings.tidy, 'finalReplyStyle'), false);
  assert.equal(settings.tidy.userMessageAlign, 'right');
  assert.equal(settings.tidy.frameMessages, true);
  assert.equal(Object.hasOwn(settings.tidy, 'frameUserMessages'), false);
  assert.equal(settings.tidy.messageBorderColors.user, 'syntaxKeyword');
  assert.equal(fs.existsSync(path.join(root, 'pi/open-tui.json')), false);
  assert.equal(fs.existsSync(path.join(root, 'pi/pi-pretty.json')), false);
});

test('sync and subagents use the current lean configuration', () => {
  assert.deepEqual(JSON.parse(read('pi/subagents.json')), {
    fallbackSubagent: 'none', strictAgentFiles: true, workflowsEnabled: true,
  });
  const sync = JSON.parse(read('pi/amox-pi-sync.json'));
  assert.deepEqual(sync, {
    version: 1,
    repoUrl: 'git@github.com:YOUR_GITHUB_USERNAME/YOUR_PRIVATE_SESSIONS_REPO.git',
    repoDir: '{{SYNC_REPO_DIR}}',
    mode: 'manual', paths: ['sessions'],
    pullIntervalMinutes: 1440, watchIntervalMs: 10000, pushDebounceMs: 2500,
    retention: { keepBackups: 20, maxAgeDays: 180 },
  });
  assert.equal(fs.existsSync(path.join(root, 'pi/pi-sync-suite.json')), false);
  for (const file of ['pi/pi-sync-setup.md', 'pi/pi-sync-setup.zh-CN.md']) {
    const guide = read(file);
    for (const value of ['npm:@gfgghgftgffg/amox-pi-sync', 'amox-pi-sync.json',
      'amox-pi-sync-repo', 'amox-pi-sync-backups', '/sync-status']) {
      assert.ok(guide.includes(value), file + ': ' + value);
    }
  }
});

test('both setup guides install create-readme without making it explicit-only', () => {
  for (const file of ['setup.md', 'setup_for_pi.md']) {
    const guide = read(file);
    assert.ok(guide.includes(skillUrl), file);
    assert.match(guide, /Leave `disable-model-invocation` absent or `false` in `create-readme`/, file);
    assert.match(guide, /only `skills\/create-readme\/`/, file);
  }
});

test('autoresearch wrappers stay explicit-only and resolve upstream resources', () => {
  const template = read('pi/autoresearch-skill.md');
  assert.match(template, /^name: \{\{SKILL_NAME\}\}$/m);
  assert.match(template, /^disable-model-invocation: true$/m);
  assert.ok(template.includes('Read `{{UPSTREAM_SKILL_PATH}}` in full'));
  assert.match(template, /original SKILL\.md directory, not this wrapper directory/);
  const guide = read('setup_for_pi.md');
  for (const name of ['autoresearch-create', 'autoresearch-finalize', 'autoresearch-hooks']) {
    assert.ok(guide.includes('`' + name + '`'), name);
  }
  assert.match(guide, /Do not start a loop, run benchmarks or create\/revert commits/);
});

test('instruction templates keep the document rule in the corresponding section', () => {
  const codex = read('templates/AGENTS.md');
  const rule = 'Omit historical background, troubleshooting steps, and redundant explanations unless the user requests them.';
  const alignment = codex.split('# Requirement Alignment\n')[1].split('\n# ')[0].trim();
  assert.equal(alignment.split('\n').at(-1), '- ' + rule);
  assert.equal(codex.split(rule).length - 1, 1);
  const pi = read('pi/AGENTS.md');
  const piRule = 'Omit unrequested background, routine troubleshooting, step-by-step narration, and redundant explanations.';
  assert.ok(pi.split('# Answers\n')[1].split('\n# ')[0].includes(piRule));
  assert.equal(pi.split(piRule).length - 1, 1);
});

test('deployment guides retain the requested configuration', () => {
  const codex = read('setup.md');
  for (const value of [
    'memories = true', 'prevent_idle_sleep = true', 'multi_agent = true',
    'multi_agent_v2 = false', 'max_concurrent_threads_per_session = 30',
    'default_subagent_model = "gpt-6-luna"', 'default_subagent_reasoning_effort = "medium"',
    'daemon_auto_start = false', '"multi_agent_version": "v1"',
  ]) assert.ok(codex.includes(value), value);
  const pi = read('setup_for_pi.md');
  for (const value of [
    'toolSuccessBg: "base"', 'userMessageAlign: "right"', 'editorPaddingY: 0',
    'mode: "manual"', 'paths: ["sessions"]',
  ]) assert.ok(pi.includes(value), value);
});

test('all Markdown links resolve to existing local documents', () => {
  function walk(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
      if (entry.name === '.git') return [];
      const file = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(file) : file.endsWith('.md') ? [file] : [];
    });
  }
  for (const file of walk(root)) {
    for (const [, target] of fs.readFileSync(file, 'utf8').matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(?:https?:|#)/.test(target)) continue;
      assert.ok(fs.existsSync(path.resolve(path.dirname(file), target.split('#')[0])), `${file}: ${target}`);
    }
  }
});

test('starline uses the current compact layout and automatic thinking colors', () => {
  const c = JSON.parse(read('pi/starline.json'));
  assert.deepEqual(c.pill.segments, [
    'model', 'thinking', 'subagents', 'cwd', 'sessionName', 'tree',
    'runtime', 'git', 'context', 'extensionStatus',
  ]);
  assert.equal(c.pill.segments.includes('queue'), false);
  assert.equal(Object.hasOwn(c, 'editorMetadataFormat'), false);
  assert.equal(Object.hasOwn(c.colorSources, 'userMessages'), false);
  assert.equal(Object.hasOwn(c.colors, 'userMessageBorder'), false);
  assert.equal(Object.hasOwn(c.colors, 'userMessageText'), false);
  assert.deepEqual(c.extensionStatuses, {
    placements: { 'pi-sync': 'right' },
    commands: { 'pi-sync': '/sync-settings' },
    colors: { 'high-level': 'bg:$lavender fg:$base' },
  });
  assert.equal(c.editorPaddingY, 0);
  assert.deepEqual(c.pathDisplay, { mode: 'full', depth: 0 });
  assert.equal(c.colors.thinking, undefined);
  assert.equal(c.icons.mode, 'nerd');
  assert.equal(c.palette.base, '#1e1e2e');
  assert.equal(c.colors.model, 'bg:$pink fg:$base');
  assert.equal(c.colors.cwd, 'bg:$peach fg:$base');
  assert.equal(c.colors.gitBranch, 'bg:$yellow fg:$base');
  assert.equal(c.colors.contextNormal, 'bg:$blue fg:$base');
  for (const value of Object.values(c.colors)) {
    for (const [, name] of value.matchAll(/\$([A-Za-z_][A-Za-z0-9_]*)/g)) {
      assert.match(c.palette[name], /^#[0-9a-f]{6}$/i, name);
    }
  }
});

test('Mocha resolves variables and provides a concrete base for tidy diff tints', () => {
  const theme = JSON.parse(read('pi/themes/catppuccin-mocha.json'));
  assert.equal(theme.name, JSON.parse(read('pi/settings.json')).theme);
  assert.equal(theme.appearance, 'dark');
  assert.equal(theme.vars.base, '#1e1e2e');
  assert.equal(theme.vars.text, '#cdd6f4');
  const resolve = (value, seen = new Set()) => {
    if (value === '' || /^#[0-9a-f]{6}$/i.test(value)) return value;
    assert.ok(Object.hasOwn(theme.vars, value), `Unknown theme variable: ${value}`);
    assert.ok(!seen.has(value), `Cyclic theme variable: ${value}`);
    return resolve(theme.vars[value], new Set([...seen, value]));
  };
  for (const value of [...Object.values(theme.colors), ...Object.values(theme.export)]) resolve(value);
  assert.equal(resolve(theme.colors.toolSuccessBg), '#1e1e2e');
  for (const key of ['toolPendingBg', 'toolErrorBg', 'userMessageBg', 'customMessageBg']) {
    assert.equal(theme.colors[key], '', key);
  }
  assert.equal(resolve(theme.colors.thinkingMedium), '#b4befe');
  assert.equal(resolve(theme.colors.thinkingHigh), '#cba6f7');
  assert.notEqual(resolve(theme.colors.thinkingMedium), resolve(theme.colors.thinkingHigh));
});

test('appearance requires both Pi and terminal themes while leaving fonts user-managed', () => {
  for (const file of ['pi/appearance.md', 'pi/appearance.zh-CN.md']) {
    const text = read(file);
    for (const value of [
      'Catppuccin Mocha', 'Maple Mono NF CN', 'MapleMono-NF-CN-unhinted.zip',
      'https://github.com/subframe7536/maple-font/releases/latest',
      'https://catppuccin.com/ports/', '95%', '0.95', 'Windows', 'macOS', 'Linux',
    ]) assert.ok(text.includes(value), `${file}: ${value}`);
  }
  const guide = read('setup_for_pi.md');
  assert.match(guide, /Apply \*\*Catppuccin Mocha to both Pi and the current terminal\*\*/);
  assert.match(guide, /import\/select the official Mocha scheme for the active profile/);
  assert.match(guide, /report terminal theme as pending, not complete/);
  assert.match(guide, /Font installation and opacity remain user-managed/);
  for (const file of ['README.md', 'pi/README.md', 'pi/appearance.md']) {
    assert.ok(read(file).includes('both Pi and the active terminal profile'), file);
  }
  for (const file of ['README.zh-CN.md', 'pi/appearance.zh-CN.md']) {
    assert.match(read(file), /Pi 和当前终端都设为 Catppuccin Mocha/, file);
  }
  const appearance = read('pi/appearance.md');
  assert.match(appearance, /effective `colorScheme` to `Catppuccin Mocha`/);
  assert.match(appearance, /Importing an unused scheme or changing only Pi is incomplete/);
  for (const file of ['README.md', 'README.zh-CN.md', 'pi/README.md', 'pi/appearance.md', 'pi/appearance.zh-CN.md', 'setup_for_pi.md']) {
    assert.doesNotMatch(read(file), /Terminal appearance is manual|Font and terminal settings are manual|does not.*modify terminal profiles|must not.*edit terminal profiles|不修改终端配置|字体与终端设置由使用者自行完成/, file);
  }
  assert.match(guide, /Keep `colors.thinking` absent/);
  assert.match(guide, /Keep the order in/);
  assert.doesNotMatch(guide, /placing starline last|open-tui last|hideThinkingBlock: true|pi-pretty\.json/);
});
