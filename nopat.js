/* 季分紅頁最上方的 NOPAT 趨勢圖。每季財報後更新 NX 就好（單位：億美元；財報的「百萬美元」除以 100）。
   NOPAT（稅後營業利潤）= GAAP 營業利益 ×（1 − 有效稅率）；獎金池基礎 = NOPAT − 下一季淨資本支出
   op 營業利益、t 有效稅率（所得稅 ÷ 稅前淨利）、cx 下一季資本支出；est=1 是預估，lo/hi 是營業利益的低、高值 */
(function(){
'use strict';
/* 預估共用公式：毛利率 87%、稅率 15.5%。r 營收、x 營業費用、c 下一季資本支出 */
function op(r,x){return r*.87-x}
function np(r,x,c){return op(r,x)*.845-c}
/* 各機構。g：1 樂觀、0 中間、-1 悲觀（依 FY28 看法分）；q：FY27 Q2～Q4 換算後的數字，沒有就 null；
   k：FY28 獲利預估是市場平均的幾倍；z／ze：說明；u：來源。old=1 表示預估較舊。
   FY28 換算：市場平均營收 3,138 億 × 營業利益率 81.5%（毛利率 85.2% 減營業費用約 3.7%）× (1 − 15.5%) = NOPAT，乘上 k，再扣花旗估的 FY28 資本支出 720 億，除以 4 季 */
/* 資本支出來源（全年，億美元）。FY27 下半年每季 = (全年 − 公司說的上半年 240) ÷ 2，取三家平均。
   FY28 Q1：花旗估 FY28 全年 720，假設從 FY27 Q4 起每季等幅增加，算出第一季 */
var H1=240,CAPEX=[
 {n:'市場平均',e:'Consensus',d:'12/15',a:545,u:'https://www.tikr.com/blog/microns-cfo-construction-will-be-approaching-around-half-of-our-spend-in-2027-not-great-for-lam-research'},
 {n:'花旗',e:'Citi',d:'12/14',a:550,u:'https://www.ctee.com.tw/news/20261214702001-430704'},
 {n:'瑞銀',e:'UBS',d:'9/26',a:510,u:'https://hk.investing.com/news/stock-market-news/article-1674782'}],
 CXA=CAPEX.reduce(function(s,c){return s+c.a},0)/CAPEX.length,CX=(CXA-H1)/2,CXL=135,CXH=155,CX28=720,CX4=CX+(CX28/4-CX)/2.5;
var F28=3138.1*.815*.845,EPS28=206.04;
function h2(r){return [np(r,29,CX),np(r,29,CX4)]}
function f28(s){return s.k==null?null:(F28*s.k-CX28)/4}
var INST=[
 {g:1,n:'瑞銀',e:'UBS',d:'12/21',q:[null,null,null],k:248/EPS28,u:'https://www.moomoo.com/hant/news/post/1008147558',
  z:'日曆年每股盈餘：2028 年約 248、2029 年約 192 美元。對 DRAM 到 2028 年的信心不變，但 NAND 轉弱。',ze:'Calendar-year EPS of about $248 (2028) and $192 (2029). Still confident in DRAM through 2028; weaker on NAND.'},
 {g:1,n:'Cantor',e:'Cantor',d:'10/1',old:1,q:[null,null,null],k:235/EPS28,u:'https://news.cnyes.com/news/id/6619973',
  z:'2028 年每股盈餘 235 美元。這是 10 月初的預估，12/14 已把目標價從 2,000 降到 1,500 美元，所以可能偏高。',ze:'EPS of $235 for 2028. From early October; it cut its price target from $2,000 to $1,500 on 12/14, so it may be too high.'},
 {g:1,n:'摩根士丹利',e:'Morgan Stanley',c:'#2563eb',d:'12/18',old:1,q:[null].concat(h2(761.1)),k:225.09/EPS28,u:'https://www.moomoo.com/hans/news/post/1008010396',
  z:'FY27 營收 2,838 億，每股盈餘 184.54 美元，認為 DRAM 會更缺。FY28 每股盈餘 225.09 美元是 10 月初的數字。',ze:'FY27 revenue $283.8B, EPS $184.54; expects DRAM to get tighter. FY28 EPS of $225.09 dates from early October.'},
 {g:1,n:'大和',e:'Daiwa',d:'12/21',nl:1,q:[null].concat(h2(761.8)),u:'https://www.caiwennews.com/article/1757399.shtml',
  z:'由目標價 1,700 美元、本益比 9.2 倍回推，FY27 每股盈餘約 185 美元，和摩根士丹利幾乎一樣，所以圖上不另外畫線。',ze:'Its $1,700 target at 9.2× earnings implies FY27 EPS of about $185, almost the same as Morgan Stanley, so no separate line.'},
 {g:0,n:'市場平均',e:'Consensus',c:'#047857',d:'12/23',w:1,q:[np(685.5,26.4,CX)].concat(h2(727.4)),k:1,u:'https://finance.yahoo.com/quote/MU/analysis/',
  z:'Yahoo 彙整約 27 位分析師：FY27 營收 2,776 億，FY28 營收 3,138 億。',ze:'Yahoo, about 27 analysts: FY27 revenue $277.6B, FY28 $313.8B.'},
 {g:0,n:'美銀',e:'BofA',c:'#b45309',d:'12/18',q:[null].concat(h2(752.5)),k:192.59*1.05/EPS28,u:'https://longbridge.com/en/news/308986678',
  z:'2027 日曆年營收約 2,938 億，2028 日曆年每股盈餘約 202 美元（12/14 的數字，加上財報後上調的 2% 和 5%）。',ze:'CY2027 revenue about $293.8B, CY2028 EPS about $202 (12/14 figures plus the 2% and 5% raises after results).'},
 {g:0,n:'摩根大通',e:'JPMorgan',d:'12/18',q:[null,null,null],k:196.01/EPS28,u:'https://www.techflowpost.com/en-US/article/36287/jpmorgan-micron-target-price-cut-to-1075',
  z:'FY28 每股盈餘從 230.51 下修到 196.01 美元，理由是 NAND 提早回到正常。報導對年度的說法前後不一。',ze:'FY28 EPS cut from $230.51 to $196.01 as NAND normalises early. The report is inconsistent about the year.'},
 {g:0,n:'德意志銀行',e:'Deutsche',d:'12/9',q:[null,null,null],k:193/EPS28,u:'https://investinglive.com/stocks/deutsche-bank-cuts-micron-target-35-on-ai-risks-but-says-the-downside-is-overblown/',
  z:'日曆年 2028 每股盈餘 193 美元（下修 20%）。假設 2028 年一般 DRAM 跌約 15%，但認為供給到 2028 年都偏緊。',ze:'Calendar 2028 EPS of $193 (cut 20%). Assumes standard DRAM prices fall about 15% in 2028, but supply stays tight.'},
 {g:0,n:'富國',e:'Wells Fargo',d:'12/17',q:[null,null,null],k:190/EPS28,u:'https://feng.ifeng.com/c/8yxZQjhxRlZ',
  z:'認為每股盈餘在 2028 年前後見頂，約 190 美元（9 月估 178）。同一天把評級降到中立。',ze:'Sees EPS peaking around 2028 at about $190 (September estimate: $178). Downgraded to neutral the same day.'},
 {g:0,n:'高盛',e:'Goldman',d:'12/18',q:[null,null,null],k:209/EPS28,u:'https://news.futunn.com/en/post/1007769283/overseas-research-daily-digest-1218-goldman-sachs-maintains-price-target',
  z:'日曆年每股盈餘：2028 年 209、2029 年 220 美元，財報後都上調。評級買進，但提醒 2028 年供需可能轉弱。',ze:'Calendar-year EPS of $209 (2028) and $220 (2029), both raised after results. Rated Buy, but warns the market may loosen in 2028.'},
 {g:-1,n:'伯恩斯坦',e:'Bernstein',c:'#a21caf',d:'12/7',q:[np(674,26.4,CX)].concat(h2(776.5)),k:.74,u:'https://news.futunn.com/en/post/1006785424/a-turning-point-is-approaching-for-the-memory-chip-industry',
  z:'FY27 營收 2,863 億是最高的，FY28 卻降到 2,554 億，營業利益比市場低 26%。認為 NAND 在 2027 年中、DRAM 在 2027 年底見頂。',ze:'Highest FY27 revenue ($286.3B), but FY28 falls to $255.4B with operating profit 26% below consensus. Sees NAND peaking mid-2027 and DRAM late 2027.'},
 {g:-1,n:'法國巴黎銀行',e:'BNP Paribas',d:'11/24',q:[null,null,null],k:.55,u:'https://www.investing.com/news/stock-market-news/bnp-paribas-cuts-micron-rating-on-risks-to-2028-hyperscaler-capacity-plans-5048466',
  z:'2028 日曆年獲利比市場低 45%，2029 年每股盈餘剩 86 美元。認為 2027 年中供需就接近平衡，開始跌價。',ze:'CY2028 earnings 45% below consensus, EPS bottoming at $86 in 2029. Sees supply matching demand from mid-2027, then falling prices.'}
],GUIDE={n:'美光財測',e:'Micron guide',c:'#0f172a',q:[np(680,26.4,CX),null,null]};
var MORE=[
 ['https://www.guandian.hk/article/20261223/10105781.html','花旗','Citi','12/23','FY28 每股盈餘上調 9%，但報導沒寫是多少。FY28 資本支出 720 億，圖上就是用這個數字。','Raised FY28 EPS by 9%, but the reports do not give the figure. Its $72B FY28 capex is the one used here.'],
 ['https://www.morningstar.com/stocks/micron-earnings-lowering-fair-value-estimate-dangerous-deceleration','晨星','Morningstar','12/18','偏悲觀：2028 年初價格見頂，之後大幅下滑，長期毛利率往 30% 靠近。','Pessimistic: prices peak in early 2028, then a steep downturn, with long-run gross margin heading toward 30%.'],
 ['https://www.stocksbnb.com/reports/micron-technology-inc-higher-visibility-over-the-next-two-years/','輝立證券','Phillip Securities','12/23','偏樂觀：FY27 獲利預估上調 6%，FY28 數字要登入才看得到。','Optimistic: raised its FY27 profit forecast by 6%. FY28 figures are behind a login.'],
 ['https://beinsure.com/news/micron-stock-falls-despite-record-earnings/','加拿大皇家銀行（RBC）','RBC','12/18','FY28 每股盈餘比市場平均低約 11%，對 NAND 較保守。只找到一篇轉述，所以沒畫。','FY28 EPS about 11% below consensus, more cautious on NAND. Only one secondary report found, so not charted.']
];
var NX=[
 {y:'FY26',q:'Q1',op:61.36,t:829/6061,cx:50.04,ck:'a'},
 {y:'FY26',q:'Q2',op:161.35,t:2371/16160,cx:70.84,ck:'a'},
 {y:'FY26',q:'Q3',op:333.18,t:4978/33212,cx:107.74,ck:'a'},
 {y:'FY26',q:'Q4',op:437.51,t:6583/44238,cx:117.33,ck:'a'},
 {y:'FY27',q:'Q1',op:527.63,t:8038/55249,cx:122.67,ck:'g'}, /* 下季資本支出：上半年約 240 億減 Q1 的 117.33 億 */
 /* 預估列用市場平均營收。lo、hi 直接填 NOPAT */
 {y:'FY27',q:'Q2',est:1,op:op(685.5,26.4),t:.155,cx:CX,ck:'m',lo:np(665,26.4,CXH),hi:np(708.3,26.4,CXL)},
 {y:'FY27',q:'Q3',est:1,op:op(727.4,29),t:.155,cx:CX,ck:'m',lo:np(662.9,29,CXH),hi:np(776.5,29,CXL)},
 {y:'FY27',q:'Q4',est:1,op:op(727.4,29),t:.155,cx:CX4,ck:'c',lo:np(662.9,29,CX28/4),hi:np(776.5,29,CX)},
 /* FY28 沒有單季預估，只畫每季平均；市場平均營收、營業利益率 81.5%、花旗資本支出 ÷ 4 */
 {y:'FY28',q:'平均',e:'avg',est:1,op:3138.1*.815/4,t:.155,cx:CX28/4,ck:'f'}
],UPDATED='2026/12/26',NOW=4;
NX[8].lo=Math.min.apply(null,INST.map(f28).filter(function(x){return x!=null}));NX[8].hi=Math.max.apply(null,INST.map(f28).filter(function(x){return x!=null}));
var en=false;function qn(r){return r.e?L('每季平均','avg/qtr'):r.q}function L(z,e){return en?e:z}
function nx(r){return r.op*(1-r.t)-r.cx}
function lo(r){return r.lo==null?nx(r):r.lo}
function hi(r){return r.hi==null?nx(r):r.hi}
function v(x,d){return en?'$'+(x/10).toFixed(1)+'B':x.toFixed(d==null?0:d)}
/* FY26 每季基準 =（全年 NOPAT − FY26 當年度淨資本支出）÷ 4。C26：FY26 四季淨資本支出 45.1＋50.0＋70.8＋107.7 億。
   公司沒有公布基準；這樣算和「多出來的部分發七成」的例子、實際獎金都對得上 */
var C26=273.7,N26=NX.slice(0,4).reduce(function(s,r){return s+r.op*(1-r.t)},0),AVG=(N26-C26)/4,
/* 比例表專用：和 Q1 同一種算法（每季都扣下一季資本支出），左右才能比 */
AVGN=NX.slice(0,4).reduce(function(s,r){return s+nx(r)},0)/4;
function nextCx(i){if(i===8)return L('扣資本支出（花旗估全年 720 億 ÷ 4）','Capex (Citi’s FY28 $72B ÷ 4)');var n=NX[i+1],q=i<7?n.y+' '+n.q:'FY28 Q1',k=NX[i].ck;return L('扣 '+q+' 資本支出（'+{a:'實際',g:'公司預估',m:'三個來源平均',c:'由花旗預估推算'}[k]+'）',q+' capex ('+{a:'actual',g:'guidance',m:'average of 3 forecasts',c:'from Citi’s forecast'}[k]+')')}
function brk(i){var r=NX[i],e=r.est?L('（市場平均預估）',' (consensus)'):'';
 return '<b class="nt">'+r.y+' '+qn(r)+e+'</b><span><i>'+L('營業利益','Operating income')+'</i><em>'+v(r.op,1)+'</em></span><span><i>'+L('扣稅（'+(r.t*100).toFixed(1)+'%）','Tax ('+(r.t*100).toFixed(1)+'%)')+'</i><em>−'+v(r.op*r.t,1)+'</em></span><span class="mid"><i>NOPAT</i><em>'+v(r.op*(1-r.t),1)+'</em></span><span><i>'+nextCx(i)+'</i><em>−'+v(r.cx,1)+'</em></span><span class="sum"><i>'+L('獎金池基礎','Pool base')+'</i><em>'+v(nx(r),1)+L(' 億美元','')+'</em></span>'}
var FROM=2; /* 圖從 FY26 Q3 開始 */
/* 線和點的顏色看各家對 FY28 的看法：綠樂觀、灰中間、紅悲觀；市場平均用藍色粗線 */
function sn(s){return {'法國巴黎銀行':'法巴','德意志銀行':'德銀'}[s.n]||s.n}
function sc(s){return s.w?'#1d4ed8':GC3[s.g]}
function chart(sel){
 var W=360,H=344,l=30,rt=104,top=26,bot=298,a=80,b=500,ST=(W-l-rt-28)/6.5,X=function(k){return l+14+ST*(k-FROM+(k===8?.5:0))},Y=function(v){return bot-(bot-top)*(v-a)/(b-a)},F=function(x){return x.toFixed(1)},h='',k,q1=nx(NX[NOW]),gd=np(680,26.4,CX),ends=[],hw=ST/2;
 h+='<rect x="'+F(X(8)-hw-2)+'" y="6" width="'+F(ST+4)+'" height="'+(H-10)+'" rx="8" fill="#eff6ff"/>';
 for(k=100;k<=500;k+=100)h+='<path d="M'+l+' '+F(Y(k))+'H'+F(X(8)+hw)+'" stroke="#e2e8f0"/><text x="'+(l-5)+'" y="'+F(Y(k)+4)+'" text-anchor="end">'+(en?k/10:k)+'</text>';
 h+='<rect x="'+F(X(sel)-hw)+'" y="6" width="'+F(ST)+'" height="'+(H-10)+'" rx="8" fill="#cbd5e1" opacity=".55"/>';
 var E=[4,5,6,7,8],P=function(f){return function(k){return F(X(k))+' '+F(Y(f(NX[k])))}};
 h+='<path d="M'+E.map(P(hi)).concat(E.slice().reverse().map(P(lo))).join('L')+'Z" fill="#64748b" opacity=".15"/>';
 INST.filter(function(s){return !s.nl}).sort(function(p,q){return (p.w||0)-(q.w||0)}).forEach(function(s){
  var c=sc(s),f=f28(s),pt=[],O=s.old?' opacity=".55"':'';
  if(s.q[1]!=null){pt=[[NOW,q1],[5,s.q[0]==null?gd:s.q[0]],[6,s.q[1]],[7,s.q[2]]];if(f!=null)pt.push([8,f]);
   h+='<path d="M'+pt.map(function(p){return F(X(p[0]))+' '+F(Y(p[1]))}).join('L')+'" fill="none" stroke="'+c+'" stroke-width="'+(s.w?3:2)+'" stroke-dasharray="6 4"/>'}
  s.q.forEach(function(v,i){if(v!=null&&s.q[1]!=null)h+='<circle cx="'+F(X(5+i))+'" cy="'+F(Y(v))+'" r="3.2" fill="#fff" stroke="'+c+'" stroke-width="2"/>'});
  if(f!=null){h+='<circle cx="'+F(X(8))+'" cy="'+F(Y(f))+'" r="'+(s.w?5.5:4.5)+'" fill="'+c+'" stroke="#fff" stroke-width="1.5"'+O+'/>';ends.push({s:s,y:Y(f),v:f})}});
 h+='<path d="M'+NX.slice(FROM,NOW+1).map(function(r,i){return F(X(FROM+i))+' '+F(Y(nx(r)))}).join('L')+'" fill="none" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>';
 ends.sort(function(p,q){return p.y-q.y});for(var t=0;t<300;t++)for(k=1;k<ends.length;k++){var dd=15-(ends[k].y-ends[k-1].y);if(dd>0){ends[k].y+=dd/2;ends[k-1].y-=dd/2}}
 ends.forEach(function(e){h+='<path d="M'+F(X(8)+6)+' '+F(Y(e.v))+'L'+F(X(8)+hw+3)+' '+F(e.y)+'" stroke="'+sc(e.s)+'"/><text x="'+F(X(8)+hw+6)+'" y="'+F(e.y+4)+'" style="fill:#0f172a;font-weight:'+(e.s.w?800:600)+';font-size:'+(en?10.5:11.5)+'px">'+(en?e.s.e.replace('Morgan ','M. ').replace(' Paribas','')+' '+r10(e.v)/10:sn(e.s)+' '+r10(e.v))+(e.s.old?'*':'')+'</text>'});
 NX.forEach(function(r,k){if(k<FROM)return;var x=F(X(k));if(!r.est){var y=Y(nx(r));h+='<circle cx="'+x+'" cy="'+F(y)+'" r="'+(k===NOW?6:5)+'" fill="#0f172a" stroke="#fff" stroke-width="2"/><text class="nv" x="'+(k===NOW?x:F(X(k)+8))+'" y="'+F(k===NOW?y-11:y+13)+'" text-anchor="'+(k===NOW?'middle':'start')+'"'+(k===NOW?' style="font-size:16px"':'')+'>'+(en?(nx(r)/10).toFixed(1):Math.round(nx(r)))+'</text>'}
  h+='<text class="nq" x="'+x+'" y="'+(bot+19)+'" text-anchor="middle">'+(r.e?L('平均','Avg'):r.q)+(r.est&&!r.e?'E':'')+'</text><rect class="nh" data-nx="'+k+'" x="'+F(X(k)-hw)+'" y="0" width="'+F(ST)+'" height="'+H+'" fill="transparent" tabindex="0" role="button" aria-label="'+r.y+' '+qn(r)+(r.est?L(' 預估',' estimate'):'')+' '+L('獎金池基礎','pool base')+' '+v(nx(r),1)+L(' 億美元','')+'"/>'});
 [['FY26',2.5],['FY27',5.5]].forEach(function(t){h+='<text x="'+F(X(t[1]))+'" y="'+(bot+36)+'" text-anchor="middle">'+t[0]+'</text>'});
 h+='<text x="'+F(X(8))+'" y="'+(bot+36)+'" text-anchor="middle">FY28E</text>';
 return '<svg class="nx" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="'+L('各季 NOPAT 減資本支出，含各機構 FY27、FY28 預估','NOPAT minus capex by quarter, with FY27 and FY28 forecasts')+'">'+h+'</svg>';
}
function legend(){var K=function(c,t){return '<li><i class="sq" style="background:'+c+'"></i>'+t+'</li>'};return '<ul class="nl"><li><i class="ac"></i>'+L('實際','Actual')+'</li><li><i class="e" style="border-top-color:#1d4ed8"></i>'+L('市場平均','Consensus')+'</li>'+K(GC3[1],L('樂觀','Optimistic'))+K(GC3[0],L('中間','Middle'))+K(GC3[-1],L('悲觀','Pessimistic'))+'<li><i class="r" style="background:#64748b33"></i>'+L('最低到最高','Lowest to highest')+'</li></ul><p class="unit">'+L('FY28 各家只有全年預估，所以畫「每季平均」，不是哪一季的數字。* 是 10 月初的舊預估。','FY28 forecasts are full-year only, so this is a quarterly average, not a specific quarter. * Early-October estimate.')+'</p>'}
/* FY28 橫條圖：由樂觀到悲觀 */
var GC3={'1':'#047857','0':'#64748b','-1':'#be123c'};
function r10(x){return Math.round(x/10)*10}
function bars(){
 var l=INST.filter(function(s){return s.k!=null}).sort(function(a,b){return b.k-a.k}),W=360,x0=102,x1=322,mx=600,rh=30,H=l.length*rh+34,X=function(a){return x0+(x1-x0)*a/mx},q1=nx(NX[NOW]),h='';
 h+='<text x="'+X(q1).toFixed(1)+'" y="12" text-anchor="middle" style="fill:#0f172a;font-weight:700">'+L('FY27 Q1 實際 ','FY27 Q1 actual ')+(en?(q1/10).toFixed(1):Math.round(q1))+'</text>';
 var tx='';l.forEach(function(s,i){var y=22+i*rh,a=r10(f28(s));h+='<text x="'+(x0-6)+'" y="'+(y+15)+'" text-anchor="end" class="nq">'+L(s.n,s.e)+'</text><path d="M'+x0+' '+(y+1)+'H'+(X(a)-4).toFixed(1)+'q4 0 4 4v12q0 4 -4 4H'+x0+'z" fill="'+GC3[s.g]+'" opacity="'+(s.old?.5:1)+'"/>';tx+='<text x="'+(X(a)+6).toFixed(1)+'" y="'+(y+15)+'" class="nv">'+(en?a/10:a)+(s.old?'*':'')+'</text>'});
 h+='<path d="M'+X(q1).toFixed(1)+' 17V'+(H-10)+'" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="4 4"/>';
 h+=tx;
 return '<svg class="nx" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+L('各機構 FY28 每季平均','FY28 quarterly average by institution')+'">'+h+'</svg><ul class="nl"><li><i class="sq" style="background:#047857"></i>'+L('樂觀','Optimistic')+'</li><li><i class="sq" style="background:#64748b"></i>'+L('中間','Middle')+'</li><li><i class="sq" style="background:#be123c"></i>'+L('悲觀','Pessimistic')+'</li><li>'+L('* 和淺色：10 月初的舊預估','* and faded: early-October estimate')+'</li></ul>';
}
function instTable(){return '<div class="scroll"><table class="raw"><thead><tr>'+[L('機構','Source'),'Q2','Q3','Q4','FY28'].map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+INST.map(function(s){var f=f28(s);return '<tr><td><i class="sq" style="background:'+GC3[s.g]+'"></i> '+L(sn(s),s.e)+'</td>'+s.q.map(function(x){return '<td>'+(x==null?'–':en?(x/10).toFixed(1):Math.round(x))+'</td>'}).join('')+'<td>'+(f==null?'–':(en?r10(f)/10:r10(f))+(s.old?'*':''))+'</td></tr>'}).join('')+'</tbody></table></div>'}
function say(){return [[1,'😀 '+L('樂觀：2028 年還會更好','Optimistic: 2028 is even better')],[0,'😐 '+L('中間：2028 年大致持平','Middle: 2028 roughly flat')],[-1,'😟 '+L('悲觀：景氣快到頂，2028 年前後下滑','Pessimistic: close to the peak, falling around 2028')]].map(function(g){return '<div class="ng" style="--c:'+GC3[g[0]]+'"><h4>'+g[1]+'</h4><ul>'+INST.filter(function(s){return s.g===g[0]}).map(function(s){return '<li><a href="'+s.u+'" target="_blank" rel="noopener">'+L(s.n,s.e)+'</a> <small>'+s.d+'</small> '+L(s.z,s.ze)+'</li>'}).join('')+'</ul></div>'}).join('')+'<div class="ng" style="--c:#94a3b8"><h4>📝 '+L('有看法，但沒有公開 FY28 數字（沒畫在圖上）','Has a view but no public FY28 figure (not charted)')+'</h4><ul>'+MORE.map(function(m){return '<li><a href="'+m[0]+'" target="_blank" rel="noopener">'+L(m[1],m[2])+'</a> <small>'+m[3]+'</small> '+L(m[4],m[5])+'</li>'}).join('')+'</ul></div>'}
function n1(x){return (en?x/10:x).toFixed(1)}
function table(){return '<div class="scroll"><table class="raw"><thead><tr>'+[L('季度','Quarter'),L('營業利益','Op. income'),'NOPAT',L('下季資本支出','Next capex'),L('扣完','After capex')].map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+NX.map(function(r){return '<tr><td>'+r.y+' '+(r.e?L('平均','avg'):r.q)+(r.est?'E':'')+'</td><td>'+n1(r.op)+'</td><td>'+n1(r.op*(1-r.t))+'</td><td>'+n1(r.cx)+'</td><td class="v2">'+n1(nx(r))+'</td></tr>'}).join('')+'</tbody></table></div>'}
function capexTable(){var R=function(u,z,e,d,y,a,q,k){var t=L(z,e);return '<tr'+(k?' style="font-weight:800"':'')+'><td>'+(u?'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>':t)+(d?' <small>'+d+'</small>':'')+'</td><td>'+y+'</td><td>'+n1(a)+'</td><td class="v2">'+n1(q)+'</td></tr>'};
 return '<div class="scroll"><table class="raw"><thead><tr>'+[L('來源','Source'),L('期間','Period'),L('預估','Est.'),L('每季','Per qtr')].map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+
 R('https://s25.q4cdn.com/621799436/files/doc_financials/2027/q1/Q1FY27-Prepared-Remarks.pdf','美光','Micron','12/17',L('上半年','FY27 H1'),H1,NX[NOW].cx)+
 CAPEX.map(function(c){return R(c.u,c.n,c.e,c.d,'FY27',c.a,(c.a-H1)/2)}).join('')+
 R('','採用平均','Average','','FY27',CXA,CX,1)+
 R('https://www.guandian.hk/article/20261223/10105781.html','花旗','Citi','12/21','FY28',CX28,CX28/4)+
 '</tbody></table></div>'}
/* 毛利率彈出視窗。GM：市場平均（12/7，調整後）；est=0 是實際 */
/* 共用彈出視窗：pop(標題, 內容) */
function pop(t,body){
 if(!gdlg){gdlg=document.createElement('dialog');gdlg.id='gmdlg';gdlg.setAttribute('aria-labelledby','gmt');document.body.appendChild(gdlg);
  gdlg.addEventListener('click',function(e){if(e.target===gdlg||e.target.closest('[data-gx]'))gdlg.close()})}
 gdlg.innerHTML='<div class="gm"><div class="dh"><h2 id="gmt">'+t+'</h2><button type="button" class="x" data-gx aria-label="'+L('關閉','Close')+'">×</button></div>'+body+'<button type="button" class="btn pri" data-gx>'+L('知道了','Got it')+'</button></div>';
 gdlg.showModal();gdlg.scrollTop=0;
}
var GM=[['FY26',81.1,0],['FY27',86.9,1],['FY28',85.2,1],['FY29',76.3,1],['FY30',64.6,1]],gdlg;
function gmChart(){var W=340,H=172,b=140,t=24,Y=function(v){return b-(b-t)*v/100},h='<path d="M8 '+b+'H'+(W-8)+'" stroke="#94a3b8"/>';
 GM.forEach(function(g,i){var x=20+i*62,y=Y(g[1]);h+='<path d="M'+x+' '+b+'V'+(y+5).toFixed(1)+'q0 -5 5 -5h42q5 0 5 5V'+b+'z" fill="'+(g[2]?g[1]<80?'#be123c':'#047857':'#0f172a')+'"/><text x="'+(x+26)+'" y="'+(y-6).toFixed(1)+'" text-anchor="middle" class="nq" style="font-size:14px">'+g[1]+'%</text><text x="'+(x+26)+'" y="'+(b+17)+'" text-anchor="middle" class="nq">'+g[0]+'</text><text x="'+(x+26)+'" y="'+(b+30)+'" text-anchor="middle">'+(g[2]?L('預估','est.'):L('實際','actual'))+'</text>'});
 return '<svg class="nx" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+L('市場平均毛利率 ','Consensus gross margin ')+GM.map(function(g){return g[0]+' '+g[1]+'%'}).join(L('、',', '))+'">'+h+'</svg>'}
function gmOpen(){
 var pt=727.4*.01*.845,q4=nx(NX[7]),A=function(u,s){return '<a href="'+u+'" target="_blank" rel="noopener">'+s+'</a>'},R=function(a,b,c){return '<tr><td>'+a+'</td><td>'+b+'</td><td>'+c+'</td></tr>'},Y='https://finance.yahoo.com/markets/stocks/articles/cameron-dawson-says-micron-margins-225017488.html';
 pop(L('毛利率會往下掉嗎？','Will gross margin fall?'),
 '<p><b>'+L('目前沒有往下掉，是停在 87% 左右不再漲。市場平均認為 FY29 起才會明顯下滑。','It has not fallen; it has levelled off near 87%. Consensus sees a clear drop only from FY29.')+'</b></p>'+
 '<h3 class="h3">'+L('市場平均預估','Consensus forecast')+'</h3>'+gmChart()+'<p class="unit">'+L('來源：','Source: ')+A(Y,L('Yahoo 財經','Yahoo Finance'))+L('，12 月初（最新財報前）',', early December, before the latest results')+'</p>'+
 '<h3 class="h3">'+L('其他說法','Other views')+'</h3><div class="scroll"><table class="raw"><thead><tr>'+[L('來源','Source'),'FY27','FY28'].map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+
 R(A('https://stockanalysis.com/stocks/mu/transcripts/832670-q1-2027/',L('美光','Micron'))+' <small>12/17</small>',L('約 87%','about 87%'),'–')+
 R(A('https://inews.hket.com/article/4243960/micron-mu-ceo-ai-memory-supercycle-wall-street-targets',L('伯恩斯坦','Bernstein'))+' <small>12/21</small>',L('大致持平','about flat'),'–')+
 R(A('https://www.techflowpost.com/en-US/article/34258',L('瑞銀','UBS'))+' <small>'+L('9 月','Sept')+'</small>','90.2%*','89.5%*')+'</tbody></table></div><p class="unit">'+L('* 瑞銀用的是 2027、2028 日曆年','* UBS figures are for calendar 2027 and 2028')+'</p>'+
 '<h3 class="h3">'+L('為什麼有人說在掉？','Why do some say it is falling?')+'</h3><p>'+L('9 月時公司預估 FY27 Q1 會從 87% 小降到 86.25%，因為員工獎酬成本增加。結果 Q1 還是 87%。公司說之後漲價的好處，大多會被獎金、材料和新廠成本抵銷。','In September Micron guided FY27 Q1 down from 87% to 86.25% because of higher employee pay. Q1 still came in at 87%. Micron now says price gains will mostly be offset by bonuses, materials and new-fab costs.')+'</p>'+
 '<h3 class="h3">'+L('對獎金池有什麼影響？','What does it mean for the bonus pool?')+'</h3><ul><li>'+L('毛利率每少 1 個百分點，獎金池基礎每季約少 '+pt.toFixed(0)+' 億美元。','Each point of gross margin is worth about $'+(pt/10).toFixed(1)+'B a quarter to the pool base.')+'</li><li>'+L('例如 FY27 Q4 從 87% 掉到 85%，會從 '+v(q4)+' 億變成約 '+v(q4-2*pt)+' 億。','For example, 85% instead of 87% in FY27 Q4 would take it from '+v(q4)+' to about '+v(q4-2*pt)+'.')+'</li><li>'+L('圖表的算法：FY27 用 87%，FY28 用市場平均 85.2%。FY29 以後沒有畫。','The charts use 87% for FY27 and the 85.2% consensus for FY28. FY29 onward is not shown.')+'</li></ul>');
}
/* 頁面上的連結清單，點了開彈出視窗 */
/* 公司大約分出幾 %。FY26 基準與 Q1 獎金池（億台幣）、台灣人數（萬）、匯率（2026/12/24 收盤）
   gw：台灣占全球加權獎金池的比例，由 SITES 的人數 × 薪資倍數算出 */
/* 各地人數、薪資倍數（台灣 = 1）、倍數的參考資料。改數字只要改這裡 */
var LV='https://www.levels.fyi/companies/micron-technology/salaries/',SE='https://www.salaryexpert.com/salary/job/',
 JT='https://www.jetro.go.jp/ext_images/_News/releases/2025/00353654cec73eab/survey_v3.pdf',
 SITES=[
 {n:'美國',e:'US',h:12500,m:3.3,r:[['美光製程工程師 E1 約 3.8、E2 約 2.9','Micron process engineers: E1 ~3.8, E2 ~2.9',LV+'chemical-engineer/title/process-engineer','Levels.fyi'],['半導體工程師 2.2','Semiconductor engineers 2.2',SE+'semiconductor-engineer/united-states','SalaryExpert']]},
 {n:'新加坡',e:'Singapore',h:11000,m:1.7,r:[['作業員到主管 1.6～1.8','Operators to managers 1.6–1.8',JT,'JETRO'],['半導體工程師 1.5','Semiconductor engineers 1.5',SE+'semiconductor-engineer/singapore','SalaryExpert']]},
 {n:'台灣',e:'Taiwan',h:15000,m:1,r:[]},
 {n:'日本',e:'Japan',h:5100,m:1.35,r:[['作業員到主管 1.3～1.6','Operators to managers 1.3–1.6','https://www.mizuhobank.co.jp/corporate/world/info/investment_environment/pdf/malaysia.pdf','JETRO'],['美光員工平均 1.6','Micron staff average 1.6','https://www.openwork.jp/company_answer.php?m_id=a0C3000000BcNA9&q_no=2','OpenWork'],['半導體工程師 1.1','Semiconductor engineers 1.1',SE+'semiconductor-engineer/japan','SalaryExpert']]},
 {n:'印度',e:'India',h:7000,m:.6,r:[['美光軟體工程師 0.5～0.6','Micron software engineers 0.5–0.6',LV+'software-engineer/locations/india','Levels.fyi'],['作業員到主管 0.2～0.6','Operators to managers 0.2–0.6',JT,'JETRO']]},
 {n:'馬來西亞',e:'Malaysia',h:5000,m:.7,r:[['作業員到主管 0.4～0.7','Operators to managers 0.4–0.7',JT,'JETRO'],['半導體工程師 0.6','Semiconductor engineers 0.6',SE+'engineer-semiconductor/malaysia','SalaryExpert']]},
 {n:'中國',e:'China',h:4300,m:.7,r:[['作業員到主管 0.6','Operators to managers 0.6',JT,'JETRO'],['半導體工程師 0.9','Semiconductor engineers 0.9',SE+'semiconductor-engineer/china','SalaryExpert']]},
 {n:'歐洲',e:'Europe',h:700,m:2,r:[['德國 1.6','Germany 1.6',SE+'semiconductor-engineer/germany','SalaryExpert'],['義大利 1.2','Italy 1.2',SE+'engineer-semiconductor/italy','SalaryExpert']]}],
 SW=SITES.reduce(function(t,x){return t+x.h*x.m},0),SH=SITES.reduce(function(t,x){return t+x.h},0);
/* 同業：最近一季（2026 年 7～9 月）。op 營業利益、t 有效稅率、cx 當季資本支出、b 獎金，單位韓元兆、台幣十億；k 換成億美元（當季平均匯率 1,426 韓元、31.98 台幣） */
var KW=1e4/1426,NT=10/31.98;
var PEER=[
 {n:'SK 海力士',e:'SK hynix',s:'海力士',se:'Hynix',k:KW,op:83.3338,t:1-39.7756/50.7,cx:13.6213,b:8.3334,z:'獎金為營業利益的 10%',ze:'Bonus is 10% of operating profit',u:[['https://finance.biggo.com/news/e7719221-60de-4a30-8410-7127b8c56f37','獎金','Bonus'],['https://news.skhynix.com/en/q3-2026-business-results/','財報','Results'],['https://www.etoday.co.kr/news/view/2648882','資本支出','Capex']]},
 {n:'三星半導體',e:'Samsung chips',s:'三星',se:'Samsung',k:KW,op:106.5365,t:23.4/98.5,cx:27.2,b:106.5365*.12,z:'獎金約為半導體部門營業利益的 12%，依勞資協議（10.5% ＋ 1.5%）換算',ze:'Bonus is about 12% of chip-division operating profit, based on the union deal (10.5% + 1.5%)',u:[['https://www.techtimes.com/articles/317086/20260525/samsung-electronics-bonus-deal-faces-shareholder-lawsuit-micron-tsmc-widen-capex-lead.htm','獎金','Bonus'],['https://news.samsung.com/global/samsung-electronics-announces-third-quarter-2026-results','財報','Results'],['https://www.thelec.kr/news/articleView.html?idxno=64531','資本支出','Capex']]},
 {n:'台積電',e:'TSMC',k:NT,op:876.45,t:.1621,cx:443.21,b:41.97*2,z:'分紅 419.7 億台幣＋業績獎金（以同額估算，2025 年兩筆金額相同）',ze:'Profit sharing of NT$41.97B plus the performance bonus (assumed equal, as the two were in 2025)',u:[['https://money.udn.com/money/story/5612/9908438','分紅','Profit sharing'],['https://pr.tsmc.com/chinese/news/3287','業績獎金','Performance bonus'],['https://investor.tsmc.com/english/encrypt/files/encrypt_file/reports/2026-10/f83780000ddc0c3b48e57a87eab6814c4ab35058/3Q26%20ManagementReport.pdf','財報','Results']]}];
/* 台灣記憶體廠，同一季，單位台幣十億。華邦電 cx = 前三季 24.035687 − 上半年 8.088053（合併現金流量表）；南亞科 b = 第三季薪資費用 10.05 − 正常薪資 1.64（去年同期 1.461 × 人數 4,300/3,835）≈ 8.4，其中員工酬勞 5.2（前三季 9.34 − 上半年 4.14） */
var TWM=[
 {n:'南亞科',e:'Nanya',k:NT,op:106.894017,t:21.704714/109.331624,cx:20.783,b:8.4,z:'員工酬勞 52 億台幣＋每季激勵獎金約 32 億（由財報薪資費用推估）',ze:'Employee remuneration of NT$5.2B plus a quarterly incentive bonus of about NT$3.2B (estimated from salary expense in its filings)',u:[['https://doc.twse.com.tw/server-java/t57sb01?step=1&colorchg=1&co_id=2408&year=115&mtype=A','證交所財報','TWSE filings'],['https://www.nanya.com/Content/InvestorCalendar/6729_20261012_3Q26_Investor%20Conference_EN.pdf','資本支出','Capex']]},
 {n:'華邦電',e:'Winbond',k:NT,op:43.783669,t:8.722823/43.861141,cx:15.947634,b:4.3783669,z:'董事長說明，每季提撥營業利益的 10% 當員工獎金',ze:'Per its chairman, 10% of operating profit goes to staff bonuses each quarter',u:[['https://news.nextapple.com/finance/20261107/47348682F42AE92F5D3362872359AEE0','獎金','Bonus'],['https://www.winbond.com/export/sites/winbond/about-winbond/investor/financial-information/financial-reports/financial/2026Q3-Consolidated-Financial-Report.pdf','第三季財報','Q3 report'],['https://www.winbond.com/export/sites/winbond/about-winbond/investor/financial-information/financial-reports/financial/2026Q2-Consolidated-Financial-Report.pdf','上半年財報','First-half report']]}];
var POOL={b:37.5,q:70.5,tw:1.5,fx:33.04,gw:15000/SW};
function peerBox(gl,src){
 var m=NX[NOW],P=PEER.concat(TWM).map(function(x){var o=x.op*x.k;return {n:L(x.n,x.e),sn:L(x.s||x.n,x.se||x.e),o:o,a:o*(1-x.t),c:x.cx*x.k,b:x.b*x.k,z:L(x.z,x.ze),u:x.u}});
 P.push({n:L('美光','Micron'),sn:L('美光','Micron'),me:1,o:m.op,a:m.op*(1-m.t),c:m.cx,b:gl/100*nx(m),z:L('全球獎金池推估，由台灣 '+POOL.q+' 億台幣換算，不含年度 IPP','Estimated worldwide pool, scaled up from Taiwan’s NT$'+(POOL.q/10).toFixed(2)+'B; excludes the annual IPP')});
 P.forEach(function(x){x.s=x.a-x.c;x.v=x.b/x.s*100});P.sort(function(a,b){return a.v-b.v});
 var mx=P[P.length-1].v,k=P.length,f=function(x,y){return x.o<100?(en?y/10:y).toFixed(1):Math.round(en?y/10:y).toLocaleString('en-US')},f1=function(y){return en?(y/10).toFixed(y<10?2:1):y.toFixed(1)},pc=function(x){return x.me?x.v.toFixed(1)+'%':Math.round(x.v)+'%'},
  hl=function(x){return x.me?';background:#fffbeb':''},
  rn=0,row=function(t,g,b){var bg=b?'#eaf5f1':rn++%2?'#fff':'#f6f8fb';return '<tr style="background:'+bg+'"><th colspan="'+k+'" scope="rowgroup" style="text-align:left;white-space:normal;height:auto;background:none;border:0;padding:7px 8px 0;font-size:12px;line-height:1.3;font-weight:'+(b?600:400)+';color:var(--sub)">'+t+'</th></tr><tr style="background:'+bg+'">'+P.map(function(x){return '<td style="border:0;text-align:center;height:auto;padding:4px 0 8px;font-size:'+(b?'min(14px,3.7vw)':'min(15px,4vw)')+';line-height:1.3;font-weight:'+(b||x.me?700:500)+';color:'+(x.me?'#b45309':'var(--ink)')+'">'+g(x)+'</td>'}).join('')+'</tr>'},
  t=function(z,e){return L(z+' <span style="font-size:.92em">('+e+')</span>',e)};
 return '<h3 class="h3" style="margin-top:24px">🏭 '+L('用同一個公式算，各公司分多少？','Same formula, company by company')+'</h3><p class="d" style="margin:4px 0 10px">'+L('獎金 ÷（NOPAT − CAPEX）。NOPAT 是稅後營業利潤，CAPEX 是資本支出。金額單位：億美元。','Bonus ÷ (NOPAT − CAPEX). NOPAT is after-tax operating profit; CAPEX is capital spending. Amounts in US$ billions.')+'</p>'+
 '<table class="raw peer" style="table-layout:fixed;font-size:min(14px,3.7vw)"><thead style="background:none"><tr aria-hidden="true">'+P.map(function(x){return '<td style="border:0;vertical-align:bottom;text-align:center;padding:10px 0 0'+hl(x)+(x.me?';border-radius:12px 12px 0 0':'')+'"><b style="display:block;font-size:min(18px,4.7vw);line-height:1.2;color:var(--ink)">'+pc(x)+'</b><i style="display:block;width:26px;margin:6px auto 0;height:'+Math.round(x.v/mx*120)+'px;border-radius:6px 6px 0 0;background:'+(x.me?'#f59e0b':'#34a07f')+'"></i></td>'}).join('')+'</tr><tr>'+P.map(function(x){return '<th style="border-top:2px solid var(--line2);text-align:center;padding:8px 0;font-size:'+(en?'min(12px,2.75vw)':'min(14px,3.7vw)')+';font-weight:700;color:var(--ink)'+hl(x)+'">'+x.sn+'</th>'}).join('')+'</tr></thead><tbody>'+
 row(t('營業利益','Operating income'),function(x){return f(x,x.o)})+row(t('稅後營業利潤','NOPAT'),function(x){return f(x,x.a)})+row(t('資本支出','CAPEX'),function(x){return '−'+f(x,x.c)})+row('NOPAT − CAPEX',function(x){return f(x,x.s)})+row(t('獎金','Bonus'),function(x){return f1(x.b)})+row(L('獎金 ÷ (NOPAT − CAPEX)','Bonus ÷ (NOPAT − CAPEX)'),pc,1)+row(L('獎金 ÷ 營業利益','Bonus ÷ operating income'),function(x){return (x.b/x.o*100).toFixed(1)+'%'},1)+'</tbody></table>'+
 '<p class="d" style="margin:12px 0 0">'+L('部分獎金是推估，算法和來源可以點開看。','Some bonus figures are estimates; open below for methods and sources.')+'</p><details class="more" id="peerD"><summary>'+L('各家獎金怎麼算、資料來源','Methods and sources')+'</summary><ul style="margin:8px 0;padding-left:20px;font-size:14px;line-height:1.7">'+P.map(function(x){return '<li><b>'+x.n+'</b>'+L('：',': ')+x.z+(x.u?L('（',' (')+x.u.map(function(u){return '<a style="white-space:nowrap" href="'+u[0]+'" target="_blank" rel="noopener">'+L(u[1],u[2])+'</a>'}).join(L('、',', '))+L('）',')'):'')+'</li>'}).join('')+'</ul><p class="d">'+
 L('美光是 FY27 Q1（9～11 月）扣下一季資本支出，其他五家是 2026 年 7～9 月扣當季資本支出。其他公司不是用這個公式發獎金，這裡換算成同一個基準來比，各家獎金包含的項目也不完全相同。台積電的資本支出占比高，每季的比例變動較大。華邦電是合併報表，含子公司新唐。','Micron is FY27 Q1 (Sept–Nov) less next quarter’s capex; the other five are July–September 2026 less that quarter’s capex. The others do not set bonuses with this formula; this puts them on one base, and what counts as a bonus differs by company. TSMC’s heavy capex makes its share swing more from quarter to quarter. Winbond is consolidated, including Nuvoton.')+'</p>'+src+'</details>'}
function siteBox(){return '<ul class="gml" style="margin:10px 0 0"><li><button type="button" aria-haspopup="dialog" data-pop="site"><span>📋 '+L('看詳細數字說明','See the detailed numbers')+'</span><i aria-hidden="true">›</i></button></li></ul>'}
function sitePop(){
 var tq=POOL.q/POOL.fx/nx(NX[NOW])*100,gl=tq/POOL.gw;
 var N=function(x){return Math.round(x).toLocaleString('en-US')},td=' style="text-align:right"';
 pop('📋 '+L('全球 4.1% 怎麼來的'.replace('4.1',gl.toFixed(1)),'Where '+gl.toFixed(1)+'% comes from'),
 '<h3 class="h3" style="margin-top:4px">'+L('怎麼算','How it works')+'</h3><ol style="margin:6px 0 14px;padding-left:22px;line-height:1.8"><li>'+L('台灣分到 ','Taiwan gets ')+tq.toFixed(2)+'%</li><li>'+L('台灣占全球獎金池 15,000 ÷ '+N(SW)+' = ','Taiwan’s part of the global pool: 15,000 ÷ '+N(SW)+' = ')+(1500000/SW).toFixed(1)+'%</li><li>'+L('全球 ','Worldwide: ')+tq.toFixed(2)+'% ÷ '+(1500000/SW).toFixed(1)+'% ≈ <b>'+gl.toFixed(1)+'%</b></li></ol>'+
 '<table class="raw" style="white-space:normal"><thead><tr><th>'+L('地區','Region')+'</th><th'+td+'>'+L('人數','People')+'</th><th'+td+'>'+L('薪資倍數','Pay ratio')+'</th><th'+td+'>'+L('加權','Weighted')+'</th></tr></thead><tbody>'+SITES.map(function(x){return '<tr><td>'+L(x.n,x.e)+'</td><td'+td+'>'+N(x.h)+'</td><td'+td+'>'+(x.m*10%1?x.m:x.m.toFixed(1))+'</td><td'+td+'>'+N(x.h*x.m)+'</td></tr>'}).join('')+'<tr><td><b>'+L('合計','Total')+'</b></td><td'+td+'><b>'+N(SH)+'</b></td><td></td><td'+td+'><b>'+N(SW)+'</b></td></tr></tbody></table>'+
 '<p class="d" style="margin:10px 0">'+L('加權 = 人數 × 薪資倍數，台灣薪資 = 1。美光公布全球約 61,000 人（','Weighted = people × pay ratio, with Taiwan = 1. Micron reports about 61,000 employees worldwide (')+'<a href="https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000023/mu-20260903.htm" target="_blank" rel="noopener">'+L('2026 財年年報','FY2026 10-K')+'</a>'+L('），沒有公布各地人數，這裡依各地公開資料推算。','), with no country split; the split here is derived from public sources.')+'</p>'+
 '<h3 class="h3">'+L('薪資倍數參考資料','Where the pay ratios come from')+'</h3><ul style="margin:6px 0 10px;padding-left:20px;line-height:1.7">'+SITES.filter(function(x){return x.r.length}).map(function(x){return '<li style="margin-bottom:6px"><b>'+L(x.n,x.e)+' '+(x.m*10%1?x.m:x.m.toFixed(1))+'</b><br>'+x.r.map(function(q){return L(q[0],q[1])+L('（',' (')+'<a style="white-space:nowrap" href="'+q[2]+'" target="_blank" rel="noopener">'+q[3]+'</a>'+L('）',')')}).join('<br>')+'</li>'}).join('')+'</ul>'+
 '<p class="d">'+L('影響最大的是美國：倍數用 2.6～3.8，全球約 3.7～4.3%。','The US matters most: a ratio of 2.6–3.8 gives about 3.7–4.3% worldwide.')+'</p>')}
function poolBox(){
 var P=POOL,q=nx(NX[NOW]),tb=P.b/P.fx/AVGN*100,tq=P.q/P.fx/q*100,gl=tq/P.gw,p=function(x,d){return x.toFixed(d)+'%'},a=function(u,z,e){return '<a href="'+u+'" target="_blank" rel="noopener">'+L(z,e)+'</a>'},big=function(x){return en?'NT$'+(x/10).toFixed(2)+'B':x+' 億台幣'};
 return '<h3 class="h3" style="margin-top:20px">💸 '+L('這次大約分到幾 %？','What share is paid out this time?')+'</h3><div class="nk"><div><span>'+L('台灣 FY27 Q1','Taiwan FY27 Q1')+'</span><b>'+p(tq,2)+'</b></div><div style="background:#f1f5f9"><span>'+L('台灣 FY26（100 萬）','Taiwan FY26 (NT$1M)')+'</span><b style="color:#334155">'+p(tb,1)+'</b></div></div><p class="d" style="margin:8px 0">'+L('占「NOPAT − CAPEX」的比例，預估值。','Share of NOPAT − CAPEX, estimated.')+'</p>'+
 '<table class="raw" style="white-space:normal"><thead><tr><th></th><th>'+L('FY26 每季平均','FY26 quarterly avg')+'</th><th>FY27 Q1</th></tr></thead><tbody>'+[
  [L('NOPAT − CAPEX','NOPAT − CAPEX'),v(AVGN)+L(' 億美元',''),v(q)+L(' 億美元','')],
  [L('台灣獎金池','Taiwan pool'),big(P.b),L('約 ','~')+big(P.q)],
  [L('平均每人','Per person'),L(Math.round(P.b/P.tw)+' 萬<br><small>100 萬 ÷ 4 季</small>','NT$'+Math.round(P.b/P.tw*10)+'k<br><small>NT$1M ÷ 4</small>'),L('約 '+Math.round(P.q/P.tw)+' 萬','~NT$'+Math.round(P.q/P.tw*10)+'k')],
  [L('台灣分到','Taiwan share'),p(tb,1),'<b>'+p(tq,2)+'</b>']].map(function(x){return '<tr><td>'+x[0]+'</td><td>'+x[1]+'</td><td>'+x[2]+'</td></tr>'}).join('')+'</tbody></table><div class="nk" style="margin-top:12px"><div style="grid-column:1/-1;background:#fffbeb;border:1px solid #fcd34d"><span>🌏 '+L('全球 FY27 Q1（預估）','Worldwide FY27 Q1 (estimate)')+'</span><b style="color:#b45309;font-size:36px">'+p(gl,1)+'</b><span>'+L('依各地人數和薪資水準計算。','Based on headcount and pay levels in each region.')+'</span></div></div>'+siteBox()+peerBox(gl,'<p class="d" style="margin-top:12px">'+L('美光沒有公布比例，這是用公開報導的獎金池回推。FY26 和 FY27 Q1 兩欄都是扣下一季的資本支出，算法相同才能比較；公式推導的 FY26（'+v(AVG)+' 億）是扣當年度資本支出，所以不同。匯率 1 美元 = '+P.fx+' 元。Q1 獎金池是 10 月用華爾街預估試算的數字，不是最後發放的金額。來源：','Micron does not publish a share; this works back from the reported bonus pool. Both columns subtract the next quarter’s capex so they compare like for like; the formula steps use FY26’s own capex ('+v(AVG)+'), so that figure differs. US$1 = NT$'+P.fx+'. The Q1 pool was a trial figure from October based on Wall Street forecasts, not the final payout. Sources: ')+a('https://tw.news.yahoo.com/%E7%BE%8E%E5%85%89%E6%96%B0%E5%88%86%E6%BD%A4%E5%88%B6%E5%BA%A6%E6%9B%9D%E5%85%89-d2-%E8%81%B7%E7%AD%89%E5%B9%B4%E7%B8%BD%E8%96%AA%E9%85%AC%E8%A9%A6%E7%AE%97-63-%E8%90%AC%E8%AE%8A-041700988.html','獎金池','Bonus pool')+L('、',', ')+a('https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000044/mu-20261203.htm','美光 FY27 Q1 季報','Micron FY27 Q1 10-Q')+L('。','.')+'</p>')}
/* 獎金公式推導（彈出視窗）。KEEP：多出來的部分發幾成，來自盧東暉的例子（獲利 2 倍、獎金 1.7 倍） */
var KEEP=.7,LU='https://tw.news.yahoo.com/%E7%BE%8E%E5%85%89%E5%8F%B0%E7%81%A3%E5%B7%A5%E6%9C%83%E7%88%AD%E5%8F%96-%E5%AD%A3%E5%BA%A6%E5%88%86%E6%BD%A4%E6%93%B4%E5%8F%8A%E5%85%A8%E7%90%836%E8%90%AC%E5%93%A1%E5%B7%A5-%E8%91%A3%E5%BA%A7%E8%A6%AA%E8%87%AA%E7%8F%BE%E8%BA%AB%E8%AA%AA%E6%98%8E-094100803.html';
function derive(){
 var q=NX[NOW],nq=q.op*(1-q.t),b=nx(q),x=b/AVG,m=1+(x-1)*KEEP,x1=x.toFixed(1),m1=m.toFixed(1),B=function(z){return '<b>'+z+'</b>'},U=L(' 億','');
 var F=function(z){return '<p style="background:var(--tint);border-radius:10px;padding:10px 12px;margin:8px 0;text-align:center;font-weight:700;font-size:15px;line-height:1.6">'+z+'</p>'},S=function(n,t,h){return '<h3 class="h3" style="margin:20px 0 4px"><span style="display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--ac);color:#fff;font-size:14px;margin-right:8px">'+n+'</span>'+t+'</h3>'+h};
 pop('🧮 '+L('獎金公式推導','How the bonus formula works'),
 F(L('季獎金 ≈（25 萬 + 月薪 × 2.5）<span style="white-space:nowrap">× 考績倍數</span>','Bonus ≈ (NT$250K + salary × 2.5) × rating factor'))+
 '<p>'+L('財報決定總共發多少，月薪決定每個人分多少。','Company results set the total; your salary sets your share.')+'</p>'+
 S(1,L('財報比 FY26 好幾倍？','How much better than FY26?'),'<ul><li>'+L('FY26 每季平均：（全年 NOPAT '+v(N26)+' 億 − 當年度資本支出 '+v(C26)+' 億）÷ 4 = '+B(v(AVG)+' 億美元'),'FY26 quarterly average: (full-year NOPAT '+v(N26)+' − FY26 capex '+v(C26)+') ÷ 4 = '+B(v(AVG)))+'</li><li>'+L('FY27 Q1：NOPAT '+v(nq)+' 億 − 下一季資本支出 '+v(q.cx)+' 億 = '+B(v(b)+' 億美元'),'FY27 Q1: NOPAT '+v(nq)+' − next quarter’s capex '+v(q.cx)+' = '+B(v(b)))+'</li></ul>'+F(v(b)+' ÷ '+v(AVG)+' ≈ '+x1+L(' 倍','×')))+
 S(2,L('公司打折，保留一部分現金','Micron keeps some cash back'),'<p>'+L('盧東暉舉過例子：獲利變 2 倍，獎金約 1.7 倍。也就是多出來的部分，大約只發七成。','Micron Taiwan’s chairman gave this example: 2× profit, about 1.7× bonus. So only about 70% of the increase is paid out.')+' <a href="'+LU+'" target="_blank" rel="noopener">'+L('報導','Source')+'</a></p>'+F(L('1 +（'+x1+' − 1）','1 + ('+x1+' − 1) ')+'× 0.7 ≈ '+m1+L(' 倍','×'))+'<p>'+L(x1+' 倍變 '+m1+' 倍，等於打約 '+Math.round(m/x*100)+' 折。',x1+'× becomes '+m1+'×, about '+Math.round(m/x*100)+'% of the full increase in results.')+'</p>')+
 S(3,L('平均每人多少？','Average per person'),'<p>'+L('FY26 每人領了一次性的 100 萬，除以 4 季，每季基準是 25 萬。','Everyone got a one-off NT$1M for FY26. Divided by 4 quarters, the base is NT$250K.')+'</p>'+F(L('25 萬 × '+m1+' ≈ 47 萬','NT$250K × '+m1+' ≈ NT$470K'))+'<p>'+L('和大家填的中位數 47 萬相符。','This matches the NT$470K median people entered here.')+'</p>')+
 S(4,L('每個人怎麼分？','How it is split'),'<ul><li>'+B(L('25 萬','NT$250K'))+L('：每人一樣',': the same for everyone')+'</li><li>'+B(L('多出來的約 21 萬','The extra ~NT$210K'))+L('：照月薪分。平均月薪約 8 萬，21 ÷ 8 ≈ '+B('2.5 倍月薪'),': split by salary. With an average salary of about NT$80K, 210 ÷ 80 ≈ '+B('2.5× salary'))+'</li><li>'+L('最後乘考績：考績 3 是 1.0 倍，考績 4、5 是 1.1 倍','Then the rating factor: 1.0× for rating 3, 1.1× for ratings 4 and 5')+'</li></ul>')+
 S(5,L('實際算算看（考績 3）','Try it (rating 3)'),'<table class="raw" style="white-space:normal"><thead><tr><th>'+L('月薪','Salary')+'</th><th>'+L('算法','Math')+'</th><th>'+L('獎金','Bonus')+'</th></tr></thead><tbody>'+[4,8,10,13].map(function(w){var z=25+w*2.5;return '<tr><td>'+(en?w*10+'K':w+' 萬')+'</td><td>'+(en?'250 + '+w*10+' × 2.5':'25 + '+w+' × 2.5')+'</td><td class="v2">'+(en?z*10+'K':z+' 萬')+'</td></tr>'}).join('')+'</tbody></table>')+
 '<p class="d" style="margin-top:14px">'+L('財報數字來自美光公布的資料。FY26 基準的算法和分配方式是我們推估的，公司沒有公布公式。財報每季不同，2.5 之後也可能改變。','Results come from Micron’s filings. The FY26 base and the split are our estimates; Micron has not published a formula. The 2.5 may change each quarter with results.')+'</p>')}
function deriveBtn(){return '<ul class="gml" style="margin:10px 0 12px"><li><button type="button" aria-haspopup="dialog" data-pop="derive"><span>🧮 '+L('獎金公式推導：一步一步看','How the bonus formula works, step by step')+'</span><i aria-hidden="true">›</i></button></li></ul>'}
var POPS={
 derive:derive,
 gm:gmOpen,
 site:sitePop,
 fy28:function(){pop('🏦 '+L('再往後看：FY28 每季平均','Further out: FY28 quarterly average'),'<p>'+L('FY27 各家看法接近，FY28 才真正分歧。FY28 是 2027 年 9 月到 2028 年 8 月。數字較粗略，看高低順序就好。','Views on FY27 are close; FY28 is where they disagree. FY28 runs from September 2027 to August 2028. Rough figures; focus on the order.')+'</p><p class="unit">'+L('單位：億美元','In billions of US dollars')+'</p>'+bars())},
 capex:function(){pop('🏗️ '+L('資本支出參考誰','Capex sources'),'<p>'+L('公司沒有公布 FY27 全年數字，只說下半年比上半年高，所以用三個來源的平均。FY27 的「每季」是扣掉上半年後，Q3、Q4 各多少；美光那列是 Q2。','Micron gives no full-year FY27 figure, only that the second half will be higher, so we average three sources. For FY27, “Per qtr” is Q3 and Q4 after removing the first half; the Micron row is Q2.')+'</p><p class="unit">'+L('單位：億美元','In billions of US dollars')+'</p>'+capexTable())},
 view:function(){pop('⚖️ '+L('誰樂觀、誰悲觀','Who is optimistic, who is not'),say())}
};
function links(){return '<ul class="gml">'+[['gm','📊 '+L('毛利率會往下掉嗎？看各家預估','Will gross margin fall? See the forecasts')],['fy28','🏦 '+L('再往後看：FY28 每季平均','Further out: FY28 quarterly average')],['capex','🏗️ '+L('資本支出參考誰','Capex sources')],['view','⚖️ '+L('誰樂觀、誰悲觀','Who is optimistic, who is not')]].map(function(x){return '<li><button type="button" aria-haspopup="dialog" data-pop="'+x[0]+'"><span>'+x[1]+'</span><i aria-hidden="true">›</i></button></li>'}).join('')+'</ul>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pop]');if(b&&POPS[b.dataset.pop])POPS[b.dataset.pop]()});
var sel=NOW,open=false;
function render(isEn){en=isEn;var b=document.getElementById('nopat');if(!b)return;
 b.innerHTML='<h2>📈 '+L('季獎金的計算基礎：NOPAT − CAPEX','Bonus pool base: NOPAT − CAPEX')+'</h2><p class="d">'+L('NOPAT 是稅後營業利潤，再扣掉下一季的資本支出。單位：億美元。虛線是用各家公布的營收，套同一個公式換算，機構本身沒有公布這個數字。','NOPAT is after-tax operating profit; next quarter’s capex is then subtracted. In billions of US dollars. Dashed lines are converted from each firm’s published revenue with one formula; none of them publish this figure.')+'</p><div class="nk"><div><span>'+L('FY27 Q1（財報已出）','FY27 Q1 (reported)')+'</span><b>'+v(nx(NX[NOW]))+(en?'':' <small>億美元</small>')+'</b></div><div><span>'+L('是 FY26 每季平均的','vs FY26 quarterly average')+'</span><b>'+(nx(NX[NOW])/AVG).toFixed(1)+(en?'×':' <small>倍</small>')+'</b></div></div>'+deriveBtn()+chart(sel)+legend()+'<div class="nb" aria-live="polite">'+brk(sel)+'</div><p class="unit">'+L('點圖上的季度，看每一季怎麼算。','Tap a quarter to see its math.')+'</p>'+poolBox()+links()+'<h3 class="h3">'+L('各家數字（億美元）','All figures (US$ billions)')+'</h3><p class="d">'+L('FY28 是每季平均的約略值；* 是 10 月初的舊預估。','FY28 is a rough quarterly average; * marks early-October estimates.')+'</p>'+instTable()+
 '<details class="more" id="nxD"'+(open?' open':'')+'><summary>'+L('每季算式和預估方法','Quarterly math and method')+'</summary>'+table()+'<ul class="nm"><li>'+[
 L('實際：用美光財報的 GAAP 營業利益和所得稅計算。下一季資本支出：FY26 用實際數，FY27 Q1 用公司預估。公式推導用的 FY26 每季平均（'+v(AVG)+' 億）是另外用全年 NOPAT 扣當年度資本支出 '+v(C26)+' 億算的，所以和這裡四季相加不同。','Actual: from Micron’s reported GAAP operating income and tax. Next-quarter capex is actual for FY26 and company guidance for FY27 Q1. The FY26 average in the formula steps ('+v(AVG)+') instead uses full-year NOPAT minus that year’s capex ('+v(C26)+'), so it differs from adding these four quarters.'),
 L('預估共用條件：毛利率 87%（公司說全年相近）、稅率 15.5%（公司預估）、GAAP 營業費用 Q2 26.4 億，Q3、Q4 各約 29 億。','Shared assumptions: 87% gross margin (Micron expects similar levels all year), 15.5% tax (company guidance), GAAP opex of $2.64B in Q2 and about $2.9B in Q3 and Q4.'),
 L('多數機構只公布全年營收，所以扣掉 Q1 實際和 Q2 預估後，平均分給剩下的季度。','Most firms give full-year revenue only, so what remains after Q1 actual and the Q2 estimate is split evenly.'),
 L('FY28：先用市場平均營收 3,138 億、毛利率 85.2%，扣掉約 3.7% 的營業費用，算出 NOPAT，再依各家獲利預估和市場平均的比例調整，扣掉花旗估的 FY28 資本支出 720 億，除以 4 季。美銀、法巴、瑞銀、高盛和德銀用的是日曆年。','FY28: consensus revenue of $313.8B at an 85.2% gross margin, less about 3.7% for operating expenses, gives NOPAT, scaled by each firm’s earnings versus consensus, minus Citi’s FY28 capex estimate of $72B, divided by 4. BofA, BNP, UBS, Goldman and Deutsche use calendar years.'),
 L('資本支出 Q3、Q4：全年預估扣掉上半年 240 億，再平均分兩季。各家可能沒扣政府補助（FY26 約 33 億），所以實際可能低一點。伯恩斯坦 10 月估全年 450 億，低於公司的說法（上半年 240 億、下半年更高），所以沒有採用。','Q3 and Q4 capex: full-year forecast minus $24B for the first half, split evenly. Forecasts may be before government incentives (about $3.3B in FY26), so the real figure may be a bit lower. Bernstein’s October figure of $45B is left out because it falls below what Micron has said.'),
 L('資本支出 FY28 Q1：只找到花旗的 FY28 全年 720 億。假設從 FY27 Q4 起每季等幅增加，算出第一季約 '+Math.round(CX4)+' 億。','FY28 Q1 capex: Citi’s $72B for FY28 is the only forecast we found. Assuming equal steps up from FY27 Q4 gives about $'+(CX4/10).toFixed(1)+'B.'),
 L('綠色區間：最低到最高的營收預估，加上資本支出高低的差異（Q2、Q3 扣 135～155 億，Q4 扣 '+Math.round(CX)+'～180 億）。','Green band: lowest to highest revenue forecasts and capex ($13.5–15.5B for Q2 and Q3, $'+(CX/10).toFixed(1)+'–18B for Q4).'),
 L('公式：依公司對員工的說明，用稅後營業利潤（NOPAT）扣掉下一季資本支出。媒體報導寫的是「稅後淨利」；用稅後淨利算，FY27 Q1 是 349.4 億，多出的 21 億是利息和投資收益。','Formula: as the company explained to employees, after-tax operating profit (NOPAT) minus next quarter’s capex. Press reports say net income instead; that would give $34.9B for FY27 Q1, with the extra $2.1B coming from interest and investment gains.'),
 L('獎金不會等比例增加。美光曾舉例，獲利 2 倍時獎金約 1.7 倍。','The bonus does not rise one-for-one. Micron’s own example: 2× profit, about 1.7× bonus.')].join('</li><li>')+'</li></ul><p class="d">'+L('實際數字來源：','Actuals: ')+'<a href="https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000042/a2027q1ex991-pressrelease.htm" target="_blank" rel="noopener">'+L('美光 FY27 Q1 財報','Micron FY27 Q1 results')+'</a></p></details><p class="d nn">'+L('光光猴依公開資料估算，不是美光公布的數字，也不代表你的獎金金額。更新：','Estimated by us from public data. Not published by Micron and not a forecast of your bonus. Updated: ')+UPDATED+'</p>'}
document.addEventListener('click',function(e){var r=e.target.closest&&e.target.closest('[data-nx]');if(r)pick(+r.dataset.nx)});
document.addEventListener('keydown',function(e){var r=e.target.closest&&e.target.closest('[data-nx]');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(+r.dataset.nx);document.querySelector('[data-nx="'+sel+'"]').focus()}});
document.addEventListener('toggle',function(e){if(e.target.id==='nxD'&&e.target.isConnected)open=e.target.open},true);
function pick(i){sel=i;document.querySelector('#nopat .nx').outerHTML=chart(sel);document.querySelector('#nopat .nb[aria-live]').innerHTML=brk(sel)}
/* 給頁面推估 Q2～Q4，每季都是 [市場平均, 最低, 最高]：
   grow＝「超過 25 萬的部分」是 Q1 的幾倍（和獎金公式推導同一套）；avg＝平均每人獎金是 Q1 的幾倍 */
window.NOPAT={render:render,
 grow:function(){var b=nx(NX[NOW])/AVG-1;return [5,6,7].map(function(k){return [nx,lo,hi].map(function(f){return Math.max(0,(f(NX[k])/AVG-1)/b)})})},
 avg:function(){var m=function(x){return 1+(x/AVG-1)*KEEP},b=m(nx(NX[NOW]));return [5,6,7].map(function(k){return [nx,lo,hi].map(function(f){return m(f(NX[k]))/b})})},ratio:function(){var b=nx(NX[NOW]);return [5,6,7].map(function(k){return [nx(NX[k])/b,lo(NX[k])/b,hi(NX[k])/b]})},data:function(){return NX.map(function(r){return[r.y+r.q,+nx(r).toFixed(1),r.lo?+lo(r).toFixed(1):null,r.hi?+hi(r).toFixed(1):null]}).concat([['avg',+AVG.toFixed(1)]],INST.map(function(s){return[s.e].concat(s.q.map(function(x){return x&&+x.toFixed(1)}),[f28(s)&&+f28(s).toFixed(1)])}))}};
})();
