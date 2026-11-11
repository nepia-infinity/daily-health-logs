import { strictEqual } from "node:assert/strict";
import {
  getNextSurveyEnabled,
  getSubscriptionConfirmationText,
  resolveScreenName,
} from "../survey_subscription.ts";

Deno.test("未登録のユーザーは定期配信を開始する", () => {
  strictEqual(getNextSurveyEnabled(), true);
});

Deno.test("停止中のユーザーは定期配信を開始する", () => {
  strictEqual(getNextSurveyEnabled(false), true);
});

Deno.test("開始済みのユーザーは定期配信を停止する", () => {
  strictEqual(getNextSurveyEnabled(true), false);
});

Deno.test("Slackプロフィールから優先順位に従って表示名を決定する", () => {
  strictEqual(
    resolveScreenName(
      { display_name_normalized: "Normalized", display_name: "Display" },
      "Existing",
    ),
    "Normalized",
  );
  strictEqual(
    resolveScreenName({ real_name: "Real Name" }, "Existing"),
    "Real Name",
  );
  strictEqual(resolveScreenName(undefined, "Existing"), "Existing");
  strictEqual(resolveScreenName(), "Slack member");
});

Deno.test("定期配信設定に応じた確認メッセージを返す", () => {
  strictEqual(
    getSubscriptionConfirmationText(true),
    ":white_check_mark: 体調アンケートの定期配信を開始しました。",
  );
  strictEqual(
    getSubscriptionConfirmationText(false),
    ":white_check_mark: 体調アンケートの定期配信を停止しました。",
  );
});
