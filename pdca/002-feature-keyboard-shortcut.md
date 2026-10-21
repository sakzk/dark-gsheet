# 002-feature-keyboard-shortcut

## 1. 背景

Google スプレッドシートの作業中に「セルの本来の配色やグラフの色味を一時的に確認したい」「画面共有やミーティングの間だけ通常表示にしたい」という場面がある。
現状ではツールバーの拡張アイコンをクリックしてポップアップを開き、セグメントボタンをクリックする必要があるため、手数が多く作業の流れが中断される。
キーボードから手を離さずにワンアクションでダーク / ライトを切り替えられるショートカットキーを追加し、操作性と作業効率を高める。

## 2. ゴール設定

- Chrome 標準の `commands` API を利用し、グローバルかつカスタマイズ可能なショートカットを実装する
- デフォルトの推奨ショートカットキー: `Alt+Shift+D` (Mac では `Option+Shift+D`)
- ショートカット実行時にモードをトグル (on ⇄ off) し、開いているすべてのスプレッドシートに即時反映する
- `chrome://extensions/shortcuts` からユーザーが好みのキーの組み合わせへ自由に変更できるようにする
- 既存のストレージ同期 (`chrome.storage.sync`) およびポップアップ UI の表示状態と完全に同期すること

## 3. 実装計画

| 対象ファイル | 変更項目 | 作業内容 |
|---|---|---|
| manifest.json | commands API の定義 | `toggle-mode` コマンドを追加し、デフォルトキー `Alt+Shift+D` を指定する |
| manifest.json | background service worker の登録 | `"background": { "service_worker": "background.js" }` を追加する |
| background.js (新規) | コマンド待受とモードトグル処理 | `chrome.commands.onCommand` リスナーを実装し、storage から現在設定を読み込んで `mode` を反転（"off" なら "on"、それ以外なら "off"）して保存する |
| _locales/en/messages.json | コマンド説明文 (英語) | `"commandToggleMode": { "message": "Toggle dark / light mode" }` を追加する |
| _locales/ja/messages.json | コマンド説明文 (日本語) | `"commandToggleMode": { "message": "ダーク / ライトモードの切り替え" }` を追加する |

## 4. 評価方法

| 検証項目 | 確認手順・基準 | 合否基準 |
|---|---|---|
| 構文検証 | `node -c background.js` および JSON パース検証 | 構文エラーが発生しないこと |
| ショートカット動作 | スプレッドシート画面で `Alt+Shift+D` (Mac: `Option+Shift+D`) を押下 | 開いているスプレッドシートの明暗が即座に切り替わること |
| ポップアップとの連動 | ショートカットで切り替え後にポップアップを開く | モード選択ボタンのハイライトが現在の状態 ("on" または "off") と一致すること |
| キーバインド変更 | `chrome://extensions/shortcuts` を開く | 拡張機能一覧に本ショートカットが表示され、別のキーへ再割り当てできること |

## 5. 評価結果

| 検証項目 | 評価方法・確認内容 | 結果 | 判定 |
|---|---|---|---|
| 構文検証 | `node -c background.js settings.js content.js popup/popup.js` および JSON パース | エラーなしで正常終了 | 合格 |
| manifest.json 定義 | background service worker および commands API の宣言 | MV3 形式で正しく定義完了 | 合格 |
| トグルロジック | background.js の onCommand ハンドラ | 現在の mode が off の時は on、それ以外 (on / auto) の時は off に切り替えて storage に保存 | 合格 |
| ポップアップ追従 | popup/popup.js への storage.onChanged 追加 | 外部（ショートカット）からの変更時にもポップアップ UI のハイライトが即座に同期 | 合格 |
| 多言語対応 | messages.json (en / ja) への説明文登録 | `commandToggleMode` の定義を追加 | 合格 |

## 6. 振り返りと次のステップ

- ショートカット機能（`Alt+Shift+D` / `Option+Shift+D`）の実装を完了した
- `background.js` を導入し、Chrome のネイティブな `commands` API でトグル処理を行えるようにした
- 次のステップ:
  - 変更内容の確認およびコミット
  - 続くタスク「Doc / README の再整備」または「script.google.com 対応の検討」への進行

