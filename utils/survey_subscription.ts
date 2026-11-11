export type SlackProfileNameFields = {
  display_name_normalized?: string;
  display_name?: string;
  real_name_normalized?: string;
  real_name?: string;
};

/**
 * 現在の設定をもとに、次の定期配信設定を返します。
 * 未登録または未設定の場合は、初回実行として配信を開始します。
 */
export function getNextSurveyEnabled(current?: boolean): boolean {
  return current !== true;
}

/**
 * Slackプロフィールまたは既存の表示名から優先順位に従って表示名を決定します。
 */
export function resolveScreenName(
  profile?: SlackProfileNameFields,
  existingScreenName?: string,
): string {
  return (
    profile?.display_name_normalized ||
    profile?.display_name ||
    profile?.real_name_normalized ||
    profile?.real_name ||
    existingScreenName ||
    "Slack member"
  );
}

/**
 * 定期配信設定の更新後にDMへ送信する確認メッセージを返します。
 */
export function getSubscriptionConfirmationText(
  surveyEnabled: boolean,
): string {
  return surveyEnabled
    ? ":white_check_mark: 体調アンケートの定期配信を開始しました。"
    : ":white_check_mark: 体調アンケートの定期配信を停止しました。";
}
