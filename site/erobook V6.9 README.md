# erobook V6.9 架構與維護

**6.9.0　／　Windows x64　／　Electron 45.7.0　／　Node.js 24.23.0　／　Node-API 10**

一般操作請開啟 [使用指南](<erobook V6.9 使用指南.html>)。啟動入口為 `erobook V6.9.exe`。本目錄提供可直接執行的程式與離線文件。下文的 `src/`、`native/`、`scripts/`、`tests/` 和 `wnacg-ui/` 是原始碼專案的相對路徑，維護指令需在含 package.json 的原始碼目錄執行。

## 01　執行架構

6.9 使用 Electron 桌面視窗，Chromium 顯示本機介面。主程序以 Node.js 管理 SQLite、檔案、視窗與下載，部分工作交給 Rust 原生模組及背景工作執行緒。此版本不需另裝 Node.js、Rust、Tauri 或 WebView2。

```text
erobook V6.9.exe
└─ Electron 主程序  src/main.js
   ├─ BrowserWindow  本機 HTML + JS
   │  ├─ 書櫃管理 → 匹配 → 首頁 → 詳情 → 閱讀器
   │  ├─ 設定、主題、搜尋、重複比對
   │  └─ 下載器  Vue 3 + TypeScript / TSX
   ├─ preload.js  受限 IPC 橋接
   ├─ 書庫  LibraryIndex ↔ node:sqlite ↔ local.db
   ├─ 圖片  ImageManager → 檔案 / ZIP / 格式工作執行緒
   │  ├─ 封面 ShelfCache、單頁預覽 reader-tools
   │  └─ Viewer.js 顯示，cache.js 管理原圖
   ├─ 重複比對  duplicate-worker → 指紋快取
   ├─ 下載器  commands → client / gallery host → 任務與輸出
   │  └─ 獨立網頁內容、工作階段、書籤、轉檔
   └─ rust-core.cjs ↔ erobook-win32-x64.node
      └─ 掃描、讀取檢查、指紋、ZIP 成員讀取及封裝
```

**程序邊界**　圖中按責任分組。preload 在渲染端隔離環境中執行，Rust 綁定由呼叫端載入。快取、資料庫和每個 JS 檔案並不各自啟動一個作業系統程序。

## 02　發佈目錄與原始碼對照

| 發佈路徑 | 內容 |
|---|---|
| `erobook V6.9.exe`、同層 DLL、PAK、DAT、BIN | Electron、Chromium、圖形及國際化執行資源，需隨目錄保留 |
| `locales/` | Electron 執行環境語系 |
| `resources/app.asar` | package.json、主程式、頁面、前端產物與執行依賴。ASAR 是 Electron 內部封裝，不必手動解壓 |
| `resources/app.asar.unpacked/` | 必須有實體路徑的原生模組、Sharp、Canvas 與 WASM 等資源 |
| `resources/setting/` | default_setting.json、四套 UI 語言及繁簡中文標籤詞庫、授權文件 |
| `resources/001.ico` | 應用程式圖示 |
| `LibraryData/` | 交付時為空，啟動後寫入書庫及瀏覽器資料 |
| `data/`、`output/` | 按需建立的下載器資料與預設輸出。自訂位置可能在程式目錄外 |
| `erobook V6.9 使用指南.html`、`erobook V6.9 README.html` | 可離線瀏覽及列印，另有同名 Markdown 原稿 |

## 03　桌面主程序、啟動與設定

| 模組 | 責任 |
|---|---|
| `src/main.js` | 決定可攜根目錄、建立資料目錄、處理單例、載入設定、視窗生命週期、導覽、IPC、資料庫、圖片協定及下載器切換 |
| `src/preload.js` | 透過 contextBridge 提供受限通道與縮放操作，隔離網頁與 Node.js。主視窗開啟 contextIsolation、sandbox，關閉 nodeIntegration |
| `src/terminal.cjs` | Windows 依設定啟閉 CMD。native/console.rs 透過 WriteConsoleW 顯示中文，使用 npm run console:build 重建 src/native/erobook-console.exe，打包時須放在 app.asar.unpacked |
| `src/setting.js`、`html/setting.html` | 依設定結構產生布林、選單及按鍵欄位。用快照比較未儲存變更，切換語言先在本頁預覽 |
| `src/theme.js`、`appearance.mjs`、`html/erobook.css`、`studio.css` | 主題載入、色盤、深淺色、動態效果及現代主題樣式 |
| `src/downloader-transition.js` | 書櫃與下載介面的切換及過場 |

啟動時，開發版以應用程式目錄為根，發佈版以執行檔所在目錄為根。設定缺欄會合併預設值。首次啟動沒有索引時進入初始化，已有書庫時依設定導向首頁、管理頁或下載器。未能寫入資料根目錄時先檢查所在位置及權限。

## 04　書庫、掃描與資料模型

**建庫路徑**　`bookshelf.js` 整理根目錄與深度 → `put-match` → `match.js` 顯示匹配流程 → `library-scan.cjs` 列舉作品 → `ImageManager` 計頁 → 暫存表及索引更新 → `home.js`。

| 模組 | 設計 |
|---|---|
| `library-scan.cjs`、`scan-counts.cjs` | 掃描根與子目錄，驗證檔案可讀性及簽章，成功提交後才重用已知頁數。資料夾仍需重新列舉 |
| `library-index.cjs` | 以較小的導覽列保存順序及 ID 對照，依頁取得顯示欄位，按 ID 查完整書目 |
| `shelf-index.js`、`shelf-cache.cjs` | 書櫃、子書櫃與數量對照，封面縮圖排程、寫入及容量管理 |
| `home.js`、`bookshelf.js`、`match.js` | 書櫃顯示、搜尋排序、路徑編輯、匹配狀態 |
| `book.js`、`book-rename.js` | 詳情、標籤、路徑、分頁預覽、收藏選取、檔案更名及返回閱讀 |
| `duplicates.js`、`duplicate-worker.cjs` | UI 收集範圍，背景讀取圖片，產生內容摘要或外觀特徵，回傳進度及比對結果 |

**SQLite**　`LibraryData/setting/local/local.db` 由主程序透過 node:sqlite 開啟。`data` 保存 local_id、local_name、local_path、title、title_jpn、category、posted、filecount、tags、error。`data_new` 用於匹配階段。`data_fts` 提供全文檢索。`book_scan_counts` 保存路徑、簽章及頁數。`duplicate_fingerprint_cache` 保存快取鍵、簽章、SHA-256 和差異雜湊。索引與指紋可重算，原始作品及使用者收藏需另行備份。

## 05　圖片、閱讀器與收藏一致性

1. `imageManager.js` 按書目建立 names、filePaths 和 length。資料夾使用檔案 URL。ZIP／CBZ 依成員名稱存取，PDF／RAR／CBR 由頁面協定取得資料。
2. `zip-readers.cjs` 管理壓縮檔讀取器和釋放。`book-formats.js` 分派給 `book-formats-worker.cjs`，PDF 使用 PDF.js 與 Canvas，RAR 類型使用 node-unrar-js。預覽與閱讀原圖採不同用途的資料。
3. `book.js` 以 IntersectionObserver 排程可見區附近的縮圖，限制並行量，等解碼完成才顯示。切頁時取消舊觀察。`html/book.html` 固定預覽區，收藏列可獨立橫向捲動。
4. `naiveViewer.js` 管理 Viewer.js、頁面請求編號及目前圖片。`cache.js` 負責原圖快取、翻頁方向與預載。符合條件的同尺寸頁面重用畫布，其他情況暫留舊圖，避免新圖未完成時露出空白。
5. `reader-ui.js` 與 `html/reader-tools.css` 管理縮圖側欄、總覽、右鍵選單、進度列、鍵盤及縮放。總覽以 100 頁分組並只建立可見範圍附近的節點。圖片幾何依完整視窗計算，不因側欄出現而改變。
6. `reader-tools.cjs` 從主程序核對書目索引、local_id、原始頁碼與來源。縮圖使用 Sharp 產生最長邊 384 px 的 WebP，磁碟快取定期按 4096 張及 192 MiB 清理。原圖複製、資訊和另存分開處理。

**收藏資料流**　`reader:action` 的 list 讀取收藏，star 切換單頁，editPages 一次提交新增與移除的差集。主程序依來源頁限制動作，先驗證頁碼，再排隊讀寫，以暫存檔完成替換。收藏按作品路徑產生識別鍵，記錄原始頁面來源。畫面頁碼從 1 開始，程式索引從 0 開始。

只看收藏由詳情頁帶入 `naiveViewer.html?favorites=1`。閱讀器把收藏順序映射回原始索引，滾輪、導覽、進度列和縮圖使用相同範圍。篩選是暫時狀態。加星紀錄、網站書籤及下載佇列分別儲存。

## 06　下載器與網站整合

| 層次 | 模組與責任 |
|---|---|
| UI 原始碼 | `wnacg-ui/src/main.ts`、App.tsx、AppContent.tsx、panes、components、dialogs。Vue 3、TypeScript、TSX、Naive UI。global.css 與 erobook-theme.ts 協調樣式 |
| 清單與狀態 | store.ts、comic-feed.ts、coverPool.ts、pendingDownloads.ts、queueReview.tsx、download-selected.ts、urlBookmarks.ts。負責清單分頁、封面、待下載檢查、批次選取及書籤 |
| 橋接與產物 | bindings.ts、platform.ts、public/renderer.js、gallery.js。Vite 與 UnoCSS 建置至 `src/html/wnacg/`，入口 index.html 引用帶內容雜湊的資產 |
| 命令與連線 | `src/wnacg-backend/commands.js` 分派操作。runtime.js、api-domains.js、http.js、client.js、parse.js 處理設定、端點、網路、清單與作品解析 |
| W 站 | 方法 1 經原生解析及圖片取得流程，方法 2 經 comic-looms-wnacg.js。download-manager.js、download-files.js、images.js、map-limited.js 負責任務、檔案及並行控制 |
| E 站及內嵌網站 | `src/gallery/host.cjs`、online-preload.cjs、script-adapter.js、comic-looms.user.js、download-controls.js、page-ranges.js、write-chunk.cjs。處理網頁生命週期、選頁、事件和資料寫入 |
| 目錄及庫存 | output-directory.js、download-index.js、archive-inventory.js、logger.js 管理輸出位置、已下載項目、壓縮檔與日誌 |
| 匯出與書籤 | export.js、export-pdf-worker.mjs 負責轉檔。gallery/bookmarks.cjs 管理跨站網址及舊資料匯入 |

**任務流**　作品網址或已選項目 → 解析站點與頁數 → 檢查重複與範圍 → 建立待下載或執行任務 → 取得圖片 → 寫入及選用 ZIP → 更新清單與庫存。要讓本機書櫃看見輸出，仍須將目錄加入掃描範圍並重新匹配。

## 07　Rust 核心及降級路徑

`src/rust-core.cjs` 延遲載入 `src/native/erobook-win32-x64.node`。原始碼在 `native/src/`，lib.rs 提供綁定，scan.rs 處理目錄掃描，duplicates.rs 處理指紋與相似分組，archive.rs 與 package.rs 負責 ZIP 成員讀取和封裝。

橋接層檢查原生模組是否存在及結果是否合理。部分操作在不可用時回退 JS 路徑，實際策略以各呼叫端為準。SQLite、介面、網站工作階段、整體下載排程仍由 Electron／Node.js 管理。`--erobook-core-check` 在一般初始化前執行，核對原生與 JS 的測試結果。此檢查只證明模組可載入及測試值一致。

## 08　資料所有權與備份

| 相對路徑 | 內容與處理 |
|---|---|
| `LibraryData/setting/local/dir.json` | 書櫃絕對路徑及掃描深度。換磁碟後核對 |
| `LibraryData/setting/local/setting.json` | 使用者設定、介面語言、快捷鍵、閱讀器欄位。內建範本位於 resources |
| `LibraryData/setting/local/theme_mode.json`、`historyList.json` | 主題模式及搜尋紀錄，兩檔位於同一目錄 |
| `LibraryData/setting/local/local.db` | SQLite 索引。關閉程式後連同所在資料夾備份 |
| `LibraryData/reader-favorites.json` | 本機單頁收藏。作品移動後識別鍵可能改變 |
| `LibraryData/reader-thumbs-v1/` | 可重建的圖片預覽，也可能透露閱讀內容 |
| `LibraryData/` 其他內容 | Electron 工作階段、Cookie、網站儲存及其他快取。帳戶資料不保證可跨機沿用 |
| `data/config.json`、`data/bookmarks.json` | 下載偏好與網站書籤 |
| `data/download-index.json`、`data/日誌/` | 下載庫存索引與診斷資訊 |
| `output/漫畫/` 或自訂位置 | 下載內容。外部書櫃和自訂輸出需另行備份 |

交付包沒有預先寫入使用者書目。首次執行後，程式目錄會含個人資料。備份與更新流程見使用指南第 8 節。

## 09　建置、測試及發佈

以下命令供持有原始碼的維護者使用。一般使用者直接啟動 EXE 即可。依鎖檔安裝相依套件，Rust 核心重建另需 Rust 工具鏈及 Windows 原生編譯環境。

| 命令 | 用途 |
|---|---|
| `npm ci` | 在新的原始碼工作副本依套件鎖檔安裝依賴 |
| `npm start` | scripts/start.cjs 檢查下載器前端是否需要重建並啟動開發版 |
| `npm run wnacg:build` | 重新產生下載器前端。建置會清理該前端輸出目錄，修改應放在來源端 |
| `npm run core:build`、`npm run core:check` | 重建及檢查 Rust 綁定 |
| `npm test`、`npm run test:types` | Node 單元測試及 TypeScript 型別檢查 |
| `npm run core:test`、`npm run test:integration` | Rust 與相關 JS 測試、離線整合回歸 |
| `npm run test:books:electron` | 隱藏視窗驗證書櫃、詳情、格式及閱讀器 |
| `npx electron-builder --dir --win --x64` | 產生 win-unpacked。請使用獨立輸出位置，不覆寫正在使用的免安裝目錄 |

專案另有 `npm run dist` 的舊版文件複製流程，會保留既有目的地的個人資料。製作乾淨分享版時使用全新的輸出目錄，另放入本版文件，檢查 app.asar、外部資源及空白資料目錄。不要把開發工作區整份當作發佈包。

**本次驗證範圍**　成品 EXE 的 Rust 核心自檢通過。以打包後 app.asar 搭配隔離測試資料，驗證 PDF、RAR、封面、延遲載圖、詳情、總覽及翻頁。未使用個人帳戶測試實站登入或下載，未在另一台電腦驗證。網站流程會受站點與登入狀態影響。

**授權與維護**　保留隨附的 Electron、Chromium 授權、`resources/setting/language/LICENSE.md` 以及應用封裝內 `src/gallery/LICENSE.comic-looms`。若要對外再散布，請逐項確認程式、圖示及其相依套件的授權條件。