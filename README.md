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
| 地址 115602 臺北市南港區三重路66號11樓 | 另開 Google 地圖 |

## 下載資訊功能

* **下載名片圖片 (PNG)** — 以 Canvas 重繪整張名片並輸出 PNG（1000 × 560，3 倍解析度 = 3000 × 1680），等同頁面截圖，純前端、不需網路、不含任何第三方函式庫。
* **儲存聯絡人 (vCard)** — `assets/adam-chen.vcf`，手機可直接匯入通訊錄。

## 響應式設計

以 6.2 吋手機到桌機螢幕為範圍設計，物件尺寸採 `clamp()` 動態縮放：

* `< 900px`：單欄堆疊，品牌區成為上方橫幅，按鈕自動填滿寬度。
* `≥ 900px`：左右雙欄（品牌／資訊），最大寬度 1000px。
* 職稱在窄螢幕逐行排列，寬螢幕以「｜」分隔同行顯示。
* 事業領域圖示固定一列五個，隨容器等比縮放。
* 另含列印樣式（列印時隱藏按鈕與頁尾）。

## 檔案結構

```
index.html              首頁（名片）
assets/css/style.css    樣式
assets/js/main.js       PNG 匯出、年份
assets/img/logo.svg     TE 標誌（向量重繪）
assets/img/favicon.svg  網站圖示
assets/adam-chen.vcf    vCard
.nojekyll               GitHub Pages 不經 Jekyll 處理
```

## 本機預覽

```bash
python3 -m http.server 8000
```

然後開啟 http://localhost:8000

## 發佈到 GitHub Pages

Repository → Settings → Pages → Build and deployment → Source 選 **Deploy from a branch**，分支選要發佈的分支、資料夾選 `/ (root)`。
