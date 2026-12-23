/* 季分紅頁最上方的 NOPAX 趨勢圖。每季財報後更新 NX 就好（單位：億美元；財報的「百萬美元」除以 100）。
   NOPAX = GAAP 營業利益 ×（1 − 有效稅率）− 下一季淨資本支出
   op 營業利益、t 有效稅率（所得稅 ÷ 稅前淨利）、cx 下一季資本支出；est=1 是預估，lo/hi 是營業利益的低、高值 */
(function(){
'use strict';
var NX=[
 {y:'FY26',q:'Q1',op:61.36,t:829/6061,cx:50.04},
 {y:'FY26',q:'Q2',op:161.35,t:2371/16160,cx:70.84},
 {y:'FY26',q:'Q3',op:333.18,t:4978/33212,cx:107.74},
 {y:'FY26',q:'Q4',op:437.51,t:6583/44238,cx:117.33},
 {y:'FY27',q:'Q1',op:527.63,t:8038/55249,cx:122.67}, /* 下季資本支出：上半年約 240 億減 Q1 的 117.33 億 */
 {y:'FY27',q:'Q2',est:1,op:565.2,lo:552.15,hi:578.25,t:.155,cx:130}, /* 公司財測：營收 680±15 億、毛利率 87%、GAAP 費用 26.4 億 */
 {y:'FY27',q:'Q3',est:1,op:603.84,lo:547.72,hi:635.33,t:.155,cx:130}, /* 分析師平均營收 727.4 億（662.9～763.6）、毛利率 87%、費用約 29 億 */
 {y:'FY27',q:'Q4',est:1,op:603.84,lo:547.72,hi:635.33,t:.155,cx:130}  /* 全年共識 2,776.4 億減前三季；沒有單季高低值，沿用 Q3 */
],UPDATED='2026/12/23',NOW=4;
var en=false;function L(z,e){return en?e:z}
function nx(r,op){return (op||r.op)*(1-r.t)-r.cx}
function v(x,d){return en?'$'+(x/10).toFixed(1)+'B':x.toFixed(d==null?0:d)}
var AVG=NX.slice(0,4).reduce(function(s,r){return s+nx(r)},0)/4;
function brk(i){var r=NX[i],e=r.est?L('（預估）',' (estimate)'):'';
 return '<b class="nt">'+r.y+' '+r.q+e+'</b><span><i>'+L('營業利益','Operating income')+'</i><em>'+v(r.op,1)+'</em></span><span><i>'+L('扣稅（'+(r.t*100).toFixed(1)+'%）','Tax ('+(r.t*100).toFixed(1)+'%)')+'</i><em>−'+v(r.op*r.t,1)+'</em></span><span><i>'+L('扣下一季資本支出','Next quarter’s capex')+'</i><em>−'+v(r.cx,1)+'</em></span><span class="sum"><i>NOPAX</i><em>'+v(nx(r),1)+L(' 億美元','')+'</em></span>'}
function chart(sel){
 var W=360,H=236,l=30,rt=14,top=22,bot=196,mx=450,n=NX.length,X=function(i){return l+18+(W-l-rt-36)*i/(n-1)},Y=function(a){return bot-(bot-top)*a/mx},h='',i,P=function(a){return a.map(function(p,k){return (k?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('')};
 for(i=0;i<=3;i++)h+='<path d="M'+l+' '+Y(i*150).toFixed(1)+'H'+(W-4)+'" stroke="#e2e8f0"/><text x="'+(l-5)+'" y="'+(Y(i*150)+4).toFixed(1)+'" text-anchor="end">'+(en?i*15:i*150)+'</text>';
 h+='<rect x="'+(X(sel)-20)+'" y="'+(top-14)+'" width="40" height="'+(H-top+12)+'" rx="8" fill="#d1fae5" opacity=".75"/>';
 var E=[];NX.forEach(function(r,k){if(r.est||k===NOW)E.push(k)});
 h+='<path d="'+P(E.map(function(k){var r=NX[k];return[X(k),Y(nx(r,r.hi))]}).concat(E.slice().reverse().map(function(k){var r=NX[k];return[X(k),Y(nx(r,r.lo))]})))+'Z" fill="#047857" opacity=".16"/>';
 h+='<path d="M'+l+' '+Y(AVG).toFixed(1)+'H'+(W-4)+'" stroke="#64748b" stroke-width="1.5" stroke-dasharray="2 4"/>';
 h+='<path d="'+P(NX.slice(0,NOW+1).map(function(r,k){return[X(k),Y(nx(r))]}))+'" fill="none" stroke="#047857" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="'+P(E.map(function(k){return[X(k),Y(nx(NX[k]))]}))+'" fill="none" stroke="#047857" stroke-width="3" stroke-dasharray="6 6"/>';
 NX.forEach(function(r,k){var y=Y(nx(r));h+='<circle cx="'+X(k).toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(k===NOW?6:5)+'" fill="'+(r.est?'#fff':'#047857')+'" stroke="'+(r.est?'#047857':'#fff')+'" stroke-width="'+(r.est?2.5:2)+'"/><text class="nv" x="'+X(k).toFixed(1)+'" y="'+(r.est?Y(nx(r,r.hi))-9:y-12).toFixed(1)+'" text-anchor="middle"'+(k===NOW?' style="font-size:16px;fill:#047857"':'')+'>'+(en?(nx(r)/10).toFixed(1):Math.round(nx(r)))+'</text><text class="nq" x="'+X(k).toFixed(1)+'" y="'+(bot+17)+'" text-anchor="middle">'+r.q+(r.est?'E':'')+'</text><rect class="nh" data-nx="'+k+'" x="'+(X(k)-20)+'" y="0" width="40" height="'+H+'" fill="transparent" tabindex="0" role="button" aria-label="'+r.y+' '+r.q+(r.est?L(' 預估',' estimate'):'')+' NOPAX '+v(nx(r),1)+L(' 億美元','')+'"/>'});
 h+='<text x="'+((X(0)+X(3))/2)+'" y="'+(bot+34)+'" text-anchor="middle">FY26</text><text x="'+((X(4)+X(7))/2)+'" y="'+(bot+34)+'" text-anchor="middle">FY27</text>';
 return '<svg class="nx" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="'+L('NOPAX 各季趨勢','NOPAX by quarter')+'">'+h+'</svg>';
}
function n1(x){return (en?x/10:x).toFixed(1)}
function table(){return '<div class="scroll"><table class="raw"><thead><tr>'+[L('季度','Quarter'),L('營業利益','Op. income'),L('稅','Tax'),L('下季資本支出','Next capex'),'NOPAX'].map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+NX.map(function(r){return '<tr><td>'+r.y+' '+r.q+(r.est?'E':'')+'</td><td>'+n1(r.op)+'</td><td>'+n1(r.op*r.t)+'</td><td>'+n1(r.cx)+'</td><td class="v2">'+n1(nx(r))+'</td></tr>'}).join('')+'</tbody></table></div>'}
var sel=NOW,open=false;
function render(isEn){en=isEn;var b=document.getElementById('nopax');if(!b)return;
 b.innerHTML='<h2>📈 '+L('NOPAX 趨勢：季獎金的計算基礎','NOPAX trend: what the bonus pool is based on')+'</h2><p class="d">'+L('稅後營業利潤，再扣掉下一季的資本支出。單位：億美元。','After-tax operating profit minus next quarter’s capex. In billions of US dollars.')+'</p><div class="nk"><div><span>'+L('FY27 Q1（財報已出）','FY27 Q1 (reported)')+'</span><b>'+v(nx(NX[NOW]))+(en?'':' <small>億美元</small>')+'</b></div><div><span>'+L('是 FY26 每季平均的','vs FY26 quarterly average')+'</span><b>'+(nx(NX[NOW])/AVG).toFixed(1)+(en?'×':' <small>倍</small>')+'</b></div></div>'+chart(sel)+
 '<ul class="nl"><li><i class="a"></i>'+L('實際','Actual')+'</li><li><i class="e"></i>'+L('預估（E）','Estimate (E)')+'</li><li><i class="r"></i>'+L('預估範圍','Range')+'</li><li><i class="g"></i>'+L('FY26 平均 ','FY26 avg ')+v(AVG)+'</li></ul><div class="nb" aria-live="polite">'+brk(sel)+'</div><p class="unit">'+L('點圖上的季度，看每一季怎麼算。','Tap a quarter to see its math.')+'</p>'+
 '<details class="more" id="nxD"'+(open?' open':'')+'><summary>'+L('完整數字和預估方法','All numbers and method')+'</summary>'+table()+'<ul class="nm"><li>'+[
 L('實際：用美光財報的 GAAP 營業利益和所得稅計算。下一季資本支出：FY26 用實際數，FY27 Q1 用公司預估。','Actual: from Micron’s reported GAAP operating income and tax. Next-quarter capex is actual for FY26 and company guidance for FY27 Q1.'),
 L('Q2 預估：公司財測，營收 680 億、毛利率 87%、稅率 15.5%。','Q2: company guidance of $68.0B revenue, 87% gross margin, 15.5% tax.'),
 L('Q3、Q4 預估：分析師平均營收各約 727 億，毛利率沿用 87%。','Q3 and Q4: average analyst revenue of about $72.7B each, gross margin kept at 87%.'),
 L('Q3 起的資本支出沒有單季官方數字。公司只說下半年會比上半年高，這裡假設每季 130 億。','No official quarterly capex from Q3 on. Micron only says the second half will be higher; we assume $13B a quarter.'),
 L('獎金不會等比例增加。美光曾舉例，獲利 2 倍時獎金約 1.7 倍。','The bonus does not rise one-for-one. Micron’s own example: 2× profit, about 1.7× bonus.')].join('</li><li>')+'</li></ul><p class="d">'+L('來源：','Sources: ')+'<a href="https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000042/a2027q1ex991-pressrelease.htm" target="_blank" rel="noopener">'+L('美光 FY27 Q1 財報','Micron FY27 Q1 results')+'</a>'+L('、',', ')+'<a href="https://finance.yahoo.com/quote/MU/analysis/" target="_blank" rel="noopener">'+L('Yahoo 分析師預估','Yahoo analyst estimates')+'</a></p></details><p class="d nn">'+L('光光猴依公開資料估算，不是美光公布的數字，也不代表你的獎金金額。更新：','Estimated by us from public data. Not published by Micron and not a forecast of your bonus. Updated: ')+UPDATED+'</p>'}
document.addEventListener('click',function(e){var r=e.target.closest&&e.target.closest('[data-nx]');if(r)pick(+r.dataset.nx)});
document.addEventListener('keydown',function(e){var r=e.target.closest&&e.target.closest('[data-nx]');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(+r.dataset.nx);document.querySelector('[data-nx="'+sel+'"]').focus()}});
document.addEventListener('toggle',function(e){if(e.target.id==='nxD'&&e.target.isConnected)open=e.target.open},true);
function pick(i){sel=i;document.querySelector('#nopax .nx').outerHTML=chart(sel);document.querySelector('#nopax .nb').innerHTML=brk(sel)}
window.NOPAX={render:render,data:function(){return NX.map(function(r){return[r.y+r.q,+nx(r).toFixed(1),r.lo?+nx(r,r.lo).toFixed(1):null,r.hi?+nx(r,r.hi).toFixed(1):null]}).concat([['avg',+AVG.toFixed(1)]])}};
})();
