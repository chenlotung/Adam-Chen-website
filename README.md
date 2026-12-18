# Adam Chen · 數位名片 Digital Business Card

陳洛桐 Adam Chen — 華城電機股份有限公司 Fortune Electric Co., Ltd.

純靜態網站，無任何相依套件或建置流程，可直接以 GitHub Pages 發佈。

## 內容

名片內容以 HTML/CSS 重新排版（非貼圖），並提供互動連結：

| 項目 | 連結行為 |
| --- | --- |
| 電話 02-2655-9520 #9709 | `tel:+886226559520,9709`（手機可直撥、自動帶分機） |
| 電子郵件 adam.chen@fortune.com.tw | `mailto:` 開啟郵件軟體 |
| 公司網站 fortune.com.tw | 另開新視窗 |
| 地址 11502 台北市南港區三重路66號11樓 | 另開 Google 地圖，以 GPS 座標 25.0573718, 121.6144999 定位 |

## 一鍵複製

每一行聯絡資訊右側都有複製按鈕，按下後複製到剪貼簿，按鈕會變成綠色勾勾並顯示「已複製 / Copied」約 1.6 秒：

| 行 | 複製內容 |
| --- | --- |
| 電話 | `02-2655-9520 #9709` |
| 官網 | `https://www.fortune.com.tw/` |
| 電子郵件 | `adam.chen@fortune.com.tw` |
| 統一編號 | `33284077`（只複製號碼，方便貼到發票） |
| 地址 | 依目前語言複製中文或英文地址 |

使用 Clipboard API，舊瀏覽器自動改用相容寫法；觸控裝置上按鈕放大為 40px，螢幕閱讀器會朗讀複製結果。

## 中英文切換

右上角 **中文 / EN** 按鈕切換**整頁語言**：公司名稱、職稱、姓名、地址、統編標籤、所有按鈕與頁尾全部跟著換，同時更新 `<html lang>` 與頁面標題。選擇會存入 `localStorage`，下次開啟維持同一語言；首次造訪依瀏覽器語言自動判斷（中文系統預設中文，其他預設英文）。語言在首次繪製前即套用，不會閃爍。

下載的名片圖片（PNG）也會跟著當下語言輸出對應版本。

## 公司官網連結

* 左側品牌標誌與右側抬頭標誌皆可點擊，另開 https://www.fortune.com.tw
* 聯絡資訊列 `fortune.com.tw` 加註「公司官網 / Corporate website」標籤
* 按鈕列另有「公司官網 ↗ / Corporate website ↗」

## 下載資訊功能

* **下載名片圖片 (PNG)** — 以 Canvas 重繪整張名片並輸出 PNG（1000 × 560，3 倍解析度 = 3000 × 1680），等同頁面截圖，純前端、不需網路、不含任何第三方函式庫。
* **儲存聯絡人 (vCard)** — `assets/adam-chen.vcf`，手機可直接匯入通訊錄。

## 響應式設計

以 6.2 吋手機到桌機螢幕為範圍設計，物件尺寸採 `clamp()` 動態縮放：

* `< 900px`：單欄堆疊，品牌區成為上方橫幅，按鈕自動填滿寬度。
* `≥ 900px`：左右雙欄（品牌／資訊），最大寬度 1000px。
* 職稱在窄螢幕逐行排列，寬螢幕以「｜」分隔同行顯示。
* 語言切換鈕置於卡片右上，尺寸隨螢幕縮放。
* 事業領域圖示固定一列五個，隨容器等比縮放。
* 另含列印樣式（列印時隱藏按鈕與頁尾）。

## 檔案結構

```
index.html              首頁（名片）
assets/css/style.css    樣式
assets/js/main.js       中英文切換、PNG 匯出、年份
assets/img/logo.svg     TE 標誌（向量重繪）
assets/img/favicon.svg  網站圖示
assets/adam-chen.vcf    vCard
.nojekyll               GitHub Pages 不經 Jekyll 處理
```

## 更新網站時注意（快取）

GitHub Pages 會讓瀏覽器快取 CSS／JS 約 10 分鐘。`index.html` 引用時帶有版本號：

```html
<link rel="stylesheet" href="assets/css/style.css?v=20261218-2">
<script src="assets/js/main.js?v=20261218-2"></script>
```

**每次修改 `style.css` 或 `main.js`，請把兩處的 `v=` 改成新的值**（例如當天日期加序號），訪客就會立刻拿到新檔，不會出現 HTML 已更新、樣式卻是舊的跑版情形。

## 本機預覽

```bash
python3 -m http.server 8000
```

然後開啟 http://localhost:8000

## 發佈到 GitHub Pages

Repository → Settings → Pages → Build and deployment → Source 選 **Deploy from a branch**，分支選要發佈的分支、資料夾選 `/ (root)`。
