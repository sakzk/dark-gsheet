# Dark Sheets

English | [日本語](README.ja.md)

A Chrome extension (Manifest V3) that adds dark mode to Google Sheets.

Google Sheets has no built-in dark theme (as of October 2026). Dark Sheets darkens the whole editor, including the canvas-rendered cell grid, while keeping images and charts in their original colors.

## Features

- Dark mode for `docs.google.com/spreadsheets/*`
- Mode: Dark / Light / System (follows your OS appearance)
- Color themes: Default / Dracula / Tokyo Night / Catppuccin Mocha
- Brightness and contrast sliders
- Images, embedded charts and color pickers keep their original colors
- No white flash on page load
- Settings are synced across devices via `chrome.storage.sync`
- English / Japanese UI (follows the browser language)
- Only the `storage` permission is required. No data is collected or sent anywhere.

## Installation

Not yet published on the Chrome Web Store. Load it as an unpacked extension:

1. Clone or download this repository
   ```sh
   git clone https://github.com/sakzk/dark-gsheet.git
   ```
2. Open `chrome://extensions`
3. Turn on "Developer mode" (top right)
4. Click "Load unpacked" and select the `dark-gsheet` folder
5. Reload any open Google Sheets tabs

To update, run `git pull` and click the reload button on the extension card in `chrome://extensions`.

## Usage

Click the Dark Sheets icon in the toolbar to open the settings panel. Changes apply immediately to all open spreadsheets.

| Setting | Options |
|---|---|
| Mode | Dark / Light / System |
| Color theme | Default / Dracula / Tokyo Night / Catppuccin Mocha |
| Brightness | 60–140% (default 100%) |
| Contrast | 60–140% (default 90%, softens pure black to dark gray) |

Tip: with a color theme, set contrast to 100% for the most faithful theme colors.

## How it works

- The cell grid of Google Sheets is drawn on a `<canvas>`, so normal CSS cannot recolor cells. Dark Sheets applies `filter: invert(1) hue-rotate(180deg)` to `body`, which inverts lightness while roughly preserving hue (red stays reddish, blue stays bluish).
- Images, videos, embedded charts and color swatches get the same filter again to restore their original colors.
- Color themes use two full-screen overlays on `html::before` / `html::after` (outside the filtered `body`) with `mix-blend-mode: lighten` (theme background) and `darken` (theme foreground). This clamps every color channel into the theme's `[bg, fg]` range.
  - SVG `url()` filters are intentionally avoided: they caused the toolbar to stop rendering.
- To avoid a white flash, the last settings are cached in the page's `localStorage` and applied synchronously at `document_start`.

## Known limitations

- Cell background / text colors are also inverted in lightness (e.g. a yellow highlight becomes dark ochre).
- Images inside cells (e.g. the `IMAGE` function) are drawn into the canvas and stay inverted.
- Re-inverting charts and color pickers depends on Google's internal class names and may break when Google updates the UI. Fix the selectors in `dark.css` if that happens.

## Adding a color theme

Add an entry to `DGS_THEMES` in [settings.js](settings.js):

```js
mytheme: { name: "My Theme", bg: "#1e1e1e", fg: "#d4d4d4", accent: "#569cd6" },
```

- `bg`: background color (inverted black maps here)
- `fg`: foreground color (inverted white maps here)
- `accent`: accent color used in the settings panel

## Project structure

```
manifest.json        Extension manifest (MV3)
settings.js          Defaults and color theme definitions
content.js           Applies settings to the page, follows OS appearance
dark.css             Inversion filter and theme overlays
popup/               Settings panel (HTML / CSS / JS)
_locales/{en,ja}/    UI strings
icons/               Extension icons
```
