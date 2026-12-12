'use strict';
(() => {
 const LIFF_ID = '2012787158-PVwz4DSQ';
 const ENDPOINT = 'https://dw5000tw-33.github.io/DChurch/pr-family/index.html';
 const $ = id => document.getElementById(id);
 const buttons = [$('share'), $('shareCard')];
 const status = $('status'), retry = $('retry'), lineLink = $('lineLink'), reconnect = $('reconnect');
 let ready=false, busy=false, initializing=false, card, lastError='', recovery=false;
 function hasShareIntent(){
  const outer=new URLSearchParams(location.search);
  if(outer.get('share')==='card')return true;
  const state=outer.get('liff.state');
  if(!state)return false;
  try{return new URL(state,location.origin).searchParams.get('share')==='card';}
  catch{return new URLSearchParams(state.replace(/^.*\?/,'' )).get('share')==='card';}
 }
 const autoShare = hasShareIntent();
 const say = text => { status.textContent=text; };
 function sync(){buttons.forEach(b=>b.disabled=!ready||busy);reconnect.hidden=!ready||window.liff.isInClient();reconnect.disabled=busy&&!recovery;}
 function diagnostics(){
  const sdk=window.liff, rows=['版本：20261212-4','LIFF：'+LIFF_ID];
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
  initializing=true;ready=false;buttons.forEach(b=>b.disabled=true);retry.hidden=true;say(autoShare?'正在開啟 LINE 分享…':'正在連接 LINE…');
  try{
   if(!window.liff)throw Object.assign(new Error(),{code:'SDK_LOAD_FAILED'});
   await window.liff.init({liffId:LIFF_ID});
   const response=await fetch('flex.json',{cache:'no-store'});
   if(!response.ok)throw Object.assign(new Error(),{code:'CARD_LOAD_FAILED'});
   card=await response.json();if(card.type!=='bubble')throw Object.assign(new Error(),{code:'CARD_FORMAT_INVALID'});
   ready=true;lastError='';sync();diagnostics();
   say('按「分享 PR-Family 邀請卡」，選擇對象後即可送出整張卡片。');
   if(autoShare)void shareCard();
  }catch(error){lastError=String(error.code||'INIT_FAILED');say('暫時無法連接 LINE，請按「重新連接 LINE」。');retry.hidden=false;lineLink.hidden=false;diagnostics();}
  finally{initializing=false;}
 }
 function loginAgain(){
  if(!ready||(busy&&!recovery)||window.liff.isInClient())return;
  try{if(window.liff.isLoggedIn())window.liff.logout();say('正在重新登入 LINE，登入後將再次嘗試開啟分享選單。');window.liff.login({redirectUri:ENDPOINT+'?share=card&v=4'});}
  catch(error){lastError=String(error.code||'LOGIN_FAILED');diagnostics();say('重新登入未完成，請重新整理後再試。');}
 }
 async function shareCard(){
  if(!ready||busy)return;
  busy=true;recovery=false;retry.hidden=true;sync();let timer;
  try{
   if(!window.liff.isLoggedIn()){recovery=true;say('尚未登入 LINE，請按「重新登入 LINE」後繼續分享。');lineLink.hidden=false;return;}
   diagnostics();
   if(!window.liff.isApiAvailable('shareTargetPicker')){
    recovery=true;say(window.liff.isInClient()?'LINE 目前回報分享選單不可用。請關閉此頁，再由 LIFF 入口開啟；若仍失敗，請展開下方連線狀態。':'目前無法開啟好友選單，請按「重新登入 LINE」後再試。');lineLink.hidden=false;return;
   }
   say('正在開啟 LINE 分享…請在出現的好友選單選擇對象。');
   timer=setTimeout(()=>{recovery=true;sync();lineLink.hidden=false;say(window.liff.isInClient()?'尚未收到分享結果。若未出現好友選單，請關閉此頁，再從 LINE 入口重開。若選單已開啟，請繼續選擇對象。':'尚未收到分享結果。若未出現好友選單，請按「重新登入 LINE」，並允許 Chrome 彈出視窗；若選單已開啟，請繼續選擇對象。');},15000);
   const result=await window.liff.shareTargetPicker([{type:'flex',altText:'PR-Family｜品柔姊分享好吃好玩的',contents:card}],{isMultiple:true});
   say(result?.status==='success'?'已分享 PR-Family 邀請卡。':'已取消分享。');
  }catch(error){recovery=true;lastError=String(error.code||'SHARE_FAILED');diagnostics();say('分享未完成。請先確認對話是否收到，再重新登入 LINE 重試。錯誤代碼：'+lastError);lineLink.hidden=false;}
  finally{clearTimeout(timer);busy=false;sync();}
 }
 buttons.forEach(b=>b.addEventListener('click',shareCard));reconnect.addEventListener('click',loginAgain);retry.addEventListener('click',initialize);void initialize();
})();

