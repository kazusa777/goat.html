# goat.html

[**開啟網頁目錄**](https://kazusa777.github.io/goat.html/home.html) · [網站入口](https://kazusa777.github.io/goat.html/) · [賽爾號圖鑑](https://kazusa777.github.io/seer7/)

### 新增桌布

直接在 GitHub 將 JPG、JPEG、PNG、WebP 或 GIF 放進 `site/wallpapers/`，建置時會重新產生輪播與縮圖清單。這些檔案會公開，請只加入適合公開的圖片。

在 Windows 安裝 Node.js 後，可將圖片放到與專案資料夾同層的「鎖定」資料夾，再執行「啟動桌面與桌布同步.cmd」。保持視窗開啟，程式會每兩秒檢查新增、改名與刪除。同步只修改本機，推送後才會更新公開網站。刪除來源圖片也會移除未修改的受管副本。

### 外部網站

首頁與浮球的「工具」分類都能搜尋「賽爾號圖鑑」或「seer7」，點選後會在原分頁開啟圖鑑。

若要新增外部網站，請在 `site/links.json` 陣列中加入一筆資料，填寫名稱 `name`、網址 `url`、分類 `category`。將 `newTab` 設為 `true` 可在新分頁開啟。直接雙擊本機 HTML 時會使用 `site/site-nav.js` 的 `offlineLinks` 備用清單，請同步更新或使用下方的本機預覽指令。

## 遊戲

[西洋棋](https://kazusa777.github.io/goat.html/西洋棋/西洋棋.html) 支援人機對戰、同機雙人、AI 對戰和棋局教練。可調整每方用時、棋盤外觀及棋子樣式。

首次選用大型引擎或棋局教練時，需要下載額外資料。離線使用時，請保留 `西洋棋.html`、`menus.css` 和同層的 `engines/` 資料夾。

## 工具

| 網頁 | 功能 |
| --- | --- |
| [HTML 編輯器](https://kazusa777.github.io/goat.html/HTML%E7%B7%A8%E8%BC%AF%E5%99%A8.html) | 拖入 HTML 檔，左側編輯原始碼，右側即時預覽並可直接修改文字。預覽會停用腳本並限制外部資源。 |
| [Markdown 編輯器](https://kazusa777.github.io/goat.html/Markdown%E7%B7%A8%E8%BC%AF%E5%99%A8.html) | 拖入 Markdown 檔，即時預覽標題、表格與程式碼。直接編輯預覽時，原始碼格式可能重新排版。 |
| [股票儀表板與交易計算機](https://kazusa777.github.io/goat.html/%E8%82%A1%E7%A5%A8.html) | 追蹤台股、美股與 ETF，查看走勢、管理持股及試算交易成本 |
| [影片比對 1.0](https://kazusa777.github.io/goat.html/%E5%BD%B1%E7%89%87%E6%AF%94%E5%B0%8D1.0.html) | 同步播放兩段本機影片，共用時間軸，可分別調整亮度與靜音 |
| [賽爾號台服鑽石轉換工具 1.0](https://kazusa777.github.io/goat.html/%E8%B3%BD%E7%88%BE%E8%99%9F%E5%8F%B0%E6%9C%8D%E9%91%BD%E7%9F%B3%E8%BD%89%E6%8F%9B%E5%B7%A5%E5%85%B71.0.html) | 換算台幣、台服鑽石與陸服鑽石，估算預算 |
| [賽爾號台服鑽石轉換工具 2.0](https://kazusa777.github.io/goat.html/%E8%B3%BD%E7%88%BE%E8%99%9F%E5%8F%B0%E6%9C%8D%E9%91%BD%E7%9F%B3%E8%BD%89%E6%8F%9B%E5%B7%A5%E5%85%B72.0.html) | 新增自訂匯率、計算尚缺的鑽石與台幣，並可匯出含方案的 HTML |
| [賽爾號台服鑽石轉換工具 3.0](https://kazusa777.github.io/goat.html/%E8%B3%BD%E7%88%BE%E8%99%9F%E5%8F%B0%E6%9C%8D%E9%91%BD%E7%9F%B3%E8%BD%89%E6%8F%9B%E5%B7%A5%E5%85%B73.0.html) | 鑽石換算與方案匯出 |

兩個編輯器都支援複製原始碼、手機寬度預覽和下載。離線使用時，請保留同層的 `editor/` 資料夾。

### 股票報價與追蹤

- 預設追蹤 11 檔台股與 ETF。可在「納入追蹤標的」旁篩選台股、美股、股票、ETF 或持有中的標的，並按漲跌幅、代號或股價排序。
- 在 Worker 設定中選擇每 5、10、15、30 或 60 秒更新一次，預設為 60 秒。手動更新後會重新倒數，也可以關閉自動更新。
- 網頁會將追蹤代號傳給設定的 Cloudflare Worker，向 Yahoo Finance 查詢行情。畫面顯示的是資料取得時間，報價可能延遲。連線失敗時會保留上次資料。
- 預設庫存包含南亞科（2408）1,000 股，每股成本 363 元。這筆資料隨網頁公開，並非券商帳戶同步結果。
- 自行修改的持股、成本和 Worker 設定儲存在目前瀏覽器，換裝置不會自動同步。

## Markdown 文件

從桌面、開始選單、網頁目錄或浮球點選帶有 .md 副檔名的捷徑，即可閱讀文件。閱讀頁支援表格、圖片、程式碼和連結，也可點選「下載原檔」。同名的 HTML 版本會保留獨立捷徑。

- [erobook V6.5 README.md](https://kazusa.loc.cc/erobook%20V6.5%20README.md.reader.html)
- [erobook V6.5 使用指南.md](https://kazusa.loc.cc/erobook%20V6.5%20%E4%BD%BF%E7%94%A8%E6%8C%87%E5%8D%97.md.reader.html)
- [erobook V6.9 README.md](https://kazusa.loc.cc/erobook%20V6.9%20README.md.reader.html)
- [erobook V6.9 使用指南.md](https://kazusa.loc.cc/erobook%20V6.9%20%E4%BD%BF%E7%94%A8%E6%8C%87%E5%8D%97.md.reader.html)

## 流程圖

- **erobook** [V6.0](https://kazusa777.github.io/goat.html/erobook%20V6.0%E5%AE%8C%E6%95%B4%E6%B5%81%E7%A8%8B%E5%9C%96.html) · [V5.0](https://kazusa777.github.io/goat.html/erobook%20V5.0%E5%AE%8C%E6%95%B4%E6%B5%81%E7%A8%8B%E5%9C%96.html) · [V4.0](https://kazusa777.github.io/goat.html/erobook%20V4.0%E5%AE%8C%E6%95%B4%E6%B5%81%E7%A8%8B%E5%9C%96.html)
- [seer7 賽爾號圖鑑 專案完整流程圖](https://kazusa.loc.cc/seer7%20%E5%B0%88%E6%A1%88%E5%AE%8C%E6%95%B4%E6%B5%81%E7%A8%8B%E5%9C%96.html)
- [seer7 賽爾號圖鑑 專案架構與完整流程圖2](https://kazusa.loc.cc/seer7%20%E5%B0%88%E6%A1%88%E6%9E%B6%E6%A7%8B%E8%88%87%E5%AE%8C%E6%95%B4%E6%B5%81%E7%A8%8B%E5%9C%962.html)
- [seer7 賽爾號圖鑑 專案架構與完整流程圖3](https://kazusa.loc.cc/seer7%20%E5%B0%88%E6%A1%88%E6%9E%B6%E6%A7%8B%E8%88%87%E5%AE%8C%E6%95%B4%E6%B5%81%E7%A8%8B%E5%9C%963.html)

## Windows

- [常用 Windows 批次檔（.bat）腳本介紹](https://kazusa777.github.io/goat.html/%E5%B8%B8%E7%94%A8%20Windows%20%E6%89%B9%E6%AC%A1%E6%AA%94%20%28.bat%29%20%E8%85%B3%E6%9C%AC%E4%BB%8B%E7%B4%B9.html) 提供 6 個可下載的腳本。第 4 項「檢查影片損壞」需要 PowerShell 和 FFmpeg，請先閱讀使用說明。
- [常用 Windows 軟體介紹](https://kazusa777.github.io/goat.html/%E5%B8%B8%E7%94%A8%20Windows%20%E8%BB%9F%E9%AB%94%E4%BB%8B%E7%B4%B9.html)

## 山羊與綿羊

- [四足機器羊 BEX](https://kazusa777.github.io/goat.html/html/index.html)
- [台灣大山羊](https://kazusa777.github.io/goat.html/html/link_to_page1.html)
- [巴貝多綿羊](https://kazusa777.github.io/goat.html/html/link_to_page2.html)
- [波爾山羊](https://kazusa777.github.io/goat.html/html/link_to_page3.html)
- [阿爾拜因山羊](https://kazusa777.github.io/goat.html/html/link_to_page4.html)
- [努比亞山羊](https://kazusa777.github.io/goat.html/html/link_to_page5.html)
- [圖片集](https://kazusa777.github.io/goat.html/html/link_to_page6.html)

## 浮球與主題

點開右下角的浮球，可搜尋及切換網頁、查看最近瀏覽、返回首頁或回到頁首。收合後拖曳浮球可移動位置，放開時會吸附到左右邊緣。選擇「固定位置」可避免誤拖。

主題預設為「淺色」，另有「深色」、「粉紫色」、「跟隨系統」和「原始」。選擇「原始」會停用浮球的配色調整，保留各頁自己的樣式。瀏覽器會記住主題和浮球位置。

## 網頁如何自動分類

首頁和浮球共用分類規則。建置時會掃描 `site/` 下的 HTML 和 Markdown 檔案，分類時優先使用第一層資料夾名稱。例如 `site/遊戲/棋類/象棋.html` 會歸入「遊戲」。新增分類時，將 HTML 或 Markdown 放進同名資料夾即可，空資料夾不會顯示。

| 檔案位置或命名 | 顯示分類 |
| --- | --- |
| `site/西洋棋/` 下的頁面 | 遊戲 |
| `site/html/` 下的頁面 | 山羊圖鑑 |
| 其他子資料夾下的頁面 | `site/` 下第一層資料夾的名稱 |
| 直接放在 `site/` 的 `.md` 文件（優先於檔名規則） | Markdown |
| 直接放在 `site/`，檔名含「流程圖」或以 `erobook` 開頭 | 流程圖 |
| 直接放在 `site/`，檔名以「賽爾號」、「影片」、「股票」、「HTML編輯器」或「Markdown編輯器」開頭 | 工具 |
| 直接放在 `site/`，檔名以「常用」開頭 | Windows |
| 其餘直接放在 `site/` 的頁面 | 其他 |

例如 `site/seer7 專案完整流程圖.html` 會自動歸入「流程圖」，可保留原網址。若移動已發布的檔案，請同步更新指向它的連結。README 的連結清單仍需手動維護。

## 新增網頁與部署

1. 將 HTML、Markdown（`.md`）和所需資源放入 `site/` 或其子資料夾。根目錄的 `index.html` 和 `goat.html` 留給建置程式產生。
2. 將變更推送到 `main`。[Deploy GitHub Pages](https://github.com/kazusa777/goat.html/actions) 會先執行 `scripts/markdown.cjs`，為每份文件產生 `.md.reader.html` 閱讀頁，再執行 `scripts/build_site.py`，產生 `pages.json`、套用共用分頁圖示 `favicon.svg`，並為缺少浮球的內容頁加入共用導覽。
3. 部署成功後，在桌面、開始選單、網頁目錄和浮球確認新頁面。入口頁 `500.html` 和目錄本身 `home.html` 不會列為桌面捷徑。

**本機預覽**　在專案根目錄執行 `node scripts/markdown.cjs`，再開啟 `site/home.html`。每次增刪、改名或修改文件後請重新執行。Windows 的「啟動桌面與桌布同步.cmd」也會在啟動時更新一次。產生的閱讀頁與 `site/local-pages.js` 不需提交。新增頁面後若要驗證自動收錄和浮球，請在專案根目錄執行以下指令，並使用尚未存在的預覽資料夾。

```powershell
Copy-Item -Recurse site _preview
node scripts/wallpapers.cjs --build _preview
node scripts/markdown.cjs _preview
python scripts/build_site.py _preview
python -m http.server 8000 --bind 127.0.0.1 --directory _preview
```

在瀏覽器開啟 `http://127.0.0.1:8000/home.html`。建置會寫入目標資料夾，請勿直接對 `site/` 執行。

桌面圖示取自 [Windows UI Assets 的 Windows XP 圖庫](https://github.com/bartekl1/windows-ui-assets/tree/main/Icons/Windows%20XP)。

