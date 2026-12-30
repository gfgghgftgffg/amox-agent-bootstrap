# Pi Setup Guide

Configure Pi on Windows, macOS, or Linux using the [pi/ templates](pi/README.md). Resolve `<agent-dir>` from `PI_CODING_AGENT_DIR` (default `~/.pi/agent`), back up every modified file, and preserve unrelated settings and credentials. Install extensions from unpinned user-level npm sources. Do not make paid model calls, spawn live subagents, run benchmarks, or transfer private sync data during setup checks.

## 1. Runtime and Python environment

- Reuse compatible installations of Pi, Node.js, Git, and Bash. If Pi is missing, install it following the [official Pi repository](https://github.com/earendil-works/pi). Current extensions require Node.js `>=22.19` and Pi `>=1.7.0 <2.0.0` (`pi-tidy` bash/write previews require Pi `>=1.3`); verify current upstream requirements before installing.
- Reuse Conda, or install official Miniforge in a user-owned directory.
- Reuse the `codex` Conda environment, or create it with Python 3.12. Run all Python scripts and package installs with its interpreter rather than system Python, `base`, or `pip --user`.
- Install `pypdf` in `codex` if missing and confirm `import pypdf` succeeds.

## 2. Packages

Install each package with `pi install npm:<name>` (no `--local`, no version pins). Keep the order in [settings.json](pi/settings.json) and preserve unrelated packages.

| Package | Role |
| --- | --- |
| `npm:@indexyz/pi-provider-sub2api` | Sub2API relay provider and model discovery |
| `npm:@narumitw/pi-btw` | Side-pane `/btw` conversation |
| `npm:@gfgghgftgffg/pi-web-access-lean` | `web_access` search and fetch tool |
| `npm:@gfgghgftgffg/rpiv-todo-lean` | `todo` task tracker |
| `npm:@gfgghgftgffg/pi-subagents-lean` | `subagent` delegation and native workflows |
| `npm:@gfgghgftgffg/pi-goal-x-lean` | Persistent `/goal` execution coordinated with subagents and workflows |
| `npm:@gfgghgftgffg/pi-task-router-lean` | `task_router` tool, native role templates, and the on-demand `/skill:task-routing` guide |
| `npm:pi-tidy` | Framed messages, right-aligned user prompts, tool folding, and diff rendering |
| `npm:pi-starline` | Editor frame and clickable Nerd Font pill footer |
| `npm:pi-autoresearch` | Autonomous experiment loop (`skills: []` disables bundled Skill auto-discovery) |
| `npm:@gfgghgftgffg/amox-pi-sync` | Manual `sessions`-only raw data sync |
| `npm:@gfgghgftgffg/amox-high-level` | On-demand `/hl` and `+hl` reply summaries with a clickable `HL` pill |
| `npm:pi-prompt-refine` | Prompt rewriting and preference management via `/refine` |

### Package notes

- Review the [amox lean extension docs](https://github.com/gfgghgftgffg/amox_pi_extensions_lean). Ask for approval before migrating existing `@ssk_dev` or local facade entries, and remove only replaced registrations so each tool name has one active provider without loading separate upstream engines.
- Place `pi-goal-x-lean` after `pi-subagents-lean` and do not load upstream `pi-goal-x` alongside it. Only invoke `/goal <objective>` when asked by the user; parent sessions own goals, wait for tracked subagent/workflow deliveries before continuing or completing, and keep goal milestones separate from `todo`. An active goal can hide the Todo panel in its own terminal. Check `get_goal`, `goal` and `todo` registrations rather than starting a goal to test the UI.
- Check the active `pi-subagents-lean` runtime, not a specific Lean release number. Router needs the v1 child-context service and an exact stable `@tintinweb/pi-subagents` dependency in `0.26.x` (from `0.26.3`) or `0.27.x`. Resolve the engine from the active Lean package and verify its installed version matches that dependency. Do not add a second engine.
- Update installed extensions later with `pi update --extensions`.

## 3. Skills

Install complete Skill directories (including `scripts/`, `references/`, `assets/`, and licenses) under `<agent-dir>/skills/`, reusing existing valid copies without duplicates.

| Skill | Source and scope |
| --- | --- |
| `design-taste-frontend` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill), install only `skills/taste-skill/` |
| `create-readme` | [github/awesome-copilot](https://github.com/github/awesome-copilot/tree/main/skills/create-readme), install only `skills/create-readme/` |
| `humanizer` | [blader/humanizer](https://github.com/blader/humanizer), full Skill |
| `anti-defensive-writing` | [Kiterlin/anti-defensive-writing](https://github.com/Kiterlin/anti-defensive-writing), install only the root `SKILL.md` and license |
| `meeting-summary-html` | [gfgghgftgffg/meeting-summary-html](https://github.com/gfgghgftgffg/meeting-summary-html), including preparation scripts |
| `task-routing` | Provided by `pi-task-router-lean` ([Task Router](#5-task-router)) |
| `autoresearch-create` | Rendered explicit-only wrapper ([Autoresearch Skills](#autoresearch-skills)) |
| `autoresearch-finalize` | Rendered explicit-only wrapper ([Autoresearch Skills](#autoresearch-skills)) |
| `autoresearch-hooks` | Rendered explicit-only wrapper ([Autoresearch Skills](#autoresearch-skills)) |
| `amox-grill-me` | Copy complete [skills/amox-grill-me/](skills/amox-grill-me/) from this repository, including `LICENSE` |
| `gemini-frontend-design` | Install `skills/gemini-frontend-design/` with the repository-root `LICENSE`. [Google Gemini Demolab](https://github.com/google-gemini/demolab/blob/main/skills/gemini-frontend-design/SKILL.md) |

Apply these invocation and dependency rules:

- Set `disable-model-invocation: true` in `anti-defensive-writing`, `amox-grill-me`, `meeting-summary-html`, and `gemini-frontend-design`, including reused copies.
- Leave `disable-model-invocation` absent or `false` in `create-readme`, `design-taste-frontend` and `humanizer`.
- Install `amox-grill-me` instead of upstream `grilling` or legacy `grill-me`. On existing setups, back up and remove those replaced Skill copies from active discovery paths while keeping unrelated Skills intact. Do not install or update the upstream Skill alongside `amox-grill-me`.
- Render [amox-grill-me.md](pi/prompts/amox-grill-me.md) into `<agent-dir>/prompts/amox-grill-me.md` for `/amox-grill-me`. Replace `{{AGENT_DIR}}` with the absolute agent directory using forward slashes and verify the referenced Skill exists.
- `meeting-summary-html` requires `DASHSCOPE_API_KEY` only for audio/video transcription; text preparation needs no key.

### Optional add-ons

Ask whether to install `de-ai`. Install it only with explicit approval. Otherwise continue the standard setup.

- `de-ai` rewrites documents using third-party translation services. If selected, copy the complete [Skill directory](skills/de-ai/) to `<agent-dir>/skills/de-ai/`, keep `disable-model-invocation: true`, and copy [its Pi prompt](pi/prompts/de-ai.md) to `<agent-dir>/prompts/de-ai.md`. Install the dependencies with the verified `codex` interpreter as described in the [de-ai installation guide](skills/de-ai/README.md#install).


### Autoresearch Skills

Keep `{ "source": "npm:pi-autoresearch", "skills": [] }` in [settings.json](pi/settings.json) so the extension loads without exposing bundled Skills to automatic model invocation.

Render [pi/autoresearch-skill.md](pi/autoresearch-skill.md) to `<agent-dir>/skills/<name>/SKILL.md` for `autoresearch-create`, `autoresearch-finalize`, and `autoresearch-hooks`:

- Substitute `{{SKILL_NAME}}` with the Skill name and `{{UPSTREAM_SKILL_PATH}}` with the verified local path to `skills/<name>/SKILL.md` inside the installed `pi-autoresearch` package (typically `<agent-dir>/npm/node_modules/pi-autoresearch`, verified on this host).
- Keep `disable-model-invocation: true`, preserve any custom user additions in existing wrappers, and never edit files inside `node_modules` directly.

| Wrapper Skill | Workflow |
| --- | --- |
| `autoresearch-create` | Define objective, metric, commands, and scope, write session files, and start experiments |
| `autoresearch-finalize` | Group kept experiments into clean reviewable branches |
| `autoresearch-hooks` | Configure optional pre/post-iteration hooks |

Use `/autoresearch <goal>` to start or resume (`.auto/prompt.md`), `/autoresearch dashboard` to inspect progress, `/autoresearch off` to stop while keeping records, and `/autoresearch finalize` to exit experiment mode before finalizing; calling `/skill:autoresearch-create` or `/skill:autoresearch-finalize` directly does not toggle experiment mode. Use `/skill:autoresearch-hooks <request>` explicitly for hooks.

Do not start a loop, run benchmarks or create/revert commits during bootstrap checks.

## 4. Configuration

Deploy the files listed in the [Pi template map](pi/README.md#template-map), merging template-owned keys while preserving unrelated settings, tools, and credentials. Omit machine-generated version stamps or sync timestamps.

### Main settings

Merge [settings.json](pi/settings.json), [pi-btw.json](pi/pi-btw.json), [pi-high-level.json](pi/pi-high-level.json), and [subagents.json](pi/subagents.json):

- Keep `defaultProvider: "sub2api-gpt-only"`, `defaultModel: "gpt-6.3-astra"`, `defaultThinkingLevel: "medium"`, and `enabledModels`; report unavailable models rather than substituting others.
- Keep `pi-btw.json` without a `model` key so `/btw` tracks the active session model.
- Merge all fields from `pi-high-level.json`, including the summary prompt and waiting animation. Use `sub2api-gpt-only/gpt-6.3-astra` with `thinking: "low"`, `mode: "manual"`, and `timeoutMs: 30000`. Report if that model is unavailable.
- **Prompt Refine**: Deploy these files under `<agent-dir>` before first use. Back up existing files and preserve unrelated settings, preferences and project overrides.
  - Merge [prompt-refine.json](pi/prompt-refine.json): use `sub2api-gpt-only/gpt-6.3-astra` with `thinkingLevel: "medium"`.
  - Merge [prompt-refine-preferences.json](pi/prompt-refine-preferences.json) entries by ID. Install `prompt-better` (v2) once. Ask before replacing a modified or newer copy.
  - Merge [prompt-refine-global-preference-defaults.json](pi/prompt-refine-global-preference-defaults.json) as an ordered union, enabling `global:prompt-better` and `builtin:review-points`. Do not copy history or usage counts. After reload, check both defaults and the model in `/refine` without submitting a rewrite.
- Enable `defaultTools: ["+codemode"]` (retaining standard tools and default `codemode.mode: "on"`), `hideThinkingBlock: false`, and `theme: "catppuccin-mocha"`.
- Set global `subagents.json` to `maxConcurrent: 50`, `showModel: true`, `fallbackSubagent: "none"`, `strictAgentFiles: true`, and `workflowsEnabled: true`; report any project-level overrides. Do not duplicate these in `<cwd>/.pi/subagents.json`. Router’s `max_concurrent = 30` is separate; its parser accepts only 1–32. With engine 0.27, new persistent child sessions default to per-parent directories. Preserve existing sessions and any explicit `sessionLayout` preference.

### Interface

Deploy [starline.json](pi/starline.json) and [themes/catppuccin-mocha.json](pi/themes/catppuccin-mocha.json) under `<agent-dir>` before activating the theme:

- Tidy uses `frameMessages: true`. Set `userMessageAlign: "right"` and `messageBorderColors.user: "syntaxKeyword"`. Remove `frameUserMessages` and the previous `finalReplyStyle` override. Tidy uses rails by default for user messages and final replies.
- **Theme**: Keep `toolSuccessBg: "base"` in `catppuccin-mocha.json` so red/green diff tints render against a concrete hex background.
- **Starline**: Use Nerd Font icons, Mocha pastel pills, `pill.overflow: "wrap"` (up to three rows), `editorPaddingY: 0`, `pathDisplay: { "mode": "full", "depth": 0 }`, no `queue` segment (leaving Pi's native pending-message notice visible), and `pi-sync` placed on the right with `/sync-settings` fallback. Remove obsolete `editorMetadataFormat`, `colorSources.userMessages`, `colors.userMessageBorder`, and `colors.userMessageText` keys. Keep `colors.thinking` absent (and remove any fixed override) so thinking levels color automatically.

Apply **Catppuccin Mocha to both Pi and the current terminal** following [pi/appearance.md](pi/appearance.md) ([简体中文](pi/appearance.zh-CN.md)): deploy the Pi theme, detect the active terminal emulator, back up its config, and import/select the official Mocha scheme for the active profile while preserving other profile settings. Importing a scheme without activating it is incomplete. When the client terminal config is unreachable (for example over SSH), report terminal theme as pending, not complete.

Font installation and opacity remain user-managed: `Maple Mono NF CN` at `95%` opacity.

### Provider, search, and sync

- **Sub2API**: Merge [sub2api.json](pi/sub2api.json) by provider key (`sub2api-gpt-only` for GPT endpoints, `sub2api-mixed` for mixed pools), preserving existing tokens. Keep `YOUR_API_KEY` where unconfigured and tell the user which local entry needs a token; on legacy single-provider setups, keep `sub2api` and copy its token into a new entry only when confirmed to serve that pool.
- **Compaction**: Verify `@indexyz/pi-provider-sub2api` is at least `0.10.0` before applying `native_compaction: false` to both Codex Responses providers. If older, update or report pending. New sessions use Pi text summaries. Existing native checkpoints still require native compaction; `/openai-compress` explicitly requests it. Do not rewrite session history.
- **Context windows**: Merge [models.json](pi/models.json) by provider and model ID. Set `providers.sub2api-mixed.modelOverrides.<id>.contextWindow` to `655360` for `deepseek-flash`, `k3.1-pro` and `k3.2-flash`. Preserve other fields, including output limits. These overrides describe the relay, not additional server capacity. Report missing IDs or lower relay limits rather than inventing models.
- **Cost estimates**: Merge `cost` only for the five mixed-pool IDs in the template and `sub2api-gpt-only` models `gpt-6.2-sol` and `gpt-6.3-astra`. Include the GPT tiers above 272,000 input tokens. Rates are estimates in USD per million tokens, not billing guarantees. Preserve custom prices unless the user approves replacement. Do not remove unrelated model entries.
- **Web search**: Deploy [web-search.json](pi/web-search.json) per the [search routing guide](pi/README.md#search-routing) (`exa` first, then `sub2api-gpt-only` via `openaiUseProviderBaseUrl: true`). Preserve unrelated fetch settings and ask before removing conflicting `provider`/`searchProvider` keys or native `serverTools.responses` `web_search` entries. Preserve user-defined `customSearchProviders`; migrate obsolete provider names using the installed Web Access guide rather than discarding their settings.
- **Pi Sync**: Deploy [amox-pi-sync.json](pi/amox-pi-sync.json) with `mode: "manual"` and `paths: ["sessions"]` following [pi/pi-sync-setup.md](pi/pi-sync-setup.md) ([简体中文](pi/pi-sync-setup.zh-CN.md)). Leave missing SSH remotes pending, and do not run sync transfers, `/sync-setup`, or backup cleanup during bootstrap. Explain the [deletion settings](pi/pi-sync-setup.md) before applying them. Preserve existing choices and the device’s `syncedPaths`; never copy a baseline from another device. Do not run `/delete-session` or `/sync-prune`.
- **Retry**: Use Pi’s built-in retry defaults. Preserve existing user retry settings.
- **Optional Chrome DevTools**: Only on explicit request with an MCP-capable client, merge [mcp.json](pi/mcp.json) into `<agent-dir>/mcp.json` by server name. This profile uses `npx` to fetch the latest server and can attach to a running browser. Do not start it during setup.

## 5. Task Router

Use the [npm extension](https://www.npmjs.com/package/@gfgghgftgffg/pi-task-router-lean) installed in section 2. The extension supplies the native agent templates and the on-demand routing Skill.

- Deploy [pi/routing.toml](pi/routing.toml) to `<agent-dir>/routing.toml`. Back up existing files. Refresh unchanged bootstrap candidates from the template; preserve custom prompts, roles, candidates and tool allowlists. Ask about ambiguous overrides. The parent defaults to Astra medium; only mechanical coding and routine search use Sol medium. When converting a legacy file, carry those settings into the new format and drop the legacy `version`, `profile`, and `[orchestrator]` entries. For custom roles, select a built-in or custom `template` and copy the role prompt into `instructions`. Choose the parent model in Pi via `/model` or `--model`.
- Check whether the installed Router supports the top-level `prompt` field. For older versions that reject it, omit the entire `prompt` assignment from the deployed copy and keep the original in the backup. On supported versions, omit the field to inherit the bundled guidance or set `prompt = ""` to disable it. Run `/reload` after editing.
- Check configured provider/model IDs and thinking levels against Pi's model registry. Report mismatches and preserve candidate settings until replacements are agreed. Keep the search role's `ext:pi-web-access-lean/web_access` selector and keep `ext:builtin:codemode/codemode` scoped to each role's tool allowlist.
- In the effective `subagents.json`, keep `fallbackSubagent: "none"`. If `packageAgents` is an allowlist, include `@gfgghgftgffg/pi-task-router-lean`. Check project overrides and keep the package's `task-router-native-*` agent types free of local or package duplicates.
- When upgrading from the legacy Pi installer, back up and move only its generated `agents/tr_*.md` files and `skills/task-routing/` out of Pi's active discovery paths. Keep independently authored content and any Task Router checkout used by Codex.
- Restart Pi or run `/reload` in every open session after deployment; restart if loaded versions differ from disk. Use `task_router` with `op: "choices"` to inspect roles and candidates, and `op: "help", input: "guide"` or `/skill:task-routing` to read the routing guide. For routed workflows use `task_router` help with `input: "workflow"`. Router no longer edits the ordinary `subagent` tool’s guidance or help. Ordinary `subagent` workflows require an explicit user request.

## 6. Global instructions

Deploy [pi/AGENTS.md](pi/AGENTS.md) to `<agent-dir>/AGENTS.md` with verified `{{CONDA_PATH}}` and `{{PYTHON_PATH}}` values, preserving unrelated user rules and `AGENTS.override.md`. Do not add a Router block; if an older `pi-task-router:start` / `pi-task-router:end` block is present, remove only that block and keep surrounding text. Use proxy `127.0.0.1:7897` only when present and needed.

Leave the installed Router package’s `AGENTS.md` untouched. Routed roles still reference its portable rules; the host file is independent. Never copy machine-specific paths into `node_modules`.

## 7. Verification

- Verify the rendered `<agent-dir>/AGENTS.md` contains no unresolved placeholders and both executable paths resolve on this machine.

- Check Pi, Node.js, Git, Bash, the `codex` Python 3.12 interpreter, and `pypdf`.
- Confirm package order in `<agent-dir>/settings.json` and ensure one lean tool registration per tool name.
- Check all installed Skills, required subdirectories, `disable-model-invocation` flags, single `anti-defensive-writing/SKILL.md` installation, and `meeting-summary-html` text preparation on a temporary local text fixture.
- Confirm the three `autoresearch-*` wrappers have `disable-model-invocation: true`, resolve valid upstream `SKILL.md` paths with original-directory relative path semantics, pair with `skills: []` in `settings.json`, and did not start an experiment loop.
- Confirm Pi loads one `task_router` tool and one `/skill:task-routing` guide, then check that `task_router` with `op: "choices"` returns the configured roles and candidates without spawning subagents. Confirm there is no Router block in `<agent-dir>/AGENTS.md`. Inspect all five roles and eleven candidates. This checks discovery, not live dispatch. Verify the three effective context windows in the model registry when available, without sending prompts.
- Parse all deployed JSON files; restart Pi to verify `pi-tidy` right-aligned user messages and diffs, `pi-starline` pills, and native queue text, and run `pi --offline --help` to confirm `--hl-model` is registered without making model calls.
- Verify `catppuccin-mocha` in Pi and `Catppuccin Mocha` in the active terminal profile separately; report both states along with installed, reused, pending, and failed items and any restart instructions.

Offline repository tests: `node --test tests/*.test.cjs`.
