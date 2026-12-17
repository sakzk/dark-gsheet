# Dark Sheets

[English](README.md) | 日本語

Google スプレッドシートにダークモードを追加する Chrome 拡張 (Manifest V3) です。

Google スプレッドシートにはダークテーマがありません (2026 年 10 月現在)。Dark Sheets は canvas で描画されるセル領域も含めてエディタ全体を暗くし、画像やグラフは本来の色のまま表示します。

## 機能

- `docs.google.com/spreadsheets/*` をダーク表示
- モード: ダーク / ライト / OS に従う
- カラーテーマ: デフォルト / Dracula / Tokyo Night / Catppuccin Mocha
- 明るさ・コントラストの調整
- 画像・シート上のグラフ・カラーピッカーは本来の色を維持
- ページ読み込み時の白いちらつきなし
- 設定は `chrome.storage.sync` で端末間同期
- 日本語 / 英語 UI (ブラウザの言語設定に追従)
- 必要な権限は `storage` のみ。データの収集・外部送信は一切なし

## インストール

Chrome ウェブストアには未公開です。パッケージ化されていない拡張機能として読み込みます。

1. リポジトリを取得
   ```sh
   git clone https://github.com/sakzk/dark-gsheet.git
   ```
2. `chrome://extensions` を開く
3. 右上の「デベロッパー モード」を ON
4. 「パッケージ化されていない拡張機能を読み込む」で `dark-gsheet` フォルダを選択
5. 開いているスプレッドシートを再読み込み

更新するときは `git pull` して、`chrome://extensions` の拡張カードにある再読み込みボタンを押します。

## 使い方

ツールバーの Dark Sheets アイコンをクリックすると設定パネルが開きます。変更は開いている全スプレッドシートに即時反映されます。

| 項目 | 選択肢 |
|---|---|
| モード | ダーク / ライト / OS に従う |
| カラーテーマ | デフォルト / Dracula / Tokyo Night / Catppuccin Mocha |
| 明るさ | 60–140% (初期値 100%) |
| コントラスト | 60–140% (初期値 90%。真っ黒を濃いグレーに和らげる) |

ヒント: カラーテーマ使用時はコントラストを 100% にするとテーマ本来の色に最も近くなります。

## 仕組み

- スプレッドシートのセル領域は `<canvas>` に描画されているため、通常の CSS ではセルの色を変えられません。そこで `body` に `filter: invert(1) hue-rotate(180deg)` を掛け、色相をおおむね保ったまま明暗だけを反転しています (赤は赤系、青は青系のまま)。
- 画像・動画・シート上のグラフ・色見本には同じフィルタをもう一度掛けて元の色に戻しています。
- カラーテーマは、フィルタの外側にある `html::before` / `html::after` に全面オーバーレイを置き、`mix-blend-mode: lighten` (テーマ背景色) と `darken` (テーマ文字色) で各色チャンネルをテーマの `[bg, fg]` の範囲に収めています。
  - SVG の `url()` フィルタはツールバーが描画されなくなる問題があったため使っていません。
- 白いちらつきを防ぐため、前回の設定をページの `localStorage` にキャッシュし、`document_start` で同期的に適用しています。

## 既知の制限

- セルの背景色・文字色も明暗が反転します (例: 黄色のハイライト → 暗い黄土色)。
- セル内の画像 (`IMAGE` 関数など) は canvas に描画されるため反転したままになります。
- グラフ・カラーピッカーの再反転は Google 側の内部クラス名に依存しているため、UI 更新で効かなくなる可能性があります。その場合は `dark.css` のセレクタを修正してください。

## カラーテーマの追加

[settings.js](settings.js) の `DGS_THEMES` に 1 行追加するだけです。

```js
mytheme: { name: "My Theme", bg: "#1e1e1e", fg: "#d4d4d4", accent: "#569cd6" },
```

- `bg`: 背景色 (反転後の黒がこの色になる)
- `fg`: 文字色 (反転後の白がこの色になる)
- `accent`: 設定パネルで使うアクセント色

## ファイル構成

```
manifest.json        拡張のマニフェスト (MV3)
settings.js          初期値とカラーテーマ定義
content.js           ページへの設定適用、OS の外観設定への追従
dark.css             反転フィルタとテーマ用オーバーレイ
popup/               設定パネル (HTML / CSS / JS)
_locales/{en,ja}/    UI 文言
icons/               アイコン
```

## テスト
見栄え確認用シート:
https://docs.google.com/spreadsheets/d/1wQ2H1sihnysifSMXiusr2aVHry28M3jxhNRUafBJnk4/edit?usp=sharing
