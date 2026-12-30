# 修改遊戲時要一起檢查的地方

| 要改什麼 | 從哪裡追 |
| --- | --- |
| 輸入與選單 | `src/xbox.js` 回報按住、剛按下與斷線。`src/main.js` 的 `pollPad` 依視窗狀態分派，鍵鼠和手把共用動作。暫停或開啟確認視窗時仍需輪詢手把。 |
| 操作提示 | `src/shell.html` 放主介面，`src/shop.js` 建立補給站，`src/i18n.js` 做翻譯。改按鍵時一起核對 README 和 `tests/xbox.test.cjs`。 |
| 區域與破壞 | `src/world.js` 管區域切換，`src/villa.js`、`src/landmarks.js` 產生構件，`src/fracture.js` 管支撐關係。改構件順序後需重新建置，`tests/coast.test.cjs` 會核對六區的支撐圖。 |
| 離線及網頁版 | `build.cjs` 將固定種子的支撐圖編入兩版。從 `src/main.js` 與 `src/shell.html` 產生 `Villa.html` 及 `web/`，直接改產物會在下次建置時消失。 |

開發與發布指令見 [README](../README.md#開發與發布)。開新瀏覽器測試時沿用 `tests/arcade.cjs`，章節模式傳入 `{mode:''}`。它會攔截滑鼠鎖定請求並讓測試失敗。失敗時先看錯誤訊息，再找 `artifacts/screenshots/*-failed.jpg`。

## 戰役與經典模式

預設與 `?campaign` 都載入 18 章戰役，`?coast` 保留經典六區，`?villa` 直接測別墅。戰役使用 `faultline-campaign-v1`，經典模式使用 `faultline-coast-v1`。區域索引與章節索引都從零開始，`route.chapter` 是玩家看到的章號，從 2 到 18。第一章用 `src/highway.js` 的手工地形，因此 `route` 是空值。

- `src/routes.js` 保存主路轉折、戰點、海拔與支線座標。`approach` 從第一戰反推戰役出生點及朝向，`route.spawn` 保留舊路口座標。`src/routeArt.js` 產生平台、坡道、地標與機關。`src/highway.js` 負責合併模型、動態碰撞及切區時釋放資源。`src/port.js` 和 `src/portArt.js` 建造第一章港城。第 2 至 18 章以 `src/districts.js` 定義各自的路點、岔路和跳躍缺口，`src/districtMap.js` 建造地形與碰撞，`coastalArt.js`、`docksArt.js`、`fortArt.js` 分別製作 2～6、7～12、13～18 章的場景。`src/world.js` 以各章 `seals` 的低三位儲存港印，第三位同時控制各章捷徑門。
- `tests/port.test.cjs` 比較各章路徑的轉向，並以鍵盤逐章走過所有港印位置、開門回主街，檢查拾取和存檔。`tests/straight-run.test.cjs` 從每章出生點直跑至開戰，逐幀檢查前進及高度。第 2 至 18 章的分段路線測試另走快速前往。
- `src/battlefield.js` 用主線戰點物件對應[戰場機關](battlefields.md)，第一章共用 `routes.js` 的 `coastWaves`，撤離章另建缺口戰點。`coastalFight.js`、`docksFight.js`、`fortFight.js` 分別處理第 2～6、7～12、13～18 章。`director.js` 進戰與重試時啟動，清場時停止。機關使用戰點相對座標，由 `combat.js` 的 `terrainEffect` 套用效果。
- 末戰練習由 `?practice=1` 到 `?practice=18` 進入。`src/world.js` 將角色放在最後一波，關閉收集與通關出口。`src/director.js` 在開始遊玩後以原編隊進戰，先結算單場練習再返回，不呼叫戰役的獎勵或紀錄函式。機庫與遊戲共用 `src/leaderGuide.js` 的名稱。用 `node tests/practice.test.cjs` 檢查 18 章連打、重試、雙招音效與存檔隔離。
- `src/bossAudio.js` 供戰役與機庫共用。`audio/boss/01.mp3` 到 `18.mp3` 按章載入，`cues.mp3` 每章佔 1.6 秒，按章號排列。`src/enemies.js` 觸發登場、攻擊和變形，`src/combat.js` 在擊破、清場或重試時停曲。`src/feedback.js` 保留四個警報聲位，警報經總音量輸出，保留方向並避開慢動作低通濾波。重測用 `node tests/boss-audio.test.cjs`。
- `src/leaderSequence.js` 控制登場與擊破。擊破模型移交 `src/combat.js` 的特效清單，到期、重試或換章時釋放。共用幾何與材質維持快取。`src/hangar.html` 與 `src/hangar.js` 由離線建置產生 `artifacts/boss-hangar.html`，可參閱[演出與重測](leader-sequences.md)。
- `src/formations.js` 逐章定義巡邏、首批與預備隊，`src/encounters.js` 安排站位和進場時機。`src/gear.js` 依章號快取末戰機體，`src/leaderModel.js` 建立外觀並驅動每架機體各自的關節。`src/leader.js` 處理[末戰領隊](leaders.md)招式與機身姿態，`src/enemies.js` 排定射擊與落砲並在控場時取消。`src/director.js` 在擊殺和每幀更新時檢查增援，`src/enemies.js` 限制同時鎖定與召喚數。調整前請看[出敵硬規格](encounters.md)。
- `src/world.js` 切換章節與地區、存檔、記錄牆體破壞，並維護戰術地圖分頁。`src/director.js` 控制封場、支線、重試與評價。修改敵人生成高度時同步檢查 `src/enemies.js` 的增援和瞬移。
- `tests/campaign.test.cjs` 驗證連續過關、跨頁重玩與保存。`tests/routes.test.cjs` 以鍵盤逐段走第 2 至 18 章的主路和支線。`tests/campaign-retry.test.cjs` 測第一章步行面積、斷橋、純跑秒數和死亡復原。這些測試使用固定步長和程式控制的戰鬥，無法判斷新手是否能在五秒內認出路線。
