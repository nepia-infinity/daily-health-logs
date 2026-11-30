# Daily Health Logs

Slackで毎日の体調を記録し、週単位で変化を振り返るためのアプリです。

## 主な機能

1. 毎朝8時に体調チェックのDMを受け取る（配信時刻は変更可能）
2. 6項目の体調チェックに回答する
3. 週次サマリーを表やグラフで確認する
4. 定期配信を自分で開始・停止する

入力と通知は、本人とアプリのDM内で行います。

<img width="650" alt="体調チェックの回答画面" src="https://github.com/user-attachments/assets/a167e8ec-10c9-45d7-9bb0-d2bddcd89401" />

<img width="650" alt="健康状態の可視化画面" src="https://github.com/user-attachments/assets/6ffb2188-5842-4eca-bada-6f57adc65031" />

> [!NOTE]
> 基本機能は実装済みです。ただし、個人用ワークスペース（1名）でのみ検証しており、複数ユーザー環境は未検証です。

## 必要な環境

- [Deno](https://deno.land/)
- [Git](https://git-scm.com/)
- [Slack CLI](https://api.slack.com/automation/quickstart)
- アプリをインストールできる[有料Slackワークスペース](https://slack.com/pricing)

## セットアップ

```bash
git clone https://github.com/nepia-infinity/daily-health-logs.git
cd daily-health-logs
slack run
```

本番環境へのデプロイ：

```bash
slack deploy
```

定期配信を利用するには、追加の設定が必要です。

1. 体調チェック用のリンクトリガーを作成する
2. URLを環境変数 `HEALTH_CHECK_TRIGGER_URL` に設定し、再デプロイする
3. 定期配信設定用のリンクトリガーを作成し、利用者本人が実行する
4. 共通のScheduled Triggerを1つ作成する

具体的なコマンドは[導入・運用ガイド](GUIDE.md#セットアップ)を参照してください。

## 開発

```bash
deno task test
```

## 詳細情報

- [配信時刻の変更](GUIDE.md#配信時刻の変更)
- [データストア](GUIDE.md#データストア)
- [トラブルシューティング](GUIDE.md#トラブルシューティング)
- [プロジェクト構成](GUIDE.md#プロジェクト構成)
- [Slack公式ドキュメント](https://docs.slack.dev/tools/deno-slack-sdk/)

## ライセンス

[LICENSE](LICENSE)
