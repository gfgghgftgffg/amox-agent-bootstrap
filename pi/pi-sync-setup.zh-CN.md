# Pi Sync 配置指南

[English](pi-sync-setup.md) | 简体中文

在每台电脑上安装 `npm:@gfgghgftgffg/amox-pi-sync`，通过你自己的私有 SSH Git 仓库手动同步 Pi 会话文件。切勿将同步远端指向本 bootstrap 仓库。

## 配置 `amox-pi-sync.json`

先备份已有同步配置，再将 [amox-pi-sync.json](amox-pi-sync.json) 部署到 `<agent-dir>/amox-pi-sync.json`（`<agent-dir>` 取 `PI_CODING_AGENT_DIR`，默认 `~/.pi/agent`）：

| 字段 | 取值与规则 |
| --- | --- |
| `repoUrl` | 个人私有会话仓库的 SSH 地址（替换 `YOUR_GITHUB_USERNAME` 与 `YOUR_PRIVATE_SESSIONS_REPO`） |
| `repoDir` | 专用本地同步副本路径；将 `{{SYNC_REPO_DIR}}` 替换为本机绝对路径（通常为 `<agent-dir>/amox-pi-sync-repo`） |
| `mode` | `"manual"`（Pi 启动时不自动联网拉取或推送） |
| `paths` | `["sessions"]`，相对于 `<agent-dir>` 解析 |
| `bubbleColor` | `"pill"` 跟随 Starline 胶囊颜色 |
| `pruneOrphanSessionsBeforePush` | `true`，推送前自动清理符合条件的孤立子会话及其后代 |
| `confirmSessionDelete` | `false`，`/delete-session` 删除当前会话及其后代时不再二次确认 |
| `retention` | `<agent-dir>/amox-pi-sync-backups` 中超出 `20` 份或超过 `180` 天的备份会列为清理候选。清理须手动预览并确认 |

重跑部署时保留已配置的有效 `repoUrl`、`repoDir` 与运行参数；多台电脑共用同一个远端 `repoUrl`，各自使用本机独立的 `repoDir`。若尚未准备私有仓库，将该项记为待配置，不要虚构仓库地址。

首次推送前请核对两项删除设置。若需要手动清理和删除确认，在 `/sync-settings` 中关闭推送前清理、开启删除确认。同步兼容平铺和按父会话分目录两种布局。`syncedPaths` 是各设备自己的同步记录，不要跨设备复制。

## 验证与日常命令

1. 在 GitHub 仓库设置中确认仓库为私有并检查写入权限，再在本机验证 SSH 认证和远端读取权限。
   ```sh
   ssh -T git@github.com
   git ls-remote <你的SSH仓库地址>
   ```
2. 重载 Pi，运行 `/sync-status`（或点击 Starline 右侧的 `pi-sync` 胶囊）核对配置状态。手动模式下启动不会访问远端。

常用命令：

- `/sync-push` — 将配置的 `sessions` 文件推送到私有远端仓库。 已同步文件在本机删除后，推送会同步删除远端副本；尚未拉取的远端文件保留。
- `/sync-pull` — 拉取时先备份再替换有差异的文件；远端已删除的已同步文件会先备份再从本机移除。从未同步的本地文件与活跃会话受保护。
- `/sync-settings` — 调整同步路径与模式、查看诊断信息、管理备份或执行手动清理。

推送或拉取前先检查会话中是否包含敏感信息并做好本地备份，避免多台设备同时推送。Bootstrap 期间不执行 `/sync-push`、`/sync-pull`、`/sync-setup` 或清理操作（`/sync-setup` 仅用于写入配置，验收无需调用）。切勿将真实凭据、会话记录、本地同步副本或备份提交到本仓库。

相关文档：[README](../README.zh-CN.md) · [Pi 部署说明](../setup_for_pi.md)
