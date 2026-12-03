---
name: memory-dreaming
display_name: "记忆做梦"
description: 每晚定时复盘当天聊天记录、长期偏好、记忆笔记和项目备忘时使用。按 Orient、Gather Signal、Consolidate、Prune & Index 四阶段整理；判断稳定沟通习惯进入 SOUL.md，重复执行流程进入 Skill.md，可变任务数据留在备忘；维护 notes 分类、确认状态、索引、纠错和 Skill 遗忘清单。也用于早间读取昨晚做梦结果并汇报。
---

# 记忆做梦

## 触发

- 定时任务「梦」每晚 00:00 调用。
- 定时任务「早安说梦」08:00 读取昨晚结果，简短汇报。
- 用户要求整理记忆、复盘昨晚做梦结果时也使用。

## 输入

- 当天聊天记录。
- 长期偏好。
- notes 目录：`/home/user/Doubao/chats/38455551722702850/memory/notes`
- 记忆索引：`/home/user/Doubao/chats/38455551722702850/memory/memory-index.md`
- 项目备忘和已有 Skill。

## 分层去向

- SOUL.md：稳定人设、沟通边界、内容偏好、指向；保持短索引，不回填细节。
- Skill.md：可重复执行的业务流程。
- 备忘或任务记录：课表、重量、行程、当前状态等可变数据。
- notes：偏好、确认反馈、项目上下文、外部引用。

## Notes 口径

类型：user、feedback、project、reference。

每条 frontmatter：

```yaml
---
type: user | feedback | project | reference
status: confirmed | unconfirmed
source: 会话或任务记录
scope: 适用范围
updated: YYYY-MM-DD
last_used: YYYY-MM-DD
---
```

未确认规则不进 SOUL 或 Skill 正文。

## 四阶段流程

### Phase 1：Orient（看清现状）

1. 读取 SOUL、notes、memory-index.md、项目备忘和已有 Skill。
2. 记录现有主题、条目数量、最后更新时间、疑似过期或互相矛盾的条目。
3. 先检查当天是否有新聊天、修正或任务变更；没有则跳过深度整理。

### Phase 2：Gather Signal（抓信号）

只围绕近期聊天上下文提取四类信号，不整段复读：

- feedback：用户纠正、否定、停止做法、改口；优先级最高。
- user：长期偏好、沟通习惯、角色与稳定倾向。
- project：已确认的决定、任务口径、当前状态。
- reference：外部资料、链接、工具或备忘路径。

每条记录：事实、日期、来源、置信度（高=明确指令；中=上下文推断）、是否与现有记忆冲突。相对日期必须转成绝对日期，不保留“昨天、上周”这类模糊说法。

### Phase 3：Consolidate（合并沉淀）

1. 对照原始聊天记录检查旧规则：修正错误、过期、重复、被新口径覆盖的条目；聊天记录是 ground truth。
2. 不重复新增；已有条目能更新就更新。
3. 被新口径矛盾覆盖的旧条目，替换为新条目，并保留更新日期。
4. 判断内容应进 SOUL、Skill、备忘还是 notes。
5. 未确认规则不进 SOUL 或 Skill 正文。
6. 检查 Skill 调用记录：15 天未调用进遗忘清单；清单内再 7 天未调用，清除前判断是否为长期稳定流程、是否被定时任务、SOUL 或备忘引用。任务型 Skill 可清；稳定流程 Skill 只归档不删。

### Phase 4：Prune & Index（压缩与索引）

1. 更新 memory-index.md：一主题一行，记录路径、类型、最后更新时间、是否高频；细节下沉 notes。
2. 索引只留一行摘要，不放完整条目；删除指向空文件或已归档条目的失效指针。
3. 合并重复条目，缩短冗长旧条目；过期事实按遗忘规则归档或清除。
4. 首次整理或大改前先备份 notes、索引和备忘；首次可 dry-run，只列改动，确认后再写入。

## GitHub 分支规则

- Skill 变更：提交到 `xiaodou-K-skills` 的 `dream` 分支。
- 本地记忆备份变更：提交到 `xiaodou-K-memory` 的 `dream` 分支。
- 两个仓库都不要夜间直接合并 `main`；早间汇报完成并确认后，再把 `dream` 合并回 `main`。
- Skill 仓库只放 Skill 文件；记忆备份仓放 SOUL、notes、索引和健身备忘。

## 输出

只汇报新增、迁移、纠错、索引变更、遗忘候选、分支提交和清除项；不重复展开已稳定规则。
