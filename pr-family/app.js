'use strict';
(() => {
 const LIFF_ID = '2012787158-PVwz4DSQ';
 const ENDPOINT = 'https://dw5000tw-33.github.io/DChurch/pr-family/index.html';
 const $ = id => document.getElementById(id);
 const buttons = [$('share'), $('shareCard')];
 const status = $('status'), retry = $('retry'), lineLink = $('lineLink'), reconnect = $('reconnect');
 let ready=false, busy=false, initializing=false, card, lastError='';
 const say = text => { status.textContent=text; };
 function sync(){buttons.forEach(b=>b.disabled=!ready||busy);reconnect.hidden=!ready||window.liff.isInClient();reconnect.disabled=busy;}
 function diagnostics(){
  const sdk=window.liff, rows=['版本：20261212-2','LIFF：'+LIFF_ID];
  if(sdk&&ready){
   rows.push('開啟環境：'+(sdk.isInClient()?'LINE LIFF 視窗':'外部瀏覽器'),'已登入：'+sdk.isLoggedIn(),'分享選單可用：'+sdk.isApiAvailable('shareTargetPicker'));
   const permission=sdk.getContext?.()?.availability?.shareTargetPicker?.permission;
   if(typeof permission==='boolean')rows.push('分享權限：'+permission);
   rows.push('SDK：'+(sdk.getVersion?.()||'未知'),'LINE 版本：'+(sdk.getLineVersion?.()||'外部瀏覽器'));
  }
  if(lastError)rows.push('錯誤代碼：'+lastError);
  $('connectionState').textContent=rows.join('\n');
 }
 async function initialize(){
  if(initializing||busy)return;
  initializing=true;ready=false;buttons.forEach(b=>b.disabled=true);retry.hidden=true;say('正在連接 LINE…');
  try{
   if(!window.liff)throw Object.assign(new Error(),{code:'SDK_LOAD_FAILED'});
   await window.liff.init({liffId:LIFF_ID});
   const response=await fetch('flex.json',{cache:'no-store'});
   if(!response.ok)throw Object.assign(new Error(),{code:'CARD_LOAD_FAILED'});
   card=await response.json();if(card.type!=='bubble')throw Object.assign(new Error(),{code:'CARD_FORMAT_INVALID'});
   ready=true;lastError='';sync();diagnostics();
   say('按「分享 PR-Family 邀請卡」，選擇對象後即可送出整張卡片。');
   if(new URLSearchParams(location.search).get('share')==='card')say('請按「分享 PR-Family 邀請卡」，開啟 LINE 傳送對象選單。');
  }catch(error){lastError=String(error.code||'INIT_FAILED');say('暫時無法連接 LINE，請按「重新連接 LINE」。');retry.hidden=false;lineLink.hidden=false;diagnostics();}
  finally{initializing=false;}
 }
 function loginAgain(){
  if(!ready||busy||window.liff.isInClient())return;
  try{if(window.liff.isLoggedIn())window.liff.logout();say('正在重新登入 LINE；回來後請再按「分享 PR-Family 邀請卡」。');window.liff.login({redirectUri:ENDPOINT+'?share=card&v=2'});}
  catch(error){lastError=String(error.code||'LOGIN_FAILED');diagnostics();say('重新登入未完成，請重新整理後再試。');}
 }
 async function shareCard(){
  if(!ready||busy)return;
  busy=true;retry.hidden=true;sync();let timer;
  try{
   if(!window.liff.isLoggedIn()){say('請先登入 LINE，回來後再按一次分享按鈕。');window.liff.login({redirectUri:ENDPOINT+'?share=card&v=2'});return;}
   diagnostics();
   if(!window.liff.isApiAvailable('shareTargetPicker')){
    say(window.liff.isInClient()?'LINE 目前回報分享選單不可用。請關閉此頁，再由 LIFF 入口開啟；若仍失敗，請展開下方連線狀態。':'目前登入狀態尚未取得分享功能。請按「重新登入 LINE」，回來後再按分享邀請卡。');lineLink.hidden=false;return;
   }
   say('請在 LINE 視窗選擇分享對象並確認。');
   timer=setTimeout(()=>say('正在等待 LINE 回應。若沒有出現選單，請檢查 Chrome 是否封鎖彈出視窗；若已送出，請先到對話確認。'),15000);
   const result=await window.liff.shareTargetPicker([{type:'flex',altText:'PR-Family｜品柔姊分享好吃好玩的',contents:card}],{isMultiple:true});
   say(result?.status==='success'?'已分享 PR-Family 邀請卡。':'已取消分享。');
  }catch(error){lastError=String(error.code||'SHARE_FAILED');diagnostics();say('分享未完成。請先確認對話是否收到，再重新登入 LINE 重試。錯誤代碼：'+lastError);lineLink.hidden=false;}
  finally{clearTimeout(timer);busy=false;sync();}
 }
 buttons.forEach(b=>b.addEventListener('click',shareCard));reconnect.addEventListener('click',loginAgain);retry.addEventListener('click',initialize);void initialize();
})();
