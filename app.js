(function(){
var APP_VERSION='v23',app=document.getElementById('app'),S={g:null,i:0,step:0,sel:[]};
function load(){try{return JSON.parse(localStorage.getItem('mathapp'))||{}}catch(e){return {}}}
function save(d){try{localStorage.setItem('mathapp',JSON.stringify(d))}catch(e){}}
var D=load();
if(!S.g&&D._last)S.g=D._last;
function prog(g){if(!D[g])D[g]={stars:0,done:{}};if(!D[g].manga)D[g].manga={};return D[g]}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
// 漢字レベル: 2年生プロフィール→小2までの漢字（小2の字に ふりがな）, 4年生→小4まで（小3・小4の字に ふりがな）
function lv(){return S.g==='g4'?4:2}
function T(s){
 var G=lv(),R=G===4?3:2;
 return esc(s).replace(/\{([^|}]+)\|([^}]+)\}/g,function(_,w,r){
  var mx=0;for(var i=0;i<w.length;i++){var c=w.charAt(i);if(/[\u4e00-\u9fff]/.test(c)){var k=KANJI_GRADE[c]||7;if(k>mx)mx=k}}
  if(mx>G)return r;
  if(mx>=R)return '<ruby>'+w+'<rt>'+r+'</rt></ruby>';
  return w;});
}
function el(h,study){app.innerHTML=h;setStudy(!!study)}
function btn(t,cls,fn){var b=document.createElement('button');b.className='btn '+(cls||'');b.innerHTML=T(t);b.onclick=fn;return b}
function mstars(p){var n=0;for(var k in p.manga)n+=p.manga[k];return n}

// ---- 恐竜のたまご ----
var DINO=[
 {img:'img/dino/s1.webp',name:'あかちゃん'},
 {img:'img/dino/s2.webp',name:'こども'},
 {img:'img/dino/s3.webp',name:'はしりや'},
 {img:'img/dino/s4.webp',name:'ティラノ'},
 {img:'img/dino/s5.webp',name:'{恐竜|きょうりゅう}キング'},
 {img:'img/dino/s6.webp',name:'ほのおキング'},
 {img:'img/dino/s7.webp',name:'そらのキング'},
 {img:'img/dino/s8.webp',name:'クリスタルキング'},
 {img:'img/dino/s9.webp',name:'ほしのキング'},
 {img:'img/dino/s10.webp',name:'でんせつの {恐竜|きょうりゅう}{神|がみ}'}
];
var DINO_N=10,DINO_EGG=100;
function eprog(){var p=prog(S.g);if(typeof p.eggs!=='number')p.eggs=0;if(typeof p.paid!=='number')p.paid=0;if(!p.pays)p.pays=[];if(!p.calc)p.calc={};if(!p.eigo)p.eigo={};return p}
var YEN_A=500,YEN_K=50;
function yenOf(n){n=n||0;return Math.round(YEN_A*Math.log(1+n/YEN_K))}
function yenGain(n){return yenOf(n)-yenOf((n||0)-1)}
function yenTxt(n){return yenOf(n)+'{円|えん}'}
function eggLab(n){return '🥚 × '+n+'（'+yenOf(n)+'{円|えん}）'}
function giveEgg(first){var p=eprog(),prev=p.eggs||0;if(first){p.eggs=prev+1;save(D)}var n=p.eggs||0;return {got:!!first,eggs:n,gain:first?yenGain(n):0,evolved:!!first&&n>0&&n%10===0&&n<=DINO_EGG,stage:Math.min(DINO_N,Math.floor(n/10))}}
function eggBarHtml(){var n=eprog().eggs||0,st=Math.min(DINO_N,Math.floor(n/10)),next=n>=DINO_EGG?null:(Math.floor(n/10)+1)*10,cr=n>=DINO_EGG?Math.floor((n-DINO_EGG)/10):0;
 var pct=n>=DINO_EGG?100:(next?Math.min(100,n/next*100):0);
 var lab=eggLab(n)+(n<DINO_EGG?'  / '+next:'')+(cr?'  ⭐'+cr:'');
 var face='<img class="eggf" src="'+(st>0?DINO[st-1].img:'img/dino/egg.webp')+'" alt="">';
 return '<div class="ebar">'+face+'<div class="ebar-r"><div class="ebar-l">'+T(lab)+'</div><div class="ebar-t"><div class="ebar-f" style="width:'+pct+'%"></div></div></div></div>'}
function eggChip(){var n=S.g?eprog().eggs||0:0;return '<span class="echip">'+T('🥚 '+n+'（'+yenOf(n)+'{円|えん}）')+'</span>'}
function eggPop(ev){var b=document.getElementById('eggbox');if(!b)return;var g=typeof ev.gain==='number'?ev.gain:yenGain(ev.eggs);
 b.innerHTML='<div class="epop"><img src="img/dino/egg.webp" alt=""><span>'+T('+1 🥚  +'+g+'{円|えん}')+'</span></div>'+eggBarHtml()}
function showEvolve(ev,back){var d=DINO[ev.stage-1];
 el('<div class="evo"><p class="evo-k">'+T('しんかした！')+'</p><img src="'+d.img+'" alt=""><h1>'+T(d.name)+'</h1><p>'+T('たまごを '+ev.eggs+'こ（'+yenTxt(ev.eggs)+'）あつめたよ')+'</p><div id="n"></div></div>');
 document.getElementById('n').appendChild(btn('うれしい！','big',back))}
function zukan(){var n=eprog().eggs||0,st=Math.min(DINO_N,Math.floor(n/10)),h='<h1>'+T('{恐竜|きょうりゅう}ずかん')+'</h1>'+eggBarHtml()+'<div class="zukan">',i;
 for(i=0;i<DINO_N;i++){var open=i<st;h+='<div class="zk '+(open?'on':'off')+'"><img src="'+DINO[i].img+'" alt=""><p>'+(open?T(DINO[i].name):'？？？')+'</p><p class="zkneed">'+T('たまご '+(i+1)*10+'こ（'+yenTxt((i+1)*10)+'）')+'</p></div>'}
 h+='</div>';if(n>=DINO_EGG)h+='<p style="text-align:center">'+T('{恐竜|きょうりゅう}{神|がみ} ⭐'+Math.floor((n-DINO_EGG)/10))+'</p>';
 el(h);app.appendChild(btn('← もどる','',home))}


// ---- 計算（筆算）----
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function calcMake(kind){var a,b,ans,op,key,lv=curLv('calc'),g4=S.g==='g4';
 if(kind==='add'){
  if(lv<=1){if(g4){a=rnd(11,40);b=rnd(11,40)}else{a=rnd(6,20);b=rnd(2,9)}}
  else if(lv===2){if(g4){a=rnd(50,399);b=rnd(20,399)}else{a=rnd(14,99);b=Math.random()<0.4?rnd(2,9):rnd(11,99)}}
  else{if(g4){a=rnd(100,899);b=rnd(20,899)}else{a=rnd(40,99);b=rnd(20,99)}}
  ans=a+b;op='＋';key=a+'+'+b}
 else if(kind==='sub'){
  if(lv<=1){if(g4){a=rnd(20,60);b=rnd(2,19)}else{a=rnd(10,20);b=rnd(1,8)};if(b>=a)b=Math.max(1,a-1)}
  else if(lv===2){if(g4){a=rnd(80,499);b=rnd(20,a-10)}else{a=rnd(20,99);b=rnd(2,a-2)}}
  else{if(g4){a=rnd(200,999);b=rnd(20,a-10)}else{a=rnd(40,99);b=rnd(11,a-2)}}
  ans=a-b;op='−';key=a+'-'+b}
 else if(kind==='mul'){
  if(lv<=1){a=rnd(2,6);b=rnd(2,6)}
  else if(lv===2){if(g4){a=rnd(12,99);b=rnd(2,9)}else{a=rnd(2,9);b=rnd(2,9)}}
  else{if(g4){a=rnd(11,29);b=rnd(11,19)}else{a=rnd(6,9);b=rnd(6,9)}}
  ans=a*b;op='×';key=a+'×'+b}
 else{
  if(lv<=1){b=rnd(2,5);ans=rnd(2,6);a=b*ans}
  else if(lv===2){b=rnd(2,9);ans=g4?rnd(6,20):rnd(2,9);a=b*ans}
  else{b=rnd(2,9);ans=g4?rnd(11,99):rnd(2,9);a=b*ans}
  op='÷';key=a+'÷'+b}
 return {a:a,b:b,op:op,ans:ans,key:key,kind:kind}}
function calcNew(kind){var p=eprog(),q,i=0;do{q=calcMake(kind);i++}while(p.calc[q.key]&&i<50);return q}
function calcHome(){osuCancel();el('<div class="top">'+eggChip()+'</div><h1>'+T('✏️ {計算|けいさん}（{筆算|ひっさん}）')+'</h1><p style="text-align:center">'+T('{式|しき}を {書|か}いて こたえよう。はじめて できた {式|しき}だけ 🥚が もらえるよ')+'</p><div id="l"></div>');
 var l=document.getElementById('l'),kinds=[['add','たし{算|ざん}'],['sub','ひき{算|ざん}'],['mul','かけ{算|ざん}']];
 if(S.g==='g4')kinds.push(['div','わり{算|ざん}']);
 kinds.forEach(function(x){l.appendChild(btn(x[1],'big',function(){S.ck=x[0];S.cq=calcNew(x[0]);calcPlay()}))});
 app.appendChild(btn('← もどる','',home))}
function calcPlay(){var q=S.cq;S.cmiss=0;
 el('<div class="top">'+eggChip()+'</div><h1>'+T('{計算|けいさん}')+'</h1><div class="cfig"><div class="cnums"><div class="crow">&nbsp;'+q.a+'</div><div class="crow"><span class="cop">'+q.op+'</span> '+q.b+'</div></div><div class="cbar"></div></div><div class="step">'+T('{筆算|ひっさん}して、{答|こた}えを {入|い}れよう')+'</div><div id="c"></div><div class="msg" id="m"></div>',1);
 var c=document.getElementById('c'),m=document.getElementById('m');
 pad(c);
 var d=document.createElement('div');d.style.textAlign='center';d.innerHTML='<input id="a" type="text" inputmode="decimal" autocomplete="off">';c.appendChild(d);
 c.appendChild(btn('{答|こた}え{合|あ}わせ','big',function(){
  var raw=document.getElementById('a').value.replace(/[０-９．]/g,function(s){return String.fromCharCode(s.charCodeAt(0)-65248)}).replace(/\s/g,''),v=parseFloat(raw);
  if(Math.abs(v-q.ans)<1e-9){var p=eprog(),first=!p.calc[q.key];if(first)p.calc[q.key]=1;logDone('calc',q.key,S.cmiss||0,'ans',retryOpts());var ev=giveEgg(first);S.retried=0;
   function win(){el('<h1 class="done">'+T('{正解|せいかい}！ 🎉')+'</h1><p style="text-align:center;font-size:40px">'+q.a+' '+q.op+' '+q.b+' = '+q.ans+'</p><div id="eggbox"></div><div id="n"></div>');
    var n=document.getElementById('n');afterWin(n,function(n){n.appendChild(btn('つぎの {問題|もんだい}','big',function(){S.cq=calcNew(S.ck);calcPlay()}));n.appendChild(btn('{計算|けいさん}に もどる','',calcHome));n.appendChild(btn('← はじめに もどる','',home))});if(ev.got)eggPop(ev);else if(!osuActive()){var note=document.createElement('p');note.style.textAlign='center';note.innerHTML=T('この {式|しき}は すでに 🥚を もらっているよ');n.insertBefore(note,n.firstChild)}}
   if(ev.evolved)showEvolve(ev,win);else win();
  }else{S.cmiss=(S.cmiss||0)+1;logAns('calc',q.key,0,'ans');
   if(S.cmiss>=3){noteLv('calc',0,q.key);
    el('<div class="worked"><p>'+T('いっしょに みてみよう。また あとで やってみよう')+'</p><p class="wa">'+q.a+' '+q.op+' '+q.b+' = '+q.ans+'</p></div><div id="n"></div>',1);
    var n=document.getElementById('n');
    n.appendChild(btn('もういっかい','big',function(){logAns('calc',q.key,0,'retry');S.retried=1;calcPlay()}));
    n.appendChild(btn('つぎの やさしい {問題|もんだい}','',function(){S.retried=0;if(osuActive()){osuAdvance();return}S.forceEasy=1;S.cq=calcNew(S.ck);calcPlay()}));n.appendChild(btn('{計算|けいさん}に もどる','',calcHome));return}
   m.innerHTML=T('だいじょうぶ。{筆算|ひっさん}を もういちど やってみよう')}}));
 app.appendChild(btn('← もどる','',calcHome))}

// ---- おこづかい（おうちの人）----
function holdGate(el,fn){var t=null,on=false;
 function start(e){e.preventDefault();if(on)return;on=true;el.className=(el.className||'')+' holding';
  t=setTimeout(function(){t=null;on=false;el.className=el.className.replace(' holding','');fn()},3000)}
 function end(){if(!on)return;on=false;if(t){clearTimeout(t);t=null;el.className=el.className.replace(' holding','')}}
 el.addEventListener('contextmenu',function(e){e.preventDefault()},false);
 if(window.PointerEvent){el.addEventListener('pointerdown',start,false);el.addEventListener('pointerup',end,false);el.addEventListener('pointercancel',end,false);el.addEventListener('pointerleave',end,false)}
 else{el.addEventListener('touchstart',start,false);el.addEventListener('touchend',end,false);el.addEventListener('touchcancel',end,false);el.addEventListener('mousedown',start,false);el.addEventListener('mouseup',end,false);el.addEventListener('mouseleave',end,false)}}
function yenTable(){var ns=[10,50,100,200],h='<table class="yentab">',i;
 for(i=0;i<ns.length;i++)h+='<tr><td>'+T('たまご '+ns[i]+'こ')+'</td><td>'+T(yenOf(ns[i])+'{円|えん}')+'</td></tr>';
 return h+'</table>'}

// ---- 正答きろく（端末の中だけ。外には 送らない）----
var LOG_CAP=3000;
var LOG_SEC=['bunsho','calc','geo','manga','kuku','eigo-name','eigo-snd','eigo-match','eigo-cvc','eigo-sp','eigo-vow','kotoba-kumi','kotoba-dare','kotoba-jun','chiri-tama','chiri-ken'];
var LOG_SEC_LAB={bunsho:'{文章|ぶんしょう}{題|だい}',calc:'{計算|けいさん}',geo:'{図形|ずけい}',manga:'まんが',kuku:'{九九|くく}','eigo-name':'えいご・なまえ','eigo-snd':'えいご・おと','eigo-match':'えいご・おおもじ','eigo-cvc':'えいご・つなげる','eigo-sp':'えいご・つづり','eigo-vow':'えいご・ぼいん','kotoba-kumi':'ことば・くみたて','kotoba-dare':'ことば・だれ','kotoba-jun':'ことば・じゅんばん','chiri-tama':'ちり・たま','chiri-ken':'ちり・とどうふけん'};
var LOG_STEP_LAB={ask:'① {何|なに}を きかれている',need:'② {使|つか}う {数|かず}',op:'③ {式|しき}',ans:'④ {答|こた}え',num:'{数|かず}を {入|い}れる',choice:'{選|えら}ぶ',pic:'えを {選|えら}ぶ',tile:'タイル',count:'{音|おと}の {数|かず}'};
function pad2(n){return n<10?'0'+n:''+n}
function ymd(d){d=d||new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
function hm(d){d=d||new Date();return pad2(d.getHours())+':'+pad2(d.getMinutes())}
function ymdCompact(d){d=d||new Date();return ''+d.getFullYear()+pad2(d.getMonth()+1)+pad2(d.getDate())}
var IDLE_MS=120000,NAG2_MS=15*60000,TX={on:false,last:0,touch:0,timer:null,paused:false,saved:0};
function tDefault(g){return (g||S.g)==='g4'?40:20}
function tprog(g){g=g||S.g;if(!g)return {tlim:20,tms:0,tday:ymd(),tnag:0,tdays:{}};
 var p=prog(g),today=ymd(),k,keys=[],i;
 if(typeof p.tlim!=='number'||p.tlim<1||p.tlim>180)p.tlim=tDefault(g);
 if(!p.tdays)p.tdays={};
 if(p.tday!==today){
  if(p.tday&&typeof p.tms==='number'&&p.tms>0)p.tdays[p.tday]=Math.round(p.tms/60000);
  for(k in p.tdays)if(p.tdays.hasOwnProperty(k))keys.push(k);
  keys.sort();while(keys.length>30)delete p.tdays[keys.shift()];
  p.tday=today;p.tms=0;p.tnag=0;save(D)}
 if(typeof p.tms!=='number')p.tms=0;if(typeof p.tnag!=='number')p.tnag=0;
 return p}
function tMin(g){return Math.floor((tprog(g).tms||0)/60000)}
function setTlim(n,g){g=g||S.g;if(!g)return 0;n=parseInt(n,10);if(!n||n<1)n=1;if(n>180)n=180;tprog(g).tlim=n;save(D);return n}
function studyTouch(){TX.touch=Date.now()}
function studyFlush(force){
 if(!TX.on||TX.paused||!S.g)return;
 if(document.visibilityState&&document.visibilityState!=='visible'){TX.last=0;return}
 var now=Date.now();if(!TX.last){TX.last=now;return}if(!TX.touch)TX.touch=TX.last;
 var end=now,idleAt=TX.touch+IDLE_MS;if(end>idleAt)end=idleAt;
 var dt=end-TX.last;TX.last=now;
 if(dt>0){tprog().tms+=dt;if(force||!TX.saved||now-TX.saved>15000){save(D);TX.saved=now}}}
function setStudy(on){
 if(TX.on)studyFlush(true);
 TX.on=!!on&&!!S.g;TX.paused=false;TX.last=TX.on?Date.now():0;
 if(TX.on){if(!TX.touch)TX.touch=Date.now();maybeNag()}}
function maybeNag(){
 if(!S.g||!TX.on||TX.paused||document.getElementById('breakov'))return;
 if(document.visibilityState&&document.visibilityState!=='visible')return;
 var p=tprog(),lim=p.tlim*60000;
 if(p.tms<lim)return;
 if((p.tnag||0)>=2)return;
 if((p.tnag||0)===1&&p.tms<lim+NAG2_MS)return;
 showBreak()}
function dinoSrc(){var n=S.g?(eprog().eggs||0):0,st=Math.min(DINO_N,Math.floor(n/10));return st>0?DINO[st-1].img:'img/dino/egg.webp'}
function showBreak(){
 if(document.getElementById('breakov'))return;
 var p=tprog();p.tnag=(p.tnag||0)+1;save(D);TX.paused=true;TX.last=0;
 var ov=document.createElement('div');ov.id='breakov';
 ov.innerHTML='<div class="breakbox"><img src="'+dinoSrc()+'" alt=""><h1>'+T('{今日|きょう}は よく がんばったね！')+'</h1><p>'+T('ひと{休|やす}み しよう')+'</p><p class="breakmin">'+T('{今日|きょう}  '+tMin()+'{分|ふん} べんきょうしたよ')+'</p><div id="breakbtn"></div></div>';
 document.body.appendChild(ov);
 document.getElementById('breakbtn').appendChild(btn('もうすこし やる','big',hideBreak))}
function hideBreak(){
 var ov=document.getElementById('breakov');if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
 TX.paused=false;TX.last=Date.now();studyTouch()}
function timeChipHtml(){if(!S.g)return '';var p=tprog(),m=tMin(),over=m>=p.tlim;
 return '<p class="tchip'+(over?' over':'')+'">'+T('{今日|きょう} '+m+'{分|ふん} / '+p.tlim+'{分|ふん}')+'</p>'}
function tDaysLines(g){var p=tprog(g),days={},k,keys=[],i,out=[];
 for(k in (p.tdays||{}))if(p.tdays.hasOwnProperty(k))days[k]=p.tdays[k];
 days[p.tday||ymd()]=tMin(g);
 for(k in days)if(days.hasOwnProperty(k))keys.push(k);
 keys.sort();if(keys.length>14)keys=keys.slice(keys.length-14);
 for(i=0;i<keys.length;i++)out.push('    '+keys[i]+'  '+days[keys[i]]+'分');
 return out}
function studyInit(){
 function touch(){studyTouch()}
 document.addEventListener('touchstart',touch,false);
 document.addEventListener('pointerdown',touch,false);
 document.addEventListener('mousedown',touch,false);
 document.addEventListener('keydown',touch,false);
 document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='visible'){if(TX.on&&!TX.paused)TX.last=Date.now();maybeNag()}
  else{studyFlush(true);TX.last=0}},false);
 window.addEventListener('pagehide',function(){studyFlush(true);TX.last=0},false);
 window.addEventListener('pageshow',function(){if(TX.on&&!TX.paused)TX.last=Date.now()},false);
 if(!TX.timer)TX.timer=setInterval(function(){if(TX.on&&!TX.paused){studyFlush();maybeNag()}},1000)}
function paintParentTime(){var box=document.getElementById('ptime'),gs=['g2','g4'],i,h,p;
 if(!box)return;
 h='<div class="logsec"><p><b>'+T('{今日|きょう}の べんきょう {時間|じかん}')+'</b></p>';
 for(i=0;i<gs.length;i++){p=tprog(gs[i]);h+='<p>'+T(gradeLab(gs[i])+'： '+tMin(gs[i])+'{分|ふん} / '+p.tlim+'{分|ふん}')+'</p>'}
 if(S.g){p=tprog(S.g);h+='<p>'+T(gradeLab(S.g)+'の {上限|じょうげん}（{分|ふん}）')+'</p><div style="text-align:center"><input id="tlim" type="text" inputmode="numeric" autocomplete="off" value="'+p.tlim+'"></div><div id="tlimbtns"></div>'}
 h+='</div>';box.innerHTML=h;
 if(S.g)document.getElementById('tlimbtns').appendChild(btn('この {上限|じょうげん}に する','',function(){
  var raw=(document.getElementById('tlim').value||'').replace(/[０-９]/g,function(ch){return String.fromCharCode(ch.charCodeAt(0)-65248)}).replace(/[^0-9]/g,''),n=setTlim(raw),m=document.getElementById('m');
  paintParentTime();if(m)m.innerHTML=T(gradeLab(S.g)+'の {上限|じょうげん}を '+n+'{分|ふん}に したよ')}))}

function logsOf(g){var p=prog(g||S.g);if(!p.logs)p.logs=[];return p.logs}
function logAns(sec,id,ok,step,extra){if(!S.g)return;var rec={t:Date.now(),d:ymd(),hm:hm(),sec:sec,id:String(id),ok:ok?1:0,st:step||''};
 var lv=0;try{lv=curLv(sec)}catch(e){lv=0}if(lv)rec.lv=lv;
 if(extra){if(extra.done)rec.done=1;if(extra.first)rec.first=1;else if(extra.done)rec.first=0;if(typeof extra.miss==='number')rec.miss=extra.miss;if(extra.lv!=null)rec.lv=extra.lv;if(extra.stg)rec.stg=extra.stg}
 var a=logsOf(S.g);a.push(rec);while(a.length>LOG_CAP)a.shift();save(D);return rec}
function logDone(sec,id,miss,step,extra){extra=extra||{};var first=extra.first!=null?!!extra.first:(miss||0)===0;
 var rec=logAns(sec,id,1,step||'ans',{done:1,first:first,miss:miss||0,stg:extra.stg});if(!extra.noLv)try{noteLv(sec,first,id)}catch(e){}
 if(String(sec).indexOf('eigo')===0)try{eigoMarkDone()}catch(e){}return rec}
function retryOpts(){return (S.retried||(typeof EG!=='undefined'&&EG.retried))?{first:false,noLv:1}:{}}
function logPct(ok,n){return n?Math.round(ok/n*100):0}
function logStats(g){var rows=logsOf(g),i,r,by={},days={},steps={ask:0,need:0,op:0,ans:0},weak={},dayList=[],dt,k,w,doneN=0,doneOk=0;
 for(i=6;i>=0;i--){dt=new Date();dt.setDate(dt.getDate()-i);k=ymd(dt);dayList.push(k);days[k]={n:0,ok:0}}
 LOG_SEC.forEach(function(s){by[s]={n:0,ok:0,miss:0}});
 for(i=0;i<rows.length;i++){r=rows[i];
  if(!by[r.sec])by[r.sec]={n:0,ok:0,miss:0};
  if(r.ok===0){by[r.sec].miss++;if(r.sec==='bunsho'&&steps[r.st]!==undefined)steps[r.st]++;k=r.sec+'\t'+r.id;if(!weak[k])weak[k]={sec:r.sec,id:r.id,miss:0,n:0,ok:0};weak[k].miss++}
  if(r.done){by[r.sec].n++;doneN++;if(r.first){by[r.sec].ok++;doneOk++}if(days[r.d]){days[r.d].n++;if(r.first)days[r.d].ok++}k=r.sec+'\t'+r.id;if(!weak[k])weak[k]={sec:r.sec,id:r.id,miss:0,n:0,ok:0};weak[k].n++;if(r.first)weak[k].ok++}
 }
 w=[];for(k in weak)if(weak.hasOwnProperty(k)&&weak[k].miss)w.push(weak[k]);
 w.sort(function(a,b){return b.miss-a.miss||a.n-b.n});
 return {rows:rows,by:by,days:days,dayList:dayList,steps:steps,weak:w.slice(0,10),doneN:doneN,doneOk:doneOk}}
function gradeLab(g){return g==='g4'?'4年生':'2年生'}
function logText(opt){opt=opt||{};var all=!!opt.all,lim=all?0:(opt.limit||300),out=[],gs=['g2','g4'],gi,g,st,sec,d,pc,i,rows,flat=[],r;
 out.push('かんがえる教室 きろく v23');
 out.push('出力: '+ymd()+' '+hm()+'（端末の時計）');
 out.push('※この記録は iPad の中だけにあります。外部サーバーには送っていません。');
 out.push('');
 for(gi=0;gi<gs.length;gi++){g=gs[gi];st=logStats(g);
  out.push('--- '+gradeLab(g)+' ---');
  out.push('学習時間 上限 '+tprog(g).tlim+'分 / 今日 '+tMin(g)+'分');
  out.push('  日別の学習時間:');
  out=out.concat(tDaysLines(g));
  out.push('  レベル: 文章題'+curLvFor(g,'bunsho')+'  図形'+curLvFor(g,'geo')+'  計算'+curLvFor(g,'calc')+'  英語'+curLvFor(g,'eigo'));
  out.push('  つづりの 段階: '+spStageLab(spStageOf(g)).replace(/\{([^|}]+)\|[^}]+\}/g,'$1')+'（'+spStageOf(g)+'）');
  if(g==='g2')out.push('  きょうの 英語: '+eigoTodayOf(g)+' / '+EIGO_DAY_MAX+'もん');
  if(!st.doneN&&!st.rows.length){out.push('まだ きろくが ありません。');out.push('');continue}
  out.push('完了 '+st.doneN+'問 / 初回正解 '+st.doneOk+'問（初回正答率 '+logPct(st.doneOk,st.doneN)+'%） / 記録 '+st.rows.length+'件');
  for(i=0;i<LOG_SEC.length;i++){sec=LOG_SEC[i];if(!st.by[sec]||(!st.by[sec].n&&!st.by[sec].miss))continue;
   out.push('  '+(LOG_SEC_LAB[sec]||sec).replace(/\{([^|}]+)\|([^}]+)\}/g,'$1')+': 完了'+st.by[sec].n+' 初回'+st.by[sec].ok+'（'+logPct(st.by[sec].ok,st.by[sec].n)+'%） まちがい'+st.by[sec].miss)}
  if(st.by.bunsho && (st.steps.ask+st.steps.need+st.steps.op+st.steps.ans)){
   out.push('  文章題の まちがいステップ: ①'+st.steps.ask+'  ②'+st.steps.need+'  ③'+st.steps.op+'  ④'+st.steps.ans)}
  out.push('  直近7日:');
  for(i=0;i<st.dayList.length;i++){d=st.dayList[i];pc=logPct(st.days[d].ok,st.days[d].n);out.push('    '+d+'  '+st.days[d].n+'問  初回'+pc+'%')}
  if(st.weak.length){out.push('  まちがいの 多い問題:');for(i=0;i<st.weak.length;i++)out.push('    '+(LOG_SEC_LAB[st.weak[i].sec]||st.weak[i].sec).replace(/\{([^|}]+)\|([^}]+)\}/g,'$1')+' '+st.weak[i].id+'  まちがい'+st.weak[i].miss+(st.weak[i].n?'  完了'+st.weak[i].n:''))}
  out.push('')}
 out.push('--- TSV ---');
 out.push(['grade','date','time','section','id','ok','first','miss','step','done','level','stage'].join('\t'));
 for(gi=0;gi<gs.length;gi++){rows=logsOf(gs[gi]);for(i=0;i<rows.length;i++){r=rows[i];flat.push({g:gs[gi],r:r})}}
 flat.sort(function(a,b){return (a.r.t||0)-(b.r.t||0)});
 if(lim&&flat.length>lim)flat=flat.slice(flat.length-lim);
 for(i=0;i<flat.length;i++){r=flat[i].r;out.push([flat[i].g,r.d||'',r.hm||'',r.sec||'',r.id||'',r.ok?1:0,r.done?(r.first?1:0):'',r.done?(r.miss||0):'',r.st||'',r.done?1:'',r.lv||'',r.stg||''].join('\t'))}
 return out.join('\n')}
function makeLogFile(){var text=logText({all:1}),name='sansu-log-'+ymdCompact()+'.txt',file=null;
 try{file=new File([text],name,{type:'text/plain'})}catch(e){file=null}
 return {text:text,name:name,file:file}}
function copyLog(){var text=logText({limit:300}),m=document.getElementById('m');
 function ok(){if(m)m.innerHTML=T('コピーしたよ。チャットに 貼ってね')}
 function showTA(){var box=document.getElementById('logta');if(!box){box=document.createElement('textarea');box.id='logta';box.className='logta';box.setAttribute('readonly','readonly');var n=document.getElementById('logbtns')||document.getElementById('pbody');n.appendChild(box)}box.value=text;box.style.display='block';box.focus();box.select();if(m)m.innerHTML=T('テキストを {長|なが}おしして コピーしてね')}
 function exec(){var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','readonly');ta.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(ta);ta.focus();ta.select();try{ta.setSelectionRange(0,text.length)}catch(e){}var r=false;try{r=document.execCommand('copy')}catch(e){}document.body.removeChild(ta);return r}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(ok).catch(function(){if(exec())ok();else showTA()});return}
 if(exec())ok();else showTA()}
function shareLog(){var pack=makeLogFile(),text=pack.text,name=pack.name,file=pack.file,m=document.getElementById('m');
 function msg(s){if(m)m.innerHTML=T(s)}
 function fallDownload(){try{var blob=new Blob([text],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.style.display='none';document.body.appendChild(a);a.click();setTimeout(function(){try{URL.revokeObjectURL(a.href);document.body.removeChild(a)}catch(e){}},1000);msg('ファイルを 保存できるよ。だめなら「{記録|きろく}を コピー」してね')}catch(e){copyLog()}}
 function fallShareText(){if(navigator.share){navigator.share({title:'かんがえる教室 きろく',text:text}).then(function(){msg('共有シートを 開きました')}).catch(function(){fallDownload()});return}fallDownload()}
 if(file&&navigator.share&&navigator.canShare){try{if(navigator.canShare({files:[file]})){navigator.share({files:[file],title:'かんがえる教室 きろく'}).then(function(){msg('AirDrop や 共有から 送れます')}).catch(function(){fallShareText()});return}}catch(e){}}
 fallShareText()}

function allowance(){parentHome('money')}
function parentHome(tab){S.ptab=tab||S.ptab||'money';
 el('<h1>'+T('おうちの{人|ひと}')+'</h1><div class="chips" id="who2"></div><div class="chips" id="ptabs"></div><div id="ptime"></div><div id="pbody"></div><div class="msg" id="m"></div>');
 var w=document.getElementById('who2');
 [['g2','2{年生|ねんせい}'],['g4','4{年生|ねんせい}']].forEach(function(x){w.appendChild(btn(x[1],S.g===x[0]?'sel':'',function(){S.g=x[0];D._last=x[0];save(D);parentHome(S.ptab)}))});
 var tabs=document.getElementById('ptabs');
 tabs.appendChild(btn('💴 おこづかい',S.ptab==='money'?'sel':'',function(){parentHome('money')}));
 tabs.appendChild(btn('📊 きろく',S.ptab==='log'?'sel':'',function(){parentHome('log')}));
 tabs.appendChild(btn('🗣️ ことばの コツ',S.ptab==='tips'?'sel':'',function(){parentHome('tips')}));
 paintParentTime();
 if(S.ptab==='log')parentLog();else if(S.ptab==='tips')document.getElementById('pbody').innerHTML=ktTipsHtml();else parentMoney();
 app.appendChild(btn('← もどる','',home))}
function parentMoney(){var p=eprog(),n=p.eggs||0,yen=yenOf(n),paid=p.paid||0,left=Math.max(0,yen-paid),c=document.getElementById('pbody');
 c.innerHTML=eggBarHtml()+'<div class="allow"><p>'+T('たまご '+n+'こ ＝ ')+'<b>'+T(yen+'{円|えん}')+'</b></p><p>'+T('わたした {分|ぶん}：')+'<b>'+T(paid+'{円|えん}')+'</b></p><p class="left">'+T('まだ わたしていない {分|ぶん}：')+'<b>'+T(left+'{円|えん}')+'</b></p><p class="holdhint">'+T('たまごの {数|かず}は へりません')+'</p><p class="holdhint">'+T('たまごが ふえるほど 1こあたりの {金額|きんがく}は へっていきます')+'</p>'+yenTable()+'</div><p style="text-align:center">'+T('{今|いま} {渡|わた}した {金額|きんがく}')+'</p><div class="chips" id="l"></div><div id="c"></div>';
 var l=document.getElementById('l'),cc=document.getElementById('c'),m=document.getElementById('m');
 [100,200,500,1000].forEach(function(v){l.appendChild(btn(v+'{円|えん} {渡|わた}した','',function(){payYen(v)}))});
 var d=document.createElement('div');d.style.textAlign='center';d.innerHTML='<input id="pay" type="text" inputmode="numeric" autocomplete="off" placeholder="円">';cc.appendChild(d);
 cc.appendChild(btn('この {金額|きんがく}を {渡|わた}した','big',function(){var v=parseInt((document.getElementById('pay').value||'').replace(/[０-９]/g,function(s){return String.fromCharCode(s.charCodeAt(0)-65248)}).replace(/[^0-9]/g,''),10);if(!v||v<=0){if(m)m.innerHTML=T('{金額|きんがく}を {入|い}れてね');return}payYen(v)}));
 if((p.pays||[]).length)cc.appendChild(btn('いちばん {最後|さいご}の {渡|わた}しを 取り消す','',function(){var last=p.pays.pop();if(last){p.paid=Math.max(0,(p.paid||0)-last);save(D)}parentHome('money')}))}
function parentLog(){var st=logStats(S.g),c=document.getElementById('pbody'),h='',i,sec,d,pc,cls,lab,worst,mx,sk;
 h+='<p class="holdhint">'+T('{記録|きろく}は この iPad の {中|なか}だけ。外には おくられません。きょうから 記録されます')+'</p>';
 h+=levelBlockHtml(S.g);
 h+='<div class="logsec"><p><b>'+T('{綴|つづ}りの だんかい')+'</b>　<span class="lvchip">'+T(spStageLab(spStageOf(S.g)))+'</span></p></div>';
 h+='<div class="logsec"><p><b>'+T('初回の {正答率|せいとうりつ}')+'</b>　'+T('完了 '+st.doneN+'問 / 初回 '+st.doneOk+'問（'+logPct(st.doneOk,st.doneN)+'%）')+'</p>';
 if(!st.doneN&&!st.rows.length)h+='<p>'+T('まだ きろくが ありません')+'</p>';
 for(i=0;i<LOG_SEC.length;i++){sec=LOG_SEC[i];if(!st.by[sec]||(!st.by[sec].n&&!st.by[sec].miss))continue;
  pc=logPct(st.by[sec].ok,st.by[sec].n);cls=pc>=80?'hi':(pc>=50?'mid':'low');
  h+='<div class="logrow"><span class="loglab">'+T(LOG_SEC_LAB[sec]||sec)+'</span><div class="lbar-t"><div class="lbar-f '+cls+'" style="width:'+(st.by[sec].n?pc:0)+'%"></div></div><span class="logn">'+st.by[sec].n+T('{問|もん} ')+pc+'%　'+T('まちがい')+st.by[sec].miss+'</span></div>'}
 h+='</div>';
 h+='<div class="logsec"><p><b>'+T('{最近|さいきん} 7{日|にち}')+'</b></p>';
 for(i=0;i<st.dayList.length;i++){d=st.dayList[i];pc=logPct(st.days[d].ok,st.days[d].n);cls=pc>=80?'hi':(pc>=50?'mid':'low');
  h+='<div class="logrow"><span class="loglab">'+d.slice(5)+'</span><div class="lbar-t"><div class="lbar-f '+cls+'" style="width:'+(st.days[d].n?Math.max(pc,6):0)+'%"></div></div><span class="logn">'+st.days[d].n+T('{問|もん} ')+pc+'%</span></div>'}
 h+='</div>';
 if(st.by.bunsho && (st.steps.ask+st.steps.need+st.steps.op+st.steps.ans)){
  worst='ask';mx=-1;['ask','need','op','ans'].forEach(function(sk){if(st.steps[sk]>mx){mx=st.steps[sk];worst=sk}});
  h+='<div class="logsec"><p><b>'+T('{文章|ぶんしょう}{題|だい}で まちがいやすい ステップ')+'</b></p>';
  h+='<p>'+T('いちばん 多いのは '+(LOG_STEP_LAB[worst]||worst)+'（'+mx+'かい）')+'</p>';
  h+='<p>'+T('① '+st.steps.ask+'　② '+st.steps.need+'　③ '+st.steps.op+'　④ '+st.steps.ans)+'</p></div>'}
 if(st.weak.length){h+='<div class="logsec"><p><b>'+T('まちがいの {多|おお}い {問題|もんだい}（10）')+'</b></p>';
  for(i=0;i<st.weak.length;i++){lab=T(LOG_SEC_LAB[st.weak[i].sec]||st.weak[i].sec)+' '+st.weak[i].id;
   h+='<p class="weak">'+lab+'　'+T('まちがい')+st.weak[i].miss+(st.weak[i].n?' / '+T('完了')+st.weak[i].n:'')+'</p>'}
  h+='</div>'}
 h+='<p class="holdhint">'+T('私（アシスタント）に {見|み}せて {分析|ぶんせき}して ほしいときは、下の ボタンで {記録|きろく}を 送るか コピーして、チャットに 貼ってね')+'</p>';
 h+='<div id="logbtns"></div>';
 c.innerHTML=h;
 var b=document.getElementById('logbtns');
 b.appendChild(btn('📤 {記録|きろく}を {送|おく}る（AirDrop）','big',shareLog));
 b.appendChild(btn('📋 {記録|きろく}を コピー','',copyLog));
}

function payYen(v){var p=eprog();p.paid=(p.paid||0)+v;if(!p.pays)p.pays=[];p.pays.push(v);save(D);parentHome('money')}

// ---- 九九のうた ----
var KU={dan:2,mode:'up',slow:false,idx:-1,aud:null,order:[],playing:false};
function kukuStop(){KU.playing=false;if(KU.aud){try{KU.aud.onended=null;KU.aud.pause();KU.aud.removeAttribute('src');KU.aud.load()}catch(e){}}KU.aud=null}
function kukuOrder(){var o=[],i,j,t;if(KU.mode==='down')for(i=9;i>=1;i--)o.push(i);else{for(i=1;i<=9;i++)o.push(i);if(KU.mode==='mix'){for(i=8;i>0;i--){j=Math.floor(Math.random()*(i+1));t=o[i];o[i]=o[j];o[j]=t}}}return o}
function kukuHome(){osuCancel();kukuStop();el('<div class="top">'+eggChip()+'</div><h1>'+T('🎵 {九九|くく}の {歌|うた}')+'</h1><p style="text-align:center">'+T('{聞|き}きたい {段|だん}を えらんでね')+'</p><div class="chips" id="l"></div>');
 var l=document.getElementById('l'),d;for(d=1;d<=9;d++)(function(dd){l.appendChild(btn(dd+'の {段|だん}','big',function(){KU.dan=dd;KU.mode='up';kukuDan()}))})(d);
 app.appendChild(btn('← もどる','',function(){kukuStop();home()}))}
function kukuLine(n){return KUKU[KU.dan][n-1]}
function kukuPaint(){var cur=document.getElementById('kucur'),list=document.getElementById('kulist');if(!cur)return;
 var on=KU.playing&&KU.idx>=0?KU.order[KU.idx]:0,L,i,h='';
 if(KU.playing&&KU.idx<0)cur.innerHTML='<div class="kread">'+T(KU.dan+'の {段|だん}')+'</div>';
 else if(on){L=kukuLine(on);cur.innerHTML='<div class="kread">'+L.read+'</div><div class="keq">'+L.a+' × '+L.b+' = '+L.ans+'</div>'}
 else cur.innerHTML='<div class="khint">'+T('▶︎ {聞|き}く を おしてね')+'</div>';
 for(i=1;i<=9;i++){L=kukuLine(i);h+='<div class="krow'+(i===on?' on':'')+'"><span class="kr">'+L.read+'</span><span class="ke">'+L.a+'×'+L.b+'='+L.ans+'</span></div>'}
 list.innerHTML=h}
function kukuBtns(){var c=document.getElementById('kuctrl');if(!c)return;c.innerHTML='';
 c.appendChild(btn(KU.playing?'⏹ とめる':'▶︎ きく','big',function(){if(KU.playing){kukuStop();kukuPaint();kukuBtns()}else kukuGo()}));
 var row=document.createElement('div');row.className='chips';c.appendChild(row);
 row.appendChild(btn('もういちど','',function(){kukuStop();kukuGo()}));
 row.appendChild(btn(KU.slow?'🐢 ゆっくり':'🐇 ふつう','sel',function(){KU.slow=!KU.slow;if(KU.aud)KU.aud.playbackRate=KU.slow?0.75:1;kukuBtns()}));
 var row2=document.createElement('div');row2.className='chips';c.appendChild(row2);
 [['up','{上|のぼ}り'],['down','{下|くだ}り'],['mix','バラバラ']].forEach(function(x){row2.appendChild(btn(x[1],KU.mode===x[0]?'sel':'',function(){var run=KU.playing;kukuStop();KU.mode=x[0];kukuPaint();kukuBtns();if(run)kukuGo()}))});
}
function kukuDan(){kukuStop();el('<div class="top">'+eggChip()+'</div><h1>'+T(KU.dan+'の {段|だん}')+'</h1><div class="kucur" id="kucur"></div><div class="kulist" id="kulist"></div><div id="kuctrl"></div><div id="n"></div>',1);
 kukuPaint();kukuBtns();
 var n=document.getElementById('n');
 n.appendChild(btn('📝 {九九|くく}クイズ','big',kukuQuiz));
 n.appendChild(btn('{段|だん}を えらぶ','',function(){kukuStop();kukuHome()}));
 n.appendChild(btn('← もどる','',function(){kukuStop();home()}))}
function kukuPlay(src,done){var a=new Audio(src);KU.aud=a;a.preload='auto';a.playbackRate=KU.slow?0.75:1;
 var fin=function(){if(KU.aud===a){a.onended=null;done()}};
 a.onended=fin;a.onerror=function(){kukuSpeak(done)};
 var p=a.play();if(p&&p.catch)p.catch(function(){kukuSpeak(done)})}
function kukuSpeak(done){try{if(!window.speechSynthesis){done();return}var L=KU.idx<0?KU.dan+'のだん':kukuLine(KU.order[KU.idx]).read,u=new SpeechSynthesisUtterance(L);u.lang='ja-JP';u.rate=KU.slow?0.7:1;u.onend=function(){done()};speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){done()}}
function kukuGo(){kukuStop();KU.order=kukuOrder();KU.idx=-1;KU.playing=true;kukuBtns();kukuPaint();
 function next(){if(!KU.playing)return;KU.idx++;if(KU.idx>=KU.order.length){KU.playing=false;KU.idx=-1;kukuPaint();kukuBtns();return}kukuPaint();kukuPlay('audio/kuku/d'+KU.dan+'-i'+KU.order[KU.idx]+'.mp3',next)}
 kukuPlay('audio/kuku/d'+KU.dan+'-intro.mp3',next)}
function kukuQuiz(){kukuStop();var o=[1,2,3,4,5,6,7,8,9],i,j,t;for(i=8;i>0;i--){j=Math.floor(Math.random()*(i+1));t=o[i];o[i]=o[j];o[j]=t}KU.qis=o.slice(0,5);KU.qi=0;kukuQ()}
function kukuQ(){var n=KU.qis[KU.qi],ans=KU.dan*n,ch=[ans],x,total=KU.qis.length;KU.qmiss=0;
 while(ch.length<3){x=KU.dan*(1+Math.floor(Math.random()*9));if(ch.indexOf(x)<0)ch.push(x)}
 el('<div class="top">'+T('クイズ ')+(KU.qi+1)+' / '+total+'</div><div class="q">'+T(KU.dan+' × '+n+' は {何|なん}？')+'</div><div class="kucur"><div class="kread">'+KU.dan+' × '+n+' = ？</div></div><div id="c"></div><div class="msg" id="m"></div><div id="eggbox"></div>',1);
 var c=document.getElementById('c'),m=document.getElementById('m');
 function nxt(){KU.qi++;setTimeout(KU.qi<total?kukuQ:kukuQend,700)}
 function afterK(){if(osuActive()&&total===1){setTimeout(osuAdvance,700);return}nxt()}
 choose(c,m,ch.map(String),String(ans),function(){var p=eprog();if(!p.kuku)p.kuku={};var id=KU.dan+'x'+n,first=!p.kuku[id];if(first)p.kuku[id]=1;logDone('kuku',id,KU.qmiss||0,'ans');var ev=giveEgg(first);if(ev.evolved){showEvolve(ev,afterK);return}if(ev.got)eggPop(ev);afterK()},function(){KU.qmiss=(KU.qmiss||0)+1;logAns('kuku',KU.dan+'x'+n,0,'ans')});
 app.appendChild(btn('← {歌|うた}に もどる','',function(){kukuStop();kukuDan()}))}
function kukuQend(){el('<h1 class="done">'+T('よく できたね！')+'</h1><div id="eggbox"></div><div id="n"></div>');
 document.getElementById('n').appendChild(btn('もういちど クイズ','big',kukuQuiz));
 document.getElementById('n').appendChild(btn('{歌|うた}に もどる','',kukuDan));
 document.getElementById('n').appendChild(btn('← はじめに もどる','',home))}

// ---- 英語（アルファベット・フォニックス・つづり）----
var EG={aud:null,qi:0,qs:[],mode:'',idx:0,word:null,tapped:[],step:0,dots:0,slot:0,sess:[],si:0,gen:0};
function eigoLater(fn,ms){var g=EG.gen;setTimeout(function(){if(EG.gen===g)fn()},ms)}
function eigoLet(ch){ch=String(ch).toLowerCase();for(var i=0;i<EIGO_LET.length;i++)if(EIGO_LET[i].l===ch)return EIGO_LET[i];return EIGO_LET[0]}
function eigoWord(w){for(var i=0;i<EIGO_CVC.length;i++)if(EIGO_CVC[i].w===w)return EIGO_CVC[i];return null}
function eigoSrc(kind,id){return 'audio/eigo/'+kind+'-'+id+'.mp3'}
function eigoStop(){if(EG.aud){try{EG.aud.pause();EG.aud.onended=null}catch(e){}EG.aud=null}try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
function eigoFallback(src){var m=/name-([a-z])/.exec(src);if(m)return m[1].toUpperCase();
 m=/w-([a-z]+)/.exec(src);if(m)return m[1]==='yoyo'?'yo-yo':m[1];
 m=/ph-([a-z])/.exec(src);if(m){var L=eigoLet(m[1]);return L.l+', '+L.l+', '+(L.show||L.w)}
 m=/snd-([a-z])/.exec(src);if(m)return m[1];return ''}
function eigoAud(src,done){eigoStop();var a=new Audio(src);EG.aud=a;a.preload='auto';
 var fin=function(){if(EG.aud===a){a.onended=null;if(done)done()}};
 a.onended=fin;a.onerror=function(){eigoSpeak(src,done)};
 var p=a.play();if(p&&p.catch)p.catch(function(){eigoSpeak(src,done)})}
function eigoSpeak(src,done){try{if(!window.speechSynthesis){if(done)done();return}
 var u=new SpeechSynthesisUtterance(eigoFallback(src));u.lang='en-US';u.rate=0.85;
 u.onend=function(){if(done)done()};speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){if(done)done()}}
function eigoQueue(list,done){var i=0;function nx(){if(i>=list.length){if(done)done();return}eigoAud(list[i++],nx)}nx()}
function eigoEgg(id,after){var p=eprog();if(!p.eigo)p.eigo={};var first=!p.eigo[id];if(first)p.eigo[id]=1;save(D);var ev=giveEgg(first);
 function go(){if(ev.got&&document.getElementById('eggbox'))eggPop(ev);if(after)after(ev)}
 if(ev.evolved)showEvolve(ev,go);else go()}
function eigoDoneMarks(prefix,ids){var p=eprog();if(!p.eigo)p.eigo={};var n=0,i;for(i=0;i<ids.length;i++)if(p.eigo[prefix+ids[i]])n++;return n}

function eigoHome(){EG.gen++;eigoStop();osuCancel();var nToday=eigoToday(),cap=S.g==='g2',msg;
 msg=T('アルファベットと フォニックス、{文字|もじ}の つづりを れんしゅうしよう');
 if(cap)msg=T('{九九|くく}や {計算|けいさん}の あとに やると いいよ。1日 '+EIGO_DAY_MAX+'もん くらい。');
 el('<div class="top">'+eggChip()+'</div><h1>'+T('🔤 {英語|えいご}')+'</h1><p style="text-align:center">'+msg+'</p>'+(cap?'<p class="spstage">'+T('きょう ')+nToday+' / '+EIGO_DAY_MAX+T(' もん')+'</p>':'')+(cap&&nToday>=EIGO_DAY_MAX?'<div class="worked"><p>'+T('きょうの {英語|えいご}は ここまで。{九九|くく}や {計算|けいさん}も やってみよう')+'</p></div>':'')+'<div id="l"></div>');
 var l=document.getElementById('l');
 if(cap&&nToday>=EIGO_DAY_MAX){l.appendChild(btn('🎵 {九九|くく}の {歌|うた}','big',kukuHome));l.appendChild(btn('✏️ {計算|けいさん}','big',calcHome));l.appendChild(btn('もうすこし {英語|えいご}を やる','',function(){l.innerHTML='';paintEigoHomeBtns(l)}))}
 else paintEigoHomeBtns(l);
 app.appendChild(btn('← もどる','',function(){eigoStop();home()}))}
function paintEigoHomeBtns(l){l.appendChild(btn('🔤 アルファベット','big',eigoAbc));
 l.appendChild(btn('🔊 フォニックス','big',eigoPhHome));
 l.appendChild(btn('🎵 ぼいんの {音|おと}','big',eigoVowStart));
 l.appendChild(btn('🧩 {綴|つづ}り（タイル）','big',eigoSpHome))}

function eigoAbc(){EG.gen++;eigoStop();el('<div class="top">'+eggChip()+'</div><h1>'+T('🔤 アルファベット')+'</h1><p style="text-align:center">'+T('{文字|もじ}を タップすると {名前|なまえ}が きこえるよ')+'</p><div class="abcgrid" id="g"></div><div id="n"></div>',1);
 var g=document.getElementById('g');
 EIGO_LET.forEach(function(L,i){var b=btn(L.L,'abc',function(){EG.idx=i;eigoAbcView()});b.innerHTML=L.L+'<br><small>'+L.l+'</small>';b.setAttribute('data-letter',L.L);g.appendChild(b)});
 var n=document.getElementById('n');
 n.appendChild(btn('👂 {名前|なまえ}クイズ','big',function(){eigoQuizStart('name')}));
 n.appendChild(btn('Aa {大文字|おおもじ}・{小文字|こもじ}','big',function(){eigoQuizStart('match')}));
 app.appendChild(btn('← もどる','',eigoHome))}
function eigoAbcView(){eigoStop();var L=EIGO_LET[EG.idx];
 el('<div class="top">'+eggChip()+'</div><div class="abig">'+L.L+lCase(L)+'</div><p class="ahint">'+T('{名前|なまえ}')+'</p><div id="n"></div>',1);
 document.getElementById('n').appendChild(btn('▶︎ {名前|なまえ}を {聞|き}く','big',function(){eigoAud(eigoSrc('name',L.l))}));
 var nav=document.createElement('div');nav.className='chips';document.getElementById('n').appendChild(nav);
 if(EG.idx>0)nav.appendChild(btn('← まえ','',function(){EG.idx--;eigoAbcView()}));
 if(EG.idx<25)nav.appendChild(btn('つぎ →','',function(){EG.idx++;eigoAbcView()}));
 eigoAud(eigoSrc('name',L.l));
 app.appendChild(btn('← いちらん','',eigoAbc))}
function lCase(L){return '<span class="alow">'+L.l+'</span>'}

function eigoPhHome(){EG.gen++;eigoStop();el('<div class="top">'+eggChip()+'</div><h1>'+T('🔊 フォニックス')+'</h1><p style="text-align:center">'+T('{文字|もじ}の {音|おと}と ことばを きこう')+'</p><div class="abcgrid" id="g"></div><div id="n"></div>',1);
 var g=document.getElementById('g');
 EIGO_LET.forEach(function(L,i){var b=btn(L.L+' '+L.em,'abc',function(){EG.idx=i;eigoPhView()});b.setAttribute('data-letter',L.L);g.appendChild(b)});
 var n=document.getElementById('n');
 n.appendChild(btn('🎵 ぼいんの {音|おと}','big',eigoVowStart));
 n.appendChild(btn('👂 {音|おと}クイズ','big',function(){eigoQuizStart('snd')}));
 n.appendChild(btn('🔗 つなげる（ことば）','big',eigoCvcHome));
 app.appendChild(btn('← もどる','',eigoHome))}
function eigoPhView(){eigoStop();var L=EIGO_LET[EG.idx];
 el('<div class="top">'+eggChip()+'</div><div class="abig">'+L.L+lCase(L)+'</div><div class="aemoji">'+L.em+'</div><p class="aword">'+(L.show||L.w)+'</p><div id="n"></div>',1);
 var n=document.getElementById('n');
 n.appendChild(btn('▶︎ '+L.l+', '+L.l+', '+(L.show||L.w),'big',function(){eigoAud(eigoSrc('ph',L.l))}));
 n.appendChild(btn('{音|おと}だけ {聞|き}く','',function(){eigoAud(eigoSrc('snd',L.l))}));
 var nav=document.createElement('div');nav.className='chips';n.appendChild(nav);
 if(EG.idx>0)nav.appendChild(btn('← まえ','',function(){EG.idx--;eigoPhView()}));
 if(EG.idx<25)nav.appendChild(btn('つぎ →','',function(){EG.idx++;eigoPhView()}));
 eigoAud(eigoSrc('ph',L.l));
 app.appendChild(btn('← いちらん','',eigoPhHome))}

function eigoQuizPool(mode){var lv=curLv('eigo'),all='abcdefghijklmnopqrstuvwxyz'.split(''),vow=['a','e','i','o','u'];
 if(mode==='snd'&&lv<=1)return shuf(vow);
 return shuf(all).slice(0,5)}
function eigoQuizStart(mode){eigoStop();EG.mode=mode;EG.qi=0;EG.qs=eigoQuizPool(mode);eigoQuiz()}
function eigoQuiz(){eigoStop();EG.qmiss=0;var ch=EG.qs[EG.qi],L=eigoLet(ch),title,src,prompt,opts,right,i,x,show,esec,id,nopt,pool;
 if(EG.mode==='name'){title='{名前|なまえ}クイズ';src=eigoSrc('name',ch);prompt='どの {文字|もじ}？';right=L.L;show=function(c){var X=eigoLet(c);return X.L+' '+X.l}}
 else if(EG.mode==='snd'){title='{音|おと}クイズ';src=eigoSrc('snd',ch);prompt='この {音|おと}の {文字|もじ}は どれ？';right=L.l;show=function(c){var X=eigoLet(c);return X.L+' '+X.l}}
 else{var up=Math.random()<0.5;title='{大文字|おおもじ}・{小文字|こもじ}';src=eigoSrc('name',ch);prompt=up?('「'+L.L+'」の {小文字|こもじ}は どれ？'):('「'+L.l+'」の {大文字|おおもじ}は どれ？');right=up?L.l:L.L;show=function(c){var X=eigoLet(c);return up?X.l:X.L}}
 esec=EG.mode==='name'?'eigo-name':(EG.mode==='snd'?'eigo-snd':'eigo-match');
 id=(EG.mode==='name'?'en-name-':EG.mode==='snd'?'en-snd-':'en-match-')+L.L;
 nopt=curLv('eigo')<=1?2:4;
 pool=(EG.mode==='snd'&&curLv('eigo')<=1)?['a','e','i','o','u']:null;
 opts=[ch];while(opts.length<nopt){x=pool?pool[Math.floor(Math.random()*pool.length)]:EIGO_LET[Math.floor(Math.random()*26)].l;if(opts.indexOf(x)<0)opts.push(x)}
 el('<div class="top">'+eggChip()+' '+T('クイズ ')+(EG.qi+1)+' / '+EG.qs.length+'</div><h1>'+T(title)+'</h1><p style="text-align:center">'+T(prompt)+'</p><div id="n"></div><div id="c"></div><div class="msg" id="m"></div><div id="eggbox"></div>',1);
 document.getElementById('n').appendChild(btn('▶︎ {聞|き}く','big',function(){eigoAud(src)}));
 var c=document.getElementById('c'),m=document.getElementById('m');
 function nxt(){EG.qi++;eigoLater(EG.qi<EG.qs.length?eigoQuiz:eigoQuizEnd,700)}
 function reveal(){var bs=c.querySelectorAll('.btn');Array.prototype.forEach.call(bs,function(bb){if(bb.getAttribute('data-ok')==='1')bb.className='btn abc ok'});
  m.innerHTML=T('こたえは これだよ。また あとで やってみよう');eigoAud(src);
  var nb=document.getElementById('n');
  nb.appendChild(btn('もういっかい','big',function(){logAns(esec,id,0,'retry');EG.retried=1;eigoQuiz()}));
  nb.appendChild(btn('つぎへ','',function(){noteLv('eigo',0,id);EG.retried=0;nxt()}))}
 shuf(opts).forEach(function(o){var lab=show(o),ans=EG.mode==='name'?eigoLet(o).L:(EG.mode==='snd'?eigoLet(o).l:(right===L.l?eigoLet(o).l:eigoLet(o).L));
  var b=btn(lab,'abc',function(){
   if(ans===right){b.className='btn abc ok';m.innerHTML=T('そうだね！');
    logDone(esec,id,EG.qmiss||0,'ans',retryOpts());eigoEgg(id,function(){EG.retried=0;nxt()})}
   else{b.className='btn abc ng';EG.qmiss=(EG.qmiss||0)+1;logAns(esec,id,0,'ans');
    if(EG.qmiss>=2){reveal();return}
    m.innerHTML=T('だいじょうぶ。もういちど {聞|き}いてみよう');eigoAud(src)}});
  b.setAttribute('data-ans',ans);if(ans===right)b.setAttribute('data-ok','1');c.appendChild(b)});
 eigoAud(src);
 app.appendChild(btn('← もどる','',function(){eigoStop();EG.mode==='snd'||EG.mode==='vow'?eigoPhHome():eigoAbc()}))}
function eigoQuizEnd(){eigoStop();el('<h1 class="done">'+T('よく できたね！')+'</h1><div id="eggbox"></div><div id="n"></div>');
 document.getElementById('n').appendChild(btn('もういちど クイズ','big',function(){eigoQuizStart(EG.mode)}));
 document.getElementById('n').appendChild(btn('← もどる','',function(){EG.mode==='snd'?eigoPhHome():eigoAbc()}))}

function eigoVowStart(){eigoStop();EG.mode='vow';EG.qi=0;EG.qs=[];
 var vows=shuf(['a','e','i','o','u']).slice(0,3),ws,i;
 for(i=0;i<vows.length;i++)EG.qs.push({t:'snd',v:vows[i]});
 ws=EIGO_CVC.filter(function(w){return (w.lv||1)===1&&w.s&&'aeiou'.indexOf(w.s[1])>=0});
 shuf(ws).slice(0,2).forEach(function(w){EG.qs.push({t:'mid',w:w,v:w.s[1]})});
 eigoVowPlay()}
function eigoVowPlay(){eigoStop();if(EG.qi>=EG.qs.length){eigoVowEnd();return}
 EG.qmiss=0;var q=EG.qs[EG.qi],opts=[q.v],pool=['a','e','i','o','u'],nopt=curLv('eigo')<=1?2:3,x,src,prompt,title,id;
 while(opts.length<nopt){x=pool[Math.floor(Math.random()*pool.length)];if(opts.indexOf(x)<0)opts.push(x)}
 if(q.t==='mid'){title='ぼいんの {音|おと}';src=eigoSrc('w',q.w.w);prompt='この ことばの なかの {音|おと}は どれ？';id='en-vow-'+q.w.w}
 else{title='ぼいんの {音|おと}';src=eigoSrc('snd',q.v);prompt='この {音|おと}の {文字|もじ}は どれ？';id='en-vow-'+q.v.toUpperCase()}
 el('<div class="top">'+eggChip()+' '+(EG.qi+1)+' / '+EG.qs.length+'</div><h1>'+T(title)+'</h1>'+(q.t==='mid'?'<div class="aemoji">'+q.w.em+'</div>':'')+'<p style="text-align:center">'+T(prompt)+'</p><div id="n"></div><div id="c"></div><div class="msg" id="m"></div><div id="eggbox"></div>',1);
 document.getElementById('n').appendChild(btn('▶︎ {聞|き}く','big',function(){eigoAud(src)}));
 var c=document.getElementById('c'),m=document.getElementById('m');
 function nxt(){EG.qi++;eigoLater(eigoVowPlay,700)}
 function reveal(){var bs=c.querySelectorAll('.btn');Array.prototype.forEach.call(bs,function(bb){if(bb.getAttribute('data-ok')==='1')bb.className='btn abc ok'});
  m.innerHTML=T('こたえは 「'+q.v+'」 だよ。また あとで やってみよう');eigoAud(src);
  var nb=document.getElementById('n');
  nb.appendChild(btn('もういっかい','big',function(){logAns('eigo-vow',id,0,'retry');EG.retried=1;eigoVowPlay()}));
  nb.appendChild(btn('つぎへ','',function(){noteLv('eigo',0,id);EG.retried=0;nxt()}))}
 shuf(opts).forEach(function(o){var lab=o.toUpperCase()+' '+o,b=btn(lab,'abc',function(){
  if(o===q.v){b.className='btn abc ok';m.innerHTML=T('そうだね！');logDone('eigo-vow',id,EG.qmiss||0,'ans',retryOpts());eigoEgg(id,function(){EG.retried=0;nxt()})}
  else{b.className='btn abc ng';EG.qmiss=(EG.qmiss||0)+1;logAns('eigo-vow',id,0,'ans');
   if(EG.qmiss>=2){reveal();return}
   m.innerHTML=T('だいじょうぶ。もういちど {聞|き}いてみよう');eigoAud(src)}});
  if(o===q.v)b.setAttribute('data-ok','1');c.appendChild(b)});
 eigoAud(src);
 app.appendChild(btn('← もどる','',function(){eigoStop();eigoHome()}))}
function eigoVowEnd(){eigoStop();el('<h1 class="done">'+T('よく できたね！')+'</h1><div id="eggbox"></div><div id="n"></div>');
 document.getElementById('n').appendChild(btn('もういちど','big',eigoVowStart));
 document.getElementById('n').appendChild(btn('← もどる','',eigoHome))}



function eigoPickWords(n){var lv=curLv('eigo'),r=Math.random(),rev=(dprog().review.eigo||[]),pool,cur,easy,out=[],w,ids;
 function ofLv(x){return EIGO_CVC.filter(function(w){return (w.lv||1)===x})}
 if(S.forceEasy){S.forceEasy=0;pool=ofLv(1)}
 else if(r<0.10&&rev.length){ids=rev;pool=EIGO_CVC.filter(function(w){return ids.indexOf(w.w)>=0||ids.indexOf('en-cvc-'+w.w)>=0||ids.indexOf('en-sp-'+w.w)>=0});if(!pool.length)pool=ofLv(lv)}
 else if(r<0.30&&lv>1)pool=ofLv(lv-1).concat(ofLv(1));
 else pool=ofLv(lv);
 if(!pool.length)pool=EIGO_CVC.filter(function(w){return (w.lv||1)<=lv});
 if(!pool.length)pool=EIGO_CVC.slice();
 pool=shuf(pool.slice());
 while(out.length<n&&pool.length){w=pool.shift();if(!out.some(function(y){return y.w===w.w}))out.push(w)}
 while(out.length<n){w=EIGO_CVC[Math.floor(Math.random()*EIGO_CVC.length)];if(!out.some(function(y){return y.w===w.w}))out.push(w)}
 return out}
function eigoCvcHome(){EG.gen++;eigoStop();el('<div class="top">'+eggChip()+'</div><h1>'+T('🔗 つなげる（ことば）')+'</h1><p style="text-align:center">'+T('{音|おと}を 1つずつ {聞|き}いてから、つなげて よもう')+'</p><div id="l"></div>');
 var l=document.getElementById('l');
 l.appendChild(btn('🎲 おまかせ（5もん）','big',function(){eigoCvcStart(eigoPickWords(5))}));
 EIGO_FAM.forEach(function(f){l.appendChild(btn(f.title,'',function(){eigoCvcStart(EIGO_CVC.filter(function(w){return w.fam===f.id}))}))});
 app.appendChild(btn('← もどる','',eigoPhHome))}
function eigoCvcStart(list){EG.sess=list;EG.si=0;eigoCvcPlay()}
function eigoCvcPlay(){eigoStop();if(EG.si>=EG.sess.length){eigoCvcEnd();return}
 var w=EG.sess[EG.si];EG.word=w;EG.tapped=[0,0,0];EG.step=0;EG.wmiss=0;
 el('<div class="top">'+eggChip()+' '+(EG.si+1)+' / '+EG.sess.length+'</div><h1>'+T('🔗 つなげる')+'</h1><p style="text-align:center">'+T('{左|ひだり}から {順|じゅん}に、{文字|もじ}を タップして {音|おと}を {聞|き}こう')+'</p><div class="slots" id="slots"></div><div id="n"></div><div class="msg" id="m"></div>',1);
 eigoCvcPaint();
 app.appendChild(btn('← もどる','',function(){eigoStop();eigoCvcHome()}))}
function eigoCvcPaint(){var w=EG.word,s=document.getElementById('slots'),n=document.getElementById('n'),m=document.getElementById('m'),i,next=0;
 s.innerHTML='';n.innerHTML='';
 while(next<3&&EG.tapped[next])next++;
 for(i=0;i<3;i++)(function(ii){var b=document.createElement('button');b.className='slot'+(EG.tapped[ii]?' ok':'')+(ii===next&&EG.step===0?' on':'');b.textContent=w.s[ii];b.setAttribute('data-pos',String(ii));
  b.onclick=function(){if(EG.step!==0){eigoAud(eigoSrc('snd',w.s[ii]));return}
   if(ii!==next&&!EG.tapped[ii]){if(m)m.innerHTML=T('{左|ひだり}から {順|じゅん}に おしてね');return}
   EG.tapped[ii]=1;eigoAud(eigoSrc('snd',w.s[ii]));eigoCvcPaint()};
  s.appendChild(b)})(i);
 if(EG.step===0){
  if(EG.tapped[0]&&EG.tapped[1]&&EG.tapped[2])n.appendChild(btn('▶︎ つなげる','big',eigoCvcBlend));
 }else if(EG.step===1){
  n.appendChild(btn('▶︎ もういちど つなげる','',eigoCvcBlend));
  n.appendChild(document.createElement('p'));
  var pics=document.createElement('div');pics.className='chips';pics.id='pics';n.appendChild(pics);
  var choices=[w],x,pool=EIGO_CVC.slice(),nch=curLv('eigo')<=1?2:4;
  while(choices.length<nch){x=pool[Math.floor(Math.random()*pool.length)];if(!choices.some(function(y){return y.w===x.w}))choices.push(x)}
  shuf(choices).forEach(function(cw){var b=btn(cw.em,'pic',function(){
   if(cw.w===w.w){b.className='btn pic ok';var box=document.getElementById('eggbox')||(function(){var d=document.createElement('div');d.id='eggbox';n.appendChild(d);return d})();
    logDone('eigo-cvc',w.w,EG.wmiss||0,'pic',retryOpts());eigoEgg('en-cvc-'+w.w,function(){EG.retried=0;EG.si++;eigoLater(eigoCvcPlay,800)})}
   else{b.className='btn pic ng';EG.wmiss=(EG.wmiss||0)+1;logAns('eigo-cvc',w.w,0,'pic');
    if(EG.wmiss>=2){var bs=pics.querySelectorAll('.btn');Array.prototype.forEach.call(bs,function(bb){if(bb.getAttribute('data-word')===w.w)bb.className='btn pic ok'});
     if(m)m.innerHTML=T('こたえは '+w.w+' だよ。また あとで やってみよう');eigoAud(eigoSrc('w',w.w));
     n.appendChild(btn('もういっかい','big',function(){logAns('eigo-cvc',w.w,0,'retry');EG.retried=1;eigoCvcPlay()}));
     n.appendChild(btn('つぎへ','',function(){noteLv('eigo',0,w.w);EG.retried=0;S.forceEasy=1;EG.si++;eigoCvcPlay()}));return}
    if(m)m.innerHTML=T('だいじょうぶ。もういちど {音|おと}を {聞|き}いてみよう');eigoCvcBlend()}});
   b.setAttribute('data-word',cw.w);pics.appendChild(b)});
  if(m)m.innerHTML=T('どの え？')}
}
function eigoCvcBlend(){var w=EG.word;EG.step=1;eigoCvcPaint();
 eigoQueue([eigoSrc('snd',w.s[0]),eigoSrc('snd',w.s[1]),eigoSrc('snd',w.s[2]),eigoSrc('w',w.w)])}
function eigoCvcEnd(){eigoStop();el('<h1 class="done">'+T('よく できたね！')+'</h1><div id="eggbox"></div><div id="n"></div>');
 document.getElementById('n').appendChild(btn('もういちど','big',eigoCvcHome));
 document.getElementById('n').appendChild(btn('← もどる','',eigoPhHome))}

function eigoSpHome(){EG.gen++;eigoStop();el('<div class="top">'+eggChip()+'</div><h1>'+T('🧩 {綴|つづ}り')+'</h1><p class="spstage">'+T('いまは ')+T(spStageLab(spStage()))+'</p><p style="text-align:center">'+T(spStage()<4?'1つの {音|おと}の {文字|もじ}を えらぼう':'ことばの {音|おと}を かぞえて、{文字|もじ}タイルを ならべよう')+'</p><div id="l"></div>');
 var l=document.getElementById('l');
 l.appendChild(btn('▶︎ はじめる','big',eigoSpStart));
 app.appendChild(btn('← もどる','',eigoHome))}
function eigoSpStart(){var n=5;if(osuActive())n=1;else if(S.g==='g2')n=Math.max(1,Math.min(5,Math.max(1,EIGO_DAY_MAX-eigoToday())));EG.sess=eigoPickWords(n);EG.si=0;eigoSpPlay()}
function eigoSpPlay(){eigoStop();if(EG.si>=EG.sess.length){eigoSpEnd();return}
 EG.word=EG.sess[EG.si];EG.dots=0;EG.step=0;EG.slot=0;EG.placed=['','',''];EG.wmiss=0;
 if(spStage()<4)eigoSpStagePlay();else eigoSpCount()}
function eigoSpStagePlay(){eigoStop();var w=EG.word,st=spStage(),pos=st===1?0:(st===2?2:1),right=w.s[pos],opts=[right],x,prompt,src,vow=['a','e','i','o','u'],pool;
 prompt=st===1?'さいしょの {音|おと}の {文字|もじ}は どれ？':(st===2?'さいごの {音|おと}の {文字|もじ}は どれ？':'なかの ぼいんは どれ？');
 src=eigoSrc('snd',right);
 el('<div class="top">'+eggChip()+' '+(EG.si+1)+' / '+EG.sess.length+'</div><h1>'+T('🧩 {綴|つづ}り')+'</h1><p class="spstage">'+T(spStageLab(st))+'</p><div class="aemoji">'+w.em+'</div><p style="text-align:center" id="pr">'+T(prompt)+'</p><div class="tiles" id="tiles"></div><div id="n"></div><div class="msg" id="m"></div><div id="eggbox"></div>',1);
 var n=document.getElementById('n'),t=document.getElementById('tiles');
 n.appendChild(btn('▶︎ {音|おと}を {聞|き}く','big',function(){eigoAud(src)}));
 n.appendChild(btn('ことばを {聞|き}く','',function(){eigoAud(eigoSrc('w',w.w))}));
 pool=st===3?vow:null;while(opts.length<2){x=pool?pool[Math.floor(Math.random()*pool.length)]:EIGO_LET[Math.floor(Math.random()*26)].l;if(opts.indexOf(x)<0)opts.push(x)}
 shuf(opts).forEach(function(o){var b=btn(o,'tile',function(){var m=document.getElementById('m'),lab=['','A','B','C'][st];
  if(o===right){b.className='btn tile ok';m.innerHTML=T('そうだね！');
   logDone('eigo-sp',w.w,EG.wmiss||0,'st'+lab,{stg:lab,first:(EG.wmiss||0)===0&&!EG.retried,noLv:!!EG.retried});
   noteSp((EG.wmiss||0)===0&&!EG.retried);
   eigoEgg('en-sp-'+lab+'-'+w.w,function(){EG.retried=0;if(osuActive()){afterWin(n,function(){});return}n.innerHTML='';n.appendChild(btn(EG.si+1<EG.sess.length?'つぎの ことば':'おわり','big',function(){EG.si++;eigoSpPlay()}))})}
  else{b.className='btn tile ng';EG.wmiss=(EG.wmiss||0)+1;logAns('eigo-sp',w.w,0,'st'+lab,{stg:lab});
   if(EG.wmiss>=2){noteSp(false);m.innerHTML=T('こたえは 「'+right+'」 だよ');eigoAud(src);
    var okb=t.querySelector('[data-letter="'+right+'"]');if(okb)okb.className='btn tile ok';
    n.appendChild(btn('もういっかい','big',function(){logAns('eigo-sp',w.w,0,'retry');EG.retried=1;eigoSpPlay()}));
    n.appendChild(btn('つぎへ','',function(){if(osuActive()){osuAdvance();return}EG.retried=0;EG.si++;eigoSpPlay()}));return}
   m.innerHTML=T('だいじょうぶ。もういちど {聞|き}いてみよう');eigoAud(src)}});
  b.setAttribute('data-letter',o);t.appendChild(b)});
 app.appendChild(btn('← もどる','',function(){eigoStop();osuCancel();eigoSpHome()}));
 eigoAud(eigoSrc('w',w.w));eigoLater(function(){eigoAud(src)},900)}
function eigoSpCount(){eigoStop();var w=EG.word;
 el('<div class="top">'+eggChip()+' '+(EG.si+1)+' / '+EG.sess.length+'</div><h1>'+T('🧩 {綴|つづ}り')+'</h1><div class="aemoji" id="pic">'+w.em+'</div><p style="text-align:center">'+T('いくつの {音|おと}？ タップするたびに 1つの {音|おと}が きこえるよ')+'</p><div class="dots" id="dots"></div><div id="n"></div><div class="msg" id="m"></div>',1);
 eigoSpDots();
 var n=document.getElementById('n');
 n.appendChild(btn('▶︎ {音|おと}を 1つ {聞|き}く','big',eigoSpTapDot));
 n.appendChild(btn('ことばを {聞|き}く','',function(){eigoAud(eigoSrc('w',w.w))}));
 n.appendChild(btn('これで いい','',eigoSpCheckCount));
 n.appendChild(btn('やりなおす','',function(){EG.dots=0;eigoSpDots();document.getElementById('m').innerHTML=''}));
 app.appendChild(btn('← もどる','',function(){eigoStop();eigoSpHome()}));
 eigoAud(eigoSrc('w',w.w))}
function eigoSpDots(){var d=document.getElementById('dots'),i;if(!d)return;d.innerHTML='';
 for(i=0;i<EG.dots;i++){var s=document.createElement('span');s.className='dot on';d.appendChild(s)}
 if(EG.dots===0){var h=document.createElement('span');h.className='dothint';h.innerHTML=T('まだ 0こ');d.appendChild(h)}}
function eigoSpTapDot(){var w=EG.word;if(EG.dots>=5)return;EG.dots++;eigoSpDots();
 if(EG.dots<=w.s.length)eigoAud(eigoSrc('snd',w.s[EG.dots-1]))}
function eigoSpCheckCount(){var w=EG.word,m=document.getElementById('m');
 if(EG.dots===w.s.length){m.innerHTML=T('そうだね！ '+w.s.length+'つの {音|おと}');eigoLater(eigoSpTiles,700)}
 else{EG.wmiss=(EG.wmiss||0)+1;logAns('eigo-sp',w.w,0,'count');
  if(EG.wmiss>=2){m.innerHTML=T('この ことばは '+w.s.length+'つの {音|おと}だよ');eigoAud(eigoSrc('w',w.w));eigoLater(eigoSpTiles,900);return}
  m.innerHTML=T('だいじょうぶ。もういちど かぞえてみよう');EG.dots=0;eigoSpDots();eigoAud(eigoSrc('w',w.w))}}
function eigoSpTiles(){eigoStop();var w=EG.word;
 el('<div class="top">'+eggChip()+' '+(EG.si+1)+' / '+EG.sess.length+'</div><h1>'+T('🧩 {綴|つづ}り')+'</h1><div class="aemoji">'+w.em+'</div><p style="text-align:center" id="pr">'+T('この {音|おと}の {文字|もじ}は どれ？')+'</p><div class="slots" id="slots"></div><div class="tiles" id="tiles"></div><div id="n"></div><div class="msg" id="m"></div><div id="eggbox"></div>',1);
 eigoSpSlotPaint();
 document.getElementById('n').appendChild(btn('▶︎ {音|おと}を {聞|き}く','big',function(){eigoAud(eigoSrc('snd',w.s[EG.slot]))}));
 app.appendChild(btn('← もどる','',function(){eigoStop();eigoSpHome()}));
 eigoAud(eigoSrc('snd',w.s[EG.slot]))}
function eigoSpSlotPaint(){var w=EG.word,s=document.getElementById('slots'),t=document.getElementById('tiles'),i,opts,x;
 s.innerHTML='';
 for(i=0;i<3;i++){var sl=document.createElement('div');sl.className='slot'+(EG.placed[i]?' ok':'')+(i===EG.slot?' on':'');sl.textContent=EG.placed[i]||'';sl.setAttribute('data-slot',String(i));s.appendChild(sl)}
 t.innerHTML='';
 if(EG.slot>=3)return;
 opts=[w.s[EG.slot]];
 var nopt=curLv('eigo')<=1?2:3;
 while(opts.length<nopt){x=EIGO_LET[Math.floor(Math.random()*26)].l;if(opts.indexOf(x)<0)opts.push(x)}
 shuf(opts).forEach(function(o){var b=btn(o,'tile',function(){
  var m=document.getElementById('m');
  if(o===w.s[EG.slot]){EG.placed[EG.slot]=o;EG.slot++;m.innerHTML=T('そうだね！');if(EG.slot>=3)eigoSpWin();else{eigoSpSlotPaint();eigoAud(eigoSrc('snd',w.s[EG.slot]));document.getElementById('pr').innerHTML=T('この {音|おと}の {文字|もじ}は どれ？')}}
  else{b.className='btn tile ng';EG.wmiss=(EG.wmiss||0)+1;logAns('eigo-sp',w.w,0,'tile');
   if(EG.wmiss>=2){m.innerHTML=T('こたえは 「'+w.s[EG.slot]+'」 だよ');eigoAud(eigoSrc('snd',w.s[EG.slot]));
    var okb=t.querySelector('[data-letter="'+w.s[EG.slot]+'"]');if(okb)okb.className='btn tile ok';
    EG.placed[EG.slot]=w.s[EG.slot];EG.slot++;
    if(EG.slot>=3){eigoLater(function(){var n=document.getElementById('n');if(n){n.innerHTML='';
     n.appendChild(btn('もういっかい','big',function(){logAns('eigo-sp',w.w,0,'retry');EG.retried=1;eigoSpPlay()}));
     n.appendChild(btn('つぎの やさしい ことば','',function(){noteLv('eigo',0,w.w);EG.retried=0;S.forceEasy=1;EG.si++;eigoSpPlay()}))}},800);return}
    eigoLater(function(){eigoSpSlotPaint();eigoAud(eigoSrc('snd',w.s[EG.slot]))},800);return}
   m.innerHTML=T('だいじょうぶ。どの {音|おと}かな？');eigoAud(eigoSrc('snd',w.s[EG.slot]))}});
  b.setAttribute('data-letter',o);t.appendChild(b)})}
function eigoSpWin(){var w=EG.word;eigoSpSlotPaint();
 eigoAud(eigoSrc('w',w.w));
 var pr=document.getElementById('pr');if(pr)pr.innerHTML=T('できた！')+' '+w.w.toUpperCase()+' '+w.w;
 var ro=retryOpts();ro.stg='D';logDone('eigo-sp',w.w,EG.wmiss||0,'tile',ro);noteSp((EG.wmiss||0)===0&&!EG.retried);eigoEgg('en-sp-'+w.w,function(){EG.retried=0;
  var n=document.getElementById('n');n.innerHTML='';
  if(osuActive()){afterWin(n,function(){});return}
  n.appendChild(btn(EG.si+1<EG.sess.length?'つぎの ことば':'おわり','big',function(){EG.si++;eigoSpPlay()}))})}
function eigoSpEnd(){eigoStop();el('<h1 class="done">'+T('よく できたね！')+'</h1><p style="text-align:center">'+T(EG.sess&&EG.sess.length===1?'できたよ':(EG.sess?EG.sess.length:'')+'ことば できたよ')+'</p><div id="eggbox"></div><div id="n"></div>');
 document.getElementById('n').appendChild(btn('もういちど','big',eigoSpHome));
 document.getElementById('n').appendChild(btn('← もどる','',eigoHome))}


// ---- v21: つづり段階・きょうの英語・おすすめ・まんがヒント ----
var SP_MAX=4,SP_UP_STREAK=3,SP_DOWN_STREAK=2,EIGO_DAY_MAX=5;
function spStageOf(g){var p=prog(g||S.g);if(!p.spst)p.spst=1;if(p.spst<1)p.spst=1;if(p.spst>SP_MAX)p.spst=SP_MAX;return p.spst}
function spStage(){return spStageOf(S.g)}
function spStageLab(n){return ['','A はじめの {音|おと}','B おわりの {音|おと}','C なかの ぼいん','D ぜんぶの {文字|もじ}'][n]||''}
function noteSp(ok){var p=eprog(),i,okrow=0,missrow=0;if(!p.sphist)p.sphist=[];if(!p.spst)p.spst=1;
 p.sphist.push(ok?1:0);while(p.sphist.length>12)p.sphist.shift();
 for(i=p.sphist.length-1;i>=0;i--){if(p.sphist[i]){if(missrow===0)okrow++;else break}else{if(okrow===0)missrow++;else break}}
 if(okrow>=SP_UP_STREAK&&p.spst<SP_MAX)p.spst++;
 if(missrow>=SP_DOWN_STREAK&&p.spst>1)p.spst--;
 save(D);return p.spst}
function eigoTodayOf(g){var p=prog(g||S.g),today=ymd(),n=0,i,r,logs;
 if(p.eday===today&&typeof p.en==='number')return p.en;
 logs=p.logs||[];for(i=0;i<logs.length;i++){r=logs[i];if(r.d===today&&r.done&&String(r.sec).indexOf('eigo')===0)n++}
 return n}
function eigoToday(){return eigoTodayOf(S.g)}
function eigoMarkDone(){var p=eprog(),today=ymd();if(p.eday!==today){p.eday=today;p.en=0}p.en=(p.en||0)+1;save(D)}
function osuActive(){return !!(S.osu&&S.osu.on)}
function osuCancel(){if(S.osu)S.osu.on=0}
function afterWin(n,fill){if(osuActive()){n.appendChild(btn('つぎへ（おすすめ）','big',osuAdvance));n.appendChild(btn('おすすめを おわる','',function(){osuCancel();home()}));return}fill(n)}
function buildOsu(g){g=g||S.g;var list=[],p=prog(g),ps=PROBLEMS[g],geos=GEO[g],i,easyB=[],easyG=[],en;
 for(i=0;i<ps.length;i++)if((ps[i].lv||2)===1&&!p.done[i])easyB.push(i);
 if(!easyB.length)for(i=0;i<ps.length;i++)if((ps[i].lv||2)===1)easyB.push(i);
 if(!easyB.length)for(i=0;i<ps.length;i++)if(!p.done[i])easyB.push(i);
 easyB=shuf(easyB);
 for(i=0;i<geos.length;i++)if((geos[i].lv||2)===1&&!(p.geo&&p.geo[i]))easyG.push(i);
 if(!easyG.length)for(i=0;i<geos.length;i++)if((geos[i].lv||2)<=1)easyG.push(i);
 easyG=shuf(easyG);
 en=eigoTodayOf(g);
 list.push({kind:'kuku'});list.push({kind:'calc',ck:'add'});
 if(easyB[0]!=null)list.push({kind:'bunsho',i:easyB[0]});
 if(easyB[1]!=null)list.push({kind:'bunsho',i:easyB[1]});
 if(g==='g4'&&easyB[2]!=null)list.push({kind:'bunsho',i:easyB[2]});
 if(g==='g4'&&easyG[0]!=null)list.push({kind:'geo',i:easyG[0]});
 var kt=ktOsuDay();
 if(g==='g4'&&list.length>=5&&list[4].kind==='bunsho')list.splice(4,1);
 if(g!=='g2'||en<EIGO_DAY_MAX)list.push({kind:'eigo'});
 list.push({kind:kt?'kotoba':'chiri'});
 list.push({kind:'calc',ck:g==='g4'?'mul':'add'});
 list.push({kind:'kuku'});
 return list.slice(0,8)}
// ===== v22 ことば =====
var KT_SLOT={dare:['だれが','が','#ffd9d9'],doko:['どこで','で','#d9f0ff'],nani:['なにを','を','#dff5d6'],v:['どうした','','#fff0c2']};
var KT_ORD=['dare','doko','nani','v'];
var KT_TYPE={kumi:'だれが・どうした くみたて',dare:'それ だれの こと？',jun:'じゅんばんに ならべよう'};
var KT={n:0,sess:0,type:null,it:null,miss:0};
function ktPlain(s){return String(s||'').replace(/\{([^|}]+)\|([^}]+)\}/g,'$2')}
function ktSay(s){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(ktPlain(s));u.lang='ja-JP';u.rate=0.9;speechSynthesis.speak(u)}catch(e){}}
function ktProg(){var p=eprog();if(!p.kotoba)p.kotoba={};return p}
function ktKeys(it){var k=[],i;for(i=0;i<KT_ORD.length;i++)if(it.w[KT_ORD[i]])k.push(KT_ORD[i]);return k}
function ktTile(k,w){return k==='v'?w:w+' '+KT_SLOT[k][1]}
function ktTiles(it){var ks=ktKeys(it),a=[],i,seen={},x;
 for(i=0;i<ks.length;i++)a.push({k:ks[i],s:ktTile(ks[i],it.w[ks[i]])});
 if(it.lv>=3){x=[it.w.dare+' を'];if(it.w.nani)x.push(it.w.nani+' が');x=x.concat(it.x||[]);for(i=0;i<x.length;i++)a.push({k:'',s:x[i]})}
 return a.filter(function(t){if(seen[t.s])return false;seen[t.s]=1;return true})}
function ktSentence(it){var ks=ktKeys(it),out=[],i;for(i=0;i<ks.length;i++)out.push(ktTile(ks[i],it.w[ks[i]]));return out.join(' ')+'。'}
function ktPick(type,easy){var p=ktProg(),all=KOTOBA[S.g]||[],lvN=curLv('kotoba')||1,pool,r=Math.random(),rev=(dprog().review.kotoba||[]),byId={},i;
 for(i=0;i<all.length;i++)byId[all[i].id]=all[i];
 function ok(it){return !type||it.t===type}
 if(S.forceEasy){S.forceEasy=0;easy=1}
 if(easy)lvN=1;else if(r<0.1&&rev.length){for(i=rev.length-1;i>=0;i--)if(byId[rev[i]]&&ok(byId[rev[i]]))return byId[rev[i]]}
 else if(r<0.3&&lvN>1)lvN--;
 pool=all.filter(function(it){return ok(it)&&it.lv===lvN&&!p.kotoba[it.id]});
 if(!pool.length)pool=all.filter(function(it){return ok(it)&&it.lv===lvN});
 if(!pool.length)pool=all.filter(ok);
 if(KT.it&&pool.length>1)pool=pool.filter(function(it){return it.id!==KT.it.id});
 return shuf(pool)[0]}
function ktHome(){osuCancel();var p=ktProg(),all=KOTOBA[S.g]||[],done=0,i;for(i=0;i<all.length;i++)if(p.kotoba[all[i].id])done++;
 el('<div class="top">'+eggChip()+'<span class="lvchip">'+lvStars(curLv('kotoba'))+'</span></div><h1>'+T('🗣️ ことば')+'</h1><p style="text-align:center">'+T('「だれが・どうした」を はっきり つたえる れんしゅう。')+'<br>'+T('できた '+done+' / '+all.length)+'</p><div id="l"></div>');
 var l=document.getElementById('l');
 l.appendChild(btn('🧱 だれが・どこで・なにを・どうした','big',function(){ktStart('kumi')}));
 l.appendChild(btn('🔍 それ だれの こと？','big',function(){ktStart('dare')}));
 l.appendChild(btn('🔢 じゅんばんに ならべよう','big',function(){ktStart('jun')}));
 l.appendChild(btn('🎲 おまかせ','',function(){ktStart(null)}));
 app.appendChild(btn('← もどる','',home))}
function ktStart(type){KT.type=type;KT.n=0;KT.sess=5;KT.it=null;S.retried=0;KT.it=ktPick(type);ktPlay()}
function ktNext(){S.retried=0;if(osuActive()){osuAdvance();return}KT.n++;if(KT.n>=KT.sess){ktEnd();return}KT.it=ktPick(KT.type);ktPlay()}
function ktEnd(){el('<h1 class="done">'+T('ことばの れんしゅう おわり！ 🎉')+'</h1><p style="text-align:center;font-size:26px">'+T('「だれが・どうした」が はっきり いえたね。')+'</p><div id="n"></div>');
 var n=document.getElementById('n');n.appendChild(btn('もっと やる','big',function(){ktStart(KT.type)}));n.appendChild(btn('ことばに もどる','',ktHome))}
function ktPlay(){var it=KT.it;KT.miss=0;if(!it){ktHome();return}if(it.t==='kumi')ktKumi();else if(it.t==='dare')ktDare();else ktJun()}
function ktSec(){return 'kotoba-'+KT.it.t}
function ktTop(){var tot=osuActive()?'':' '+(KT.n+1)+' / '+KT.sess;return '<div class="top">'+eggChip()+'<span>'+T(KT_TYPE[KT.it.t])+tot+'</span></div>'}
function ktWin(say){var it=KT.it,p=ktProg(),first=!p.kotoba[it.id],ro=retryOpts();
 logDone(ktSec(),it.id,KT.miss,'done',ro);if(first){p.kotoba[it.id]=1;save(D)}
 var ev=giveEgg(first),n=document.getElementById('n');if(say)ktSay(say);
 function fill(){n.innerHTML='';afterWin(n,function(nn){nn.appendChild(btn(KT.n+1<KT.sess?'つぎへ':'おわり','big',ktNext));nn.appendChild(btn('ことばに もどる','',ktHome))})}
 S.retried=0;
 if(ev.evolved){showEvolve(ev,function(){ktPlay2Done(say)});return}
 if(ev.got)eggPop(ev);fill()}
function ktPlay2Done(say){el(ktTop()+'<div class="worked"><p>'+T('できたね！')+'</p><p class="wa">'+T(say||'')+'</p></div><div id="eggbox"></div><div id="n"></div>');eggPop({eggs:eprog().eggs});var n=document.getElementById('n');afterWin(n,function(nn){nn.appendChild(btn(KT.n+1<KT.sess?'つぎへ':'おわり','big',ktNext))})}
function ktReveal(html){var it=KT.it,n=document.getElementById('n'),m=document.getElementById('m');
 try{noteLv('kotoba',false,it.id)}catch(e){}
 m.innerHTML='<div class="worked"><p>'+T('いっしょに たしかめよう。')+'</p>'+html+'</div>';n.innerHTML='';
 n.appendChild(btn('もういっかい','big',function(){logAns(ktSec(),it.id,0,'retry');S.retried=1;ktPlay()}));
 n.appendChild(btn('つぎの やさしい もんだい','',function(){S.retried=0;if(osuActive()){osuAdvance();return}S.forceEasy=1;KT.n++;if(KT.n>=KT.sess){ktEnd();return}KT.it=ktPick(KT.type);ktPlay()}))}
// 1) くみたて
function ktKumi(){var it=KT.it,ks=ktKeys(it),tiles=shuf(ktTiles(it)),cur=0,h='',i;
 h+=ktTop()+'<div class="ktsit"><p>'+T(it.sit)+'</p></div><p style="text-align:center" id="pr"></p><div class="ktslots" id="sl">';
 for(i=0;i<ks.length;i++)h+='<div class="ktslot" id="s'+i+'" style="background:'+KT_SLOT[ks[i]][2]+'"><span class="ktlab">'+KT_SLOT[ks[i]][0]+'</span><span class="ktw" id="w'+i+'"></span></div>';
 h+='</div><div class="kttiles" id="tl"></div><div class="msg" id="m"></div><div id="eggbox"></div><div id="n"></div>';
 el(h,1);
 var tl=document.getElementById('tl'),n=document.getElementById('n');
 n.appendChild(btn('🔊 よむ','',function(){ktSay(it.sit)}));
 function mark(){for(var j=0;j<ks.length;j++){var e=document.getElementById('s'+j);e.className='ktslot'+(j===cur?' cur':'')}
  if(cur<ks.length)document.getElementById('pr').innerHTML=T('「'+KT_SLOT[ks[cur]][0]+'」に はいる ことばは？')}
 mark();
 tiles.forEach(function(t){var b=btn(t.s,'kttile',function(){var m=document.getElementById('m');if(cur>=ks.length||b.disabled)return;
  if(t.k===ks[cur]){document.getElementById('w'+cur).innerHTML=T(t.s);b.disabled=true;b.className='btn kttile used';logAns('kotoba-kumi',it.id,1,ks[cur]);cur++;m.innerHTML='';mark();
   if(cur>=ks.length){var s=ktSentence(it);document.getElementById('pr').innerHTML='<span class="qem">'+T(s)+'</span>';m.innerHTML=T('「だれが」から じゅんばんに いえたね！');ktWin(s)}}
  else{KT.miss++;b.className='btn kttile ng';logAns('kotoba-kumi',it.id,0,ks[cur]);
   var k=ks[cur],hint={dare:'「〜が」が ついた、する {人|ひと}や どうぶつだよ',doko:'「〜で」が ついた、ばしょの ことばだよ',nani:'「〜を」が ついた ことばだよ',v:'さいごは「どうした」、うごきの ことばだよ'}[k];
   if(KT.miss>=3){var s2=ktSentence(it);ktReveal('<p class="wa">'+T(s2)+'</p>');ktSay(s2);return}
   m.innerHTML=T('おしい！ '+hint);setTimeout(function(){if(b.className.indexOf('ng')>=0)b.className='btn kttile'},700)}});
  tl.appendChild(b)})}
// 2) それ だれの こと？
function ktDare(){var it=KT.it,h=ktTop()+'<div class="ktsit">',i;
 for(i=0;i<it.s.length;i++)h+='<p id="ss'+i+'">'+T(it.s[i])+'</p>';
 h+='</div><div class="q">'+T(it.q)+'</div><div id="c"></div><div class="msg" id="m"></div><div id="eggbox"></div><div id="n"></div>';el(h,1);
 var c=document.getElementById('c'),n=document.getElementById('n');n.appendChild(btn('🔊 よむ','',function(){ktSay(it.s.join(''))}));
 shuf(it.ch.map(function(x,j){return {s:x,ok:j===0}})).forEach(function(o){var b=btn(o.s,'',function(){var m=document.getElementById('m');if(KT.lock)return;
  if(o.ok){KT.lock=1;b.className='btn ok';logAns('kotoba-dare',it.id,1,'ask');var s=ktPlain(o.s).replace(/\s/g,'')+'だね。';m.innerHTML=T('そう！ '+o.s+' だね。');KT.lock=0;c.innerHTML='';ktWin(it.q.replace(/のは だれ？$/,'のは ')+o.s+'。')}
  else{KT.miss++;b.className='btn ng';b.disabled=true;logAns('kotoba-dare',it.id,0,'ask');
   if(KT.miss===1){var e=document.getElementById('ss'+it.h);if(e)e.innerHTML='<span class="qem">'+T(it.s[it.h])+'</span>';m.innerHTML=T('ひかった {文|ぶん}を よく {読|よ}んでみよう。「だれが」は どこかな？')}
   else{c.innerHTML='';ktReveal('<p class="wa">'+T(it.ch[0])+'</p><p>'+T(it.s[it.h])+'</p>')}}});c.appendChild(b)})}
// 3) じゅんばん → ひとことで
var KT_JLAB=['はじめに','つぎに','そのつぎに','さいごに'];
function ktJunLab(i,n){if(i===0)return KT_JLAB[0];if(i===n-1)return KT_JLAB[3];return KT_JLAB[i]}
function ktJun(){var it=KT.it,nE=it.ev.length,cur=0,h=ktTop()+'<p style="text-align:center" id="pr"></p><div class="ktorder" id="od"></div><div id="c"></div><div class="msg" id="m"></div><div id="eggbox"></div><div id="n"></div>';el(h,1);
 var c=document.getElementById('c'),od=document.getElementById('od'),i;
 for(i=0;i<nE;i++)od.innerHTML+='<div class="ktord" id="o'+i+'"><span class="ktlab">'+T(ktJunLab(i,nE))+'</span><span class="ktw" id="ow'+i+'"></span></div>';
 function pr(){document.getElementById('pr').innerHTML=T('「'+ktJunLab(cur,nE)+'」 おきたのは どれ？')}pr();
 shuf(it.ev.map(function(x,j){return {s:x,j:j}})).forEach(function(o){var b=btn(o.s,'ktcard',function(){var m=document.getElementById('m');if(b.disabled)return;
  if(o.j===cur){b.disabled=true;b.className='btn ktcard used';document.getElementById('ow'+cur).innerHTML=T(o.s);logAns('kotoba-jun',it.id,1,'order');cur++;m.innerHTML='';
   if(cur>=nE){c.innerHTML='';ktSum();return}pr()}
  else{KT.miss++;b.className='btn ktcard ng';logAns('kotoba-jun',it.id,0,'order');
   if(KT.miss>=3){var hh='';for(var j=0;j<nE;j++)hh+='<p>'+T(ktJunLab(j,nE)+'、'+it.ev[j])+'</p>';c.innerHTML='';ktReveal(hh);return}
   m.innerHTML=T(o.j>cur?'それは もっと あとに おきたよ。':'それは もう でてきたよ。');setTimeout(function(){if(b.className.indexOf('ng')>=0)b.className='btn ktcard'},700)}});c.appendChild(b)})}
function ktSum(){var it=KT.it,c=document.getElementById('c');document.getElementById('pr').innerHTML=T('ひとことで いうと？（「だれが」が はいって いるのを えらぼう）');
 shuf(it.sum.map(function(x,j){return {s:x,j:j}})).forEach(function(o){var b=btn(o.s,'',function(){var m=document.getElementById('m');
  if(o.j===0){b.className='btn ok';logAns('kotoba-jun',it.id,1,'sum');c.innerHTML='';m.innerHTML=T('そう！ ひとことで いえたね。');ktWin(o.s)}
  else{KT.miss++;b.className='btn ng';b.disabled=true;logAns('kotoba-jun',it.id,0,'sum');
   if(KT.miss>=3){c.innerHTML='';ktReveal('<p class="wa">'+T(it.sum[0])+'</p>');return}
   m.innerHTML=T(o.j===1?'「だれが」が ないね。だれの おはなしかな？':'おはなしの ことと ちがうね。')}});c.appendChild(b)})}
function ktTipsHtml(){return '<div class="tips"><h3>ことばの コツ（おうちで）</h3>'+
 '<p><b>1. 型を きめる</b>：「だれが・どこで・なにを・どうした」の順で話す。カードを指さしながら話すと続けやすい。</p>'+
 '<p><b>2. 言い直して見せる</b>：話がつながらない時は注意せず、「○○くんが、△△したってこと？」と大人が正しい形で言い直す（リキャスト）。</p>'+
 '<p><b>3. 主語を聞く</b>：「それ、だれのこと？」と短く、おだやかに。</p>'+
 '<p><b>4. 一言でいうと？</b>：先に一言でまとめてから、くわしく話してもらう。</p>'+
 '<p><b>5. 順番に話す</b>：「はじめに・つぎに・さいごに」で出来事を並べる。アプリの「じゅんばん」と同じ形です。</p>'+
 '<p class="holdhint">伸び悩むときは、学校の通級や言語聴覚士（ST）への相談も検討してください。</p></div>'}

// ===== v23 ちり =====
var CH={n:0,sess:0,type:null,it:null,miss:0,step:0,max:2,reg:null};
var CH_TYPE={tama:'たまの ちり・ちず',ken:'{都道府県|とどうふけん}'};
function chSec(it){return it.t==='tama'?'chiri-tama':'chiri-ken'}
function chProg(){var p=eprog();if(!p.chiri)p.chiri={};return p}
function chMap(hl,tint,show){var h='<svg class="chmap" viewBox="0 0 440 560" xmlns="http://www.w3.org/2000/svg">',i,k,f,s;
 for(i=0;i<CHIRI_KEN.length;i++){k=CHIRI_BY[CHIRI_KEN[i][0]];f='#efe6cf';s='#d8cba8';
  if(tint)f=CHIRI_REGBY[k.reg].c;
  if(hl&&hl.length&&k.id===hl[0]){f='#ffb347';s='#e07a00'}else if(hl&&hl.indexOf(k.id)>0){f='#ffe0a8';s='#e07a00'}
  h+='<rect x="'+(k.x*40+2)+'" y="'+(k.y*40+2)+'" width="36" height="36" rx="6" fill="'+f+'" stroke="'+s+'" stroke-width="'+(hl&&hl.indexOf(k.id)>=0?3:1.5)+'"/>'}
 return h+'</svg>'+(show?'<p class="holdhint">'+T('ちずの イメージです（ほんものの かたちとは ちがうよ）')+'</p>':'')}
function chLegend(){var h='<div class="chleg">',i;for(i=0;i<CHIRI_REG.length;i++)h+='<span style="background:'+CHIRI_REG[i].c+'">'+T(CHIRI_REG[i].m)+'</span>';return h+'</div>'}
function chPick(type,easy){var p=chProg(),all=chiriItems(S.g),lvN=curLv('chiri')||1,pool,r=Math.random(),rev=(dprog().review.chiri||[]),byId={},i;
 for(i=0;i<all.length;i++)byId[all[i].id]=all[i];
 function ok(it){return !type||it.t===type}
 if(S.forceEasy){S.forceEasy=0;easy=1}
 if(easy)lvN=1;else if(r<0.1&&rev.length){for(i=rev.length-1;i>=0;i--)if(byId[rev[i]]&&ok(byId[rev[i]]))return byId[rev[i]]}
 else if(r<0.3&&lvN>1)lvN--;
 pool=all.filter(function(it){return ok(it)&&it.lv===lvN&&!p.chiri[it.id]});
 if(!pool.length)pool=all.filter(function(it){return ok(it)&&it.lv===lvN});
 if(!pool.length)pool=all.filter(ok);
 if(CH.it&&pool.length>1)pool=pool.filter(function(it){return it.id!==CH.it.id});
 return shuf(pool)[0]}
function chHome(){osuCancel();var p=chProg(),all=chiriItems(S.g),done=0,i;for(i=0;i<all.length;i++)if(p.chiri[all[i].id])done++;
 el('<div class="top">'+eggChip()+'<span class="lvchip">'+lvStars(curLv('chiri'))+'</span></div><h1>'+T('🗾 ちり')+'</h1><p style="text-align:center">'+T('{多摩|たま}や {東京|とうきょう}、{都道府県|とどうふけん}を しろう。')+'<br>'+T('できた '+done+' / '+all.length)+'</p><div id="l"></div>');
 var l=document.getElementById('l');
 l.appendChild(btn('🏔️ {多摩|たま}や {東京|とうきょう}の ちり・ちず','big',function(){chStart('tama')}));
 l.appendChild(btn('🗾 {都道府県|とどうふけん}','big',function(){chStart('ken')}));
 l.appendChild(btn('🎲 おまかせ','',function(){chStart(null)}));
 app.appendChild(btn('← もどる','',home))}
function chStart(type){CH.type=type;CH.n=0;CH.sess=5;CH.it=null;S.retried=0;CH.it=chPick(type);chPlay()}
function chNext(){S.retried=0;if(osuActive()){osuAdvance();return}CH.n++;if(CH.n>=CH.sess){chEnd();return}CH.it=chPick(CH.type);chPlay()}
function chEnd(){el('<h1 class="done">'+T('ちりの れんしゅう おわり！ 🎉')+'</h1><p style="text-align:center;font-size:26px">'+T('{日本|にほん}の ことが また ひとつ わかったね。')+'</p><div id="n"></div>');
 var n=document.getElementById('n');n.appendChild(btn('もっと やる','big',function(){chStart(CH.type)}));n.appendChild(btn('ちりに もどる','',chHome))}
function chPlay(){var it=CH.it;CH.miss=0;CH.step=0;CH.reg=null;if(!it){chHome();return}
 if(it.t==='tama')chTama();else if(it.k==='pos')chPos();else if(it.k==='cap')chCap();else if(it.k==='nbr')chNbr();else chMei()}
function chTop(){var tot=osuActive()?'':' '+(CH.n+1)+' / '+CH.sess;return '<div class="top">'+eggChip()+'<span>'+T(CH_TYPE[CH.it.t]+tot)+'</span></div>'}
function chWin(say){var it=CH.it,p=chProg(),first=!p.chiri[it.id],ro=retryOpts();
 logDone(chSec(it),it.id,CH.miss,'done',ro);if(first){p.chiri[it.id]=1;save(D)}
 var ev=giveEgg(first),n=document.getElementById('n');if(say)ktSay(say);
 function fill(){n.innerHTML='';afterWin(n,function(nn){nn.appendChild(btn(CH.n+1<CH.sess?'つぎへ':'おわり','big',chNext));nn.appendChild(btn('ちりに もどる','',chHome))})}
 S.retried=0;
 if(ev.evolved){showEvolve(ev,function(){el(chTop()+'<div class="worked"><p>'+T('できたね！')+'</p></div><div id="eggbox"></div><div id="n"></div>');eggPop({eggs:eprog().eggs});var nn=document.getElementById('n');afterWin(nn,function(x){x.appendChild(btn(CH.n+1<CH.sess?'つぎへ':'おわり','big',chNext))})});return}
 if(ev.got)eggPop(ev);fill()}
function chReveal(html,hl){var it=CH.it,n=document.getElementById('n'),m=document.getElementById('m'),mp=document.getElementById('mp');
 try{noteLv('chiri',false,it.id)}catch(e){}
 if(mp&&hl)mp.innerHTML=chMap(hl,false,false);
 m.innerHTML='<div class="worked"><p>'+T('いっしょに たしかめよう。')+'</p>'+html+'</div>';n.innerHTML='';
 var c=document.getElementById('c');if(c)c.innerHTML='';
 n.appendChild(btn('もういっかい','big',function(){logAns(chSec(it),it.id,0,'retry');S.retried=1;chPlay()}));
 n.appendChild(btn('つぎの やさしい もんだい','',function(){S.retried=0;if(osuActive()){osuAdvance();return}S.forceEasy=1;CH.n++;if(CH.n>=CH.sess){chEnd();return}CH.it=chPick(CH.type);chPlay()}))}
// 1つの ステップ: o={q,mapHtml,choices:[せいかい,...],step,hints:[...],onOk(),reveal,hl}
function chStep(o){var it=CH.it,h=chTop();
 if(o.mapHtml)h+='<div id="mp" class="chmapbox">'+o.mapHtml+'</div>';else h+='<div id="mp" class="chmapbox"></div>';
 h+=(o.intro?'<div class="ktsit"><p>'+T(o.intro)+'</p></div>':'')+'<div class="q">'+T(o.q)+'</div><div id="lg"></div><div id="c"></div><div class="msg" id="m"></div><div id="eggbox"></div><div id="n"></div>';
 el(h,1);
 var c=document.getElementById('c'),m=document.getElementById('m'),mp=document.getElementById('mp'),stepMiss=0;
 shuf(o.choices.map(function(x,j){return {s:x,ok:j===0}})).forEach(function(oo){var b=btn(oo.s,'',function(){
  if(b.disabled)return;
  if(oo.ok){b.className='btn ok';logAns(chSec(it),it.id,1,o.step);o.onOk()}
  else{CH.miss++;stepMiss++;b.className='btn ng';b.disabled=true;logAns(chSec(it),it.id,0,o.step);
   if(CH.miss>=CH.max){chReveal(o.reveal,o.hl);return}
   if(o.onHint)o.onHint(stepMiss,mp);
   m.innerHTML=T(o.hints[Math.min(stepMiss-1,o.hints.length-1)])}});c.appendChild(b)})}
function chTama(){var it=CH.it;CH.max=2;
 chStep({q:it.q,choices:it.ch,step:'ask',hints:['ヒント：'+it.hint],reveal:'<p class="wa">'+T(it.ch[0])+'</p><p>'+T(it.hint)+'</p>',
  onOk:function(){document.getElementById('m').innerHTML=T('そう！ '+it.ch[0]);document.getElementById('c').innerHTML='';chWin('こたえは、'+ktPlain(it.ch[0])+' だね。')}})}
function chOthers(k,n,sameReg){var a=[],r=CHIRI_BY[k].reg,pool=CHIRI_KEN.map(function(x){return x[0]}).filter(function(id){return id!==k&&id!=='tokyo'&&(sameReg?CHIRI_BY[id].reg===r:CHIRI_BY[id].reg!==r)});
 pool=shuf(pool);a=pool.slice(0,n);if(a.length<n){pool=shuf(CHIRI_KEN.map(function(x){return x[0]}).filter(function(id){return id!==k&&id!=='tokyo'&&a.indexOf(id)<0}));while(a.length<n)a.push(pool.shift())}
 return a}
function chPos(){var it=CH.it,k=CHIRI_BY[it.ken],twoStep=it.lv>=2,name;CH.max=twoStep?3:2;
 function stepName(regDone){
  var ch=[cKen(k.id)].concat(chOthers(k.id,2,twoStep).map(cKen)),first=k.r.charAt(0),rev='<p class="wa">'+T(cKen(k.id))+'</p><p>'+T(cReg(k.reg))+'</p>';
  chStep({q:(regDone?cReg(k.reg)+'の なかで、':'')+'ひかっている ところは どこかな？',mapHtml:chMap([k.id],regDone,true),choices:ch,step:'name',hints:['ヒント：なまえは「'+first+'」から はじまるよ','もういちど ちずを よく みよう'],hl:[k.id],reveal:rev,
   onOk:function(){document.getElementById('c').innerHTML='';document.getElementById('m').innerHTML=T('そう！ '+cKen(k.id)+'（'+cReg(k.reg)+'）');chWin('ひかっているのは、'+ktPlain(cKen(k.id))+'。'+ktPlain(cReg(k.reg))+'です。')}})}
 if(!twoStep){stepName(false);return}
 var regs=[k.reg],others=shuf(CHIRI_REG.map(function(r){return r.id}).filter(function(r){return r!==k.reg}));regs=regs.concat(others.slice(0,2));
 chStep({q:'ひかっている ところは どの {地方|ちほう}かな？',mapHtml:chMap([k.id],false,true),choices:regs.map(cReg),step:'reg',hints:['ヒント：ちずの いろと {地方|ちほう}の いろを くらべてみよう','もういちど ちずを よく みよう'],hl:[k.id],
  onHint:function(sm,mp){var l=document.getElementById('lg');mp.innerHTML=chMap([k.id],true,true);l.innerHTML=chLegend()},
  reveal:'<p class="wa">'+T(cKen(k.id))+'</p><p>'+T(cReg(k.reg))+'</p>',
  onOk:function(){stepName(true)}})}
function chCap(){var it=CH.it,k=CHIRI_BY[it.ken],all=CHIRI_KEN.map(function(x){return x[0]}).filter(function(id){return id!==it.ken&&id!=='tokyo'}),ch,same,first,hint;CH.max=2;
 ch=[cCap(k.id)].concat(shuf(all).slice(0,2).map(cCap));
 same=k.cap&&k.cap.replace(/市$/,'')===k.n.replace(/[県府都]$/,'');first=k.cr.charAt(0);
 hint=cReg(k.reg)+'の {県|けん}だよ。'+(same?'{県|けん}の なまえと おなじ ひびきの まちだよ。':'{県|けん}の なまえとは ちがう なまえの まちだよ。')+'「'+first+'」から はじまるよ';
 chStep({q:cKen(k.id)+'の '+(k.id==='hokkaido'?'{道庁所在地|どうちょうしょざいち}':'{県庁所在地|けんちょうしょざいち}')+'は どこ？',mapHtml:chMap([k.id],false,true),choices:ch,step:'ask',hints:['ヒント：'+hint],hl:[k.id],
  reveal:'<p class="wa">'+T(cCap(k.id))+'</p><p>'+T(cKen(k.id))+'</p>',
  onOk:function(){document.getElementById('c').innerHTML='';document.getElementById('m').innerHTML=T('そう！ '+cCap(k.id));chWin(ktPlain(cKen(k.id))+'の けんちょうしょざいちは、'+ktPlain(cCap(k.id))+'です。')}})}
function chNbr(){var it=CH.it,k=CHIRI_BY[it.ken],far=shuf(['osaka','hokkaido','okinawa','fukuoka','aichi','hiroshima','miyagi','kyoto']).slice(0,2);CH.max=2;
 chStep({q:cKen('tokyo')+'と となりあって いる {県|けん}は どれ？',mapHtml:chMap(['tokyo'],false,true),choices:[cKen(k.id)].concat(far.map(cKen)),step:'ask',hints:['ヒント：'+cKen(k.id)+'は、'+cKen('tokyo')+'の '+CHIRI_NBR[k.id]+'の ほうに あるよ'],hl:['tokyo',k.id],
  reveal:'<p class="wa">'+T(cKen(k.id))+'</p><p>'+T(cKen('tokyo')+'の '+CHIRI_NBR[k.id]+'に ある {県|けん}だよ')+'</p>',
  onOk:function(){document.getElementById('c').innerHTML='';document.getElementById('m').innerHTML=T('そう！ '+cKen(k.id));document.getElementById('mp').innerHTML=chMap(['tokyo',k.id],false,true);chWin(ktPlain(cKen('tokyo'))+'の となりは、'+ktPlain(cKen(k.id))+'。')}})}
function chMei(){var it=CH.it,k=CHIRI_BY[it.ken];CH.max=2;
 chStep({q:it.q,choices:[cKen(k.id)].concat(it.d.map(cKen)),step:'ask',hints:['ヒント：'+it.hint],hl:[k.id],reveal:'<p class="wa">'+T(cKen(k.id))+'</p><p>'+T(it.hint)+'</p>',
  onOk:function(){document.getElementById('c').innerHTML='';document.getElementById('m').innerHTML=T('そう！ '+cKen(k.id));document.getElementById('mp').innerHTML=chMap([k.id],false,true);chWin(ktPlain(cKen(k.id))+'だね。')}})}

function ktOsuDay(){if(window.KT_OSU!=null)return !!window.KT_OSU;return Math.floor((Date.now()+9*3600000)/86400000)%2===0}
function osuStart(){S.osu={on:1,list:buildOsu(S.g),idx:0,day:ymd()};logAns('osusume',ymd(),1,'start');osuPlay()}
function osuPlay(){var it,dan,n;if(!osuActive())return;if(S.osu.idx>=S.osu.list.length){osuEnd();return}
 it=S.osu.list[S.osu.idx];
 if(it.kind==='bunsho')startBunsho(it.i);
 else if(it.kind==='geo')gstart(it.i);
 else if(it.kind==='calc'){S.ck=it.ck||'add';S.cq=calcNew(S.ck);calcPlay()}
 else if(it.kind==='eigo'){EG.sess=eigoPickWords(1);EG.si=0;eigoSpPlay()}
 else if(it.kind==='chiri'){CH.type=null;CH.n=0;CH.sess=1;S.retried=0;CH.it=chPick(null,1);chPlay()}
 else if(it.kind==='kotoba'){KT.type=null;KT.n=0;KT.sess=1;S.retried=0;KT.it=ktPick(null,1);ktPlay()}
 else{dan=S.g==='g2'?2+Math.floor(Math.random()*4):2+Math.floor(Math.random()*8);if(dan<2)dan=2;if(dan>9)dan=9;KU.dan=dan;n=1+Math.floor(Math.random()*9);KU.qis=[n];KU.qi=0;kukuQ()}}
function osuAdvance(){if(!S.osu)return;S.osu.idx++;if(S.osu.idx>=S.osu.list.length){osuEnd();return}osuPlay()}
function osuEnd(){var p=eprog();if(S.osu)S.osu.on=0;p.osuday=ymd();p.osudone=1;save(D);logAns('osusume',ymd(),1,'done',{done:1,first:1,miss:0});
 el('<h1 class="done">'+T('きょうの おすすめ できたね！ 🎉')+'</h1><p style="text-align:center;font-size:28px">'+T('よく がんばったね。えらすぎ！')+'</p><div id="eggbox"></div><div id="n"></div>');
 document.getElementById('n').appendChild(btn('はじめに もどる','big',home));
 document.getElementById('n').appendChild(btn('🦖 {恐竜|きょうりゅう}ずかん','',zukan))}
function osuCardHtml(){var p=eprog(),done=p.osuday===ymd()&&p.osudone,h='<div class="osucard" id="osucard">';
 h+='<h3>'+T('☀️ きょうの おすすめ')+'</h3>';
 if(S.g==='g2')h+='<p>'+T('得意な {九九|くく}と {計算|けいさん}から はじめて、短い {文章|ぶんしょう}{題|だい}と {英語|えいご}を 少し、さいごは また 得意な もんだい。6〜8もん。')+'</p>';
 else h+='<p>'+T('得意な もんだいから はじめて、{文章|ぶんしょう}{題|だい}と {図形|ずけい}、{綴|つづ}りを 少し、さいごは また 得意な もんだい。6〜8もん。')+'</p>';
 if(done)h+='<p class="holdhint">'+T('きょうは やったよ。もういちど やることも できるよ')+'</p>';
 h+='</div>';return h}
function osuBindCard(){var box=document.getElementById('osucard');if(!box)return;
 box.appendChild(btn(eprog().osuday===ymd()&&eprog().osudone?'もういちど はじめる':'▶︎ はじめる','big',osuStart))}

function mangaStrip(s){return String(s||'').replace(/\{([^|}]+)\|[^}]+\}/g,'$1').replace(/\s+/g,'')}
function mangaHintScore(t,ans){if(!t||!ans)return 0;if(t.indexOf(ans)>=0)return 1000+ans.length;var best=0,len,i;for(len=ans.length;len>=3;len--){for(i=0;i<=ans.length-len;i++){if(t.indexOf(ans.slice(i,i+len))>=0)return len}}return 0}
function mangaFindHint(ep,q){if(q.hint)return q.hint;var ans=mangaStrip(q.ch&&q.ch[0]||''),pg,k,t,i,j,u,sc,best=null,bestSc=0,pages=ep.pages||[];
 if(!ans)return null;
 for(i=0;i<pages.length;i++){pg=pages[i];for(j=0;j<(pg.k||[]).length;j++){k=pg.k[j];for(u=0;u<(k.it||[]).length;u++){t=mangaStrip(k.it[u].s);sc=mangaHintScore(t,ans);if(sc>bestSc){bestSc=sc;best={pi:i,ki:j,it:u,s:k.it[u].s}}}}}
 return best}
function mangaHintHtml(ep,q){var h=mangaFindHint(ep,q),pg,k,src='';
 if(!h)return '<div class="mhint"><p>'+T('まんがを もういちど よんでみよう')+'</p></div>';
 pg=ep.pages[h.pi];k=pg.k[h.ki];if(k&&k.img)src='img/'+ep.id+'/'+k.img+'.webp';
 return '<div class="mhint"><p class="holdhint">'+T('この こまを みてみよう')+'</p>'+(src?'<img src="'+src+'" alt="">':'')+'<p class="hs"><span class="qem">'+T(h.s)+'</span></p></div>'}
function showMangaAnswer(q){var e=S.ep;
 el('<div class="top"><span>'+T('クイズ ')+(S.qi+1)+' / '+e.quiz.length+'</span></div><div class="q">'+T(q.q)+'</div>'+
  '<div class="worked"><p>'+T('いっしょに みてみよう。また あとで やってみよう')+'</p><p class="wa">'+T(q.ch[0])+'</p></div><div id="n"></div>',1);
 var n=document.getElementById('n');
 n.appendChild(btn('もういっかい','big',function(){logAns('manga',e.id+'-q'+(S.qi+1),0,'retry');S.retried=1;S.qs=0;S.qmiss=0;quiz()}));
 n.appendChild(btn('つぎへ','',function(){S.retried=0;S.qs=0;S.qmiss=0;S.qi++;if(S.qi<e.quiz.length)quiz();else fin()}));
 n.appendChild(btn('📖 まんがを もういちど {読|よ}む','',function(){S.pi=0;panel()}))}


function home(){osuCancel();
 el('<h1>'+T('かんがえる {教室|きょうしつ}')+'</h1><p style="text-align:center">'+T('だれが やるかな？')+'</p><div class="chips" id="who"></div><div id="menu"></div><div class="ver">'+APP_VERSION+'</div>');
 var w=document.getElementById('who');
 [['g2','2{年生|ねんせい}'],['g4','4{年生|ねんせい}']].forEach(function(x){
  w.appendChild(btn(x[1],S.g===x[0]?'sel':'',function(){S.g=x[0];D._last=x[0];save(D);home()}))});
 var m=document.getElementById('menu');
 if(!S.g){m.innerHTML='<p style="text-align:center">'+T('{上|うえ}の ボタンを おしてね')+'</p>';return}
 var p=prog(S.g);
 m.innerHTML=eggBarHtml()+timeChipHtml()+osuCardHtml()+'<h2>'+T('🔢 {算数|さんすう}')+'</h2>';
 osuBindCard();
 m.appendChild(btn('{文章|ぶんしょう}{問題|もんだい}  ⭐'+p.stars,'big',list));
 m.appendChild(btn('✏️ {計算|けいさん}（{筆算|ひっさん}）','big',calcHome));
 m.appendChild(btn('📐 {図形|ずけい}  ⭐'+gprog().gstars,'big',glist));
 var h=document.createElement('h2');h.innerHTML=T('📚 まんがで まなぶ')+'  ⭐'+mstars(p);m.appendChild(h);
 MANGA.forEach(function(tp){m.appendChild(btn(tp.icon+' '+tp.title,'big',function(){S.tp=tp;eps()}))});
 var hk=document.createElement('h2');hk.innerHTML=T('🗣️ ことば');m.appendChild(hk);
 m.appendChild(btn('🗣️ だれが・どうした','big',ktHome));
 m.appendChild(btn('🗾 ちり（{多摩|たま}・{都道府県|とどうふけん}）','big',chHome));
 m.appendChild(btn('🎵 {九九|くく}の {歌|うた}','big',kukuHome));
 m.appendChild(btn('🔤 {英語|えいご}','big',eigoHome));
 m.appendChild(btn('🦖 {恐竜|きょうりゅう}ずかん','big',zukan));
 var hold=btn('👪 おうちの{人|ひと}へ（おこづかい）','hold','');holdGate(hold,allowance);m.appendChild(hold);
 var hint=document.createElement('p');hint.className='holdhint';hint.innerHTML=T('おうちの 人だけ：ボタンを 3びょう ながおし');m.appendChild(hint);
}
function list(){osuCancel();
 var p=prog(S.g),ps=PROBLEMS[S.g];
 el('<div class="top"><span>⭐ '+p.stars+'</span>'+eggChip()+'</div><h1>'+T('{問題|もんだい}を {選|えら}ぼう')+'</h1><div class="chips" id="l"></div>');
 var l=document.getElementById('l');
 ps.forEach(function(q,i){l.appendChild(btn((p.done[i]?'✅ ':'')+'{問題|もんだい} '+(i+1)+(q.lv?(' ·'+q.lv):''),p.done[i]?'ok':'',function(){startBunsho(i)}))});
 app.insertBefore(btn('🎲 おまかせ（ランダム）','big',pick),document.getElementById('l'));
 app.appendChild(btn('← もどる','',home));
}

// ---- 難易度（1〜3）。たくさん 成功してから 少しずつ 上げる。2回 続くと 下げる ----
var LV_MAX=3,LV_UP_STREAK=3,LV_UP_N=5,LV_UP_RATE=0.8,LV_DOWN_STREAK=2;
function dsec(sec){if(!sec)return '';if(String(sec).indexOf('eigo')===0)return 'eigo';if(String(sec).indexOf('kotoba')===0)return 'kotoba';if(String(sec).indexOf('chiri')===0)return 'chiri';return sec}
function dprogOf(g){var p=prog(g||S.g);if(!p.diff)p.diff={bunsho:1,geo:1,calc:1,eigo:1};if(!p.dhist)p.dhist={bunsho:[],geo:[],calc:[],eigo:[]};if(!p.review)p.review={bunsho:[],geo:[],calc:[],eigo:[]};
 ['bunsho','geo','calc','eigo','kotoba','chiri'].forEach(function(s){if(p.diff[s]==null)p.diff[s]=1;if(!p.dhist[s])p.dhist[s]=[];if(!p.review[s])p.review[s]=[]});return p}
function dprog(){return dprogOf(S.g)}
function curLvFor(g,sec){var s=dsec(sec);if(s!=='bunsho'&&s!=='geo'&&s!=='calc'&&s!=='eigo'&&s!=='kotoba'&&s!=='chiri')return 0;return Math.max(1,Math.min(LV_MAX,dprogOf(g).diff[s]||1))}
function curLv(sec){return curLvFor(S.g,sec)}
function lvStars(n){var s='',i;for(i=1;i<=LV_MAX;i++)s+=(i<=n?'★':'☆');return s}
function levelBlockHtml(g){var h='<div class="logsec"><p><b>'+T('いまの レベル')+'</b></p>',rows=[['bunsho','{文章|ぶんしょう}{題|だい}'],['geo','{図形|ずけい}'],['calc','{計算|けいさん}'],['eigo','{英語|えいご}'],['kotoba','ことば'],['chiri','ちり']],i,lv;
 for(i=0;i<rows.length;i++){lv=curLvFor(g,rows[i][0]);h+='<div class="logrow"><span class="loglab">'+T(rows[i][1])+'</span><span class="lvchip">'+lvStars(lv)+'（'+lv+'）</span></div>'}
 return h+'<p class="holdhint">'+T('3かい 連続で はじめに できると 上がるよ。2かい 続くと やさしくするよ')+'</p></div>'}
function addReview(sec,id){var p=dprog(),s=dsec(sec),arr,k=String(id);if(!p.review[s])return;arr=p.review[s];if(arr.indexOf(k)<0)arr.push(k);while(arr.length>30)arr.shift()}
function dropReview(sec,id){var p=dprog(),s=dsec(sec),arr,k=String(id),i;if(!p.review[s])return;arr=p.review[s];i=arr.indexOf(k);if(i>=0)arr.splice(i,1)}
function noteLv(sec,firstOk,id){var p=dprog(),s=dsec(sec),lv;if(s!=='bunsho'&&s!=='geo'&&s!=='calc'&&s!=='eigo'&&s!=='kotoba'&&s!=='chiri')return;
 lv=p.diff[s]||1;p.dhist[s].push({ok:firstOk?1:0,id:String(id),lv:lv,t:Date.now()});while(p.dhist[s].length>20)p.dhist[s].shift();
 if(firstOk)dropReview(s,id);else addReview(s,id);adjustLv(s);save(D)}
function adjustLv(sec){var p=dprog(),s=dsec(sec),h=p.dhist[s]||[],lv=p.diff[s]||1,i,okrow=0,missrow=0,last,n=0,ok=0;
 if(!h.length)return;
 for(i=h.length-1;i>=0;i--){if(h[i].ok){if(missrow===0)okrow++;else break}else{if(okrow===0)missrow++;else break}}
 if(missrow>=LV_DOWN_STREAK&&lv>1){p.diff[s]=lv-1;return}
 okrow=0;for(i=h.length-1;i>=0;i--){if((h[i].lv||lv)!==lv)break;if(h[i].ok)okrow++;else break}
 last=h.filter(function(x){return (x.lv||lv)===lv}).slice(-LV_UP_N);
 for(i=0;i<last.length;i++){n++;if(last[i].ok)ok++}
 if((okrow>=LV_UP_STREAK||(n>=LV_UP_N&&ok/n>=LV_UP_RATE))&&lv<LV_MAX)p.diff[s]=lv+1}
function pickTarget(sec){var p=dprog(),s=dsec(sec),lv=p.diff[s]||1,r=Math.random(),rev=p.review[s]||[];
 if(S.forceEasy){S.forceEasy=0;return {kind:'lv',lv:1}}
 if(r<0.10&&rev.length)return {kind:'review'};
 if(r<0.30&&lv>1)return {kind:'lv',lv:lv-1};
 return {kind:'lv',lv:lv}}
function pickIndexed(ps,isDone,seen,curI,sec,idOf){
 var target=pickTarget(sec),c=[],i,want,ids,lvof;
 function lvofq(q){return q.lv||2}
 if(target.kind==='review'){
  ids=dprog().review[dsec(sec)]||[];
  for(i=0;i<ps.length;i++)if(ids.indexOf(String(idOf(i)))>=0&&i!==curI&&!seen[i])c.push(i);
  if(!c.length)for(i=0;i<ps.length;i++)if(ids.indexOf(String(idOf(i)))>=0&&i!==curI)c.push(i);
  if(c.length)return c[Math.floor(Math.random()*c.length)];
  target={kind:'lv',lv:curLv(sec)}
 }
 want=target.lv;
 for(i=0;i<ps.length;i++)if(!seen[i]&&!isDone(i)&&lvofq(ps[i])===want)c.push(i);
 if(!c.length)for(i=0;i<ps.length;i++)if(!seen[i]&&!isDone(i)&&lvofq(ps[i])<=want)c.push(i);
 if(!c.length)for(i=0;i<ps.length;i++)if(!seen[i]&&lvofq(ps[i])===want)c.push(i);
 if(!c.length)for(i=0;i<ps.length;i++)if(lvofq(ps[i])===want&&i!==curI)c.push(i);
 if(!c.length)for(i=0;i<ps.length;i++)if(i!==curI)c.push(i);
 if(!c.length)for(i=0;i<ps.length;i++)c.push(i);
 return c[Math.floor(Math.random()*c.length)]
}
function qHtml(q,em){var raw=q.q||'',parts=raw.split('。').filter(function(x){return x.length}),last,head;
 if(parts.length>1){last=parts.pop();head=parts.join('。')+'。';
  if(/か/.test(last))return T(head)+(em?'<span class="qem">':'')+T(last)+'。'+(em?'</span>':'')}
 return (em?'<span class="qem">':'')+T(raw)+(em?'</span>':'')}
function startBunsho(i){S.i=i;S.step=1;S.sel=[];S.miss=0;S.ansMiss=0;S.hintQ=0;S.retried=0;play()}
function retryBunsho(){logAns('bunsho',S.i+1,0,'retry');S.step=1;S.sel=[];S.miss=0;S.ansMiss=0;S.hintQ=0;S.retried=1;play()}
function showWorkedBunsho(){var q=PROBLEMS[S.g][S.i],unit=T(q.unit||''),ans=q.at!=null?q.at:q.ans;
 noteLv('bunsho',0,S.i+1);
 el('<div class="top"><span>'+T('{問題|もんだい} ')+(S.i+1)+'</span></div><div class="q">'+qHtml(q,1)+'</div>'+
  '<div class="worked"><p>'+T('いっしょに みてみよう。また あとで やってみよう')+'</p>'+
  '<p>'+T('① きかれているのは：')+' '+T(q.ask[0])+'</p>'+
  '<p>'+T('② {使|つか}う {数|かず}：')+' '+(q.need||[]).join(', ')+'</p>'+
  '<p>'+T('③ {式|しき}：')+' '+esc(String(q.ops[0]))+'</p>'+
  '<p class="wa">'+T('④ {答|こた}え：')+' '+ans+' '+unit+'</p></div><div id="n"></div>',1);
 var n=document.getElementById('n');
 n.appendChild(btn('もういっかい','big',retryBunsho));
 n.appendChild(btn('つぎの やさしい {問題|もんだい}','',function(){S.retried=0;if(osuActive()){osuAdvance();return}S.forceEasy=1;pick()}));
 n.appendChild(btn('{問題|もんだい} いちらん','',list))}
function showWorkedGeo(){var q=GEO[S.g][S.gi],ans=q.at!=null?q.at:q.ans,unit='';
 if(q.steps){var last=q.steps[q.steps.length-1];if(last&&last.unit)unit=T(last.unit);if(last&&last.ans!=null&&ans==null)ans=last.ans}
 noteLv('geo',0,S.gi+1);
 el('<div class="top"><span>'+T('📐 '+q.cat)+'</span></div><div class="q">'+T(q.q)+'</div>'+
  '<div class="gwrap"><svg class="geo" viewBox="0 0 400 300">'+q.svg+'</svg></div>'+
  '<div class="worked"><p>'+T('いっしょに みてみよう。また あとで やってみよう')+'</p>'+
  '<p class="wa">'+T('{答|こた}え：')+' '+(typeof ans==='string'?T(ans):ans)+' '+unit+'</p></div><div id="n"></div>',1);
 var n=document.getElementById('n');
 n.appendChild(btn('もういっかい','big',retryGeo));
 n.appendChild(btn('つぎの やさしい {問題|もんだい}','',function(){S.retried=0;if(osuActive()){osuAdvance();return}S.forceEasy=1;gpick()}));
 n.appendChild(btn('{問題|もんだい} いちらん','',glist))}
function retryGeo(){logAns('geo',S.gi+1,0,'retry');S.retried=1;S.gs=0;S.gmiss=0;S.gov='';S.glab='';gplay()}

// ランダム: このセッションで まだ 出していない 問題から（まだ 正解していない 問題を ゆうせん）
function pick(){
 var ps=PROBLEMS[S.g],p=prog(S.g);if(!S.seen)S.seen={};if(!S.seen[S.g])S.seen[S.g]={};var sn=S.seen[S.g];
 var i=pickIndexed(ps,function(i){return !!p.done[i]},sn,S.i,'bunsho',function(i){return i+1});
 startBunsho(i)
}
var STEPS=['','① {何|なに}を きかれている？','② {使|つか}う {数|かず}は どれ？（{全部|ぜんぶ} {選|えら}んでね）','③ どんな {式|しき}に なる？','④ {答|こた}えを {入|い}れよう'];
function choose(c,m,arr,right,next,onMiss){shuf(arr).forEach(function(t){var b=btn(t,'',function(){
  if(t===right){b.className='btn ok';m.innerHTML=T('そうだね！ よく {読|よ}めたね 👍');next()}
  else{b.className='btn ng';onMiss();if(document.getElementById('c'))m.innerHTML=T('だいじょうぶ。もういちど ゆっくり {読|よ}んでみよう')}});c.appendChild(b)})}
function play(){
 var q=PROBLEMS[S.g][S.i],em=S.step===1&&((q.lv||2)<=1||S.hintQ);if(!S.seen)S.seen={};if(!S.seen[S.g])S.seen[S.g]={};S.seen[S.g][S.i]=1;
 el('<div class="top"><span>'+T('{問題|もんだい} ')+(S.i+1)+'</span><span class="lvchip">'+T('レベル ')+(q.lv||'')+'</span><span>⭐ '+prog(S.g).stars+'</span></div>'+
  '<div class="q">'+qHtml(q,em)+'</div><div class="step">'+T(STEPS[S.step])+(S.hintQ&&S.step===1?'　'+T('黄色の ところを よく みてね'):'')+'</div><div id="c"></div><div class="msg" id="m"></div>',1);
 var c=document.getElementById('c'),m=document.getElementById('m');
 function next(){S.step++;S.sel=[];setTimeout(play,700)}
 function afterMiss(stepName){S.miss++;logAns('bunsho',S.i+1,0,stepName);if(S.miss>=3){showWorkedBunsho();return true}return false}
 if(S.step===1)choose(c,m,q.ask,q.ask[0],next,function(){afterMiss('ask')});
 else if(S.step===3)choose(c,m,q.ops,q.ops[0],next,function(){afterMiss('op')});
 else if(S.step===2){
  var decoy=q.decoy!==undefined?q.decoy:q.nums[0]+(S.g==='g2'?10:100),opts=q.nums.slice();
  if(opts.indexOf(decoy)<0)opts.push(decoy);
  var w=document.createElement('div');w.className='chips';c.appendChild(w);
  shuf(opts).forEach(function(n){var b=btn(String(n),'',function(){
   var k=S.sel.indexOf(n);if(k<0){S.sel.push(n);b.className='btn sel'}else{S.sel.splice(k,1);b.className='btn'}});w.appendChild(b)});
  c.appendChild(btn('これで いい！','big',function(){
   var ok=S.sel.length===q.need.length&&q.need.every(function(n){return S.sel.indexOf(n)>=0});
   if(ok){m.innerHTML=T('ばっちり！ {数|かず}を {見|み}つけられたね');next()}
   else{if(!afterMiss('need'))m.innerHTML=T('{問題|もんだい}の {中|なか}の {数|かず}を もういちど さがしてみよう')}}));
 } else {
  var fb=btn('🖼 {図|ず}を {見|み}る','',function(){fb.outerHTML='<div class="fig">'+T(q.fig)+'</div>'});c.appendChild(fb);
  pad(c);
  var d=document.createElement('div');d.style.textAlign='center';
  d.innerHTML='<input id="a" type="text" inputmode="'+(q.frac?'text':'decimal')+'" autocomplete="off"> '+T(q.unit);c.appendChild(d);
  c.appendChild(btn('{答|こた}え{合|あ}わせ','big',function(){
   var raw=document.getElementById('a').value.replace(/[０-９．／]/g,function(s){return String.fromCharCode(s.charCodeAt(0)-65248)}).replace(/\s/g,''),fm=raw.match(/^(\d+)\/(\d+)$/),v=fm?(+fm[2]?fm[1]/fm[2]:NaN):parseFloat(raw);
   if(Math.abs(v-q.ans)<1e-9){var p=prog(S.g),st=S.retried?(S.miss===0?2:1):(S.miss===0?3:S.miss<3?2:1),first=!p.done[S.i];
    if(first){p.stars+=st}p.done[S.i]=true;logDone('bunsho',S.i+1,S.miss,'ans',retryOpts());S.retried=0;
    var ev=giveEgg(first);
    function win(){
     el('<h1 class="done">'+T('{正解|せいかい}！ 🎉')+'</h1><p style="text-align:center;font-size:48px">'+'⭐'.repeat(st)+'</p><p style="text-align:center">'+(q.at||q.ans)+' '+T(q.unit)+'</p><div id="eggbox"></div><div id="n"></div>');
     var n=document.getElementById('n');
     afterWin(n,function(n){n.appendChild(btn('🎲 おまかせで つぎへ','big',pick));n.appendChild(btn('{問題|もんだい} いちらん','',list))});
     if(ev.got)eggPop(ev)}
    if(ev.evolved)showEvolve(ev,win);else win();
   }else{S.ansMiss=(S.ansMiss||0)+1;if(afterMiss('ans'))return;
    if(S.ansMiss>=2){m.innerHTML=T('だいじょうぶ。{問題|もんだい}を もういちど よんでみよう');S.hintQ=1;S.ansMiss=0;S.step=1;S.sel=[];setTimeout(play,900);return}
    m.innerHTML=T('だいじょうぶ。{式|しき}を もういちど {計算|けいさん}してみよう')}}));
 }
 app.appendChild(btn('← いちらんへ','',list));
}
// ---- 図形 ----
function gprog(){var p=prog(S.g);if(!p.geo)p.geo={};if(!p.gstars)p.gstars=0;return p}
function glist(){osuCancel();
 var p=gprog(),ps=GEO[S.g];
 el('<div class="top"><span>⭐ '+p.gstars+'</span>'+eggChip()+'</div><h1>'+T('📐 {図形|ずけい}')+'</h1><div class="chips" id="l"></div>');
 var l=document.getElementById('l');
 ps.forEach(function(q,i){l.appendChild(btn((p.geo[i]?'✅ ':'')+(i+1)+'. '+q.cat,p.geo[i]?'ok':'',function(){gstart(i)}))});
 app.insertBefore(btn('🎲 おまかせ（ランダム）','big',gpick),document.getElementById('l'));
 app.appendChild(btn('← もどる','',home));
}
function gpick(){var ps=GEO[S.g],p=gprog();if(!S.gseen)S.gseen={};if(!S.gseen[S.g])S.gseen[S.g]={};var sn=S.gseen[S.g];
 var i=pickIndexed(ps,function(i){return !!p.geo[i]},sn,S.gi,'geo',function(i){return i+1});
 gstart(i)}
function gstart(i){S.gi=i;S.gs=0;S.gmiss=0;S.gov='';S.glab='';S.retried=0;if(!S.gseen)S.gseen={};if(!S.gseen[S.g])S.gseen[S.g]={};S.gseen[S.g][i]=1;gplay()}
function gplay(){
 var q=GEO[S.g][S.gi],st=q.steps[S.gs];
 el('<div class="top"><span>'+T('📐 '+q.cat)+'</span><span>'+(S.gs+1)+' / '+q.steps.length+'</span></div><div class="q">'+T(q.q)+'</div>'+
  '<div class="gwrap"><svg class="geo" viewBox="0 0 400 300" id="gsvg">'+q.svg+'<g id="glab">'+S.glab+'</g><g id="gov">'+S.gov+'</g></svg></div>'+
  '<div class="step">'+T(st.x)+'</div><div id="c"></div><div class="msg" id="m"></div>',1);
 var c=document.getElementById('c'),m=document.getElementById('m'),sv=document.getElementById('gsvg');
 function next(){if(S.gs+1<q.steps.length){S.gs++;setTimeout(gplay,700)}else setTimeout(gdone,700)}
 function nextBtn(){c.appendChild(btn('わかった！ つぎへ →','big',function(){S.gs++;if(S.gs<q.steps.length)gplay();else gdone()}))}
 function gmiss(step){S.gmiss++;logAns('geo',S.gi+1,0,step);if(S.gmiss>=2){showWorkedGeo();return true}return false}
 if(st.t==='ask'||st.t==='choice')choose(c,m,st.ch,st.ch[0],next,function(){gmiss(st.t)});
 else if(st.t==='num'){
  var d=document.createElement('div');d.style.textAlign='center';d.innerHTML='<input id="a" type="text" inputmode="decimal" autocomplete="off"> '+T(st.unit);c.appendChild(d);
  c.appendChild(btn('{答|こた}え{合|あ}わせ','big',function(){var v=parseFloat(document.getElementById('a').value.replace(/[０-９．]/g,function(s){return String.fromCharCode(s.charCodeAt(0)-65248)}));
   if(Math.abs(v-st.ans)<1e-9){m.innerHTML=T('{正解|せいかい}！');next()}else{if(!gmiss('num'))m.innerHTML=T('だいじょうぶ。もういちど たしかめてみよう')}}));
 } else if(st.t==='tap'){
  var got={},n=0,lab='';
  st.ids.forEach(function(id){var g=sv.querySelector('[data-id="'+id+'"]');if(g)g.setAttribute('class','tp tg')});
  m.innerHTML=T('タップ: 0 / '+st.ids.length);
  sv.onclick=function(ev){var t=ev.target;while(t&&t!==sv&&!(t.getAttribute&&t.getAttribute('data-id')))t=t.parentNode;
   if(!t||t===sv)return;var id=t.getAttribute('data-id');if(st.ids.indexOf(id)<0||got[id])return;got[id]=1;n++;t.setAttribute('class','tp on');
   var L=st.lab&&st.lab[id],add='';
   if(L){var arr=(L[0]&&L[0].length===2&&typeof L[0][0]==='object')?L:[L];arr.forEach(function(x){add+='<text x="'+x[0][0]+'" y="'+x[0][1]+'" class="rv">'+T(x[1])+'</text>'})}
   if(st.count){var bb=t.getBBox?t.getBBox():null;if(bb)add+='<circle cx="'+(bb.x+bb.width/2)+'" cy="'+(bb.y+bb.height/2)+'" r="17" class="cn"/><text x="'+(bb.x+bb.width/2)+'" y="'+(bb.y+bb.height/2+7)+'" class="cnt">'+n+'</text>'}
   document.getElementById('glab').insertAdjacentHTML('beforeend',add);
   m.innerHTML=T('タップ: '+n+' / '+st.ids.length);
   if(n===st.ids.length){S.glab=document.getElementById('glab').innerHTML;sv.onclick=null;m.innerHTML=T('ぜんぶ たしかめたね！ '+(st.after||''));nextBtn()}};
 } else if(st.t==='check'){
  var done={},k=0,w=document.createElement('div');w.className='chips';c.appendChild(w);
  st.items.forEach(function(it,i){var b=btn('🔍 '+it.b,'',function(){
   document.getElementById('gov').innerHTML=it.ov;m.innerHTML=T(it.b+'：'+it.res);b.className='btn '+(it.ok?'ok':'sel');
   if(!done[i]){done[i]=1;k++;if(k===st.items.length){S.gov='';nextBtn()}}});w.appendChild(b)});
 }
 app.appendChild(btn('← いちらんへ','',glist));
}
function gdone(){
 var p=gprog(),st=S.retried?(S.gmiss===0?2:1):(S.gmiss===0?3:S.gmiss<3?2:1),first=!p.geo[S.gi];if(first)p.gstars+=st;p.geo[S.gi]=1;logDone('geo',S.gi+1,S.gmiss,'ans',retryOpts());S.retried=0;
 var ev=giveEgg(first);
 function win(){
  el('<h1 class="done">'+T('{正解|せいかい}！ 🎉')+'</h1><p style="text-align:center;font-size:48px">'+'⭐'.repeat(st)+'</p><div id="eggbox"></div><div id="n"></div>');
  var n=document.getElementById('n');
  afterWin(n,function(n){if(S.gi+1<GEO[S.g].length)n.appendChild(btn('つぎの {問題|もんだい}','big',function(){gstart(S.gi+1)}));n.appendChild(btn('🎲 おまかせで つぎへ','',gpick));n.appendChild(btn('{問題|もんだい} いちらん','',glist))});
  if(ev.got)eggPop(ev)}
 if(ev.evolved)showEvolve(ev,win);else win();
}
// ---- まんが ----
function eps(){osuCancel();
 var p=prog(S.g);
 el('<h1>'+T(S.tp.icon+' '+S.tp.title)+'</h1><div id="l"></div>');
 var l=document.getElementById('l');
 S.tp.eps.forEach(function(e,i){var st=p.manga[e.id];
  l.appendChild(btn((i+1)+'. '+e.title+(st?'  '+'⭐'.repeat(st):''),'big',function(){S.ep=e;S.pi=0;S.qi=-1;panel()}))});
 app.appendChild(btn('← もどる','',home));
}
function face(k,side){var c=CHARS[k];
 return '<svg class="face" viewBox="0 0 80 80" width="72" height="72"><circle cx="40" cy="40" r="37" fill="#fff" stroke="#333" stroke-width="3"/>'+
  '<text x="40" y="54" font-size="42" text-anchor="middle">'+c[0]+'</text></svg><div class="nm">'+c[1]+'</div>'}
function mpage(){
 var e=S.ep,pg=e.pages[S.pi],h='<div class="mpage '+pg.L+'" id="pnl">';
 pg.k.forEach(function(k,i){
  h+='<div class="k k'+i+'"><img src="img/'+e.id+'/'+k.img+'.webp" alt="" style="object-position:'+k.pos+'">';
  k.it.forEach(function(it){var st='left:'+it.x+'%;top:'+it.y+'%;'+(it.w?'max-width:'+Math.min(100-it.x-2,it.w+8)+'%;':'');
   h+='<div class="'+(it.t==='b'?'bln t'+it.tail:it.t==='n'?'nar':'sfx')+'" style="'+st+'">'+T(it.s)+'</div>'});
  h+='</div>'});
 h+='</div>';
 el('<div class="top"><span>'+T(e.title)+'</span><span>'+(S.pi+1)+' / '+e.pages.length+'</span></div>'+h+'<div class="chips" id="nav"></div>',1);
 navs(e.pages.length);
 fitAll();
}
// 吹き出しを コマに おさめる（はみ出したら 文字を 小さく → 位置を ずらす）。効果音は 吹き出しと 重ならない 場所へ
function rc(a){return a.getBoundingClientRect()}
function hit(a,b){return !(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top)}
function over(b,k){var B=rc(b),K=rc(k),cl=b.className,tb=/tb[lr]/.test(cl)?20:0,tt=/tt[lr]/.test(cl)?20:0;return B.right>K.right-2||B.bottom+tb>K.bottom-2||B.left<K.left+2||B.top-tt<K.top+2}
function fitAll(){
 var ks=document.querySelectorAll('.mpage .k'),i,j,a,c;
 for(i=0;i<ks.length;i++){var k=ks[i],K=rc(k),base=Math.max(12,Math.min(17,K.width*0.045)),bs=k.querySelectorAll('.bln,.nar');
  for(j=0;j<bs.length;j++){var b=bs[j],f=base;
   b.style.fontSize=f+'px';
   while(f>10&&over(b,k)){f-=0.5;b.style.fontSize=f+'px'}
   for(a=0;a<40&&over(b,k);a++){var B=rc(b);K=rc(k);
    if(B.right>K.right)b.style.left=Math.max(0,b.offsetLeft-(B.right-K.right)-4)+'px';
    if(B.bottom>K.bottom)b.style.top=Math.max(0,b.offsetTop-(B.bottom-K.bottom)-4)+'px';
    if(B.right<=K.right&&B.bottom<=K.bottom)break}}
  var sf=k.querySelectorAll('.sfx');K=rc(k);
  for(j=0;j<sf.length;j++){var s=sf[j];s.style.fontSize=Math.max(18,Math.min(30,K.width*0.07))+'px';
   var cand=[[s.offsetLeft,s.offsetTop]];for(a=0;a<6;a++)for(c=0;c<6;c++)cand.push([K.width*a/6,K.height*c/6]);
   for(a=0;a<cand.length;a++){s.style.left=cand[a][0]+'px';s.style.top=cand[a][1]+'px';
    var S2=rc(s),ok=S2.right<=K.right&&S2.bottom<=K.bottom;
    for(c=0;c<bs.length&&ok;c++)if(hit(S2,rc(bs[c])))ok=false;
    if(ok)break}
   if(a===cand.length)s.style.display='none'}}
}
window.addEventListener('resize',function(){if(document.querySelector('.mpage'))mpage()},false);
function navs(n){
 var nav=document.getElementById('nav'),last=S.pi===n-1,draw=S.ep.pages?mpage:panel;
 function fwd(){if(!last){S.pi++;draw()}else{if(S.qi<0){S.qi=0;S.qs=0;S.qmiss=0;S.qok=0}quiz()}}
 if(S.pi>0)nav.appendChild(btn('← まえ','',function(){S.pi--;draw()}));
 nav.appendChild(btn(last?(S.qi>=0?'クイズに もどる →':'クイズへ →'):'つぎ →','big',fwd));
 app.appendChild(btn('{話|はなし}を えらぶ','',eps));
 var p=document.getElementById('pnl'),x0=null;
 p.onclick=function(){fwd()};
 p.addEventListener('touchstart',function(ev){x0=ev.touches[0].clientX},false);
 p.addEventListener('touchend',function(ev){if(x0===null)return;var dx=ev.changedTouches[0].clientX-x0;x0=null;
  if(dx<-50){ev.preventDefault();fwd()}else if(dx>50&&S.pi>0){ev.preventDefault();S.pi--;draw()}},false);
}
function panel(){
 if(S.ep.pages)return mpage();
 var e=S.ep,pn=e.panels[S.pi],h='';
 pn.l.forEach(function(x,j){var side=x[0]==='h'?'l':'r';
  h+='<div class="row '+side+'"><div class="who">'+face(x[0])+'</div><div class="bub">'+T(x[1])+'</div></div>'});
 el('<div class="top"><span>'+T(e.title)+'</span><span>'+(S.pi+1)+' / '+e.panels.length+'</span></div>'+
  '<div class="panel" id="pnl" style="background:'+pn.bg+'"><div class="scene">'+pn.s+'</div>'+h+'</div><div class="chips" id="nav"></div>',1);
 var nav=document.getElementById('nav'),last=S.pi===e.panels.length-1;
 if(S.pi>0)nav.appendChild(btn('← まえ','',function(){S.pi--;panel()}));
 nav.appendChild(btn(last?(S.qi>=0?'クイズに もどる →':'クイズへ →'):'つぎ →','big',fwd));
 app.appendChild(btn('{話|はなし}を えらぶ','',eps));
 var p=document.getElementById('pnl'),x0=null;
 p.onclick=function(){fwd()};
 p.addEventListener('touchstart',function(ev){x0=ev.touches[0].clientX},false);
 p.addEventListener('touchend',function(ev){if(x0===null)return;var dx=ev.changedTouches[0].clientX-x0;x0=null;
  if(dx<-50){ev.preventDefault();fwd()}else if(dx>50&&S.pi>0){ev.preventDefault();S.pi--;panel()}},false);
 function fwd(){if(!last){S.pi++;panel()}else{if(S.qi<0){S.qi=0;S.qs=0;S.qmiss=0;S.qok=0}quiz()}}
}
function quiz(){
 var e=S.ep,q=e.quiz[S.qi];
 el('<div class="top"><span>'+T('クイズ ')+(S.qi+1)+' / '+e.quiz.length+'</span></div>'+
  '<div class="q">'+T(q.q)+'</div><div class="step">'+T(S.qs===0?'① {何|なに}を きかれている？':'② {答|こた}えを {選|えら}ぼう（まんがに {書|か}いて あったよ）')+'</div><div id="c"></div><div id="mh"></div><div class="msg" id="m"></div>',1);
 var c=document.getElementById('c'),m=document.getElementById('m'),mh=document.getElementById('mh');
 function next(){
  if(S.qs===0){S.qs=1;setTimeout(quiz,700);return}
  if(S.qmiss===0)S.qok++;
  logDone('manga',S.ep.id+'-q'+(S.qi+1),S.qmiss,'ans');
  S.qs=0;S.qmiss=0;S.retried=0;S.qi++;
  setTimeout(S.qi<e.quiz.length?quiz:fin,700)}
 var arr=S.qs===0?q.ask:q.ch;
 if(S.qs===0){choose(c,m,arr,arr[0],next,function(){logAns('manga',S.ep.id+'-q'+(S.qi+1),0,'ask')})}
 else{shuf(arr).forEach(function(t){var b=btn(t,'',function(){
  if(t===arr[0]){b.className='btn ok';m.innerHTML=T('そうだね！ よく {読|よ}めたね 👍');next()}
  else{b.className='btn ng';S.qmiss=(S.qmiss||0)+1;logAns('manga',S.ep.id+'-q'+(S.qi+1),0,'ans');
   if(S.qmiss>=2){showMangaAnswer(q);return}
   if(mh)mh.innerHTML=mangaHintHtml(e,q);
   m.innerHTML=T('だいじょうぶ。この こまを みてみよう')}});c.appendChild(b)})}
 app.appendChild(btn('📖 まんがを もういちど {読|よ}む','',function(){S.pi=0;panel()}));
}
function fin(){
 var st=Math.max(1,S.qok),p=prog(S.g),first=!p.manga[S.ep.id];
 if(!p.manga[S.ep.id]||p.manga[S.ep.id]<st)p.manga[S.ep.id]=st;save(D);
 var ev=giveEgg(first);
 function win(){
  el('<h1 class="done">'+T('よく {読|よ}めたね！ 🎉')+'</h1><p style="text-align:center;font-size:48px">'+'⭐'.repeat(st)+'</p><div id="eggbox"></div><div id="n"></div>');
  S.qi=-1;
  var n=document.getElementById('n');
  n.appendChild(btn('{話|はなし}を えらぶ','big',eps));
  n.appendChild(btn('← はじめに もどる','',home));
  if(ev.got)eggPop(ev)}
 if(ev.evolved)showEvolve(ev,win);else win();
}
// ---- 筆算メモ（手書き） ----
function pad(c){
 var w=document.createElement('div');w.className='padw';
 w.innerHTML='<div class="padt">'+T('✏️ {筆算|ひっさん}メモ（{指|ゆび}や ペンで {書|か}けるよ）')+'</div><canvas id="pad" class="pad"></canvas><div id="padb"></div><div class="chips" id="padc"></div>';
 c.appendChild(w);
 var cv=w.querySelector('canvas'),x=cv.getContext('2d'),r=window.devicePixelRatio||1,er=false,grid=true,dn=false,lx=0,ly=0,W,H,stks=[],cur=null;
 function size(){W=cv.offsetWidth;H=cv.offsetHeight;cv.width=W*r;cv.height=H*r;x.setTransform(r,0,0,r,0,0);x.lineCap='round';x.lineJoin='round';redraw()}
 function bg(){cv.style.backgroundImage=grid?'linear-gradient(#cfe0f5 1px,transparent 1px),linear-gradient(90deg,#cfe0f5 1px,transparent 1px)':'none'}
 function wipe(){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.setTransform(r,0,0,r,0,0);x.lineCap='round';x.lineJoin='round'}
 function drawStroke(s){var p=s.pts;if(!p.length)return;x.globalCompositeOperation=s.er?'destination-out':'source-over';x.strokeStyle='#123';x.lineWidth=s.er?28:4;
  x.beginPath();x.moveTo(p[0][0],p[0][1]);if(p.length===1)x.lineTo(p[0][0]+0.1,p[0][1]+0.1);else for(var i=1;i<p.length;i++)x.lineTo(p[i][0],p[i][1]);x.stroke()}
 function redraw(){wipe();for(var i=0;i<stks.length;i++)drawStroke(stks[i]);upd()}
 function upd(){if(!ub)return;ub.disabled=!stks.length;ub.className='btn big'+(stks.length?'':' off')}
 function pos(e){var b=cv.getBoundingClientRect(),t=e.touches?e.touches[0]||e.changedTouches[0]:e;return [t.clientX-b.left,t.clientY-b.top]}
 function start(e){e.preventDefault();dn=true;var p=pos(e);lx=p[0];ly=p[1];cur={er:er,pts:[[lx,ly]]};line(lx+0.1,ly+0.1)}
 function move(e){if(!dn)return;e.preventDefault();var p=pos(e);line(p[0],p[1])}
 function end(e){if(dn&&cur&&cur.pts.length){stks.push(cur);upd()}dn=false;cur=null}
 function line(a,b){if(cur)cur.pts.push([a,b]);x.globalCompositeOperation=er?'destination-out':'source-over';x.strokeStyle='#123';x.lineWidth=er?28:4;
  x.beginPath();x.moveTo(lx,ly);x.lineTo(a,b);x.stroke();lx=a;ly=b}
 if(window.PointerEvent){cv.addEventListener('pointerdown',function(e){try{cv.setPointerCapture(e.pointerId)}catch(_){ }start(e)},false);
  cv.addEventListener('pointermove',move,false);cv.addEventListener('pointerup',end,false);cv.addEventListener('pointercancel',end,false)}
 else{cv.addEventListener('mousedown',start,false);window.addEventListener('mousemove',move,false);window.addEventListener('mouseup',end,false)}
 // iOS: タッチでスクロール・ズームしないように
 cv.addEventListener('touchstart',function(e){e.preventDefault();if(!window.PointerEvent)start(e)},false);
 cv.addEventListener('touchmove',function(e){e.preventDefault();if(!window.PointerEvent)move(e)},false);
 cv.addEventListener('touchend',function(e){e.preventDefault();if(!window.PointerEvent)end(e)},false);
 var bb=w.querySelector('#padb'),cc=w.querySelector('#padc'),ub,eb;
 ub=btn('↩︎ もどる','big off',function(){if(!stks.length)return;stks.pop();redraw()});bb.appendChild(ub);
 eb=btn('🧽 けす','',function(){er=!er;eb.className='btn '+(er?'sel':'')});cc.appendChild(eb);
 cc.appendChild(btn('🗑 ぜんぶ けす','',function(){stks=[];cur=null;redraw()}));
 var gb=btn('▦ マス{目|め}','sel',function(){grid=!grid;gb.className='btn '+(grid?'sel':'');bg()});cc.appendChild(gb);
size();bg();window.addEventListener('resize',size,false);
}
window.S=S;window.pick=pick;window.play=play;window.prog=prog;window.gpick=gpick;window.gstart=gstart;window.gprog=gprog;window.calcPlay=calcPlay;window.calcMake=calcMake;window.calcNew=calcNew;window.home=home;window.yenOf=yenOf;window.yenGain=yenGain;window.YEN_A=YEN_A;window.YEN_K=YEN_K;window.EG=EG;window.eigoHome=eigoHome;window.eigoStop=eigoStop;window.eigoQuizStart=eigoQuizStart;window.eigoQuiz=eigoQuiz;window.eigoVowStart=eigoVowStart;window.eigoPickWords=eigoPickWords;window.logText=logText;window.makeLogFile=makeLogFile;window.logAns=logAns;window.logDone=logDone;window.parentHome=parentHome;window.shareLog=shareLog;window.copyLog=copyLog;window.tprog=tprog;window.tMin=tMin;window.setTlim=setTlim;window.setStudy=setStudy;window.studyFlush=studyFlush;window.maybeNag=maybeNag;window.showBreak=showBreak;window.hideBreak=hideBreak;window.TX=TX;window.IDLE_MS=IDLE_MS;window.NAG2_MS=NAG2_MS;window.curLv=curLv;window.curLvFor=curLvFor;window.dprog=dprog;window.noteLv=noteLv;window.adjustLv=adjustLv;window.pickTarget=pickTarget;window.showWorkedBunsho=showWorkedBunsho;window.showWorkedGeo=showWorkedGeo;window.qHtml=qHtml;window.startBunsho=startBunsho;window.retryBunsho=retryBunsho;window.retryGeo=retryGeo;window.spStage=spStage;window.spStageOf=spStageOf;window.spStageLab=spStageLab;window.noteSp=noteSp;window.eigoToday=eigoToday;window.eigoTodayOf=eigoTodayOf;window.eigoMarkDone=eigoMarkDone;window.EIGO_DAY_MAX=EIGO_DAY_MAX;window.buildOsu=buildOsu;window.osuStart=osuStart;window.osuPlay=osuPlay;window.osuAdvance=osuAdvance;window.osuActive=osuActive;window.osuCancel=osuCancel;window.afterWin=afterWin;window.mangaFindHint=mangaFindHint;window.mangaHintHtml=mangaHintHtml;window.quiz=quiz;window.showMangaAnswer=showMangaAnswer;window.eigoSpStagePlay=eigoSpStagePlay;window.eigoSpStart=eigoSpStart;window.eigoSpPlay=eigoSpPlay;window.kukuQ=kukuQ;window.KT=KT;window.CH=CH;window.chHome=chHome;window.chStart=chStart;window.chPlay=chPlay;window.chPick=chPick;window.chMap=chMap;window.chiriItems=chiriItems;window.DINO=DINO;window.zukan=zukan;window.giveEgg=giveEgg;window.eggBarHtml=eggBarHtml;window.showEvolve=showEvolve;window.ktHome=ktHome;window.ktStart=ktStart;window.ktPlay=ktPlay;window.ktPick=ktPick;window.ktTiles=ktTiles;window.ktSentence=ktSentence;window.ktTipsHtml=ktTipsHtml;window.LV_UP_STREAK=LV_UP_STREAK;window.LV_DOWN_STREAK=LV_DOWN_STREAK;window.LV_MAX=LV_MAX;
home();
studyInit();
if('serviceWorker' in navigator){
 var hadCtl=!!navigator.serviceWorker.controller,reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',function(){
  if(!hadCtl){hadCtl=true;return}// 初回インストールでは リロードしない
  if(reloaded)return;reloaded=true;
  try{var t=+sessionStorage.getItem('swr')||0;if(Date.now()-t<10000)return;sessionStorage.setItem('swr',String(Date.now()))}catch(e){}
  location.reload()});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(reg){
  reg.update();
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')reg.update()},false);
 }).catch(function(){});
}
})();
