/* 季分紅頁最上方的 NOPAT 趨勢圖。每季財報後更新 NX 就好（單位：億美元；財報的「百萬美元」除以 100）。
   NOPAT（稅後營業利潤）= GAAP 營業利益 ×（1 − 有效稅率）；獎金池基礎 = NOPAT − 下一季淨資本支出
   op 營業利益、t 有效稅率（所得稅 ÷ 稅前淨利）、cx 下一季資本支出；est=1 是預估，lo/hi 是營業利益的低、高值 */
(function(){
'use strict';
/* 預估共用公式：毛利率 87%、稅率 15.5%。r 營收、x 營業費用、c 下一季資本支出 */
function op(r,x){return r*.87-x}
function np(r,x,c){return op(r,x)*.845-c}
/* 各機構：q 是 FY27 Q2～Q4 換算後的 NOPAT，沒有預估就填 null。原始數字寫在 src */
var CX4=155,INST=[
 {n:'摩根士丹利',e:'Morgan Stanley',c:'#1d4ed8',d:'12/18',q:[null,np(761.1,29,130),np(761.1,29,CX4)],src:'FY27 營收 2,838 億、毛利率 87%',se:'FY27 revenue $283.8B, 87% gross margin',u:'https://www.moomoo.com/hans/news/post/1008010396'},
 {n:'美銀',e:'BofA',c:'#c2410c',d:'12/18',q:[null,np(752.5,29,130),np(752.5,29,CX4)],src:'2027 日曆年營收約 2,938 億（12/14 的 2,880 億再上調 2%）',se:'CY2027 revenue about $293.8B ($288.0B on 12/14, then raised 2%)',u:'https://longbridge.com/en/news/308986678'},
 {n:'市場平均',e:'Consensus',c:'#047857',d:'12/23',w:1,q:[np(685.5,26.4,130),np(727.4,29,130),np(727.4,29,CX4)],src:'Yahoo 彙整約 27 位分析師：Q2 685.5 億、Q3 727.4 億',se:'Yahoo, about 27 analysts: Q2 $68.6B, Q3 $72.7B',u:'https://finance.yahoo.com/quote/MU/analysis/'},
 {n:'美光財測',e:'Micron guide',c:'#0f172a',d:'12/17',q:[np(680,26.4,130),null,null],src:'Q2 營收 680 億 ±15 億',se:'Q2 revenue $68.0B ± $1.5B',u:'https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000042/a2027q1ex991-pressrelease.htm'},
 {n:'高盛',e:'Goldman',c:'#7e22ce',d:'12/4',q:[np(667,26.4,130),null,null],src:'Q2 營收 667 億、毛利率 87%（財報前）',se:'Q2 revenue $66.7B, 87% gross margin (before results)',u:'https://cn.tradingview.com/news/gelonghui:e64f8ce4ae3f9:0/'}
];
var NX=[
 {y:'FY26',q:'Q1',op:61.36,t:829/6061,cx:50.04},
 {y:'FY26',q:'Q2',op:161.35,t:2371/16160,cx:70.84},
 {y:'FY26',q:'Q3',op:333.18,t:4978/33212,cx:107.74},
 {y:'FY26',q:'Q4',op:437.51,t:6583/44238,cx:117.33},
 {y:'FY27',q:'Q1',op:527.63,t:8038/55249,cx:122.67}, /* 下季資本支出：上半年約 240 億減 Q1 的 117.33 億 */
 /* 預估列用市場平均營收。lo、hi 直接填 NOPAT */
 {y:'FY27',q:'Q2',est:1,op:op(685.5,26.4),t:.155,cx:130,lo:np(665,26.4,130),hi:np(708.3,26.4,130)},
 {y:'FY27',q:'Q3',est:1,op:op(727.4,29),t:.155,cx:130,lo:np(662.9,29,130),hi:np(763.6,29,130)},
 {y:'FY27',q:'Q4',est:1,op:op(727.4,29),t:.155,cx:155,lo:np(662.9,29,180),hi:np(763.6,29,130)}
],UPDATED='2026/12/23',NOW=4;
var en=false;function L(z,e){return en?e:z}
function nx(r){return r.op*(1-r.t)-r.cx}
function lo(r){return r.lo==null?nx(r):r.lo}
function hi(r){return r.hi==null?nx(r):r.hi}
function v(x,d){return en?'$'+(x/10).toFixed(1)+'B':x.toFixed(d==null?0:d)}
var AVG=NX.slice(0,4).reduce(function(s,r){return s+nx(r)},0)/4;
function brk(i){var r=NX[i],e=r.est?L('（預估）',' (estimate)'):'';
 return '<b class="nt">'+r.y+' '+r.q+e+'</b><span><i>'+L('營業利益','Operating income')+'</i><em>'+v(r.op,1)+'</em></span><span><i>'+L('扣稅（'+(r.t*100).toFixed(1)+'%）','Tax ('+(r.t*100).toFixed(1)+'%)')+'</i><em>−'+v(r.op*r.t,1)+'</em></span><span class="mid"><i>NOPAT</i><em>'+v(r.op*(1-r.t),1)+'</em></span><span><i>'+L('扣下一季資本支出','Next quarter’s capex')+'</i><em>−'+v(r.cx,1)+'</em></span><span class="sum"><i>'+L('獎金池基礎','Pool base')+'</i><em>'+v(nx(r),1)+L(' 億美元','')+'</em></span>'}
function chart(sel){
 var W=360,H=236,l=30,rt=14,top=22,bot=196,mx=450,n=NX.length,X=function(i){return l+18+(W-l-rt-36)*i/(n-1)},Y=function(a){return bot-(bot-top)*a/mx},h='',i,P=function(a){return a.map(function(p,k){return (k?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('')};
 for(i=0;i<=3;i++)h+='<path d="M'+l+' '+Y(i*150).toFixed(1)+'H'+(W-4)+'" stroke="#e2e8f0"/><text x="'+(l-5)+'" y="'+(Y(i*150)+4).toFixed(1)+'" text-anchor="end">'+(en?i*15:i*150)+'</text>';
 h+='<rect x="'+(X(sel)-20)+'" y="'+(top-14)+'" width="40" height="'+(H-top+12)+'" rx="8" fill="#d1fae5" opacity=".75"/>';
 var E=[];NX.forEach(function(r,k){if(r.est||k===NOW)E.push(k)});
 h+='<path d="'+P(E.map(function(k){var r=NX[k];return[X(k),Y(hi(r))]}).concat(E.slice().reverse().map(function(k){var r=NX[k];return[X(k),Y(lo(r))]})))+'Z" fill="#047857" opacity=".16"/>';
 h+='<path d="M'+l+' '+Y(AVG).toFixed(1)+'H'+(W-4)+'" stroke="#64748b" stroke-width="1.5" stroke-dasharray="2 4"/>';
 h+='<path d="'+P(NX.slice(0,NOW+1).map(function(r,k){return[X(k),Y(nx(r))]}))+'" fill="none" stroke="#047857" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="'+P(E.map(function(k){return[X(k),Y(nx(NX[k]))]}))+'" fill="none" stroke="#047857" stroke-width="3" stroke-dasharray="6 6"/>';
 NX.forEach(function(r,k){var y=Y(nx(r));h+='<circle cx="'+X(k).toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(k===NOW?6:5)+'" fill="'+(r.est?'#fff':'#047857')+'" stroke="'+(r.est?'#047857':'#fff')+'" stroke-width="'+(r.est?2.5:2)+'"/><text class="nv" x="'+X(k).toFixed(1)+'" y="'+(r.est?Y(hi(r))-9:y-12).toFixed(1)+'" text-anchor="middle"'+(k===NOW?' style="font-size:16px;fill:#047857"':'')+'>'+(en?(nx(r)/10).toFixed(1):Math.round(nx(r)))+'</text><text class="nq" x="'+X(k).toFixed(1)+'" y="'+(bot+17)+'" text-anchor="middle">'+r.q+(r.est?'E':'')+'</text><rect class="nh" data-nx="'+k+'" x="'+(X(k)-20)+'" y="0" width="40" height="'+H+'" fill="transparent" tabindex="0" role="button" aria-label="'+r.y+' '+r.q+(r.est?L(' 預估',' estimate'):'')+' '+L('獎金池基礎','pool base')+' '+v(nx(r),1)+L(' 億美元','')+'"/>'});
 h+='<text x="'+((X(0)+X(3))/2)+'" y="'+(bot+34)+'" text-anchor="middle">FY26</text><text x="'+((X(4)+X(7))/2)+'" y="'+(bot+34)+'" text-anchor="middle">FY27</text>';
 return '<svg class="nx" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="'+L('各季 NOPAT 減資本支出','NOPAT minus capex by quarter')+'">'+h+'</svg>';
}
/* 放大圖：各機構的推估線，線尾直接標名字 */
function zoom(){
 var W=360,H=226,l=30,r=118,top=14,bot=196,a=260,b=430,X=function(i){return l+14+(W-l-r-14)*i/3},Y=function(v){return bot-(bot-top)*(v-a)/(b-a)},h='',q1=nx(NX[NOW]),g=[NX[4],NX[5],NX[6],NX[7]],k;
 for(k=280;k<=430;k+=50)h+='<path d="M'+l+' '+Y(k).toFixed(1)+'H'+(W-r+8)+'" stroke="#e2e8f0"/><text x="'+(l-5)+'" y="'+(Y(k)+4).toFixed(1)+'" text-anchor="end">'+(en?k/10:k)+'</text>';
 h+='<path d="M'+g.map(function(x,i){return X(i).toFixed(1)+' '+Y(hi(x)).toFixed(1)}).concat(g.slice().reverse().map(function(x,i){return X(3-i).toFixed(1)+' '+Y(lo(x)).toFixed(1)})).join('L')+'Z" fill="#047857" opacity=".16"/>';
 var ends=[],gd=np(680,26.4,130);
 INST.forEach(function(s){var pt=[[0,q1]],one=s.q[1]==null;s.q.forEach(function(v,i){if(v!=null)pt.push([i+1,v]);else if(i===0)pt.push([1,gd])});
  if(!one)h+='<path d="M'+pt.map(function(p){return X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)}).join('L')+'" fill="none" stroke="'+s.c+'" stroke-width="'+(s.w?3:2.2)+'" stroke-dasharray="6 5"/>';
  s.q.forEach(function(v,i){if(v!=null)h+=one?'<rect x="'+(X(i+1)-4.5).toFixed(1)+'" y="'+(Y(v)-4.5).toFixed(1)+'" width="9" height="9" transform="rotate(45 '+X(i+1).toFixed(1)+' '+Y(v).toFixed(1)+')" fill="'+s.c+'" stroke="#fff" stroke-width="1.5"/>':'<circle cx="'+X(i+1).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="4" fill="#fff" stroke="'+s.c+'" stroke-width="2.2"/>'});
  if(!one)ends.push({s:s,y:Y(s.q[2]),v:s.q[2]})});
 h+='<circle cx="'+X(0)+'" cy="'+Y(q1).toFixed(1)+'" r="6" fill="#047857" stroke="#fff" stroke-width="2"/><text class="nv" x="'+X(0)+'" y="'+(Y(q1)-12).toFixed(1)+'" text-anchor="middle">'+(en?(q1/10).toFixed(1):Math.round(q1))+'</text>';
 ends.sort(function(p,q){return p.y-q.y});for(k=1;k<ends.length;k++)if(ends[k].y-ends[k-1].y<15)ends[k].y=ends[k-1].y+15;
 ends.forEach(function(e){h+='<path d="M'+(X(3)+6)+' '+Y(e.v).toFixed(1)+'L'+(X(3)+14)+' '+e.y.toFixed(1)+'" stroke="'+e.s.c+'"/><text x="'+(X(3)+17)+'" y="'+(e.y+4).toFixed(1)+'" style="fill:'+e.s.c+';font-weight:800;font-size:'+(en?10.5:12)+'px">'+(en?e.s.e.replace('Morgan ','M. ')+' '+(e.v/10).toFixed(1):e.s.n+' '+Math.round(e.v))+'</text>'});
 ['Q1','Q2E','Q3E','Q4E'].forEach(function(t,i){h+='<text class="nq" x="'+X(i).toFixed(1)+'" y="'+(bot+18)+'" text-anchor="middle">'+t+'</text>'});
 return '<svg class="nx" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+L('各機構推估的 NOPAT 減資本支出','NOPAT minus capex implied by each institution')+'">'+h+'</svg><ul class="nl">'+INST.filter(function(s){return s.q[1]==null}).map(function(s){return '<li><svg width="12" height="12" aria-hidden="true"><rect x="2.5" y="2.5" width="7" height="7" transform="rotate(45 6 6)" fill="'+s.c+'"/></svg>'+L(s.n+'（只有 Q2）',s.e+' (Q2 only)')+' '+v(s.q[0])+'</li>'}).join('')+'<li><i class="r"></i>'+L('最低到最高','Low to high')+'</li></ul>';
}
function instTable(){return '<div class="scroll"><table class="raw"><thead><tr>'+[L('機構','Source'),'Q2','Q3','Q4'].map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+INST.map(function(s){return '<tr><td><a href="'+s.u+'" target="_blank" rel="noopener">'+L(s.n,s.e)+'</a> '+s.d+'</td>'+s.q.map(function(x){return '<td>'+(x==null?'–':n1(x))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><ul class="nm">'+INST.map(function(s){return '<li><b>'+L(s.n,s.e)+'</b>：'+L(s.src,s.se)+'</li>'}).join('')+'</ul>'}
function n1(x){return (en?x/10:x).toFixed(1)}
function table(){return '<div class="scroll"><table class="raw"><thead><tr>'+[L('季度','Quarter'),L('營業利益','Op. income'),'NOPAT',L('下季資本支出','Next capex'),L('扣完','After capex')].map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+NX.map(function(r){return '<tr><td>'+r.y+' '+r.q+(r.est?'E':'')+'</td><td>'+n1(r.op)+'</td><td>'+n1(r.op*(1-r.t))+'</td><td>'+n1(r.cx)+'</td><td class="v2">'+n1(nx(r))+'</td></tr>'}).join('')+'</tbody></table></div>'}
var sel=NOW,open=false;
function render(isEn){en=isEn;var b=document.getElementById('nopat');if(!b)return;
 b.innerHTML='<h2>📈 '+L('季獎金的計算基礎：NOPAT − 資本支出','Bonus pool base: NOPAT − capex')+'</h2><p class="d">'+L('NOPAT 是稅後營業利潤，再扣掉下一季的資本支出。單位：億美元。','NOPAT is after-tax operating profit; next quarter’s capex is then subtracted. In billions of US dollars.')+'</p><div class="nk"><div><span>'+L('FY27 Q1（財報已出）','FY27 Q1 (reported)')+'</span><b>'+v(nx(NX[NOW]))+(en?'':' <small>億美元</small>')+'</b></div><div><span>'+L('是 FY26 每季平均的','vs FY26 quarterly average')+'</span><b>'+(nx(NX[NOW])/AVG).toFixed(1)+(en?'×':' <small>倍</small>')+'</b></div></div>'+chart(sel)+
 '<ul class="nl"><li><i class="a"></i>'+L('實際','Actual')+'</li><li><i class="e"></i>'+L('預估（E）','Estimate (E)')+'</li><li><i class="r"></i>'+L('預估範圍','Range')+'</li><li><i class="g"></i>'+L('FY26 平均 ','FY26 avg ')+v(AVG)+'</li></ul><div class="nb" aria-live="polite">'+brk(sel)+'</div><p class="unit">'+L('點圖上的季度，看每一季怎麼算。','Tap a quarter to see its math.')+'</p><h3 class="h3">🔍 '+L('放大看：各機構的 FY27 推估','Zoom in: FY27 by institution')+'</h3><p class="d">'+L('用各家公布的營收預估，套同一個公式換算。機構本身沒有公布這個數字。','Converted from each firm’s published revenue forecast with one formula. None of them publish this figure.')+'</p>'+zoom()+
 '<details class="more" id="nxD"'+(open?' open':'')+'><summary>'+L('完整數字和預估方法','All numbers and method')+'</summary>'+instTable()+table()+'<ul class="nm"><li>'+[
 L('實際：用美光財報的 GAAP 營業利益和所得稅計算。下一季資本支出：FY26 用實際數，FY27 Q1 用公司預估。','Actual: from Micron’s reported GAAP operating income and tax. Next-quarter capex is actual for FY26 and company guidance for FY27 Q1.'),
 L('預估共用條件：毛利率 87%（公司說全年相近）、稅率 15.5%（公司預估）、GAAP 營業費用 Q2 26.4 億，Q3、Q4 各約 29 億。','Shared assumptions: 87% gross margin (Micron expects similar levels all year), 15.5% tax (company guidance), GAAP opex of $2.64B in Q2 and about $2.9B in Q3 and Q4.'),
 L('摩根士丹利和美銀只公布全年營收，所以扣掉 Q1 實際和 Q2 財測後，平均分給剩下的季度。','Morgan Stanley and BofA give full-year revenue only, so what remains after Q1 actual and Q2 guidance is split evenly.'),
 L('資本支出：Q3、Q4 沒有單季官方數字，公司只說下半年比上半年高，這裡假設每季 130 億。FY28 Q1 假設 155 億，介於 130 億和花旗預估的 FY28 平均每季 180 億之間。','Capex: Micron gives no Q3 or Q4 figure, only that the second half will be higher; we assume $13B a quarter. FY28 Q1 is set at $15.5B, between $13B and Citi’s FY28 average of $18B a quarter.'),
 L('綠色區間：分析師最低到最高的營收預估，Q4 再加上資本支出 130～180 億的差異。','Green band: lowest to highest analyst revenue, plus $13–18B of capex in Q4.'),
 L('獎金不會等比例增加。美光曾舉例，獲利 2 倍時獎金約 1.7 倍。','The bonus does not rise one-for-one. Micron’s own example: 2× profit, about 1.7× bonus.')].join('</li><li>')+'</li></ul><p class="d">'+L('實際數字來源：','Actuals: ')+'<a href="https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000042/a2027q1ex991-pressrelease.htm" target="_blank" rel="noopener">'+L('美光 FY27 Q1 財報','Micron FY27 Q1 results')+'</a></p></details><p class="d nn">'+L('光光猴依公開資料估算，不是美光公布的數字，也不代表你的獎金金額。更新：','Estimated by us from public data. Not published by Micron and not a forecast of your bonus. Updated: ')+UPDATED+'</p>'}
document.addEventListener('click',function(e){var r=e.target.closest&&e.target.closest('[data-nx]');if(r)pick(+r.dataset.nx)});
document.addEventListener('keydown',function(e){var r=e.target.closest&&e.target.closest('[data-nx]');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(+r.dataset.nx);document.querySelector('[data-nx="'+sel+'"]').focus()}});
document.addEventListener('toggle',function(e){if(e.target.id==='nxD'&&e.target.isConnected)open=e.target.open},true);
function pick(i){sel=i;document.querySelector('#nopat .nx').outerHTML=chart(sel);document.querySelector('#nopat .nb').innerHTML=brk(sel)}
window.NOPAT={render:render,data:function(){return NX.map(function(r){return[r.y+r.q,+nx(r).toFixed(1),r.lo?+lo(r).toFixed(1):null,r.hi?+hi(r).toFixed(1):null]}).concat([['avg',+AVG.toFixed(1)]],INST.map(function(s){return[s.e].concat(s.q.map(function(x){return x&&+x.toFixed(1)}))}))}};
})();
