只用繁中回覆，白話說明。

- 找程式結構先用 `codebase-memory`。若 `src/` 顯示未追蹤，從專案根目錄執行 `codebase-memory-mcp cli index_repository --repo-path .`。建置成品已由 `.gitignore` 排除。
- 改遊戲或建置前看 [模組與產物](docs/architecture.md)。瀏覽器回歸共用 `tests/arcade.cjs`，背景測試使用 `#qa`，不可鎖定滑鼠。
- 測跨區或長幀看 [效能重測](docs/performance.md)。測手把連線與震動看 [實機驗收](docs/hardware-qa.md)。
- 網頁研究優先使用全域 Firecrawl MCP。
- 戰役出敵數量、巡邏節奏、增援與鎖定上限必須符合[出敵與節奏硬規格](docs/encounters.md)。改地圖或戰鬥後用 `npm run check` 驗證，保留主街直跑 30 秒與支路自由探索。
