// node tools/verify_kotoba.js : ことばの もんだいを チェック
var fs=require('fs'),vm=require('vm'),ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/../kanji.js','utf8')+';this.KG=KANJI_GRADE;',ctx);
vm.runInContext(fs.readFileSync(__dirname+'/../kotoba.js','utf8')+';this.K=KOTOBA;',ctx);
var K=ctx.K,KG=ctx.KG,err=[],ids={};
function strip(s){return s.replace(/\{[^}]*\}/g,'')}
function bare(s,g){var t=strip(s),i,c;for(i=0;i<t.length;i++){c=t.charAt(i);if(/[\u4e00-\u9fff]/.test(c))err.push(g+': むきだしの漢字 '+c+' in '+s)}
 (s.match(/\{[^}]*\}/g)||[]).forEach(function(b){if(!/^\{[^|{}]+\|[^|{}]+\}$/.test(b))err.push(g+': bad brace '+b)})}
function plain(s){return s.replace(/\{([^|}]+)\|([^}]+)\}/g,'$1').replace(/\s/g,'')}
['g2','g4'].forEach(function(g){var c={kumi:0,dare:0,jun:0},lv={};
 K[g].forEach(function(it){if(ids[it.id])err.push('dup id '+it.id);ids[it.id]=1;c[it.t]++;lv[it.t+it.lv]=(lv[it.t+it.lv]||0)+1;
  if([1,2,3].indexOf(it.lv)<0)err.push(it.id+' lv');
  var all=[];
  if(it.t==='kumi'){var ks=['dare','doko','nani','v'].filter(function(k){return it.w[k]}),need=it.lv===1?2:it.lv===2?3:4;
   if(ks.length!==need)err.push(it.id+' slots '+ks.length+'!='+need);if(!it.w.dare||!it.w.v)err.push(it.id+' dare/v');
   var tiles=ks.map(function(k){return k==='v'?it.w[k]:it.w[k]+(k==='dare'?'が':k==='doko'?'で':'を')});
   var x=(it.lv>=3?[it.w.dare+'を'].concat(it.w.nani?[it.w.nani+'が']:[]).concat(it.x||[]):[]);
   x.forEach(function(d){if(tiles.map(plain).indexOf(plain(d))>=0)err.push(it.id+' distractor = answer '+d)});
   all=[it.sit].concat(ks.map(function(k){return it.w[k]}),it.x||[])}
  else if(it.t==='dare'){if(it.ch.length<3)err.push(it.id+' ch<3');var u={};it.ch.forEach(function(x){if(u[plain(x)])err.push(it.id+' dup ch');u[plain(x)]=1});
   if(!(it.h>=0&&it.h<it.s.length))err.push(it.id+' h');if(plain(it.s.join('')).indexOf(plain(it.ch[0]).replace(/の家の人$/,''))<0)err.push(it.id+' answer not in story');all=it.s.concat([it.q],it.ch)}
  else if(it.t==='jun'){if(it.ev.length<3||it.ev.length>4)err.push(it.id+' ev');if((it.lv===3)!==(it.ev.length===4))err.push(it.id+' lv3 must be 4 events');
   if(it.sum.length!==3)err.push(it.id+' sum');[it.ev,it.sum].forEach(function(arr){var su={};arr.forEach(function(x){if(su[plain(x)])err.push(it.id+' dup text');su[plain(x)]=1})});if(it.ev.map(plain).indexOf(plain(it.sum[0]))>=0)err.push(it.id+' summary equals event');all=it.ev.concat(it.sum)}
  else err.push(it.id+' type');
  all.forEach(function(s){bare(s,it.id)})});
 var tot=c.kumi+c.dare+c.jun;console.log(g,JSON.stringify(c),'total',tot,JSON.stringify(lv));
 if(tot<(g==='g2'?30:40))err.push(g+' too few '+tot)});
if(err.length){console.log('ERRORS\n'+err.join('\n'));process.exit(1)}console.log('KOTOBA ALL OK');
