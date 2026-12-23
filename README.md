# 異世界的旅程｜冒險者編年史

D&D 長期私團（施特拉德的詛咒）的團錄網站。純靜態 HTML／CSS／JS，用 GitHub Pages 發布。

- 網址：https://moana030-hub.github.io/trpg-chronicle/
- 原本在 ChatGPT Sites（第 6 版，session-001/r003），2026-12-24 搬到這裡，內容完全相同。

## 更新方式

1. 只改 `data.json`（唯一資料來源）。
2. 執行 `node sync-data.cjs`，它會檢查欄位並重新產生 `data.js`。
3. commit 並 push 到 `main`，GitHub Pages 會在一兩分鐘內自動更新。

## 規則

- 只記錄實際發生的事；不抓模組原文、不補劇情、不預建還沒遇到的 NPC 或地點。
- 團錄、美術、版面改動要先給木心審稿，明確說「確認」才發布。
- 逐字稿與審閱稿不放進這個 repo（網站是公開的）。
