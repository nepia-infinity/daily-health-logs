import type { SlackAPIClient } from "deno-slack-sdk/types.ts";
import type { DailyHealthLogItem } from "../blocks/submission_completion_blocks.ts";
import DailyHealthLogsDatastore, {
  buildDailyHealthLogRecordId,
} from "../datastores/daily_health_logs.ts";
import { DateUtils } from "./date_utils.ts";

export async function fetchBulkDailyHealthLogs(
  client: SlackAPIClient,
  userId: string,
  weekStartDate: string,
): Promise<DailyHealthLogItem[]> {
  // グラフ描画側で週の開始日と一致するものをフィルタリングする、ここでは最大で7件固定で取得する
  const dateUtils = new DateUtils();
  const itemIds = Array.from(
    { length: 7 },
    (_, days) =>
      buildDailyHealthLogRecordId(
        userId,
        dateUtils.addDays(weekStartDate, days),
      ),
  );

  // datastoreからbulkGet（一括）で取得する
  const response = await client.apps.datastore.bulkGet<
    typeof DailyHealthLogsDatastore.definition
  >({
    datastore: DailyHealthLogsDatastore.name,
    ids: itemIds,
  });

  // APIのレスポンスがエラーの場合はエラーをスローする
  if (!response.ok) {
    throw new Error(
      `Failed to bulkGet daily health logs: ${
        response.error ?? "unknown error"
      }`,
    );
  }

  const items = (response.items ?? []) as DailyHealthLogItem[];

  console.log(JSON.stringify({
    event: "daily_health_logs_bulk_get_completed",
    week_start_date: weekStartDate,
    requested_count: itemIds.length,
    returned_count: items.length,
  }));

  // Datastoreにその週のデータが0件の場合は空配列を返す
  return items;
}
