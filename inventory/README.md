# 存貨系統（GitHub Pages + Firebase）

由 Excel 存貨表改成嘅網頁版。介面繁體中文（香港），手機優先。
網站：https://bkenny949.github.io/inventory/

## 登入同角色

- 管理員：撳「管理員登入」。
- 其他用戶：用戶名 + 密碼，帳號由管理員喺 app 入面「用戶管理」建立，唔開放自行註冊。
- 角色：管理員（全部權限 + 用戶管理 + 刪除）、可編輯（貨品／交易／相片）、只睇。
- 白名單喺 Firestore `users/{uid}`；冇白名單記錄嘅帳號睇唔到任何數據。

## 數據結構（Firestore）

- `summaryShards/{shardId}`：打包摘要，約 500 件貨一包，清單／搜尋只讀呢度。
- `products/{code}`：貨品主檔 + 累計總數。
- `transactions/{id}`：交易記錄（存入／提出／留貨／拎貨），真相來源。
- `photos/{photoId}`：相片 bytes（AVIF 為主），同貨品分開存，撳入詳情先讀。
- 可用數量 = 結存 − 客戶留貨；系統阻止結存／留貨／可用變成負數。

## 相片上載

手機揀相 → 先載入自架嘅 jSquash AVIF encoder（`vendor/jsquash-avif/`，唔經 CDN）
→ 長邊縮到 1024 → AVIF 壓縮，目標 ≤80KB，超咗自動降質素／縮細，點都細過 1MiB
→ 存入 `photos`。Encoder 嘅 WASM 以 base64 文字檔形式放喺 repo，首次上載先下載，
之後瀏覽器會 cache。

## 開發

多檔源碼喺呢個資料夾（`index.html` / `styles.css` / `app.js` / `firebase-config.js`）。

```bash
node scripts/test-logic.mjs   # 純邏輯測試
node scripts/build-site.mjs   # 產生 site-push/inventory/ 單檔部署版 + vendor encoder
```

部署版係單一 `index.html`（CSS、config、app、示範相全部 inline）加
`vendor/jsquash-avif/` 三個文字檔，全部可以經 UTF-8 push 上 GitHub。
`firestore.rules` 改咗要喺 Firebase Console 手動貼上發布。
