---
name: workout-file-mailer
display_name: "训练文件邮件"
description: 周日生成下周 Apple 体能训练 .workout 文件、重发训练文件，或需要把力量日与晚课 Workout 附件发送到指定邮箱时使用。覆盖课表映射、文件命名、热身组、休息口径、左右拆分、workoutkit 编码和 Agently Mail 发送流程。
---

# 训练文件邮件

## 触发场景

- 每周日晚定时生成下周 6 份训练文件并发邮件。
- 用户说“重发训练文件”时，重新生成并发送一次。
- 邮件失败时，把本地 .workout 文件直接交付用户并说明原因。

## 输出范围

下周 6 份：4 份力量日 + 2 份晚课。LISS 有氧日和周日有氧不出文件。

收件邮箱：`zyu_kwok@163.com`。主题标注下周训练 Workout 文件；正文列明文件份数和覆盖日期。

## 课表映射

参考项目备忘：`/home/user/Doubao/chats/38455551722702850/健身训练与饮食备忘.md`。

- 推A：胸 + 三头；力量日。
- 腿A：蹲主；力量日。
- 拉：背 + 二头；力量日。
- 髋主；力量日。
- 晚课核心 + 肩后束。
- 晚课核心 + 肩前中束。

## 文件命名

纯英文：动作缩写-月日，月份前导零。

示例：

- `pushA-1208`
- `legA-1209`
- `coreB-1208`
- `pull-1210`
- `hip-1211`
- `coreC-1210`

## 生成规则

- npm 包：`@bibixx/workoutkit@0.2.0`；沙箱闲置会销毁，每次执行先重装依赖。
- API：`new WorkoutPlan({referenceId})`；`.asCustom({activity, location, displayName})`；`encode(plan)` 返回 `Uint8Array`，写成 `.workout`。
- 力量日活动：`traditionalStrengthTraining`。
- 晚课活动：`functionalStrengthTraining`。
- 动作用 `.addBlock(iterations).addStep('work'|'recovery', goal, displayName)`；work 步用 45 秒倒计时自动切组，组间休息用 recovery 步表达。
- 力量日主项前加热身组：空杆 ×8 → 40kg ×5 → 60kg ×3，用不计时 OpenGoal 的 work 步，热身组间休 60 秒。
- 每个正式动作一行，displayName 写“动作名 重量 组数×次数”。
- 休息口径：主项 2 分钟、辅助 90 秒、核心 60 秒；腿A日深蹲主项 3 分钟、辅助 2 分钟。
- “每侧”动作拆成左右两个 work 步，中间插 15 秒 recovery 作为换边缓冲；换边时间不计入训练与休息。
- 晚课热身固定 5 分钟。

## 脚本与验证

现有生成脚本：`/home/user/Doubao/chats/38455551722702850/workout-files/generate-workouts.mjs`。

生成后需 decode 回读校验：活动类型、热身/冷身、组数、步数、休息秒数一致。校验失败先修脚本，不交付损坏文件。

## 邮件发送

1. 使用已授权 Agently Mail CLI；授权邮箱和命令细节先读 `/home/user/.agents/skills/agently-mail/SKILL.md`。
2. 发送前确认附件路径、份数、覆盖日期。
3. 发送成功：通知邮件已发出、文件份数、覆盖日期。
4. 发送失败：交付本地 .workout 文件，说明失败原因；不要重复盲目重试。

## 更新口径

按课表定稿和加重规则更新数字。加重条件：4 组吃满且末组 RPE ≤ 8；减载周主项降重 20%、组数减半。用户最新实做校准或加重决定优先于备忘旧数字。
