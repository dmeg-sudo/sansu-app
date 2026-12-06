// node tools/verify_chiri.js : ちりの データを けんさ
var fs=require('fs'),vm=require('vm'),ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/../kanji.js','utf8')+';this.KG=KANJI_GRADE;',ctx);
vm.runInContext(fs.readFileSync(__dirname+'/../chiri.js','utf8')+';this.C={REG:CHIRI_REG,KEN:CHIRI_KEN,BY:CHIRI_BY,items:chiriItems,cKen:cKen,cCap:cCap,cReg:cReg,TAMA:CHIRI_TAMA,NBR:CHIRI_NBR,MEI:CHIRI_MEI};',ctx);
var C=ctx.C,err=[];
// 1) 47 都道府県・地方・県庁所在地・タイル
var truth={ // 地方の 数 と 県庁所在地（検証用の 独立した 一覧）
 hokkaido:['札幌市'],tohoku:['青森市','盛岡市','仙台市','秋田市','山形市','福島市'],kanto:['水戸市','宇都宮市','前橋市','さいたま市','千葉市','','横浜市'],
 chubu:['新潟市','富山市','金沢市','福井市','甲府市','長野市','岐阜市','静岡市','名古屋市'],kinki:['津市','大津市','京都市','大阪市','神戸市','奈良市','和歌山市'],
 chugoku:['鳥取市','松江市','岡山市','広島市','山口市'],shikoku:['徳島市','高松市','松山市','高知市'],kyushu:['福岡市','佐賀市','長崎市','熊本市','大分市','宮崎市','鹿児島市','那覇市']};
var capKana={'さいたま市':1};
if(C.KEN.length!==47)err.push('県の数 '+C.KEN.length);
var seen={},tile={},cnt={},ids={};
C.KEN.forEach(function(r){var id=r[0];if(ids[id])err.push('dup '+id);ids[id]=1;
 var t=r[6]+','+r[7];if(tile[t])err.push('tile重なり '+t+' '+id+' '+tile[t]);tile[t]=id;
 if(r[6]<0||r[6]>10||r[7]<0||r[7]>13)err.push('tile範囲 '+id);
 cnt[r[3]]=(cnt[r[3]]||0)+1;
 var cap=r[4]||(r[1]==='埼玉県'?'さいたま市':'');if(id==='tokyo')return;
 if(truth[r[3]].indexOf(cap)<0)err.push('県庁所在地/地方が ちがう '+id+' '+r[3]+' '+cap);
 if(!/^[ぁ-ん]+$/.test(r[2])||!/^[ぁ-ん]*$/.test(r[5]))err.push('よみ '+id);
 if(!/[県府都道]$/.test(r[1]))err.push('名前 '+id)});
var want={hokkaido:1,tohoku:6,kanto:7,chubu:9,kinki:7,chugoku:5,shikoku:4,kyushu:8};
Object.keys(want).forEach(function(k){if(cnt[k]!==want[k])err.push('地方の 県の数 '+k+' '+cnt[k])});
// 各県の 名前の 文字数: 1都1道2府43県
var suf={};C.KEN.forEach(function(r){var s=r[1].slice(-1);suf[s]=(suf[s]||0)+1});
if(!(suf['都']===1&&suf['府']===2&&suf['県']===43&&(suf['道']===1)))err.push('都道府県の 内わけ '+JSON.stringify(suf));
// 2) 漢字チェック
function strip(s){return s.replace(/\{[^}]*\}/g,'')}
function chkText(s,id){
 (s.match(/\{[^}]*\}/g)||[]).forEach(function(b){var m=/^\{([^|{}]+)\|([^|{}]+)\}$/.exec(b);if(!m){err.push(id+' bad brace '+b);return}if(!/^[ぁ-んー・ヶ]+$/.test(m[2]))err.push(id+' よみが かなじゃない '+b)});
 var t=strip(s),i,c;for(i=0;i<t.length;i++){c=t.charAt(i);if(/[\u4e00-\u9fff]/.test(c)&&c!=='卍'&&(ctx.KG[c]||7)>1)err.push(id+': むきだしの 漢字 '+c+' in '+s)}}
function rawLen(s){return s}
var G2={q:1};
['g2','g4'].forEach(function(g){var items=C.items(g),idset={},c={tama:0,pos:0,cap:0,nbr:0,mei:0},lv={};
 items.forEach(function(it){if(idset[it.id])err.push('dup id '+it.id);idset[it.id]=1;c[it.k]++;lv[it.lv]=(lv[it.lv]||0)+1;
  if([1,2,3].indexOf(it.lv)<0)err.push(it.id+' lv');
  if(it.k==='tama'){
   if(it.ch.length!==3)err.push(it.id+' 3択じゃない');var u={};it.ch.forEach(function(x){var p=strip2(x);if(u[p])err.push(it.id+' ch重複 '+x);u[p]=1;chkText(x,it.id)});
   chkText(it.q,it.id);chkText(it.hint,it.id);
   if(!it.hint)err.push(it.id+' no hint')}
  else if(it.k==='mei'){if(it.d.length!==2)err.push(it.id+' d');if(it.d.indexOf(it.ken)>=0)err.push(it.id+' d=ans');it.d.forEach(function(d){if(!C.BY[d])err.push(it.id+' d id '+d);if(C.BY[d]&&C.BY[d].reg===C.BY[it.ken].reg)err.push(it.id+' dが おなじ 地方 '+d)});chkText(it.q,it.id);chkText(it.hint,it.id)}
  else if(it.k==='nbr'){if(!C.NBR[it.ken])err.push(it.id+' dir');chkText(C.NBR[it.ken],it.id)}
  if(it.ken&&!C.BY[it.ken])err.push(it.id+' ken');
  if(it.k==='cap'&&it.ken==='tokyo')err.push('tokyo cap')});
 function strip2(x){return x.replace(/\{([^|}]+)\|[^}]+\}/g,'$1').replace(/\s/g,'')}
 // pos は 1回ずつ ぜんぶ
 var poss=items.filter(function(i){return i.k==='pos'}).map(function(i){return i.ken});
 if(g==='g4'&&poss.length!==47)err.push('g4 pos '+poss.length);
 if(g==='g4'){var caps=items.filter(function(i){return i.k==='cap'});if(caps.length!==46)err.push('g4 cap '+caps.length)}
 console.log(g,JSON.stringify(c),'total',items.length,'lv',JSON.stringify(lv));
 if(items.length<(g==='g2'?30:60))err.push(g+' too few');
});
// チェック: 地図記号の いみ（きごう→こたえ）
var sym={'文':'学校','〒':'郵便局','×':'交番','⊗':'警察署','卍':'お寺','◎':'市役所'};
['g2','g4'].forEach(function(g){C.items(g).filter(function(i){return i.t==='tama'}).forEach(function(it){var m=/「(.)」は なにを/.exec(it.q.replace(/\{([^|}]+)\|[^}]+\}/g,'$1'));if(m){var ans=it.ch[0].replace(/\{([^|}]+)\|[^}]+\}/g,'$1');if(sym[m[1]]!==ans)err.push(it.id+' 地図記号 '+m[1]+'='+ans)}})});
// 地方・県名ヘルパの かな
C.REG.forEach(function(r){chkText(r.m,'reg')});C.KEN.forEach(function(r){chkText('{'+r[1]+'|'+r[2]+'}',r[0])});
// 東京の となり
var nb=Object.keys(C.NBR).sort().join();if(nb!=='chiba,kanagawa,saitama,yamanashi')err.push('東京のとなり '+nb);
if(err.length){console.log('ERRORS\n'+err.join('\n'));process.exit(1)}console.log('CHIRI ALL OK');
