# PR-Family 社群邀請卡

專用 LIFF ID：`2012787158-PVwz4DSQ`

- LIFF 入口：https://liff.line.me/2012787158-PVwz4DSQ
- Endpoint URL：https://dw5000tw-33.github.io/DChurch/pr-family/index.html
- 直接分享入口：https://liff.line.me/2012787158-PVwz4DSQ?share=card

`pr-family.jpg` 是確認的完整卡片，`flex.json` 疊加兩個可點擊區域；圖片為 2:3，Flex bubble 使用 mega。修改圖片構圖時需同步調整 HTML 與 Flex 點擊區域。

`app.js` 使用 LIFF shareTargetPicker 分享完整 Flex。加入按鈕直接開啟原 QR Code 的社群邀請網址，分享按鈕則開啟本 LIFF。登入不讀取個人資料；傳送由使用者在 LINE 選擇對象並確認。

驗收：手機 LINE 開啟 LIFF → 分享卡片給自己的測試對話 → 從收到的卡片點加入 → 返回對話點分享連結再分享。取消選擇不應顯示成功。