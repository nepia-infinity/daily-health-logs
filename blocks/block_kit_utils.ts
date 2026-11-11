/**
 * Slack Block Kit の要素を定義する共通型
 */
export type SlackBlock = {
  type: string;
  block_id?: string;
  [key: string]: unknown;
};

export type PlainTextElement = {
  type: "plain_text";
  text: string;
  emoji: true;
};

/** plain_text オブジェクトを生成する */
export function plainText(text: string): PlainTextElement {
  return {
    type: "plain_text",
    text,
    emoji: true,
  };
}

/** header ブロックを生成する */
export function headerBlock(text: string, level: 1 | 2 = 2) {
  return {
    type: "header",
    text: plainText(text),
    level,
  };
}

/** mrkdwn テキストを持つ section ブロックを生成する */
export function mrkdwnSectionBlock(text: string) {
  return {
    type: "section",
    text: {
      type: "mrkdwn",
      text,
    },
  };
}
