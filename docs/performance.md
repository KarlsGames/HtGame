# 效能重測

以下指令從專案根目錄執行。先執行 `npm run build`。舊版基準檔只保留在本機，可省略對照步驟。

### 自動比較跨區與長幀

依序執行以下指令。最後一步只讀取 JSON，會在終端顯示報告，也會更新 `artifacts/measurements/comparison.md`。量測腳本禁止把輸出指向 `docs/results` 或 `artifacts/baselines`。

```sh
npm run bench -- Villa.html artifacts/measurements/perf.json 1080
npm run stress -- 600 artifacts/measurements/stress.json
npm run bench:compare
```

跨區預設使用 [RX 9060 XT 的 1080p 三輪紀錄](./results/rx-comparison.json) 中的 `new`，合併各輪樣本，排除每輪啟動耗時。長幀使用 [720p、600 秒壓測](./results/spikes-final.json)，另列每千幀超過 33.4 毫秒的幀數。舊壓測腳本固定使用 720p，沒有標記高度的壓測檔沿用這個設定。

兩組各自比對 GPU 名稱、解析度和壓測時間。條件不同或缺少跨區高度時只列原值。將 600 改成 30 可快速檢查流程，無法與十分鐘紀錄直接比較。差值為本次減去基準，耗時和長幀率為正表示本次較慢或較常掉幀。請在相同負載下重跑確認，單次差值不作為失敗門檻。

若顯卡不同，先用相同設定量測本機舊版，另存兩份 JSON，再執行 `npm run bench:compare -- artifacts/measurements/perf.json artifacts/measurements/stress.json artifacts/measurements/old-perf.json artifacts/measurements/old-stress.json`。跨區基準也接受 [Intel 紀錄](./results/perf-results.json) 中符合本次高度的 `after` 資料。用 `npm run bench:test` 可離線驗證計算與檔案保護。

執行 `node benchmarks/perf-test.cjs Villa.html artifacts/measurements/run.json 720`，最後一個參數可改為 1080。要對照舊版，把 Villa.html 換成 artifacts/baselines/perf-before.html。每次啟動新的 Chrome，先檢查輸出的 GPU 名稱。請依序跑兩版，避免同時競爭 GPU。

每輪記錄六區同步載入時間 cold、公路與別墅八次回訪 repeat，以及跨區前到後兩次動畫回呼的時間 gap。gap 包含正常繪圖時間。公路、別墅、六點爆破各取 120 幀，p95 單位是毫秒，over33 記錄超過 33.4 毫秒的幀數。heapMB 是最後強制回收後的 JS 堆，不含完整顯示記憶體。

### 首次跨區與壓測

通關後會分幀準備下一區，接近公路邊界或選擇地圖目的地也會觸發預載。預載中的碰撞體暫時停用。若在地圖點選尚未備妥的地標，選取框會閃動，準備完成後再切換。按 G 可取消跳轉。

執行 `node benchmarks/perf-test.cjs artifacts/baselines/first-before.html artifacts/measurements/old.json 1080` 和 `node benchmarks/perf-test.cjs Villa.html artifacts/measurements/new.json 1080`。兩版每次首次跨區前都提供至少一秒準備時間。cold 第一筆是啟動，後五筆只計同步切換。firstFrame 是切換前後的動畫回呼間隔。prefetch 記錄背景準備時間與準備期間最長幀，舊版沒有預載，僅測到回呼開銷。

執行 `node benchmarks/stress-test.cjs 600 artifacts/measurements/stress-results.json` 可做 10 分鐘 720p 測試。每區約 5 秒，循環重建六區、預載、爆破。可用環境變數 GPU_OPTIONS 傳入 Playwright 的啟動參數，兩個腳本都會記錄 WebGL 實際使用的 GPU。Windows 顯卡 LUID 可能隨重開機改變，請以輸出為準。

[RX 9060 XT 三輪對測](./results/rx-comparison.json) · [連續壓測紀錄](./results/stress-results.json)

### 長幀診斷與背景測試

網址以 `#qa` 結尾時，遊戲不會要求鎖定滑鼠。一般遊玩保留滑鼠鎖定。效能腳本也會攔截舊版 HTML 的鎖定請求。使用 `node tests/coast.test.cjs` 驗證離線與網頁版。

`node benchmarks/stress-test.cjs 600 artifacts/measurements/run.json` 會在 spikes 中記錄超過 33.4 毫秒的動畫回呼間隔、當前區域與主迴圈耗時。phase 依切區、預載和六連爆附近的時間標記，無法單獨證明因果。reducedFrames 記錄持續掉速時降低繪圖解析度的幀數，介面解析度維持原樣。

[本輪 10 分鐘測試](./results/spikes-final.json) 在 58,808 幀中有 46 個長幀，其中 4 個在爆破附近，42 個在一般遊戲期間。六區模型會保留到頁面重載，測後 JS 堆約 77 MB。[空白頁對照](./results/idle-raf.json) 的 90 秒內也有 2 個長幀。結果僅代表本機當時的負載，沒有達到零長幀。

[本次原始數據](./results/perf-results.json) 中每版前三筆為 720p，第四筆為 1080p。Intel UHD 770 上，720p 回訪中位數由 123 降到 29.9 毫秒。預算支撐圖只用於固定種子的六區，重建單檔時會重新產生。執行 `node tests/coast.test.cjs` 可逐區核對 Rapier 即時計算的支撐關係。
