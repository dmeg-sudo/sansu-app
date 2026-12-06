var V='v23',C='math-'+V,IMG=[];for(var p=1;p<=4;p++)for(var n=1;n<=3;n++)['r1','r2','r3','t1','t2','t3'].forEach(function(e){IMG.push('img/'+e+'/p'+p+'-'+n+'.webp')});
var DINOIMG=['img/dino/egg.webp','img/dino/s1.webp','img/dino/s2.webp','img/dino/s3.webp','img/dino/s4.webp','img/dino/s5.webp','img/dino/s6.webp','img/dino/s7.webp','img/dino/s8.webp','img/dino/s9.webp','img/dino/s10.webp'];
var KUKUFILES=[];for(var d=1;d<=9;d++){KUKUFILES.push('audio/kuku/d'+d+'-intro.mp3');for(var i=1;i<=9;i++)KUKUFILES.push('audio/kuku/d'+d+'-i'+i+'.mp3')}
var EIGOFILES=[];
'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function(L){EIGOFILES.push('audio/eigo/name-'+L+'.mp3','audio/eigo/snd-'+L+'.mp3','audio/eigo/ph-'+L+'.mp3')});
['apple','bear','cat','dog','egg','fish','goat','hat','insect','jam','kite','lion','moon','nut','orange','pig','queen','rabbit','sun','tiger','umbrella','van','watermelon','box','yoyo','zebra','bat','mat','rat','can','man','pan','fan','dig','wig','big','hop','top','mop','pop','bug','hug','mug','rug','jug'].forEach(function(w){EIGOFILES.push('audio/eigo/w-'+w+'.mp3')});
var CORE=['./','index.html','style.css?v=23','kanji.js?v=23','problems.js?v=23','problems_extra.js?v=23','problems_v18.js?v=23','geometry.js?v=23','manga.js?v=23','kuku.js?v=23','eigo.js?v=23','problems_v19.js?v=23','kotoba.js?v=23','chiri.js?v=23','app.js?v=23','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(CORE.concat(IMG).concat(DINOIMG).concat(KUKUFILES).concat(EIGOFILES).map(function(u){return new Request(u,{cache:'reload'})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;
 var u=new URL(r.url);if(u.origin!==location.origin)return;
 if(/\.(webp|png|jpg|jpeg|gif|svg)$/i.test(u.pathname)){
  e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)});return res})}));return}
 // HTML/JS/CSS/manifest: ネットワーク優先、オフライン時はキャッシュ
 e.respondWith(fetch(r,{cache:'no-store'}).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res})
  .catch(function(){return caches.match(r).then(function(m){return m||caches.match(r,{ignoreSearch:true})||caches.match('index.html')}).then(function(m){return m||caches.match('index.html')})}));
});
