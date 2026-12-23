---
description: "使用 amox-grill-me 逐项追问方案设计，提供建议答案，确认达成共识后再执行。"
argument-hint: "[计划或需要讨论的问题]"
---
先用 read 完整读取 `{{AGENT_DIR}}/skills/amox-grill-me/SKILL.md`，并严格按该 skill 进行访谈。此命令调用的是 amox-grill-me，不是旧 grilling。

本次讨论：
$ARGUMENTS

如未提供参数，围绕当前对话中正在讨论的方案继续访谈。事实自行查找，决策交给用户；每个问题提供推荐答案，等待用户回答；用户确认已达成共同理解之前，不执行方案。
