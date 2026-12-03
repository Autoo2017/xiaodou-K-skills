import { WorkoutPlan, Step, TimeGoal, OpenGoal, Duration } from "@bibixx/workoutkit";
import { encode } from "@bibixx/workoutkit/encode";
import { decode } from "@bibixx/workoutkit/decode";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const outDir = process.cwd();
const WORK_SECONDS = 45;

const rest = {
  main: 120,
  assist: 90,
  core: 60,
  legMain: 180,
  legAssist: 120,
};

function addWarmupSets(custom, mainName) {
  const labels = [
    `热身 ${mainName} 空杆×8`,
    `热身 ${mainName} 40kg×5（每边10kg）`,
    `热身 ${mainName} 60kg×3（每边20kg）`,
  ];
  for (const label of labels) {
    const block = custom.addBlock(1);
    block.addStep("work", new OpenGoal(), label);
    block.addStep("recovery", new TimeGoal(new Duration(60, "seconds")), "热身组间休息");
  }
}

function addExercise(custom, exercise) {
  const block = custom.addBlock(exercise.sets);
  if (exercise.side) {
    block.addStep("work", new TimeGoal(new Duration(WORK_SECONDS, "seconds")), `${exercise.label} 左侧`);
    block.addStep("recovery", new TimeGoal(new Duration(15, "seconds")), "换边");
    block.addStep("work", new TimeGoal(new Duration(WORK_SECONDS, "seconds")), `${exercise.label} 右侧`);
    block.addStep("recovery", new TimeGoal(new Duration(exercise.rest, "seconds")), "组间休息");
  } else {
    block.addStep("work", new TimeGoal(new Duration(WORK_SECONDS, "seconds")), exercise.label);
    block.addStep("recovery", new TimeGoal(new Duration(exercise.rest, "seconds")), "组间休息");
  }
}

function cleanLabel(label) {
  return label
    .replace(/(\d+)×(\d+)/g, "×$2")
    .replace(/\s+左右各8/, "")
    .trim();
}

function barbellLabel(label, totalKg) {
  const sideKg = ((totalKg - 20) / 2).toFixed(1).replace(/\.0$/, "");
  return label.replace(/\d+kg/, `单边${sideKg}kg`);
}

function buildWorkout(workout) {
  const plan = new WorkoutPlan({ referenceId: crypto.randomUUID() });
  const custom = plan.asCustom({
    activity: workout.activity,
    location: "indoor",
    displayName: workout.displayName,
  });

  custom.warmup = new Step(new TimeGoal(new Duration(5, "minutes")));
  if (workout.mainWarmupName) addWarmupSets(custom, workout.mainWarmupName);

  for (const exercise of workout.exercises) addExercise(custom, exercise);

  custom.cooldown = new Step(new TimeGoal(new Duration(5, "minutes")));

  const bytes = encode(plan);
  const file = path.join(outDir, `${workout.fileName}.workout`);
  writeFileSync(file, Buffer.from(bytes));
  return file;
}

function verifyWorkout(fileName, workout) {
  const plan = decode(readFileSync(path.join(outDir, `${fileName}.workout`)));
  const custom = plan.custom;
  if (custom.activity !== workout.activity) throw new Error(`activity mismatch: ${fileName}`);
  if (!custom.warmup || !custom.cooldown) throw new Error(`missing warmup/cooldown: ${fileName}`);

  const exerciseBlocks = custom.blocks.slice(workout.mainWarmupName ? 3 : 0);
  exerciseBlocks.forEach((block, index) => {
    const exercise = workout.exercises[index];
    if (block.iterations !== exercise.sets) throw new Error(`sets mismatch: ${fileName} ${exercise.label}`);
    const expectedSteps = exercise.side ? 4 : 2;
    if (block.steps.length !== expectedSteps) throw new Error(`step count mismatch: ${fileName} ${exercise.label}`);
    const recovery = exercise.side ? block.steps[3] : block.steps[1];
    const restSeconds = recovery.step.goal.time.value;
    if (restSeconds !== exercise.rest) throw new Error(`rest mismatch: ${fileName} ${exercise.label}`);
  });
}

const workouts = [
  {
    fileName: "pushA-1208",
    displayName: "12-08 周二 推A 胸+三头",
    activity: "traditionalStrengthTraining",
    mainWarmupName: "卧推",
    exercises: [
      { label: barbellLabel(cleanLabel("卧推 65kg 4×5"), 65), sets: 4, rest: rest.main },
      { label: cleanLabel("史密斯上斜 单边12.5kg 3×9"), sets: 3, rest: rest.assist },
      { label: cleanLabel("蝴蝶机 40kg 3×13"), sets: 3, rest: rest.assist },
      { label: cleanLabel("过头绳索屈伸 15kg 2×10"), sets: 2, rest: rest.assist },
      { label: cleanLabel("绳索三头下压 17.5kg 2×10"), sets: 2, rest: rest.assist },
    ],
  },
  {
    fileName: "legA-1209",
    displayName: "12-09 周三 腿A 蹲主",
    activity: "traditionalStrengthTraining",
    mainWarmupName: "深蹲",
    exercises: [
      { label: barbellLabel(cleanLabel("深蹲 75kg×7（不垫片）"), 75), sets: 4, rest: rest.legMain },
      { label: cleanLabel("腿屈伸 40kg×12 顶峰停顿"), sets: 3, rest: rest.legAssist },
      { label: cleanLabel("腿弯举 40kg×10 慢放3秒"), sets: 3, rest: rest.legAssist },
      { label: cleanLabel("保加利亚分腿蹲 双10kg哑铃 2×9/腿"), sets: 2, rest: rest.legAssist, side: true },
      { label: cleanLabel("死虫 3×10/侧"), sets: 3, rest: rest.legAssist, side: true },
    ],
  },
  {
    fileName: "coreB-1208",
    displayName: "12-08 周二晚 核心+肩后束",
    activity: "functionalStrengthTraining",
    mainWarmupName: null,
    exercises: [
      { label: cleanLabel("斜凳反向飞鸟 单只7.5kg 3×12"), sets: 3, rest: rest.core },
      { label: cleanLabel("面拉 15kg 2×12"), sets: 2, rest: rest.core },
      { label: "熊爬 8来回", sets: 1, rest: rest.core },
      { label: cleanLabel("交替触肩 3×10/侧"), sets: 3, rest: rest.core, side: true },
      { label: cleanLabel("鸟狗 3×10/侧"), sets: 3, rest: rest.core, side: true },
      { label: cleanLabel("侧平板 2×30秒/侧"), sets: 2, rest: rest.core, side: true },
      { label: cleanLabel("Pallof推举 12.5kg 3×10/侧"), sets: 3, rest: rest.core, side: true },
    ],
  },
  {
    fileName: "pull-1210",
    displayName: "12-10 周四 拉 背+二头",
    activity: "traditionalStrengthTraining",
    mainWarmupName: "划船",
    exercises: [
      { label: barbellLabel(cleanLabel("划船 65kg 4×8"), 65), sets: 4, rest: rest.main },
      { label: cleanLabel("对握高位下拉 40kg 2×13 RPE8"), sets: 2, rest: rest.assist },
      { label: cleanLabel("大剪刀单臂下拉 单边30kg 左右各8"), sets: 5, rest: rest.assist, side: true },
      { label: cleanLabel("绳索二头弯举 17.5kg 3×10"), sets: 3, rest: rest.assist },
    ],
  },
  {
    fileName: "hip-1211",
    displayName: "12-11 周五 髋主",
    activity: "traditionalStrengthTraining",
    mainWarmupName: "RDL",
    exercises: [
      { label: barbellLabel(cleanLabel("RDL 70kg 4×9"), 70), sets: 4, rest: rest.main },
      { label: cleanLabel("高脚杯深蹲 单只30kg 3×9"), sets: 3, rest: rest.assist },
      { label: cleanLabel("单腿RDL 单只17.5kg 3×8/腿"), sets: 3, rest: rest.assist, side: true },
      { label: cleanLabel("臀桥 60kg 3×12"), sets: 3, rest: rest.assist },
      { label: cleanLabel("器械夹腿 40kg 2×12"), sets: 2, rest: rest.assist },
      { label: cleanLabel("Pallof推举 12.5kg 3×10/侧"), sets: 3, rest: rest.core, side: true },
    ],
  },
  {
    fileName: "coreC-1210",
    displayName: "12-10 周四晚 核心+肩前中束",
    activity: "functionalStrengthTraining",
    mainWarmupName: null,
    exercises: [
      { label: cleanLabel("史密斯肩推 单边12.5kg 3×9"), sets: 3, rest: rest.core },
      { label: cleanLabel("侧平举 单只10kg 5×12 末两组降7.5"), sets: 5, rest: rest.core },
      { label: cleanLabel("交替触肩 3×10/侧"), sets: 3, rest: rest.core, side: true },
      { label: cleanLabel("熊式平板 3×25秒"), sets: 3, rest: rest.core },
      { label: cleanLabel("侧平板 2×30秒/侧"), sets: 2, rest: rest.core, side: true },
    ],
  },
];

mkdirSync(outDir, { recursive: true });
const files = workouts.map((workout) => {
  const file = buildWorkout(workout);
  verifyWorkout(workout.fileName, workout);
  return file;
});
console.log(files.join("\n"));
