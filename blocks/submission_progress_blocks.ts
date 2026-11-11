import { mrkdwnSectionBlock, type SlackBlock } from "./block_kit_utils.ts";

/**
 * 体調チェックの送信後、Datastoreへの保存中に表示するBlock Kit
 */
export const submissionProgressBlocks: SlackBlock[] = [
  mrkdwnSectionBlock("⏳ Datastoreに回答を保存しています..."),
];
