import {
  headerBlock,
  mrkdwnSectionBlock,
  type SlackBlock,
} from "./block_kit_utils.ts";

export type { SlackBlock };

export type DailyHealthLogItem = {
  record_id?: string;
  user_id?: string;
  record_date: string;
  week_start_date: string;
  day_of_week?: string;
  created_at?: string;
  meal_status?: string;
  sleep_status?: string;
  sleep_score?: number;
  condition?: string;
  condition_score?: number;
  work_style?: string;
  medication_status?: string;
  low_mood_status?: string;
  channel_id?: string;
  message_ts?: string;
  [key: string]: unknown;
};

const workStyleLabels: Record<string, string> = {
  work_office: "出社",
  work_remote: "在宅勤務",
  work_hybrid: "ハイブリッド",
  work_dayoff: "休み",
  work_off: "休み",
};

const mealStatusLabels: Record<string, string> = {
  meal_yes: "きちんと取れている",
  meal_no: "取れていない",
};

function toDisplayLabel(
  value: unknown,
  labels: Record<string, string> = {},
): string {
  if (typeof value !== "string" || value.length === 0) {
    return "未回答";
  }

  return labels[value] ?? value;
}

function buildMedicationReminderBlocks(): SlackBlock[] {
  return [
    headerBlock(":pill: お薬の飲み忘れはありませんか？", 2),
    mrkdwnSectionBlock(
      ":bulb: Tips: Slackのリマインダー機能を活用しましょう :slack:",
    ),
    {
      type: "rich_text",
      elements: [
        {
          type: "rich_text_preformatted",
          language: "plain-text",
          elements: [
            {
              type: "text",
              text: '/remind me "服薬を忘れずに" every weekday at 12:00',
            },
          ],
        },
      ],
    },
  ];
}

function getSummarySubMessage(isFriday: boolean, hasLowMood: boolean): string {
  if (isFriday && hasLowMood) {
    return "最近無理しすぎていませんか？\n";
  }
  if (hasLowMood) {
    return ":stethoscope: 困っていることは抱え込まず早めに相談してくださいね。\n";
  }
  return "";
}

type ChartReadyLogItem = DailyHealthLogItem & {
  day_of_week: string;
  sleep_score: number;
  condition_score: number;
};

function isChartReadyLog(log: DailyHealthLogItem): log is ChartReadyLogItem {
  return (
    typeof log.day_of_week === "string" &&
    typeof log.sleep_score === "number" &&
    Number.isFinite(log.sleep_score) &&
    typeof log.condition_score === "number" &&
    Number.isFinite(log.condition_score)
  );
}

/** 週の開始日と一致するログだけを抽出し、記録日（昇順）にソートする */
export function filterAndSortWeeklyLogs(
  dailyHealthLogs: DailyHealthLogItem[],
  weekStartDate: string,
): DailyHealthLogItem[] {
  return dailyHealthLogs
    .filter((log) => log.week_start_date === weekStartDate)
    .sort((a, b) => a.record_date.localeCompare(b.record_date));
}

function buildWeeklySummaryBlocks(
  weekStartDate: string,
  weekEndDate: string,
  isFriday: boolean,
  hasLowMood: boolean,
  sortedLogs: DailyHealthLogItem[],
): SlackBlock[] {
  const blocks: SlackBlock[] = [
    // 2026-06-22 〜 2026-06-28のように表示する
    // hasLowMoodがtrueの場合、必ずしも金曜とは限らないため、weekEndDateは今日の日付とする
    headerBlock(`:date: サマリー（${weekStartDate} 〜 ${weekEndDate}）\n`, 1),
  ];

  const subMessage = getSummarySubMessage(isFriday, hasLowMood);
  // 案内文が空の場合は、空文字のsectionを追加しない
  if (subMessage) {
    blocks.push(mrkdwnSectionBlock(subMessage));
  }

  // Datastoreから取得できたスコアだけをグラフへ反映する
  const chartLogs = sortedLogs.filter(isChartReadyLog);

  if (chartLogs.length > 0) {
    const categories = chartLogs.map((log) => log.day_of_week);

    blocks.push({
      type: "data_visualization",
      block_id: "viz-line-multi",
      title: "睡眠と体調の推移",
      chart: {
        type: "line",
        series: [
          {
            name: "睡眠",
            data: chartLogs.map((log) => ({
              label: log.day_of_week,
              value: log.sleep_score,
            })),
          },
          {
            name: "体調",
            data: chartLogs.map((log) => ({
              label: log.day_of_week,
              value: log.condition_score,
            })),
          },
        ],
        axis_config: {
          categories,
          x_label: "Day",
          y_label: "Score",
        },
      },
    });
  } else {
    blocks.push(
      mrkdwnSectionBlock(
        "この週は、グラフに表示できる体調データがまだありません。",
      ),
    );
  }

  // テーブルブロック
  blocks.push({
    type: "data_table",
    caption: "勤務スタイルと食事",
    rows: [
      [
        { type: "raw_text", text: "Work-Style" },
        { type: "raw_text", text: "Day" },
        { type: "raw_text", text: "Meal Status" },
      ],
      ...sortedLogs.map((log) => [
        {
          type: "raw_text",
          text: toDisplayLabel(log.work_style, workStyleLabels),
        },
        {
          type: "raw_text",
          text: toDisplayLabel(log.day_of_week),
        },
        {
          type: "raw_text",
          text: toDisplayLabel(log.meal_status, mealStatusLabels),
        },
      ]),
    ],
  });

  return blocks;
}

/**
 * 提出ブロックを生成するための引数の型定義
 * @property {string} lowMoodStatus - 気分の落ち込みの有無 (例: "low_mood_present" | "low_mood_absent")
 * @property {string} dayOfWeek - 回答日の曜日（英語の短縮形） (例: "Mon" | "Tue" | "Wed" | "Thu" | "Fri")
 * @property {string} medicationStatus - 服薬状況 (例: "medication_taken" | "medication_not_taken")
 * @property {string} recordDate - 回答日（YYYY-MM-DD形式）
 * @property {string} weekStartDate - 週の開始日（YYYY-MM-DD形式）
 * @property {string} [userId] - SlackユーザーID
 */
export type CompletionBlockParams = {
  lowMoodStatus: string;
  dayOfWeek: string;
  medicationStatus: string;
  recordDate: string;
  weekStartDate: string;
  userId?: string;
};

/** 週次サマリー（グラフ・テーブル）を表示すべき条件かを判定する */
export function shouldIncludeWeeklySummary(
  params: Pick<CompletionBlockParams, "dayOfWeek" | "lowMoodStatus">,
): boolean {
  return (
    params.dayOfWeek === "Fri" || params.lowMoodStatus === "low_mood_present"
  );
}

/**
 * 体調チェックの提出完了後に表示するBlock Kitを生成する
 */
export function buildSubmissionCompletionBlocks(
  params: CompletionBlockParams,
  dailyHealthLogs: DailyHealthLogItem[] = [],
): SlackBlock[] {
  const isFriday = params.dayOfWeek === "Fri";
  const hasLowMood = params.lowMoodStatus === "low_mood_present";
  const missedMedication = params.medicationStatus === "medication_not_taken";

  const blocks: SlackBlock[] = [];

  // きちんと服薬をしており、気分の落ち込みもなく金曜以外の処理
  if (!isFriday && !missedMedication && !hasLowMood) {
    blocks.push(
      mrkdwnSectionBlock(":white_check_mark: 体調チェックを送信しました。"),
    );
  }

  // 服薬のアラートメッセージ
  if (missedMedication) {
    blocks.push(...buildMedicationReminderBlocks());
  }

  // グラフとテーブル
  if (shouldIncludeWeeklySummary(params)) {
    const sortedLogs = filterAndSortWeeklyLogs(
      dailyHealthLogs,
      params.weekStartDate,
    );

    blocks.push(
      ...buildWeeklySummaryBlocks(
        params.weekStartDate,
        params.recordDate,
        isFriday,
        hasLowMood,
        sortedLogs,
      ),
    );
  }

  return blocks;
}
