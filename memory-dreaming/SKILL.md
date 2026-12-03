---
name: memory-dreaming
display_name: "记忆做梦"
description: 每晚定时复盘当天聊天记录、长期偏好、记忆笔记和项目备忘时使用。判断稳定沟通习惯进入 SOUL.md，重复执行流程进入 Skill.md，可变任务数据留在备忘；维护 notes 分类、确认状态、索引、纠错和 Skill 遗忘清单。也用于早间读取昨晚做梦结果并汇报。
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

## 执行步骤

1. 先检查当天是否有新聊天、修正或任务变更；没有则跳过深度整理。
2. 读取聊天记录、偏好、notes 和备忘。
3. 对照原始记录检查旧规则：修正错误、过期、重复、被新口径覆盖的条目；聊天记录是 ground truth。
4. 判断内容应进 SOUL、Skill 还是备忘。
5. 更新 memory-index.md：一主题一行，记录路径、类型、最后更新时间、是否高频；细节下沉 notes。
6. 检查 Skill 调用记录：15 天未调用进遗忘清单；清单内再 7 天未调用，清除前判断是否为长期稳定流程、是否被定时任务、SOUL 或备忘引用。任务型 Skill 可清；稳定流程 Skill 只归档不删。
7. Skill 有变更时，先把变更提交到 GitHub 仓库 `xiaodou-K-skills` 的 `dream` 分支；不要夜间直接合并 `main`。早间汇报完成后，再把 `dream` 合并回 `main`。仓库只放 Skill 文件；个人备忘、notes 和 SOUL 私人偏好留在本地，不传仓库。

## 输出

只汇报新增、迁移、纠错、索引变更、遗忘候选、分支提交和清除项；不重复展开已稳定规则。
