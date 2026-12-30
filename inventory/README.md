# 存貨系統（GitHub Pages + Firebase 示範版）

呢個係由 Excel 存貨表改成嘅網頁版第一版 demo。介面用繁體中文（香港），手機優先；撳入貨品會見到大相、結存／留貨／可用數量同完整交易記錄。

目前狀態：**未接 Firebase**。網站會用瀏覽器 `localStorage` 儲存示範數據，方便先睇介面同流程。唔好將呢個 demo 當正式存貨系統使用，亦唔好入真數據。

## Demo 已有功能

- Master 貨品清單：搜尋、分類篩選、排序。
- 貨品詳情：大相、存入／提出／結存／客戶留貨／可用數量。
- 可用數量 = 結存 − 客戶留貨。
- 新增交易：存入、提出、留貨、拎貨；系統會阻止結存、留貨或可用數量變成負數。
- 交易記錄自動計算每行結存、留貨同可用數量，唔使人手填。
- 新增／編輯貨品；供應商／客戶名稱自動完成。
- 冇相嘅貨品會顯示「未有相片」位置，可以喺詳情頁上載相；demo 相片會縮細後以 data URL 儲存在本機瀏覽器。
- 匯出貨品 CSV 同交易 CSV。
- Excel 入面五張產品相已放入 `assets/products/`；C011–C013 係相片工作表入面有相、但 Master 未有嘅三件示範貨品。

## 本機查看

最簡單係開 `inventory-demo-preview.html`（單一檔案，相片已嵌入），手機同電腦都開到。

如果要睇正式網站檔案結構，可以喺呢個資料夾開一個靜態 server，例如：

```bash
python3 -m http.server 8000
```

然後開 `http://localhost:8000/`。

重新產生單一檔案 preview：

```bash
node scripts/build-preview.mjs
```

## 放上 GitHub Pages

1. 喺 GitHub 開一個新 repository。免費 GitHub Pages 通常要用 public repository；網頁程式同 Firebase config 會公開，所以唔好將密碼、私人資料或者真存貨數據放入 repo。
2. 將呢個資料夾入面嘅網站檔案 push 上去，唔好 push `preview-assets/`、zip 檔或者本機暫存檔。
3. 去 repository 嘅 **Settings → Pages**。
4. Source 揀 **Deploy from a branch**，branch 揀 `main`，folder 揀 `/ (root)`，儲存。
5. 等 GitHub 完成部署，網址通常係 `https://<GitHub用戶名>.github.io/<repo名>/`。
6. 之後接 Firebase Auth 時，要將 `<GitHub用戶名>.github.io` 加入 Firebase Authentication 嘅 Authorized domains。

GitHub Pages 只負責放靜態網頁，唔會儲存存貨數據。數據同登入要靠 Firebase。

## 開 Firebase project（免費 Spark）

唔使俾 Google 帳號密碼任何人。用自己 Google 帳號做以下步驟：

1. 去 Firebase Console，撳 **Create a project**，開一個新 project。Demo 階段保持免費 Spark plan，唔使綁信用卡。
2. 入 project 後，喺左邊揀 **Build → Firestore Database → Create database**。
3. 揀 **Production mode**，地區揀近香港嘅地區（例如有 `asia-east2` 就揀佢；地區之後唔可以改）。
4. 喺左邊揀 **Build → Authentication → Get started**。
5. 喺 **Sign-in method** 啟用 **Google** 登入。
6. 喺 Authentication 嘅 **Settings → Authorized domains**，加入 GitHub Pages 網域：`<GitHub用戶名>.github.io`。
7. 返去 Project settings，喺 **Your apps** 撳 Web 圖示 `</>`，登記一個 web app。
8. Firebase 會俾一段 `firebaseConfig`。將 `firebase-config.example.js` 複製成 `firebase-config.js`，填入嗰段 config。呢段 config 本身唔係密碼，但唔好將 service account key、private key 或者任何密碼放入 repo。
9. 喺 Firestore 嘅 **Rules** 分頁，貼入呢個 repo 嘅 `firestore.rules`，再撳 Publish。

## 設定登入白名單

正式版唔應該俾任何有 Google 帳號嘅人入嚟。`firestore.rules` 要求每個用戶喺 Firestore 有一份 `users/{uid}` 文件：

```text
users
  └─ <Firebase Auth UID>
       ├─ email: "you@example.com"
       ├─ displayName: "Simon"
       └─ role: "admin"
```

角色分三級：

- `admin`：可以讀、寫、刪除，兼管理用戶白名單。
- `editor`：可以讀同新增／修改貨品同交易，唔可以刪除。
- `viewer`：只可以睇。

第一個 admin 要喺 Firebase Console 手動建立：先用 Google 登入一次正式網站，喺 Authentication → Users 搵到自己 UID，再喺 Firestore 手動新增 `users/{UID}` 同 `role: "admin"`。之後新增同事時，由 admin 加入佢哋嘅 UID 同角色。

## 之後接駁 Firebase 要做嘅開發工作

呢個 demo build 未接駁 Firestore／Auth；填咗 `firebase-config.js` 亦唔會自動變成正式版。下一階段要：

1. 引入 Firebase Web SDK，加入 Google 登入／登出畫面。
2. 將 `app.js` 嘅 localStorage data layer 換成 Firestore data layer。
3. 貨品放 `products/{code}`，交易放 `transactions/{id}`，用戶白名單放 `users/{uid}`。
4. 新增／修改／刪除交易時，用 Firestore transaction 同步更新貨品 cache 總數，避免 Master 同交易記錄對唔上。
5. Master 只讀貨品文件；入詳情先讀該貨品交易，避免浪費 Firestore 免費 reads。
6. 相片先用 repo 入面 `assets/products/` 嘅固定相，或者外部圖片 URL。Firebase Cloud Storage 喺免費 Spark 唔好預設可用；要俾用戶直接上載相去雲端，之後要再決定用 Blaze 定其他儲存方案。
7. 正式入真數據前，先用兩個測試帳號驗證：白名單外用戶完全讀唔到、viewer 改唔到、editor 刪唔到、admin 先刪到。

## 數據欄位

貨品 `products/{code}`：

- `code`、`name`、`category`、`unit`、`photoUrl`
- `totalIn`、`totalOut`、`balance`、`reserved`、`available`
- `active`、`createdAt`、`updatedAt`

交易 `transactions/{id}`：

- `productCode`、`type`（`in` 存入／`out` 提出／`reserve` 留貨／`fulfill` 拎貨）
- `date`、`docNo`、`party`、`qty`、`note`
- `createdBy`、`createdAt`、`updatedAt`

「拎貨」代表客戶拎走之前留起嘅貨：同時減少留貨同結存，並計入提出總數。

## 注意事項

- Demo 數據儲存在個別瀏覽器，清除網站數據或者換裝置就會唔見；唔好入真數據。
- 匯出 CSV 可以做臨時備份，但正式版仍要另外諗 Firestore 備份方法。
- GitHub Pages 網址係公開嘅；正式版必須靠 Firebase Auth 白名單同 Firestore rules 保護數據，唔可以只靠「唔俾人知網址」。
