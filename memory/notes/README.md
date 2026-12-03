# Notes

记忆笔记按四类存放，每条用 frontmatter：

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

- user：用户角色、身体数据、长期偏好。
- feedback：用户确认的修正、有效做法、踩过的坑。
- project：当前任务、截止时间、无法从文件直接读出的决定。
- reference：外部资料、链接、工具或备忘路径。

未确认条目不进 SOUL.md 或 Skill 正文。
