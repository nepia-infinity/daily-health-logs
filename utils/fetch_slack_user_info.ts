import type { SlackAPIClient } from "deno-slack-sdk/types.ts";
import { DELIVERY_TIME_ZONE } from "../config/delivery.ts";

/**
 * Slack APIを使用してユーザーのタイムゾーン(tz)を取得する
 * 取得に失敗した場合はデフォルトのタイムゾーンを返す
 */
export async function fetchUserTimeZone(
  client: SlackAPIClient,
  userId: string,
): Promise<string> {
  try {
    const response = await client.users.info({
      user: userId,
      include_locale: true,
    });

    if (response.ok && response.user?.tz) {
      return response.user.tz;
    } else {
      console.warn(
        `tzの取得に失敗しました。デフォルトの ${DELIVERY_TIME_ZONE} を使用します。`,
        response.error,
      );
    }
  } catch (error) {
    console.error("users.info API呼び出し中にエラーが発生しました:", error);
  }

  return DELIVERY_TIME_ZONE;
}
