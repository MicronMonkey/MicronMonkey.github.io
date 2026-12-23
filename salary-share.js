/* PR 分享卡：薪情平台與季分紅共用。只畫 PR 值，不含任何金額；圖片在手機上產生，不會上傳。
   PRCard.open({en, c1, c2, title, items:[{k:'標籤', kg:'含職等的標籤', p:PR 值, s:'說明'}], url, file}) */
(function(){
'use strict';
var F='system-ui,-apple-system,"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif',dlg,o,showG=false,file=null;
function L(z,e){return o.en?e:z}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function tx(c,t,x,y,size,wt,col,al,max){c.fillStyle=col;c.textAlign=al||'left';do{c.font=wt+' '+size+'px '+F;size-=2}while(max&&size>20&&c.measureText(t).width>max);c.fillText(t,x,y)}
function draw(){
 var W=1080,H=1080,cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d'),g,it=o.items.filter(function(i){return i.p}),a=it[0],b=it[1];
 c.fillStyle='#eaf0f7';c.fillRect(0,0,W,H);
 rr(c,60,56,104,104,24);c.fillStyle='#fff';c.fill();
 c.save();c.translate(69,65);c.scale(.86,.86);c.fillStyle='#0066cc';['M22 25 L37 25 L47 75 L32 75 Z','M44 25 L59 25 L69 75 L54 75 Z','M59 25 C72 25, 82 38, 85 55 L89 75 L74 75 L71 60 C69 50, 64 42, 56 42 Z'].forEach(function(p){c.fill(new Path2D(p))});c.restore();
 tx(c,L('光光猴守護平台','Monkey Guardian Portal'),190,104,46,800,'#0f172a','left',820);
 tx(c,L('我們不生產錢，我們只是香蕉農','We do not make money; we are just banana farmers'),190,148,28,400,'#475569','left',820);
 g=c.createLinearGradient(60,200,1020,920);g.addColorStop(0,o.c1);g.addColorStop(1,o.c2);rr(c,60,200,960,720,48);c.fillStyle=g;c.fill();
 tx(c,o.title,120,292,48,800,'#fff','left',840);
 tx(c,showG?a.kg:a.k,120,356,38,600,'#ffffff','left',840);
 var y=b?590:640,s=b?220:270;
 c.font='800 '+Math.round(s*.42)+'px '+F;var pw=c.measureText('PR ').width;
 tx(c,'PR',120,y,Math.round(s*.42),800,'#fcd34d');tx(c,String(a.p),120+pw,y,s,800,'#fcd34d');
 function bar(yy,p,h){rr(c,120,yy,840,h,h/2);c.fillStyle='rgba(255,255,255,.28)';c.fill();rr(c,120,yy,Math.max(h,840*p/100),h,h/2);c.fillStyle='#fcd34d';c.fill()}
 bar(y+44,a.p,26);var bx=120+Math.min(820,Math.max(20,840*a.p/100)),by=y+57;c.beginPath();c.arc(bx,by,30,0,7);c.fillStyle='#fde047';c.fill();c.lineWidth=5;c.strokeStyle='#0f172a';c.stroke();tx(c,L('我','Me'),bx,by+(o.en?10:12),o.en?28:34,800,'#0f172a','center');tx(c,a.s,120,y+134,38,600,'#fff','left',840);
 if(b){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(120,752,840,2);tx(c,showG?b.kg:b.k,120,816,36,600,'#fff','left',560);tx(c,b.s,120,866,30,400,'#fff','left',560);tx(c,'PR '+b.p,960,852,76,800,'#fcd34d','right',300)}
 tx(c,L('你排第幾？匿名就能查','Where do you rank? Check anonymously'),540,976,36,700,'#0f172a','center',960);
 tx(c,o.url,540,1028,32,600,'#1d4ed8','center',960);
 return cv;
}
function paint(){var cv=draw(),im=dlg.querySelector('img');im.src=cv.toDataURL('image/png');file=null;
 cv.toBlob(function(bl){try{file=new File([bl],o.file+'.png',{type:'image/png'})}catch(e){}var ok=file&&navigator.canShare&&navigator.canShare({files:[file]});dlg.querySelector('[data-pr=share]').hidden=!ok},'image/png')}
function close(){dlg.close()}
function open(x){
 o=x;showG=false;
 if(!dlg){dlg=document.createElement('dialog');dlg.id='prdlg';dlg.setAttribute('aria-labelledby','prt');document.body.appendChild(dlg);
  dlg.addEventListener('click',function(e){var b=e.target.closest('[data-pr]');if(e.target===dlg)return close();if(!b)return;var a=b.dataset.pr;
   if(a==='x')close();
   else if(a==='share'&&file)navigator.share({files:[file]}).catch(function(){});
   else if(a==='save'){var l=document.createElement('a');l.href=dlg.querySelector('img').src;l.download=o.file+'.png';l.click()}});
  dlg.addEventListener('change',function(e){if(e.target.id==='prg'){showG=e.target.checked;paint()}});}
 dlg.innerHTML='<div class="prs"><div class="dh"><h2 id="prt">'+L('PR 分享卡','PR share card')+'</h2><button type="button" class="x" data-pr="x" aria-label="'+L('關閉','Close')+'">×</button></div><img alt="'+L('PR 分享卡預覽','Share card preview')+'"><label class="ck"><input type="checkbox" id="prg"> '+L('顯示我的職等','Show my grade')+'</label><p class="d">'+L('圖上沒有金額。不過知道你職等的人，可以對照公開清單推出大概數字。','No amounts on the card. Anyone who knows your grade could still estimate them from the public list.')+'</p><div class="prb"><button type="button" class="btn pri" data-pr="share" hidden>'+L('分享','Share')+'</button><button type="button" class="btn" data-pr="save">'+L('儲存圖片','Save image')+'</button></div><p class="d">'+L('沒反應的話，長按圖片也能儲存。','If nothing happens, long-press the image to save it.')+'</p></div>';
 paint();dlg.showModal();
}
window.PRCard={open:open,draw:function(x,g){o=x;showG=!!g;return draw()}};
})();
