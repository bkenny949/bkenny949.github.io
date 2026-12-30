# jSquash AVIF encoder（自架）

嚟自 npm `@jsquash/avif` 2.1.1（Apache-2.0，見 LICENSE），只攞單線程 encode 部分：

- `avif_enc.js` — Emscripten JS glue（ES module）
- `avif_enc.wasm.b64.txt` — `avif_enc.wasm`（3,485,872 bytes）嘅 base64 文字版，
  咁先可以經 UTF-8 push 上 GitHub；app 上載相嗰陣先 fetch + decode + compile。

更新方法：`npm pack @jsquash/avif`，拎 `package/codec/enc/avif_enc.js` 同
`avif_enc.wasm`，WASM 用 `base64 -w 76` 轉文字檔。
