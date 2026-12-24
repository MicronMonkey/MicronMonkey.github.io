/* 手機下拉重新整理（薪情平台、季分紅共用）。從頁面最上面往下拉，超過 TH 放開就重新載入。
   主畫面 App 和 LINE 內建瀏覽器沒有原生的下拉更新，所以自己做；一般瀏覽器則取代原生的，避免跳兩個。 */
(function(){
'use strict';
var TH=80,bar,g=null,busy=false;
function en(){try{return localStorage.getItem('salaryPortalLanguage')==='en'}catch(e){return document.documentElement.lang==='en'}}
function show(d,state){
 if(!bar){bar=document.createElement('div');bar.id='pull';bar.setAttribute('role','status');bar.innerHTML='<i aria-hidden="true"></i><span></span>';document.body.appendChild(bar)}
 var t={pull:['下拉重新整理','Pull to refresh'],go:['放開就更新','Release to refresh'],load:['更新中…','Refreshing…']}[state][en()?1:0],s=bar.lastChild;
 if(s.textContent!==t)s.textContent=t;
 bar.className=state;bar.style.transform='translate(-50%,'+d+'px)';
}
function hide(){if(bar){bar.className='back';bar.style.transform=''}}
/* 從輸入欄、彈出視窗，或自己會上下捲的區塊開始拉，就不處理 */
function skip(n){
 if(document.querySelector('dialog[open]'))return true;
 for(;n&&n.nodeType===1&&n!==document.body;n=n.parentElement){
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName))return true;
  if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY)&&n.scrollTop>0)return true;
 }
 return false;
}
document.addEventListener('touchstart',function(e){
 g=!busy&&e.touches.length===1&&window.scrollY<=0&&!skip(e.target)?{x:e.touches[0].clientX,y:e.touches[0].clientY,d:0,on:false}:null;
},{passive:true});
document.addEventListener('touchmove',function(e){
 if(!g)return;
 if(e.touches.length!==1){g=null;hide();return}
 var dx=e.touches[0].clientX-g.x,dy=e.touches[0].clientY-g.y;
 if(!g.on){if(dy<=0||Math.abs(dx)>dy){if(Math.abs(dx)>6||dy<-2)g=null;return}g.on=true}
 if(e.cancelable)e.preventDefault();
 g.d=Math.max(0,dy);
 if(g.d>8)show(Math.min(84,g.d*.62),g.d>=TH?'go':'pull');else hide();
},{passive:false});
function end(e){
 if(!g)return;var ok=e.type==='touchend'&&g.on&&g.d>=TH;g=null;
 if(!ok){hide();return}
 busy=true;show(58,'load');setTimeout(function(){location.reload()},250);
}
document.addEventListener('touchend',end);document.addEventListener('touchcancel',end);
window.addEventListener('pageshow',function(e){if(e.persisted){busy=false;hide()}});

/* 新版提醒：每 5 分鐘、以及切回這個頁面時，抓一次最新網頁，和目前載入的程式比對（內嵌程式和 ?v= 版號）。
   有不同就在下方提醒，不會自動重新載入，避免正在填的內容不見。改共用的 .js、.css 時，記得加 ?v= 版號才會偵測到。 */
var mine=null,last=Date.now(),note=null,off=false;
function sig(d){return [].map.call(d.querySelectorAll('script,link[rel=stylesheet]'),function(n){return n.getAttribute('src')||n.getAttribute('href')||n.textContent})}
function tip(){
 if(note)return;
 note=document.createElement('div');note.id='newver';note.setAttribute('role','status');
 note.style.cssText='position:fixed;left:12px;right:70px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:8;display:flex;align-items:center;max-width:420px;background:#fde68a;color:#1c1917;border:1px solid #f59e0b;border-radius:12px;box-shadow:0 6px 20px #0f172a40';
 var a=document.createElement('button'),x=document.createElement('button'),c='border:0;background:none;color:inherit;font:inherit;min-height:46px;cursor:pointer;';
 a.type=x.type='button';a.style.cssText=c+'flex:1;padding:6px 0 6px 14px;text-align:left;font-size:15px;font-weight:700;line-height:1.35';x.style.cssText=c+'width:44px;font-size:22px';
 a.textContent=en()?'🔄 New version. Tap to refresh, or pull down from the top':'🔄 有新內容！點這裡更新，或到最上面往下拉';
 x.textContent='×';x.setAttribute('aria-label',en()?'Dismiss':'關閉');
 a.onclick=function(){a.textContent=en()?'Refreshing…':'更新中…';location.reload()};
 x.onclick=function(){note.remove();off=true};
 note.appendChild(a);note.appendChild(x);document.body.appendChild(note);
}
function check(){
 if(!mine||note||off||document.hidden||!window.fetch)return;last=Date.now();
 fetch(location.pathname+'?_='+last,{cache:'no-store'}).then(function(r){return r.ok?r.text():''}).then(function(t){
  if(!/<\/html>/i.test(t))return;
  if(sig(new DOMParser().parseFromString(t,'text/html')).some(function(k){return mine.indexOf(k)<0}))tip();
 }).catch(function(){});
}
document.addEventListener('DOMContentLoaded',function(){mine=sig(document)});
setInterval(check,3e5);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-last>3e4)check()});
})();
