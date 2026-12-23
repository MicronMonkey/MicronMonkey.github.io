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
})();
