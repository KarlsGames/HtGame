# 修改遊戲時要一起檢查的地方

| 要改什麼 | 從哪裡追 |
| --- | --- |
| 輸入與選單 | `src/xbox.js` 回報按住、剛按下與斷線。`src/main.js` 的 `pollPad` 依視窗狀態分派，鍵鼠和手把共用動作。暫停或開啟確認視窗時仍需輪詢手把。 |
| 操作提示 | `src/shell.html` 放主介面，`src/shop.js` 建立補給站，`src/i18n.js` 做翻譯。改按鍵時一起核對 README 和 `tests/xbox.test.cjs`。 |
| 區域與破壞 | `src/world.js` 管區域切換，`src/villa.js`、`src/landmarks.js` 產生構件，`src/fracture.js` 管支撐關係。改構件順序後需重新建置，`tests/coast.test.cjs` 會核對六區的支撐圖。 |
| 離線及網頁版 | `build.cjs` 將固定種子的支撐圖編入兩版。從 `src/main.js` 與 `src/shell.html` 產生 `Villa.html` 及 `web/`，直接改產物會在下次建置時消失。 |

開發與發布指令見 [README](../README.md#開發與發布)。開新瀏覽器測試時沿用 `tests/arcade.cjs`，章節模式傳入 `{mode:''}`。它會攔截滑鼠鎖定請求並讓測試失敗。失敗時先看錯誤訊息，再找 `artifacts/screenshots/*-failed.jpg`。
