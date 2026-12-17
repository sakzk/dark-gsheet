/* global DGS_DEFAULTS, DGS_STORAGE_KEY, DGS_THEMES */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const t = (key) => chrome.i18n.getMessage(key) || key;
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  let settings = { ...DGS_DEFAULTS };

  // i18n: data-i18n -> textContent, data-i18n-aria -> aria-label
  document.documentElement.lang = chrome.i18n.getUILanguage();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
  const themeName = (theme) => (theme.nameKey ? t(theme.nameKey) : theme.name);

  function save() {
    chrome.storage.sync.set({ [DGS_STORAGE_KEY]: settings });
  }

  // モード選択ボタン
  const modeGroup = document.querySelector(".segmented");

  // テーマカードを生成
  const themeGrid = $("theme-grid");
  for (const [id, theme] of Object.entries(DGS_THEMES)) {
    const [bg, fg] = theme.bg ? [theme.bg, theme.fg] : theme.preview;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = `theme-${id}`;
    btn.className = "theme-card";
    btn.dataset.value = id;
    btn.setAttribute("role", "radio");
    btn.title = themeName(theme);
    btn.setAttribute("aria-label", themeName(theme));
    btn.textContent = "Aa";
    btn.style.setProperty("--t-bg", bg);
    btn.style.setProperty("--t-fg", fg);
    btn.style.setProperty("--t-accent", theme.accent);
    themeGrid.appendChild(btn);
  }
  themeGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-value]");
    if (btn) update({ theme: btn.dataset.value });
  });

  function render() {
    modeGroup.querySelectorAll("button").forEach((btn) => {
      btn.setAttribute("aria-checked", String(btn.dataset.value === settings.mode));
    });

    const theme = DGS_THEMES[settings.theme] || DGS_THEMES.default;
    themeGrid.querySelectorAll("button").forEach((btn) => {
      btn.setAttribute("aria-checked", String(btn.dataset.value === settings.theme));
    });
    $("theme-name").textContent = themeName(theme);
    const rootStyle = document.documentElement.style;
    if (theme.bg) {
      rootStyle.setProperty("--accent", theme.accent);
      rootStyle.setProperty("--accent-2", `color-mix(in srgb, ${theme.accent} 65%, white)`);
    } else {
      rootStyle.removeProperty("--accent");
      rootStyle.removeProperty("--accent-2");
    }

    for (const key of ["brightness", "contrast"]) {
      const input = $(key);
      input.value = settings[key];
      $(`${key}-out`).textContent = `${settings[key]}%`;
      const pct = ((settings[key] - input.min) / (input.max - input.min)) * 100;
      input.style.setProperty("--pct", `${pct}%`);
    }

    const active =
      settings.mode === "on" || (settings.mode === "auto" && darkQuery.matches);
    const dot = $("status-dot");
    dot.classList.toggle("on", active);
    dot.title = active ? t("statusOn") : t("statusOff");
  }

  function update(patch) {
    settings = { ...settings, ...patch };
    render();
    save();
  }

  // モード選択
  modeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-value]");
    if (btn) update({ mode: btn.dataset.value });
  });

  // スライダー (ドラッグ中もリアルタイム反映。書き込み頻度はデバウンス)
  let timer = null;
  for (const key of ["brightness", "contrast"]) {
    $(key).addEventListener("input", (e) => {
      settings[key] = Number(e.target.value);
      render();
      clearTimeout(timer);
      timer = setTimeout(save, 120);
    });
  }

  $("reset").addEventListener("click", () => update({ ...DGS_DEFAULTS }));
  darkQuery.addEventListener("change", render);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes[DGS_STORAGE_KEY]) {
      settings = { ...DGS_DEFAULTS, ...changes[DGS_STORAGE_KEY].newValue };
      render();
    }
  });

  chrome.storage.sync.get(DGS_STORAGE_KEY, (res) => {
    settings = { ...DGS_DEFAULTS, ...(res && res[DGS_STORAGE_KEY]) };
    render();
  });
})();
