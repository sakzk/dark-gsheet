/* global DGS_DEFAULTS, DGS_STORAGE_KEY, importScripts */
importScripts("settings.js");

chrome.commands.onCommand.addListener((command) => {
  if (command === "toggle-mode") {
    chrome.storage.sync.get(DGS_STORAGE_KEY, (res) => {
      const current = (res && res[DGS_STORAGE_KEY]) || DGS_DEFAULTS;
      const nextMode = current.mode === "off" ? "on" : "off";
      chrome.storage.sync.set({
        [DGS_STORAGE_KEY]: { ...current, mode: nextMode },
      });
    });
  }
});
