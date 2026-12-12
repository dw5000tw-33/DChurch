'use strict';
(() => {
 const LIFF_ID = '2012787158-PVwz4DSQ';
 const ENDPOINT = 'https://dw5000tw-33.github.io/DChurch/pr-family/index.html';
 const shareButton = document.getElementById('share');
 const status = document.getElementById('status');
 const retry = document.getElementById('retry');
 const lineLink = document.getElementById('lineLink');
 let ready = false, busy = false, initializing = false, card;
 const say = text => { status.textContent = text; };
 async function initialize() {
  if(initializing || busy) return;
  initializing = true; ready = false; shareButton.disabled = true; retry.hidden = true;
  say('正在連接 LINE…');
  try {
   if (!window.liff) throw new Error('sdk');
   const response = await fetch('flex.json', {cache:'no-store'});
   if (!response.ok) throw new Error('card');
   card = await response.json();
   if(card.type !== 'bubble') throw new Error('card');
   await window.liff.init({liffId:LIFF_ID});
   ready = true; shareButton.disabled = false;
   say('點圖片下方的「分享連結」，即可分享整張邀請卡。');
   if(new URLSearchParams(location.search).get('share') === 'card' && window.liff.isInClient() && window.liff.isLoggedIn()) {
    void shareCard();
   }
  } catch(error) {
   say('暫時無法連接 LINE，請點「重新連接 LINE」再試一次。');
   retry.hidden = false; lineLink.hidden = false;
  } finally { initializing = false; }
 }
 async function shareCard() {
  if(!ready || busy) return;
  busy = true; shareButton.disabled = true; retry.hidden = true;
  let timer;
  try {
   if(!window.liff.isLoggedIn()) {
    say('請先登入 LINE，登入後即可分享卡片。');
    window.liff.login({redirectUri:ENDPOINT+'?share=card'});
    return;
   }
   if(!window.liff.isApiAvailable('shareTargetPicker')) {
    say('目前無法開啟分享選單，請使用下方的 LINE 入口重新開啟。');
    lineLink.hidden = false; return;
   }
   say('請在 LINE 視窗選擇分享對象並確認。');
   timer = setTimeout(() => say('正在等待 LINE 回應；若已確認傳送，請先到對話中查看，避免重複分享。'),15000);
   const result = await window.liff.shareTargetPicker([{type:'flex',altText:'PR-Family｜品柔姊分享好吃好玩的',contents:card}],{isMultiple:true});
   say(result?.status === 'success' ? '已分享 PR-Family 邀請卡。' : '已取消分享，沒有送出卡片。');
  } catch(error) {
   say('分享未完成。請先確認對話是否收到卡片，再重新開啟 LINE 入口嘗試。');
   lineLink.hidden = false;
  } finally {
   clearTimeout(timer); busy = false; shareButton.disabled = !ready;
  }
 }
 shareButton.addEventListener('click',shareCard);
 retry.addEventListener('click',initialize);
 void initialize();
})();