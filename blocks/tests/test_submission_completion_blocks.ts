import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { buildSubmissionCompletionBlocks } from "../submission_completion_blocks.ts";

Deno.test("平日の通常回答では送信完了メッセージのみを表示する", () => {
  const blocks = buildSubmissionCompletionBlocks({
    lowMoodStatus: "low_mood_absent",
    dayOfWeek: "Wed",
    medicationStatus: "medication_taken",
    recordDate: "2026-06-24",
    weekStartDate: "2026-06-22",
    userId: "U123456",
  });

  deepStrictEqual(blocks, [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: ":white_check_mark: 体調チェックを送信しました。",
      },
    },
  ]);
});

Deno.test("服薬忘れがある場合はリマインダー設定の案内を表示する", () => {
  const blocks = buildSubmissionCompletionBlocks({
    lowMoodStatus: "low_mood_absent",
    dayOfWeek: "Wed",
    medicationStatus: "medication_not_taken",
    recordDate: "2026-06-24",
    weekStartDate: "2026-06-22",
    userId: "U123456",
  });

  strictEqual(blocks.length, 3);
  deepStrictEqual(blocks[0], {
    type: "header",
    text: {
      type: "plain_text",
      text: ":pill: お薬の飲み忘れはありませんか？",
      emoji: true,
    },
    level: 2,
  });
  strictEqual(blocks[2].type, "rich_text");
});

Deno.test("金曜日は週次サマリーのグラフとテーブルを日付順に表示する", () => {
  const blocks = buildSubmissionCompletionBlocks(
    {
      lowMoodStatus: "low_mood_absent",
      dayOfWeek: "Fri",
      medicationStatus: "medication_taken",
      recordDate: "2026-06-26",
      weekStartDate: "2026-06-22",
      userId: "U123456",
    },
    [
      {
        record_date: "2026-06-26",
        week_start_date: "2026-06-22",
        day_of_week: "Fri",
        sleep_score: 0.75,
        condition_score: 1,
        work_style: "work_remote",
        meal_status: "meal_yes",
      },
      {
        record_date: "2026-06-22",
        week_start_date: "2026-06-22",
        day_of_week: "Mon",
        sleep_score: 1,
        condition_score: 0.5,
        work_style: "work_office",
        meal_status: "meal_no",
      },
    ],
  );

  deepStrictEqual(blocks[0], {
    type: "header",
    text: {
      type: "plain_text",
      text: ":date: サマリー（2026-06-22 〜 2026-06-26）\n",
      emoji: true,
    },
    level: 1,
  });
  strictEqual(blocks[1].type, "data_visualization");
  deepStrictEqual(blocks[2], {
    type: "data_table",
    caption: "勤務スタイルと食事",
    rows: [
      [
        { type: "raw_text", text: "Work-Style" },
        { type: "raw_text", text: "Day" },
        { type: "raw_text", text: "Meal Status" },
      ],
      [
        { type: "raw_text", text: "出社" },
        { type: "raw_text", text: "Mon" },
        { type: "raw_text", text: "取れていない" },
      ],
      [
        { type: "raw_text", text: "在宅勤務" },
        { type: "raw_text", text: "Fri" },
        { type: "raw_text", text: "きちんと取れている" },
      ],
    ],
  });
});

Deno.test("気分の落ち込みがある場合は曜日ごとの相談案内と空データ時の案内を表示する", () => {
  const weekdayBlocks = buildSubmissionCompletionBlocks({
    lowMoodStatus: "low_mood_present",
    dayOfWeek: "Tue",
    medicationStatus: "medication_taken",
    recordDate: "2026-06-23",
    weekStartDate: "2026-06-22",
    userId: "U123456",
  });

  deepStrictEqual(weekdayBlocks[1], {
    type: "section",
    text: {
      type: "mrkdwn",
      text:
        ":stethoscope: 困っていることは抱え込まず早めに相談してくださいね。\n",
    },
  });
  deepStrictEqual(weekdayBlocks[2], {
    type: "section",
    text: {
      type: "mrkdwn",
      text: "この週は、グラフに表示できる体調データがまだありません。",
    },
  });

  const fridayBlocks = buildSubmissionCompletionBlocks({
    lowMoodStatus: "low_mood_present",
    dayOfWeek: "Fri",
    medicationStatus: "medication_taken",
    recordDate: "2026-06-26",
    weekStartDate: "2026-06-22",
    userId: "U123456",
  });

  deepStrictEqual(fridayBlocks[1], {
    type: "section",
    text: {
      type: "mrkdwn",
      text: "最近無理しすぎていませんか？\n",
    },
  });
});
