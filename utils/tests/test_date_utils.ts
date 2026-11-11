import { strictEqual } from "node:assert/strict";
import { DateUtils } from "../date_utils.ts";

Deno.test("指定タイムゾーンで日付と曜日をフォーマットできる", () => {
  const dateUtils = new DateUtils("Asia/Tokyo");
  const date = new Date("2026-06-21T16:30:00.000Z"); // JST: 2026-06-22 01:30 (Mon)

  strictEqual(dateUtils.formatDate(date), "2026-06-22");
  strictEqual(dateUtils.getDayOfWeek(date), "Mon");
});

Deno.test("日曜を含む任意の日の週開始日（月曜日）を計算できる", () => {
  const dateUtils = new DateUtils("Asia/Tokyo");

  // 2026-06-28 (Sun) -> 週開始日は 2026-06-22 (Mon)
  strictEqual(
    dateUtils.getWeekStartDate(new Date("2026-06-28T03:00:00.000Z")),
    "2026-06-22",
  );
  // 2026-06-22 (Mon) -> 週開始日は 2026-06-22 (Mon)
  strictEqual(
    dateUtils.getWeekStartDate(new Date("2026-06-22T03:00:00.000Z")),
    "2026-06-22",
  );
});

Deno.test("月をまたぐ日数加算ができる", () => {
  const dateUtils = new DateUtils("Asia/Tokyo");

  strictEqual(dateUtils.addDays("2026-06-29", 2), "2026-07-01");
});
