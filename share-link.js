/* 分享連結按鈕（首頁、薪情平台、季分紅共用）。按鈕加上 data-share-link="home|salary|bonus" 就會生效。
   手機跳出系統分享選單；不支援的瀏覽器（電腦、部分 App 內建瀏覽器）改成複製連結。 */
(function(){
'use strict';
var B='https://micronmonkey.github.io/',P={
 home:['','光光猴守護平台｜美光關工最新消息','MicronMonkey Guardian'],
 salary:['Salary.html','光光猴薪情平台｜看各職等薪水和自己的 PR 值','MicronMonkey salary platform: pay by grade and your percentile'],
 bonus:['QuarterlyBonus.html','光光猴季分紅統計｜匿名填寫，看各職等領多少','MicronMonkey quarterly bonus stats: share yours anonymously']},n;
function zh(){return /^zh/i.test(document.documentElement.lang||'zh')}
function say(t){
 if(!n){n=document.createElement('div');n.setAttribute('role','status');n.style.cssText='position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;max-width:88vw;padding:11px 18px;border-radius:12px;background:#0f172a;color:#fff;border:1px solid #64748b;font-size:15px;font-weight:700;line-height:1.4;text-align:center;box-shadow:0 8px 24px #0006;pointer-events:none';document.body.appendChild(n)}
 n.textContent=t;n.hidden=false;clearTimeout(say.t);say.t=setTimeout(function(){n.hidden=true},2800);
}
function copy(u){
 function ok(){say(zh()?'✅ 已複製連結，貼上就能分享':'✅ Link copied. Paste it to share')}
 function old(){
  var a=document.createElement('textarea'),r=false;a.value=u;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:-999px;font-size:16px';document.body.appendChild(a);a.select();a.setSelectionRange(0,u.length);
  try{r=document.execCommand('copy')}catch(e){}a.remove();
  if(r)ok();else prompt(zh()?'長按複製這個連結':'Copy this link',u);
 }
 if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(u).then(ok,old);else old();
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-share-link]');if(!b)return;
 var k=b.getAttribute('data-share-link'),p=P[k];if(!p)return;
 var u=B+p[0]+(k==='salary'&&/^#(ipp|b20\d\d)$/.test(location.hash)?location.hash:''),phone=matchMedia('(pointer:coarse)').matches;
 if(phone&&navigator.share)navigator.share({title:p[zh()?1:2],url:u}).catch(function(x){if(!x||x.name!=='AbortError')copy(u)});
 else copy(u);
});
})();
