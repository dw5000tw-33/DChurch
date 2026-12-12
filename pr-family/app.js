'use strict';
(() => {
 const LIFF_ID='2012787158-PVwz4DSQ';
 const ENDPOINT='https://dw5000tw-33.github.io/DChurch/pr-family/index.html';
 const $=id=>document.getElementById(id);
 function hasShareIntent(){
  const outer=new URLSearchParams(location.search);
  if(outer.get('share')==='card')return true;
  const state=outer.get('liff.state');
  if(!state)return false;
  try{return new URL(state,location.origin).searchParams.get('share')==='card';}
  catch{return new URLSearchParams(state.replace(/^.*\?/,'' )).get('share')==='card';}
 }
 const autoShare=hasShareIntent();
 if(autoShare)document.body.classList.add('share-mode');
 const buttons=[$('share'),$('shareCard')].filter(Boolean);
 const reconnects=[$('reconnect'),$('shareReconnect')].filter(Boolean);
 const status=$('status'),shareStatus=$('shareStatus'),shareHelp=$('shareHelp');
 const retry=$('retry'),lineLink=$('lineLink');
 let ready=false,busy=false,initializing=false,card,lastError='',recovery=false;
 function say(text){status.textContent=text;shareStatus.textContent=text;}
 function setRecovery(show){
  recovery=show;
  if(autoShare)shareHelp.hidden=!show;
  const inClient=window.liff?.isInClient?.()===true;
  reconnects.forEach(button=>{button.hidden=!show||inClient;button.disabled=busy&&!recovery;});
 }
 function sync(){
  buttons.forEach(button=>button.disabled=!ready||busy);
  if(!recovery)reconnects.forEach(button=>button.hidden=true);
 }
 function diagnostics(){
  const sdk=window.liff,rows=['版本：20261212-5','LIFF：'+LIFF_ID];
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
  initializing=true;ready=false;buttons.forEach(button=>button.disabled=true);retry.hidden=true;
  say(autoShare?'正在開啟 LINE 好友選單…':'正在連接 LINE…');
  try{
   if(!window.liff)throw Object.assign(new Error(),{code:'SDK_LOAD_FAILED'});
   await window.liff.init({liffId:LIFF_ID});
   const response=await fetch('flex.json',{cache:'no-store'});
   if(!response.ok)throw Object.assign(new Error(),{code:'CARD_LOAD_FAILED'});
   card=await response.json();
   if(card.type!=='bubble')throw Object.assign(new Error(),{code:'CARD_FORMAT_INVALID'});
   ready=true;lastError='';sync();diagnostics();
   if(autoShare)void shareCard();
   else say('按「分享 PR-Family 邀請卡」，選擇對象後即可送出整張卡片。');
  }catch(error){
   lastError=String(error.code||'INIT_FAILED');setRecovery(true);
   say(autoShare?'目前無法開啟好友選單。請關閉此頁，回到 LINE 卡片，再按一次「分享連結」。':'暫時無法連接 LINE，請重新連接。');
   retry.hidden=autoShare;lineLink.hidden=false;diagnostics();
  }finally{initializing=false;}
 }
 function loginAgain(){
  if(!window.liff||window.liff.isInClient())return;
  try{
   if(window.liff.isLoggedIn())window.liff.logout();
   say('正在重新登入 LINE，登入後會再次開啟好友選單。');
   window.liff.login({redirectUri:ENDPOINT+'?share=card&v=5'});
  }catch(error){
   lastError=String(error.code||'LOGIN_FAILED');diagnostics();
   say('重新登入未完成。請關閉此頁，回到 LINE 卡片，再按一次「分享連結」。');
  }
 }
 async function shareCard(){
  if(!ready||busy)return;
  busy=true;setRecovery(false);retry.hidden=true;sync();let timer;
  try{
   if(!window.liff.isLoggedIn()){
    setRecovery(true);say('目前尚未登入 LINE。請按下方「重新登入 LINE」。');return;
   }
   diagnostics();
   if(!window.liff.isApiAvailable('shareTargetPicker')){
    setRecovery(true);
    say('目前無法開啟好友選單。請關閉此頁，回到 LINE 卡片，再按一次「分享連結」。');
    return;
   }
   say('正在開啟 LINE 好友選單…');
   timer=setTimeout(()=>{
    if(autoShare){
     shareHelp.hidden=false;
     shareStatus.textContent='若尚未出現好友或群組選單，請關閉此頁後重新操作。';
    }
   },10000);
   const result=await window.liff.shareTargetPicker([{type:'flex',altText:'PR-Family｜品柔姊分享好吃好玩的',contents:card}],{isMultiple:true});
   if(window.liff.isInClient()){window.liff.closeWindow();return;}
   if(result?.status==='success')say('已完成分享，現在可以關閉此頁。');
   else say('已取消分享，現在可以關閉此頁。');
  }catch(error){
   lastError=String(error.code||'SHARE_FAILED');diagnostics();setRecovery(true);
   if(lastError==='EXCEPTION_IN_SUBWINDOW'){
    say('好友選單已關閉或未完成。請關閉此頁，回到 LINE 卡片，再按一次「分享連結」。');
   }else if(lastError==='UNAUTHORIZED'){
    say('LINE 登入狀態已失效，請按下方「重新登入 LINE」。');
   }else{
    say('目前無法完成分享。請關閉此頁，回到 LINE 卡片，再按一次「分享連結」。');
   }
  }finally{clearTimeout(timer);busy=false;sync();}
 }
 buttons.forEach(button=>button.addEventListener('click',shareCard));
 reconnects.forEach(button=>button.addEventListener('click',loginAgain));
 retry.addEventListener('click',initialize);
 void initialize();
})();
