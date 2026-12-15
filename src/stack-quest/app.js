(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
function add(e,c){ if(c==null||c===false) return; if(Array.isArray(c)){c.forEach(function(x){add(e,x);});return;} e.append(c.nodeType?c:document.createTextNode(String(c))); }
function h(tag,attrs){
  var e=document.createElement(tag);
  if(attrs){for(var k in attrs){var v=attrs[k]; if(v==null||v===false) continue;
    if(k==='class') e.className=v; else if(k==='text') e.textContent=v;
    else if(k.slice(0,2)==='on') e.addEventListener(k.slice(2),v); else e.setAttribute(k,v===true?'':v);}}
  for(var i=2;i<arguments.length;i++) add(e,arguments[i]);
  return e;
}
var NS='http://www.w3.org/2000/svg';
function sv(tag,attrs){var e=document.createElementNS(NS,tag); if(attrs) for(var k in attrs){ if(attrs[k]!=null) e.setAttribute(k,attrs[k]); } for(var i=2;i<arguments.length;i++){var c=arguments[i]; if(c==null) continue; if(typeof c==='string') e.textContent=c; else e.append(c);} return e;}
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function shuffle(a){a=a.slice(); for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t;} return a;}
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function sleep(ms){return new Promise(function(r){setTimeout(r,RM?0:ms);});}
function tween(el,x1,y1,x2,y2,dur){
  return new Promise(function(res){
    if(RM){el.setAttribute('cx',x2); el.setAttribute('cy',y2); res(); return;}
    var t0=null;
    function f(t){ if(t0==null) t0=t; var k=Math.min(1,(t-t0)/dur), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      el.setAttribute('cx',x1+(x2-x1)*e); el.setAttribute('cy',y1+(y2-y1)*e); if(k<1) requestAnimationFrame(f); else res(); }
    requestAnimationFrame(f);
  });
}

/* ================= progress, map, theme ================= */
/* Data dari localStorage dianggap tidak tepercaya: hanya field yang dikenal, dengan tipe dan nilai yang valid, yang dipakai. */
function cleanState(o){
  var c={cleared:{},xp:0,last:'L0',theme:null,arena:0};
  if(!o||typeof o!=='object') return c;
  if(o.cleared&&typeof o.cleared==='object') for(var i=0;i<10;i++){ if(o.cleared['L'+i]===true) c.cleared['L'+i]=true; }
  if(typeof o.xp==='number'&&isFinite(o.xp)&&o.xp>=0) c.xp=Math.min(Math.floor(o.xp),1000000);
  if(typeof o.last==='string'&&/^L[0-9]$/.test(o.last)) c.last=o.last;
  if(o.theme==='light'||o.theme==='dark') c.theme=o.theme;
  if(typeof o.arena==='number'&&isFinite(o.arena)&&o.arena>=0) c.arena=Math.min(Math.floor(o.arena),1000000);
  return c;
}
var KEY='stackQuest.v1', S=cleanState(null);
try{var raw=localStorage.getItem(KEY); if(raw&&raw.length<10000) S=cleanState(JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
var LEVELS=[{id:'L0',t:'Jaringan itu apa'},{id:'L1',t:'Model OSI'},{id:'L2',t:'Enkapsulasi & TCP/IP'},{id:'L3',t:'Masuk ke perangkat'},{id:'L4',t:'Mode CLI'},{id:'L5',t:'Bantuan & pipe'},{id:'L6',t:'Menyimpan konfigurasi'},{id:'L7',t:'Port & sesi'},{id:'L8',t:'TCP vs UDP (boss)'},{id:'L9',t:'Arena latihan'}];
var toastT;
function toast(m){var t=$('#toast'); t.textContent=m; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(function(){t.classList.remove('show');},2600);}
function addXp(n){S.xp+=n; save(); renderXp();}
function clearLevel(id){ if(!S.cleared[id]){S.cleared[id]=true; S.xp+=50; save(); toast('Level '+id.slice(1)+' selesai! +50 XP');} renderXp(); renderMap(); }
function renderXp(){var c=LEVELS.filter(function(l){return S.cleared[l.id];}).length; $('#xpText').textContent='XP '+S.xp; $('#lvText').textContent=c+'/10'; $('#xpFill').style.width=(c*10)+'%'; $('#xpBar').setAttribute('aria-valuenow',String(c));}
function renderMap(){
  var ol=$('#mapList'); ol.replaceChildren(); var cur=(location.hash||'').slice(1)||S.last;
  LEVELS.forEach(function(l,i){var done=!!S.cleared[l.id];
    ol.append(h('li',null,h('a',{href:'#'+l.id,class:done?'done':null,'aria-current':l.id===cur?'page':null},h('span',{class:'num','aria-hidden':'true'},String(i)),h('span',null,l.t),done?h('span',{class:'chk'},'selesai'):null,h('span',{class:'sr'},done?' (selesai)':''))));});
  var a=ol.querySelector('[aria-current="page"]'); if(a&&window.matchMedia('(max-width: 920px)').matches) ol.scrollLeft=Math.max(0,a.parentNode.offsetLeft-16);
}
function show(id,focus){
  if(!LEVELS.some(function(l){return l.id===id;})) id='L0';
  $$('.level').forEach(function(s){s.hidden=s.id!==id;}); S.last=id; save(); renderMap(); window.scrollTo(0,0);
  if(focus){var h2=$('#h-'+id); h2.setAttribute('tabindex','-1'); h2.focus({preventScroll:true});}
}
window.addEventListener('hashchange',function(){show(location.hash.slice(1),true);});
function isDark(){ if(S.theme) return S.theme==='dark'; return window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches; }
function applyTheme(){ if(S.theme) document.documentElement.setAttribute('data-theme',S.theme); else document.documentElement.removeAttribute('data-theme'); $('#themeBtn').setAttribute('aria-label',isDark()?'Pakai tema terang':'Pakai tema gelap'); }
$('#themeBtn').addEventListener('click',function(){S.theme=isDark()?'light':'dark'; save(); applyTheme();});
(function(){var d=$('#cheat'); $('#openCheat').addEventListener('click',function(){ if(d.showModal) d.showModal(); else d.setAttribute('open',''); }); $('#closeCheat').addEventListener('click',function(){ if(d.close) d.close(); else d.removeAttribute('open'); }); d.addEventListener('click',function(e){ if(e.target===d&&d.close) d.close(); });})();

/* ================= topology drawing helper ================= */
function drawTopo(cfg){
  // cfg: {vb:[w,h], nodes:{id:{x,y,t,label,sub}}, links:[{a,b,ap,bp}]}
  var svg=sv('svg',{class:'topo',viewBox:'0 0 '+cfg.vb[0]+' '+cfg.vb[1],role:'img','aria-label':cfg.label||'Topologi jaringan'});
  var gl=sv('g'), gn=sv('g'), gt=sv('g'), lk={}, nd={};
  cfg.links.forEach(function(l,i){var A=cfg.nodes[l.a], B=cfg.nodes[l.b];
    var line=sv('line',{class:'lk',x1:A.x,y1:A.y,x2:B.x,y2:B.y}); gl.append(line); lk[l.a+'|'+l.b]=lk[l.b+'|'+l.a]=line;
    function lab(n,o,txt,f){ if(!txt) return; var x=n.x+(o.x-n.x)*f, y=n.y+(o.y-n.y)*f; gl.append(sv('text',{class:'pl',x:x+(Math.abs(o.y-n.y)<10?0:8),y:y+(Math.abs(o.y-n.y)<10?-8:0),'text-anchor':'middle'},txt)); }
    lab(A,B,l.ap,l.af||.32); lab(B,A,l.bp,l.bf||.32);});
  Object.keys(cfg.nodes).forEach(function(id){var n=cfg.nodes[id], g=sv('g',{class:'nd '+n.t});
    if(n.t==='rt'||n.t==='pc'&&false) g.append(sv('circle',{cx:n.x,cy:n.y,r:n.r||30}));
    else {var w=n.w||(n.t==='pc'?70:110), hh=n.h||(n.t==='pc'?44:50); g.append(sv('rect',{x:n.x-w/2,y:n.y-hh/2,width:w,height:hh,rx:n.t==='pc'?8:12}));}
    g.append(sv('text',{x:n.x,y:n.y+5,'text-anchor':'middle'},n.label||id));
    if(n.sub) g.append(sv('text',{class:'mac',x:n.x,y:n.subUp?(n.y-(n.r||30)-9):(n.y+(n.r||30)+16),'text-anchor':'middle'},n.sub));
    gn.append(g); nd[id]=g;});
  svg.append(gl,gn,gt);
  return {svg:svg,lk:lk,nd:nd,top:gt,nodes:cfg.nodes};
}
var NARROW=window.matchMedia('(max-width: 640px)');
function token(T,from,cls){var n=T.nodes[from]; var c=sv('circle',{class:'tok'+(cls==='fl'?' arp':''),cx:n.x,cy:n.y,r:11}); T.top.append(c); return c;}
async function hop(T,a,b,cls,dur){var A=T.nodes[a],B=T.nodes[b], l=T.lk[a+'|'+b]; if(l) l.classList.add(cls||'on'); var t=token(T,a,cls); await tween(t,A.x,A.y,B.x,B.y,dur||650); t.remove();}
function resetTopo(T){Object.keys(T.lk).forEach(function(k){T.lk[k].classList.remove('on','fl','bad');}); Object.keys(T.nd).forEach(function(k){T.nd[k].classList.remove('ok','drop');}); $$('.boom',T.svg).forEach(function(b){b.remove();});}
function logTo(ol,cls,parts){var li=h('li',{class:cls||null},parts); ol.append(li); ol.scrollTop=ol.scrollHeight;}

/* ================= quizzes ================= */
var QUIZ={
L0:[{q:'Link ke kantor cabang mati beberapa jam setiap bulan. Karakteristik yang paling bermasalah adalah...',o:['Skalabilitas','Ketersediaan','Topologi','Biaya'],a:1,e:'Ketersediaan mengukur seberapa sering jaringan bisa dipakai saat dibutuhkan.'},
    {q:'Jaringan yang menyambungkan LAN di Jakarta dan LAN di Surabaya disebut...',o:['LAN','WAN','VLAN','Hub'],a:1,e:'WAN menyambungkan jaringan yang terpisah secara geografis.'}],
L1:[{q:'Urutan layer OSI dari Layer 1 ke Layer 7 adalah...',o:['Physical, Data Link, Network, Transport, Session, Presentation, Application','Physical, Network, Data Link, Transport, Session, Application, Presentation','Application, Presentation, Session, Transport, Network, Data Link, Physical','Physical, Data Link, Transport, Network, Session, Presentation, Application'],a:0,e:'Pak Dedi Nonton Televisi Sambil Pegang Apel.'},
    {q:'Switch bekerja di layer OSI...',o:['Layer 1','Layer 2','Layer 3','Layer 4'],a:1,e:'Switch membaca MAC address, informasi Layer 2. Router di Layer 3, hub di Layer 1.'}],
L2:[{q:'PDU di Layer 3 disebut...',o:['Segment','Frame','Packet','Bit'],a:2,e:'Data, segment (L4), packet (L3), frame (L2), bit (L1).'},
    {q:'Layer Application di TCP/IP mencakup layer OSI...',o:['Hanya Layer 7','Layer 5, 6, dan 7','Layer 4 sampai 7','Layer 6 dan 7'],a:1,e:'Application TCP/IP menggabungkan Session, Presentation, dan Application OSI.'}],
L3:[{q:'Router baru dari pabrik belum punya IP address. Cara masuk untuk konfigurasi awalnya adalah...',o:['SSH','Telnet','Console','Browser'],a:2,e:'Perangkat Cisco biasanya tidak punya IP default, jadi konfigurasi awal lewat console.'},
    {q:'Kenapa Telnet tidak disarankan untuk mengelola perangkat?',o:['Terlalu lambat','Isinya, termasuk password, dikirim tanpa enkripsi','Hanya jalan lewat console','Tidak didukung IOS'],a:1,e:'SSH mengenkripsi sesi, Telnet tidak.'}],
L4:[{q:'Prompt R1(config-if)# menunjukkan kamu ada di mode...',o:['Privileged EXEC','Global configuration','Interface configuration','User EXEC'],a:2,e:'(config-if) adalah Interface configuration.'},
    {q:'Dari Interface configuration, perintah untuk langsung kembali ke Privileged EXEC adalah...',o:['exit','end','disable','logout'],a:1,e:'exit turun satu tingkat ke (config). end langsung ke #.'}],
L5:[{q:'Di Privileged EXEC kamu mengetik "di" dan muncul % Ambiguous command. Penyebabnya...',o:['Perintah tidak ada','Singkatan cocok dengan lebih dari satu perintah','Harus pakai huruf besar','Mode salah'],a:1,e:'"di" cocok dengan dir, disable, dan disconnect.'},
    {q:'Perintah untuk menampilkan running-config mulai dari baris hostname adalah...',o:['show running-config | include hostname','show running-config | begin hostname','show running-config | exclude hostname','show hostname'],a:1,e:'begin menampilkan output mulai dari baris pertama yang cocok sampai akhir.'}],
L6:[{q:'Running-config disimpan di...',o:['Flash','NVRAM','RAM','ROM'],a:2,e:'Running-config di RAM, startup-config di NVRAM, image IOS di Flash.'},
    {q:'Kamu mengganti hostname lalu router mati listrik sebelum konfigurasi disimpan. Setelah menyala lagi, hostname-nya...',o:['Tetap yang baru','Kembali ke yang ada di startup-config','Kosong','Router minta konfirmasi'],a:1,e:'Saat boot, running-config dimuat dari startup-config di NVRAM.'}],
L7:[{q:'Port tujuan di header Layer 4 dipakai untuk...',o:['Menentukan jalur di router','Menunjukkan aplikasi atau protokol yang dituju','Menyimpan MAC address','Menghitung checksum'],a:1,e:'Misalnya port tujuan 80 berarti HTTP.'},
    {q:'Laptop membuka dua tab ke server web yang sama. Yang membedakan kedua sesi itu adalah...',o:['Port tujuan','IP tujuan','Port sumber','MAC tujuan'],a:2,e:'Port tujuan sama-sama 80. Port sumbernya berbeda, dan itulah yang memisahkan sesinya.'}],
L8:[{q:'Urutan three-way handshake TCP adalah...',o:['SYN, ACK, SYN-ACK','SYN, SYN-ACK, ACK','ACK, SYN, FIN','SYN, SYN, ACK'],a:1,e:'SYN dari pembuka koneksi, SYN-ACK dari lawannya, lalu ACK.'},
    {q:'Aplikasi panggilan suara real-time biasanya memakai UDP karena...',o:['UDP lebih andal','UDP mengirim ulang yang hilang','Overhead TCP terlalu berat untuk data real-time','UDP memakai handshake'],a:2,e:'Paket suara yang telat tidak ada gunanya dikirim ulang. UDP lebih ringan.'}]
};

function buildQuiz(box){
  var id=box.getAttribute('data-quiz'), qs=QUIZ[id]; if(!qs) return;
  var head=h('h3',null,'Cek pemahaman',S.cleared[id]?h('span',{class:'cleared'},'Level selesai'):null), form=h('form',{novalidate:true});
  qs.forEach(function(q,qi){var fs=h('fieldset',null,h('legend',null,(qi+1)+'. '+q.q));
    q.o.forEach(function(opt,oi){fs.append(h('label',{class:'opt'},h('input',{type:'radio',name:id+'q'+qi,value:String(oi)}),h('span',null,opt)));});
    fs.append(h('p',{class:'fb','aria-live':'polite'})); form.append(fs);});
  form.append(h('button',{class:'btn primary',type:'submit'},'Cek jawaban'));
  form.addEventListener('submit',function(ev){ev.preventDefault(); var all=true;
    qs.forEach(function(q,qi){var fs=form.querySelectorAll('fieldset')[qi], sel=form.querySelector('input[name="'+id+'q'+qi+'"]:checked'), fb=fs.querySelector('.fb');
      $$('.opt',fs).forEach(function(l){l.classList.remove('right','wrong');});
      if(!sel){all=false; fb.className='fb no'; fb.textContent='Pilih salah satu jawaban dulu.'; return;}
      var ok=+sel.value===q.a; if(!ok) all=false; sel.closest('.opt').classList.add(ok?'right':'wrong');
      fb.className='fb '+(ok?'ok':'no'); fb.textContent=ok?('Benar. '+q.e):'Belum tepat. Coba lagi, lihat lagi bagian di atas.';});
    if(all){clearLevel(id); if(!head.querySelector('.cleared')) head.append(h('span',{class:'cleared'},'Level selesai'));}});
  box.replaceChildren(head,form);
}



/* ================= L0: LAN / WAN and characteristics ================= */
(function(){
  var nodes={PJ1:{t:'pc',label:'PC',w:56},PJ2:{t:'pc',label:'PC',w:56},SWJ:{t:'sw',label:'Switch',w:74},RJ:{t:'rt',label:'R-JKT'},INET:{t:'pc',label:'Internet',w:90},RS:{t:'rt',label:'R-SBY'},SWS:{t:'sw',label:'Switch',w:74},PS1:{t:'pc',label:'PC',w:56},PS2:{t:'pc',label:'PC',w:56}};
  var links=[{a:'PJ1',b:'SWJ'},{a:'PJ2',b:'SWJ'},{a:'SWJ',b:'RJ'},{a:'RJ',b:'INET'},{a:'RJ',b:'RS'},{a:'RS',b:'SWS'},{a:'SWS',b:'PS1'},{a:'SWS',b:'PS2'}];
  var POS={wide:{vb:[760,300],PJ1:[55,85],PJ2:[55,225],SWJ:[160,155],RJ:[285,155],INET:[380,45],RS:[475,155],SWS:[600,155],PS1:[705,85],PS2:[705,225],
               boxes:[[15,30,310,250,'LAN Jakarta'],[445,30,300,250,'LAN Surabaya']],wan:[380,140]},
           tall:{vb:[400,720],PJ1:[100,70],PJ2:[300,70],SWJ:[200,160],RJ:[200,260],INET:[330,350],RS:[200,450],SWS:[200,550],PS1:[100,650],PS2:[300,650],
               boxes:[[20,25,360,275,'LAN Jakarta'],[20,415,360,280,'LAN Surabaya']],wan:[150,360]}};
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1];});
    var T=drawTopo({vb:P.vb,label:'Dua LAN, Jakarta dan Surabaya, disambungkan lewat WAN. Router Jakarta juga tersambung ke internet.',nodes:nodes,links:links});
    var first=T.svg.querySelector('g');
    P.boxes.forEach(function(b){T.svg.insertBefore(sv('rect',{class:'zone',x:b[0],y:b[1],width:b[2],height:b[3],rx:12}),first);
      T.svg.insertBefore(sv('text',{class:'zone-t',x:b[0]+12,y:b[1]+20},b[4]),first);});
    T.svg.insertBefore(sv('text',{class:'zone-t wan','text-anchor':'middle',x:P.wan[0],y:P.wan[1]},'WAN'),first);
    $('#lanSvg').replaceChildren(T.svg);}
  build(); NARROW.addEventListener('change',build);
  var OPT={top:'Topologi',spd:'Kecepatan',cost:'Biaya',sec:'Keamanan',avl:'Ketersediaan',scl:'Skalabilitas',rel:'Keandalan'};
  var M=[['Kantor bertambah 200 karyawan, dan switch yang ada tidak punya port kosong lagi','scl','Jaringan sulit diperbesar: masalah skalabilitas.'],
    ['Link ke kantor Surabaya mati sekitar tiga jam setiap bulan','avl','Jaringan tidak bisa dipakai saat dibutuhkan: ketersediaan.'],
    ['Mengunduh file 1 GB dari server kantor butuh 40 menit','spd','Data terkirim terlalu lambat: kecepatan.'],
    ['Siapa pun bisa mencolok laptop ke port di lobi dan langsung masuk jaringan','sec','Tidak ada kontrol akses: keamanan.'],
    ['Semua PC disambungkan ke satu switch di tengah ruangan','top','Ini soal bentuk sambungan: topologi.'],
    ['Anggaran untuk upgrade link WAN dipotong setengah','cost','Biaya.'],
    ['Kabel lama sering membuat frame rusak dan error','rel','Komponen yang sering bermasalah: keandalan.']];
  matchGame('#charMatch','#charCheck',M,OPT,'Karakteristik untuk: ');
})();

/* Game mencocokkan: dipakai di beberapa level. */
function matchGame(boxSel,btnSel,M,OPT,aria){
  var box=$(boxSel), rows=[];
  shuffle(M.slice()).forEach(function(m){var sel=h('select',{'aria-label':aria+m[0]},h('option',{value:''},'Pilih'),Object.keys(OPT).map(function(k){return h('option',{value:k},OPT[k]);}));
    var why=h('p',{class:'why'}), row=h('div',{class:'row'},h('span',{style:'font-weight:700'},m[0]),sel,why); rows.push([row,sel,why,m]); box.append(row);});
  $(btnSel).addEventListener('click',function(){var ok=0; rows.forEach(function(r){var g=r[1].value===r[3][1]; r[0].classList.remove('ok','no'); r[0].classList.add(g?'ok':'no'); r[2].textContent=g?r[3][2]:(r[1].value?'Belum tepat.':'Belum dipilih.'); if(g) ok++;});
    if(ok===rows.length){toast('Semua cocok! +10 XP'); addXp(10);}});
}

/* ================= L1: OSI stack ================= */
var OSI=[
  {n:7,name:'Application',fn:'Memberikan layanan jaringan ke aplikasi pengguna. Bedanya dengan layer lain: tidak ada layer di atasnya yang ia layani.',key:'Data aplikasi',ex:'Browser meminta halaman web, klien email mengirim pesan.',pdu:'Data',dev:'-'},
  {n:6,name:'Presentation',fn:'Memastikan data dari aplikasi pengirim bisa dibaca aplikasi penerima, misalnya menerjemahkan format atau encoding yang berbeda ke format bersama.',key:'Format data',ex:'Teks dari komputer dengan skema encoding berbeda tetap terbaca benar.',pdu:'Data',dev:'-'},
  {n:5,name:'Session',fn:'Membuka, mengelola, dan menutup sesi antara dua host yang sedang berkomunikasi.',key:'Sesi',ex:'Server web melayani banyak pengguna sekaligus, masing-masing dengan sesinya sendiri.',pdu:'Data',dev:'-'},
  {n:4,name:'Transport',fn:'Memecah data menjadi segmen, mengirimkannya, lalu menyusunnya kembali di penerima.',key:'TCP atau UDP, dan nomor port',ex:'File besar dipecah jadi segmen kecil yang lebih aman dikirim.',pdu:'Segment',dev:'-'},
  {n:3,name:'Network',fn:'Memberi alamat logis dan memilih jalur antar-network yang bisa berjauhan.',key:'IP address sumber dan tujuan',ex:'Router menentukan ke mana paket diteruskan.',pdu:'Packet',dev:'Router',mod:['Subnet Quest','../subnet-quest/']},
  {n:2,name:'Data Link',fn:'Mengatur format data untuk dikirim di media dan cara mengakses media itu, biasanya dengan deteksi error.',key:'Alamat Layer 2, misalnya MAC address',ex:'Switch meneruskan frame berdasarkan MAC tujuan.',pdu:'Frame',dev:'Switch',mod:['Frame Quest','../frame-quest/']},
  {n:1,name:'Physical',fn:'Komponen fisik jaringan: kabel, konektor, level tegangan, kecepatan fisik, dan jarak maksimal.',key:'Sinyal di media',ex:'Kabel UTP dengan konektor RJ-45, maksimal 100 meter.',pdu:'Bit',dev:'Hub',mod:['Frame Quest','../frame-quest/#L3']}];
(function(){
  var ol=$('#osiStack'), btns=[];
  function pickL(L,b){btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    var box=$('#osiInfo'); box.replaceChildren.apply(box,[h('p',{class:'osi-n'},'Layer '+L.n),h('h4',null,L.name),h('p',null,L.fn),
      h('dl',{class:'osi-dl'},h('dt',null,'Informasi terpenting'),h('dd',null,L.key),h('dt',null,'PDU'),h('dd',null,L.pdu),h('dt',null,'Perangkat'),h('dd',null,L.dev),h('dt',null,'Contoh'),h('dd',null,L.ex)),
      L.mod?h('p',null,h('a',{href:L.mod[1]},'Dibahas lebih dalam di '+L.mod[0])):null].filter(Boolean));}
  OSI.forEach(function(L){var b=h('button',{class:'osi-b l'+L.n,type:'button','aria-pressed':'false',onclick:function(){pickL(L,b);}},h('span',{class:'osi-num'},String(L.n)),h('span',null,L.name)); btns.push(b); ol.append(h('li',null,b));});
  pickL(OSI[3],btns[3]);
  // order game
  var want=1, out=$('#orderOut'), fb=$('#orderFb'), box=$('#orderBtns'), mistakes=0;
  function reset(){want=1; mistakes=0; out.replaceChildren(); fb.textContent=''; fb.className='fb'; box.replaceChildren.apply(box,shuffle(OSI.slice()).map(function(L){return h('button',{class:'btn',type:'button',onclick:function(){tap(L,this);}},L.name);}));}
  function tap(L,b){ if(want>7) return;
    if(L.n===want){b.disabled=true; out.append(h('li',null,'Layer '+L.n+': '+L.name)); want++; fb.className='fb'; fb.textContent='';
      if(want>7){fb.className='fb ok'; fb.textContent=mistakes?'Lengkap, dengan '+mistakes+' kali salah pilih. Coba lagi sampai tanpa salah.':'Sempurna tanpa salah. +10 XP'; if(!mistakes) addXp(10);
        box.append(h('button',{class:'btn small',type:'button',onclick:reset},'Ulang'));}}
    else {mistakes++; fb.className='fb no'; fb.textContent='Belum. '+L.name+' adalah Layer '+L.n+'. Yang dicari sekarang Layer '+want+'.';}}
  reset();
})();

var LAYER_ITEMS=[
  ['Browser meminta halaman web ke server',7,'Layanan jaringan untuk aplikasi pengguna ada di Layer 7.'],
  ['Menerjemahkan data ke format encoding yang dipahami penerima',6,'Format dan encoding adalah tugas Presentation.'],
  ['Membuka, mengelola, dan menutup sesi antara dua host',5,'Itu definisi Session layer.'],
  ['Memilih TCP atau UDP, dan memasang nomor port',4,'Port dan protokol transport adalah informasi Layer 4.'],
  ['Memecah file besar menjadi segmen-segmen kecil',4,'Segmentasi adalah tugas Transport.'],
  ['Mencantumkan IP address sumber dan tujuan',3,'IP address adalah alamat logis Layer 3.'],
  ['Router memilih jalur ke network lain',3,'Pemilihan jalur antar-network ada di Layer 3.'],
  ['Mencantumkan MAC address sumber dan tujuan',2,'MAC adalah alamat Layer 2.'],
  ['Switch meneruskan frame ke port yang tepat',2,'Switch bekerja di Layer 2.'],
  ['Mendeteksi frame rusak lewat FCS',2,'Deteksi error di trailer frame adalah bagian Data Link.'],
  ['Menentukan level tegangan dan jenis konektor',1,'Spesifikasi fisik adalah Layer 1.'],
  ['Hub mengulang sinyal ke semua port',1,'Hub tidak membaca alamat apa pun, hanya sinyal: Layer 1.']];

/* ================= L2: encapsulation, mapping, layer game ================= */
(function(){
  var ST=[
    {side:'Pengirim',L:'Layer 7 sampai 5',pdu:'Data',parts:['data'],say:'Aplikasi email menyiapkan pesan: subjek dan isinya. Di tiga layer atas ini bentuknya masih disebut data.'},
    {side:'Pengirim',L:'Layer 4',pdu:'Segment',parts:['tcp','data'],say:'Layer 4 menambahkan header TCP dengan port tujuan 25 (SMTP) dan port sumber. Sekarang namanya segment.'},
    {side:'Pengirim',L:'Layer 3',pdu:'Packet',parts:['ip','tcp','data'],say:'Layer 3 menambahkan header IP berisi IP sumber dan tujuan. Sekarang namanya packet.'},
    {side:'Pengirim',L:'Layer 2',pdu:'Frame',parts:['eth','ip','tcp','data','fcs'],say:'Layer 2 menambahkan header Ethernet (MAC sumber dan tujuan) di depan dan FCS di belakang untuk deteksi error. Sekarang namanya frame.'},
    {side:'Di kabel',L:'Layer 1',pdu:'Bit',parts:['bits'],say:'Layer 1 mengirim frame itu sebagai rangkaian bit, berupa sinyal listrik, cahaya, atau radio.'},
    {side:'Penerima',L:'Layer 2',pdu:'Frame',parts:['eth','ip','tcp','data','fcs'],say:'Penerima menyusun bit kembali jadi frame, mengecek FCS, lalu membuka header Ethernet.'},
    {side:'Penerima',L:'Layer 3',pdu:'Packet',parts:['ip','tcp','data'],say:'Header IP dibaca. IP tujuannya cocok, jadi header IP dibuka.'},
    {side:'Penerima',L:'Layer 4',pdu:'Segment',parts:['tcp','data'],say:'Port tujuan 25 memberi tahu bahwa data ini untuk aplikasi email server. Header TCP dibuka.'},
    {side:'Penerima',L:'Layer 5 sampai 7',pdu:'Data',parts:['data'],say:'Aplikasi email penerima mendapat pesannya utuh. Enkapsulasi dan de-enkapsulasi selesai.'}];
  var LBL={eth:'Ethernet',ip:'IP',tcp:'TCP',data:'Data email',fcs:'FCS',bits:'0110100101101001...'};
  var i=0;
  function render(){var s=ST[i];
    $('#encView').replaceChildren(h('div',{class:'enc-top'},h('span',{class:'enc-side'},s.side+' · '+s.L),h('span',{class:'enc-pdu'},'PDU: '+s.pdu)),
      h('div',{class:'enc-row','aria-label':'Isi PDU: '+s.parts.map(function(p){return LBL[p];}).join(', ')},s.parts.map(function(p){return h('span',{class:'enc-b '+p},LBL[p]);})),
      h('div',{class:'enc-dots','aria-hidden':'true'},ST.map(function(x,k){return h('span',{class:k===i?'on':(k<i?'past':'')});})));
    $('#encSay').replaceChildren(h('b',null,'Langkah '+(i+1)+'/'+ST.length+'. '),s.say);
    $('#encNext').disabled=i>=ST.length-1;}
  $('#encNext').addEventListener('click',function(){ if(i<ST.length-1){i++; render(); if(i===ST.length-1) addXp(5);} });
  $('#encReset').addEventListener('click',function(){i=0; render();});
  render();
  // OSI vs TCP/IP mapping
  var TCPIP=[['Application',[7,6,5],'Data'],['Transport',[4],'Segment'],['Internet',[3],'Packet'],['Link',[2,1],'Frame (di kabel: bit)']];
  var tb=h('tbody',null);
  OSI.forEach(function(L){var tr=h('tr',{'data-l':String(L.n)},h('td',null,L.n+'. '+L.name));
    TCPIP.forEach(function(t){ if(t[1][0]===L.n){tr.append(h('td',{rowspan:String(t[1].length),class:'tcpip'},t[0]),h('td',{rowspan:String(t[1].length)},t[2]));} }); tb.append(tr);});
  $('#osiMap').replaceChildren(h('div',{class:'tbl-wrap'},h('table',{class:'mapt'},h('thead',null,h('tr',null,h('th',{scope:'col'},'Model OSI'),h('th',{scope:'col'},'TCP/IP'),h('th',{scope:'col'},'PDU'))),tb)));
  // layer game
  var ok=0, tot=0, q=null, done=false;
  function next(){q=pick(LAYER_ITEMS); done=false; var opts=shuffle([q[1]].concat(shuffle([1,2,3,4,5,6,7].filter(function(n){return n!==q[1];})).slice(0,3)));
    $('#lyBox').replaceChildren(h('div',{class:'qtext',id:'lyQ'},q[0]),h('div',{class:'answers',role:'group','aria-labelledby':'lyQ'},opts.map(function(n){return h('button',{class:'btn',type:'button',onclick:function(){grade(n,this);}},'Layer '+n+': '+OSI[7-n].name);})));}
  function grade(n,b){ if(done) return; done=true; tot++; var good=n===q[1]; if(good){ok++; addXp(5);}
    $$('#lyBox .answers .btn').forEach(function(x){x.disabled=true;}); b.classList.add(good?'right':'wrong');
    $('#lyScore').textContent='Benar '+ok+'/'+tot;
    $('#lyBox').append(h('div',{class:'explain','aria-live':'polite'},h('p',{class:'fb '+(good?'ok':'no'),style:'margin-top:0'},good?'Benar. +5 XP':'Belum tepat. Jawabannya Layer '+q[1]+': '+OSI[7-q[1]].name+'.'),h('p',{style:'margin:0'},q[2]),
      h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',id:'lyNext',onclick:next},'Soal berikutnya'))));
    $('#lyNext').focus();}
  next();
})();

/* ================= L3: in-band / out-of-band, access methods ================= */
(function(){
  var nodes={AD:{t:'pc',label:'PC admin',w:90},CORE:{t:'sw',label:'Switch produksi',w:120},R1:{t:'rt',label:'R1'},USR:{t:'pc',label:'Pengguna',w:90},MG:{t:'sw',label:'Switch manajemen',w:130}};
  var links=[{a:'AD',b:'CORE'},{a:'CORE',b:'R1',bp:'G0/0'},{a:'USR',b:'CORE'},{a:'AD',b:'MG'},{a:'MG',b:'R1',bp:'Mgmt'}];
  var POS={wide:{vb:[760,280],AD:[90,140],CORE:[360,70],R1:[640,140],USR:[360,230],MG:[360,175]},tall:{vb:[400,560],AD:[90,80],CORE:[290,190],R1:[200,480],USR:[310,60],MG:[110,330]}};
  var mode='ib', T;
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1];});
    T=drawTopo({vb:P.vb,label:'PC admin tersambung ke switch produksi dan ke switch manajemen terpisah. Keduanya menuju R1.',nodes:nodes,links:links}); $('#oobSvg').replaceChildren(T.svg); paint();}
  function paint(){var on=mode==='ib'?['AD|CORE','CORE|R1']:['AD|MG','MG|R1'];
    Object.keys(T.lk).forEach(function(k){T.lk[k].classList.remove('on');}); on.forEach(function(k){T.lk[k].classList.add('on');});
    $('#ibBtn').setAttribute('aria-pressed',mode==='ib'?'true':'false'); $('#oobBtn').setAttribute('aria-pressed',mode==='oob'?'true':'false');
    $('#oobSay').textContent=mode==='ib'?'In-band: lalu lintas manajemen lewat jaringan produksi yang sama dengan data pengguna. Kalau jaringan produksi bermasalah, akses admin ikut terputus.':'Out-of-band: admin masuk lewat jaringan manajemen terpisah ke port manajemen perangkat. Saat jaringan produksi bermasalah, admin masih bisa masuk untuk memperbaikinya.';}
  $('#ibBtn').addEventListener('click',function(){mode='ib'; paint();}); $('#oobBtn').addEventListener('click',function(){mode='oob'; paint();});
  build(); NARROW.addEventListener('change',build);
  matchGame('#accMatch','#accCheck',[
    ['Router baru dari kardus, belum punya IP address','con','Perangkat Cisco biasanya tidak punya IP default, jadi pakai console.'],
    ['Admin di Surabaya mengubah konfigurasi router Jakarta setiap hari','ssh','Pengelolaan sehari-hari lewat jaringan dengan SSH.'],
    ['Setelah salah konfigurasi, router tidak bisa dijangkau lewat jaringan','con','Console tidak bergantung pada IP.'],
    ['Ingin melihat pesan-pesan selama router booting','con','Saat booting IP belum aktif, jadi hanya console yang bisa melihatnya.'],
    ['Akses jarak jauh yang sebaiknya dihindari karena password terkirim tanpa enkripsi','tel','Itu Telnet.'],
    ['Login jarak jauh yang dipadukan dengan server AAA','ssh','SSH, dengan autentikasi terpusat di server AAA.']],
    {con:'Console',ssh:'SSH',tel:'Telnet'},'Cara masuk untuk: ');
})();

/* ================= CLI engine (L4, L6) ================= */
var CMDS={
  user:[['enable','Turn on privileged commands'],['exit','Exit from the EXEC'],['logout','Exit from the EXEC'],['ping','Send echo messages'],['show','Show running system information'],['traceroute','Trace route to destination']],
  priv:[['clear','Reset functions'],['clock','Manage the system clock'],['configure','Enter configuration mode'],['connect','Open a terminal connection'],['copy','Copy from one file to another'],['dir','List files on a filesystem'],['disable','Turn off privileged commands'],['disconnect','Disconnect an existing network connection'],['erase','Erase a filesystem'],['exit','Exit from the EXEC'],['logout','Exit from the EXEC'],['ping','Send echo messages'],['reload','Halt and perform a cold restart'],['resume','Resume an active network connection'],['show','Show running system information'],['traceroute','Trace route to destination'],['write','Write running configuration to memory, network, or terminal']],
  config:[['do','To run exec commands in config mode'],['end','Exit from configure mode'],['exit','Exit from configure mode'],['hostname','Set system\'s network name'],['interface','Select an interface to configure'],['ip','Global IP configuration subcommands'],['line','Configure a terminal line'],['no','Negate a command or set its defaults']],
  'if':[['description','Interface specific description'],['do','To run exec commands in config mode'],['end','Exit from configure mode'],['exit','Exit from interface configuration mode'],['ip','Interface Internet Protocol config commands'],['no','Negate a command or set its defaults'],['shutdown','Shutdown the selected interface']]
};
var SHOWK={user:[['history','Display the session command history'],['ip','IP information'],['version','System hardware and software status']],
  priv:[['flash:','display information about flash: file system'],['history','Display the session command history'],['ip','IP information'],['running-config','Current operating configuration'],['startup-config','Contents of startup configuration'],['version','System hardware and software status']]};
var SHOWIP=[['interface','IP interface status and configuration'],['route','IP routing table']];
var IFACES=['GigabitEthernet0/0','GigabitEthernet0/1','GigabitEthernet0/2'];
function matchKw(list,tok){tok=tok.toLowerCase(); var ex=list.filter(function(c){return c[0]===tok;}); if(ex.length) return {hit:ex[0][0]};
  var c=list.filter(function(x){return x[0].indexOf(tok)===0;}); if(c.length===1) return {hit:c[0][0]}; if(c.length>1) return {amb:true,list:c}; return {none:true};}
function helpList(list){var w=Math.max.apply(null,list.map(function(c){return c[0].length;}))+2; return list.map(function(c){return '  '+(c[0]+'                         ').slice(0,w)+c[1];}).join('\n');}
function parseIf(rest){var s=rest.join('').toLowerCase(), m=s.match(/^(g|gi|gig|giga|gigab|gigabi|gigabit|gigabite|gigabitet|gigabiteth|gigabitethe|gigabitether|gigabitethern|gigabitetherne|gigabitethernet)(\d+\/\d+)$/);
  if(!m) return null; var n='GigabitEthernet'+m[2]; return IFACES.indexOf(n)>=0?n:null;}

function makeCli(el,opt){
  opt=opt||{};
  var st={mode:'user',run:{host:'Router',desc:{}},start:opt.start||null,modified:false,pending:null,hist:{exec:[],config:[]},hi:-1};
  var out=h('pre',{class:'term-out',role:'log','aria-label':'Output CLI'}), pr=h('span',{class:'term-pr','aria-hidden':'true'});
  var inp=h('input',{class:'term-in',type:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false',maxlength:'120','aria-label':'Ketik perintah CLI lalu tekan Enter'});
  var row=h('label',{class:'term-row'},pr,inp);
  var keys=h('div',{class:'term-keys',role:'group','aria-label':'Tombol bantu'},
    h('button',{class:'btn small',type:'button',onclick:function(){inp.value=inp.value+'?'; submit(); inp.focus();}},'?'),
    h('button',{class:'btn small',type:'button',onclick:function(){tab(); inp.focus();}},'Tab'),
    h('button',{class:'btn small',type:'button',onclick:function(){ctrlZ(); inp.focus();}},'Ctrl+Z'),
    h('button',{class:'btn small',type:'button',onclick:function(){out.textContent=''; inp.focus();}},'Bersihkan layar'));
  el.replaceChildren(out,row,keys);
  function promptStr(){ if(st.pending) return st.pending.text; var s={user:'>',priv:'#',config:'(config)#','if':'(config-if)#'}[st.mode]; return st.run.host+s;}
  function print(t){out.textContent+=t+'\n'; out.scrollTop=out.scrollHeight;}
  function redraw(){pr.textContent=promptStr();}
  function group(){return (st.mode==='config'||st.mode==='if')?'config':'exec';}
  function emit(ev){ if(opt.onEvent) opt.onEvent(ev,st); }
  function caret(line,idx,msg){print(' '.repeat(promptStr().length+idx)+'^'); print(msg||"% Invalid input detected at '^' marker."); print('');}
  function tokIdx(line,n){var re=/\S+/g, m, k=0; while((m=re.exec(line))){ if(k===n) return m.index; k++; } return line.length;}
  function cfgText(c){var L=['!','version 15.1','no service timestamps log datetime msec','no service password-encryption','!','hostname '+c.host,'!'];
    IFACES.forEach(function(n){L.push('interface '+n); if(c.desc[n]) L.push(' description '+c.desc[n]); L.push(' no ip address',' duplex auto',' speed auto',' shutdown','!');});
    L.push('ip classless','!','line con 0','line vty 0 4',' login','!','end'); return L;}
  function showRun(c,title){var body=cfgText(c).join('\n'); return (title?'Building configuration...\n\n':'')+'Current configuration : '+body.length+' bytes\n'+body;}
  function startPending(text,handler){st.pending={text:text,fn:handler}; redraw();}
  function save(){st.start={host:st.run.host,desc:JSON.parse(JSON.stringify(st.run.desc))}; st.modified=false; emit({t:'saved'});}
  function reboot(){var hostBefore=st.run.host, wasMod=st.modified;
    print(''); print('System Bootstrap, Version 15.1 (boot disingkat di simulator ini)'); print('...'); print('');
    if(st.start){st.run={host:st.start.host,desc:JSON.parse(JSON.stringify(st.start.desc))}; st.modified=false; st.mode='user'; print('Press RETURN to get started!'); print(''); emit({t:'reloaded',hostBefore:hostBefore,unsavedLost:wasMod,start:true});}
    else {st.run={host:'Router',desc:{}}; st.modified=false;
      print('         --- System Configuration Dialog ---'); print('');
      startPending('Would you like to enter the initial configuration dialog? [yes/no]: ',function(a){
        if(/^y/i.test(a)) print('(Setup dialog tidak disimulasikan. Anggap jawabannya no.)');
        print(''); print('Press RETURN to get started!'); print(''); st.mode='user'; emit({t:'reloaded',hostBefore:hostBefore,unsavedLost:wasMod,start:false}); return true;});
      return;}
  }
  function doReload(){
    var proceed=function(){startPending('Proceed with reload? [confirm]',function(){reboot(); return !st.pending;});};
    if(st.modified){startPending('System configuration has been modified. Save? [yes/no]: ',function(a){
        if(/^y(es?)?$/i.test(a)){print('Building configuration...'); print('[OK]'); save(); proceed(); return false;}
        if(/^no?$/i.test(a)){proceed(); return false;}
        print('% Please answer \'yes\' or \'no\'.'); doReload(); return false;});}
    else proceed();
  }
  function notSim(name){print('(Perintah '+name+' ada di IOS sungguhan, tapi tidak disimulasikan di sini.)'); print('');}
  function execCmd(line,toks,mode,viaDo){
    // perintah EXEC (user / priv). Mengembalikan true kalau dikenali.
    var list=CMDS[mode], m=matchKw(list,toks[0]), off=viaDo?tokIdx(line,1):0, base=viaDo?1:0;
    if(m.amb){print('% Ambiguous command:  "'+toks[0]+'"'); print(''); return;}
    if(m.none){
      if(toks.length===1&&!viaDo){print('Translating "'+toks[0]+'"...domain server (255.255.255.255)'); print('% Unknown command or computer name, or unable to find computer address'); print(''); emit({t:'unknown'}); return;}
      caret(line,tokIdx(line,base)); emit({t:'invalid'}); return;}
    var c=m.hit, a=toks.slice(1);
    if(c==='enable'){ if(mode==='user'){st.mode='priv'; emit({t:'mode'});} return; }
    if(c==='disable'){ if(!viaDo){st.mode='user'; emit({t:'mode'});} return; }
    if(c==='exit'||c==='logout'){ if(viaDo) return; st.mode='user'; print(''); print(st.run.host+' con0 is now available'); print(''); print('Press RETURN to get started.'); print(''); emit({t:'mode'}); return; }
    if(c==='configure'){ if(viaDo){caret(line,tokIdx(line,base)); return;}
      var go=function(){print('Enter configuration commands, one per line.  End with CNTL/Z.'); st.mode='config'; emit({t:'mode'});};
      if(!a.length){startPending('Configuring from terminal, memory, or network [terminal]? ',function(x){ if(!x||/^t/i.test(x)){go(); return true;} print('?Must be "terminal", "memory" or "network"'); return true;}); return;}
      if('terminal'.indexOf(a[0].toLowerCase())===0){go(); return;} caret(line,tokIdx(line,base+1)); return; }
    if(c==='show'){ var sk=SHOWK[mode]; if(!a.length){print('% Type "show ?" for a list of subcommands'); print(''); return;}
      var s=matchKw(sk,a[0]); if(s.amb){print('% Ambiguous command:  "'+toks.slice(0,2).join(' ')+'"'); print(''); return;} if(s.none){caret(line,tokIdx(line,base+1)); emit({t:'invalid'}); return;}
      if(s.hit==='running-config'){var txt=showRun(st.run,true); var pi=line.indexOf('|'); if(pi>=0){print(pipeFilter(txt.split('\n'),line.slice(pi+1)).join('\n'));} else print(txt); print(''); emit({t:'showrun'}); return;}
      if(s.hit==='startup-config'){ if(!st.start) print('startup-config is not present'); else print('Using '+cfgText(st.start).join('\n').length+' bytes\n'+cfgText(st.start).join('\n')); print(''); emit({t:'showstart'}); return;}
      if(s.hit==='version'){print('Cisco IOS Software, Version 15.1 (output disederhanakan)'); print(''); print(st.run.host+' uptime is 5 minutes'); print('System image file is "flash:c2900-universalk9-mz.SPA.bin"'); print('...'); print('Configuration register is 0x2102'); print(''); return;}
      if(s.hit==='history'){st.hist[group()==='config'?'config':'exec'].forEach(function(x){print('  '+x);}); print(''); return;}
      if(s.hit==='flash:'){print('Directory of flash:/ (disederhanakan)'); print('    1  -rw-   c2900-universalk9-mz.SPA.bin   <- image IOS'); print(''); return;}
      if(s.hit==='ip'){ if(!a[1]){print('% Type "show ip ?" for a list of subcommands'); print(''); return;}
        var ip=matchKw(SHOWIP,a[1]); if(ip.none||ip.amb){caret(line,tokIdx(line,base+2)); return;}
        if(ip.hit==='route'){print('Gateway of last resort is not set'); print(''); print('(Belum ada route: semua interface masih shutdown.)'); print(''); return;}
        if(!a[2]||'brief'.indexOf(a[2].toLowerCase())!==0){ if(!a[2]){print('(Output show ip interface lengkap tidak disimulasikan. Coba show ip interface brief.)'); print(''); return;} caret(line,tokIdx(line,base+3)); return;}
        print('Interface              IP-Address      OK? Method Status                Protocol');
        IFACES.forEach(function(n){print((n+'                       ').slice(0,23)+'unassigned      YES unset  administratively down down');});
        print('Vlan1                  unassigned      YES unset  administratively down down'); print(''); emit({t:'ipbrief',viaDo:viaDo}); return; }
    }
    if(c==='ping'){ if(!a.length){notSim('ping tanpa tujuan'); return;}
      if(/^\d+\.\d+\.\d+\.\d+$/.test(a[0])){print('Type escape sequence to abort.'); print('Sending 5, 100-byte ICMP Echos to '+a[0]+', timeout is 2 seconds:'); print('.....'); print('Success rate is 0 percent (0/5)'); print('');}
      else {print('Translating "'+a[0]+'"...domain server (255.255.255.255)'); print('% Unrecognized host or address, or protocol not running.'); print('');} return; }
    if(c==='copy'){var src=(a[0]||'').toLowerCase(), dst=(a[1]||'').toLowerCase();
      if('running-config'.indexOf(src)===0&&src.length>=3&&'startup-config'.indexOf(dst)===0&&dst.length>=3){
        startPending('Destination filename [startup-config]? ',function(){print('Building configuration...'); print('[OK]'); print(''); save(); return true;}); return;}
      notSim('copy dengan tujuan itu'); return;}
    if(c==='write'){ if(!a.length||'memory'.indexOf(a[0].toLowerCase())===0){print('Building configuration...'); print('[OK]'); print(''); save(); return;}
      if('erase'.indexOf(a[0].toLowerCase())===0){eraseNv(); return;} notSim('write '+a[0]); return;}
    if(c==='erase'){ if(a[0]&&'startup-config'.indexOf(a[0].toLowerCase())===0&&a[0].length>=3){eraseNv(); return;} if(!a.length){print('% Incomplete command.'); print(''); return;} caret(line,tokIdx(line,base+1)); return;}
    if(c==='reload'){ if(viaDo){notSim('do reload'); return;} doReload(); return;}
    notSim(c);
  }
  function eraseNv(){startPending('Erasing the nvram filesystem will remove all configuration files! Continue? [confirm]',function(){print('[OK]'); print('Erase of nvram: complete'); print(''); st.start=null; emit({t:'erased'}); return true;});}
  function cfgCmd(line,toks){
    var list=CMDS[st.mode], m=matchKw(list,toks[0]);
    if(m.amb){print('% Ambiguous command:  "'+toks[0]+'"'); print(''); return;}
    if(m.none){caret(line,tokIdx(line,0)); emit({t:'invalid',where:'config',first:toks[0]}); return;}
    var c=m.hit, a=toks.slice(1);
    if(c==='do'){ if(!a.length){print('% Incomplete command.'); print(''); return;} execCmd(line,a,'priv',true); return;}
    if(c==='end'){st.mode='priv'; emit({t:'mode',from:'end'}); return;}
    if(c==='exit'){ if(st.mode==='if') st.mode='config'; else st.mode='priv'; emit({t:'mode',from:'exit'}); return;}
    if(c==='hostname'){ if(!a.length){print('% Incomplete command.'); print(''); return;}
      if(!/^[A-Za-z][A-Za-z0-9-]{0,62}$/.test(a[0])||a.length>1){caret(line,tokIdx(line,a.length>1?2:1)); return;}
      st.run.host=a[0]; st.modified=true; emit({t:'hostname',name:a[0]}); return;}
    if(c==='interface'){ if(!a.length){print('% Incomplete command.'); print(''); return;} var n=parseIf(a); if(!n){caret(line,tokIdx(line,1)); return;}
      st.mode='if'; st.iface=n; emit({t:'mode',iface:n}); return;}
    if(c==='description'){ if(!a.length){print('% Incomplete command.'); print(''); return;} st.run.desc[st.iface]=a.join(' ').slice(0,60); st.modified=true; emit({t:'desc'}); return;}
    notSim(c);
  }
  function helpFor(raw){
    // raw berakhir dengan "?"
    var body=raw.slice(0,-1), spaced=/\s$/.test(body)||body==='', toks=body.trim()?body.trim().split(/\s+/):[];
    var mode=st.mode, ctxList;
    if(toks[0]&&(mode==='config'||mode==='if')&&'do'.indexOf(toks[0].toLowerCase())===0&&toks[0].length===2){toks=toks.slice(1); mode='priv';}
    if(toks.length===0||(toks.length===1&&!spaced)){ctxList=CMDS[mode]; var pre=toks[0]||'';
      var hits=ctxList.filter(function(c){return c[0].indexOf(pre.toLowerCase())===0;});
      if(!spaced){print(hits.length?hits.map(function(c){return c[0];}).join('  '):'% Unrecognized command');} else print(helpList(ctxList));
      print(''); emit({t:'help',q:body.trim()+(spaced?' ?':'?')}); inp.value=body; return;}
    var first=matchKw(CMDS[mode],toks[0]); if(!first.hit){print('% Unrecognized command'); print(''); inp.value=body; return;}
    var sub=null;
    if(first.hit==='show'){ var sk=SHOWK[mode==='user'?'user':'priv'];
      if(toks.length===1) sub=sk; else if(toks.length===2&&!spaced) sub=sk.filter(function(c){return c[0].indexOf(toks[1].toLowerCase())===0;});
      else if(matchKw(sk,toks[1]).hit==='ip'){ if(toks.length===2) sub=SHOWIP; else if(toks.length===3&&matchKw(SHOWIP,toks[2]).hit==='interface') sub=[['brief','Brief summary of IP status and configuration']]; } }
    else if(first.hit==='configure'&&toks.length===1) sub=[['terminal','Configure from the terminal'],['memory','Configure from NV memory'],['network','Configure from a TFTP network host']];
    else if(first.hit==='interface'&&toks.length===1) sub=[['GigabitEthernet','GigabitEthernet IEEE 802.3z']];
    else if(first.hit==='hostname'&&toks.length===1) sub=[['WORD',"This system's network name"]];
    else if(first.hit==='copy'&&toks.length===1) sub=[['running-config','Copy from current system configuration'],['startup-config','Copy from startup configuration']];
    else if(first.hit==='copy'&&toks.length===2) sub=[['startup-config','Copy to startup configuration']];
    else if(first.hit==='erase'&&toks.length===1) sub=[['startup-config','Erase contents of configuration memory']];
    if(sub&&sub.length){ if(spaced) print(helpList(sub)); else print(sub.map(function(c){return c[0];}).join('  ')); if(spaced&&first.hit==='show'&&toks.length>=2) print('  <cr>'); }
    else print(spaced?'  <cr>':'% Unrecognized command');
    print(''); emit({t:'help',q:body.trim()+(spaced?' ?':'?'),cmd:first.hit}); inp.value=body;
  }
  function submit(){
    var raw=inp.value; inp.value=''; st.hi=-1;
    if(st.pending){var p=st.pending; print(p.text+raw); st.pending=null; var keep=p.fn(raw.trim()); redraw(); return;}
    print(promptStr()+raw);
    var line=raw.replace(/\s+$/,'');
    if(!line.trim()){redraw(); return;}
    if(/\?$/.test(line)){helpFor(raw.replace(/\s+$/,'').replace(/\?$/,'')+'?'); redraw(); inp.focus(); return;}
    var g=group(); st.hist[g].push(line.trim()); if(st.hist[g].length>20) st.hist[g].shift();
    var toks=line.trim().split(/\s+/);
    if(st.mode==='user'||st.mode==='priv') execCmd(line.trim(),toks,st.mode,false); else cfgCmd(line.trim(),toks);
    emit({t:'cmd',line:line.trim()}); redraw();
  }
  function tab(){ if(st.pending) return; var v=inp.value, toks=v.split(' '); if(toks.length!==1||!toks[0]) return;
    var m=matchKw(CMDS[st.mode],toks[0]); if(m.hit) inp.value=m.hit+' ';}
  function ctrlZ(){ if(st.pending) return; if(st.mode==='config'||st.mode==='if'){print(promptStr()+'^Z'); st.mode='priv'; emit({t:'mode',from:'end'}); redraw();}}
  inp.addEventListener('keydown',function(e){
    if(e.key==='Enter'){e.preventDefault(); submit(); return;}
    if(e.key==='Tab'&&!e.shiftKey&&inp.value){e.preventDefault(); tab(); return;}
    if(e.ctrlKey&&!e.altKey){var k=e.key.toLowerCase();
      if(k==='a'){e.preventDefault(); inp.setSelectionRange(0,0); return;}
      if(k==='e'){e.preventDefault(); inp.setSelectionRange(inp.value.length,inp.value.length); return;}
      if(k==='u'){e.preventDefault(); inp.value=''; return;}
      if(k==='z'){e.preventDefault(); ctrlZ(); return;}}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){var hs=st.hist[group()]; if(!hs.length) return; e.preventDefault();
      if(e.key==='ArrowUp') st.hi=st.hi<0?hs.length-1:Math.max(0,st.hi-1); else st.hi=st.hi<0?-1:(st.hi+1>=hs.length?-1:st.hi+1);
      inp.value=st.hi<0?'':hs[st.hi]; inp.setSelectionRange(inp.value.length,inp.value.length);}
  });
  out.addEventListener('click',function(){inp.focus();});
  print('Press RETURN to get started!'); print(''); redraw();
  return {st:st,run:function(cmd){inp.value=cmd; submit();},redraw:redraw};
}

/* Filter pipe IOS: include, exclude, begin, section. Pencarian peka huruf besar-kecil. */
function pipeFilter(lines,spec){
  var m=spec.trim().match(/^(\S+)\s+(.+)$/); if(!m) return ['% Incomplete command.'];
  var op=['include','exclude','begin','section'].filter(function(o){return o.indexOf(m[1].toLowerCase())===0;})[0], w=m[2].trim();
  if(!op) return ['% Invalid input detected.'];
  if(op==='include') return lines.filter(function(l){return l.indexOf(w)>=0;});
  if(op==='exclude') return lines.filter(function(l){return l.indexOf(w)<0;});
  if(op==='begin'){var i=lines.findIndex(function(l){return l.indexOf(w)>=0;}); return i<0?[]:lines.slice(i);}
  var out=[], sec=null;
  function flush(){ if(sec&&sec.some(function(l){return l.indexOf(w)>=0;})) out.push.apply(out,sec); }
  lines.forEach(function(l){ if(/^\S/.test(l)){flush(); sec=[l];} else if(sec) sec.push(l); }); flush();
  return out.filter(function(l){return l!=='!';});
}

/* ================= L4: CLI missions ================= */
(function(){
  var M=[
    {t:'Masuk ke Privileged EXEC mode.',ok:function(ev,st){return st.mode==='priv';}},
    {t:'Lihat daftar kata kunci untuk perintah show dengan bantuan ?.',ok:function(ev){return ev.t==='help'&&ev.cmd==='show';}},
    {t:'Masuk ke Global configuration mode.',ok:function(ev,st){return st.mode==='config';}},
    {t:'Ganti hostname router menjadi R1.',ok:function(ev,st){return st.run.host==='R1';}},
    {t:'Tanpa keluar dari mode konfigurasi, tampilkan ringkasan interface (show ip interface brief).',ok:function(ev){return ev.t==='ipbrief'&&ev.viaDo;}},
    {t:'Masuk ke Interface configuration untuk GigabitEthernet0/0.',ok:function(ev,st){return st.mode==='if'&&st.iface==='GigabitEthernet0/0';}},
    {t:'Kembali ke Privileged EXEC dengan satu perintah.',ok:function(ev,st){return ev.t==='mode'&&ev.from==='end'&&st.mode==='priv';}}];
  var i=0, box=$('#cliMissions');
  function render(){ if(i>=M.length){box.replaceChildren(h('p',{class:'fb ok'},'Semua misi selesai. +20 XP sudah masuk. Simulatornya tetap bisa dipakai bebas.')); return;}
    box.replaceChildren(h('p',null,h('b',null,'Misi '+(i+1)+'/'+M.length+': '),M[i].t),h('details',null,h('summary',null,'Butuh petunjuk?'),h('p',{class:'sum'},HINT[i])));}
  var HINT=['Ketik enable (atau singkatnya en).','Ketik show ? dengan spasi sebelum tanda tanya.','configure terminal, atau singkatnya conf t.','hostname R1. Perhatikan prompt-nya berubah.','Tambahkan do di depan: do show ip interface brief.','interface gigabitEthernet 0/0, atau int g0/0.','end, atau tekan Ctrl+Z.'];
  makeCli($('#term1'),{onEvent:function(ev,st){ if(i<M.length&&M[i].ok(ev,st)){i++; toast(i>=M.length?'Semua misi CLI selesai! +20 XP':'Misi selesai. +5 XP'); addXp(i>=M.length?20:5); render();} }});
  render();
})();

/* ================= L5: abbreviation game & pipe ================= */
var ABBR=[
  ['Router>','en','ok','Hanya enable yang diawali "en" di User EXEC.'],
  ['Router#','di','amb','dir, disable, dan disconnect sama-sama diawali "di".'],
  ['Router#','sh run','ok','sh = show, run = running-config.'],
  ['Router#','co','amb','configure, connect, dan copy sama-sama diawali "co".'],
  ['Router#','conf t','ok','configure terminal.'],
  ['Router>','sh run','bad','show running-config hanya tersedia di Privileged EXEC.'],
  ['Router(config)#','sh ip int br','bad','show tidak ada di mode konfigurasi. Pakai do sh ip int br.'],
  ['Router(config)#','do sh ip int br','ok','do menjalankan perintah EXEC dari mode konfigurasi.'],
  ['Router(config)#','int g0/0','ok','interface GigabitEthernet0/0.'],
  ['Router#','cl','amb','clear dan clock sama-sama diawali "cl".'],
  ['Router#','wr','ok','Hanya write yang diawali "wr". Tanpa kata kunci lain, write menyimpan konfigurasi.'],
  ['Router(config)#','host R1','ok','hostname R1.'],
  ['Router>','conf t','bad','configure hanya ada di Privileged EXEC.']];
(function(){
  var ok=0, tot=0, q=null, done=false, LB={ok:'Diterima',amb:'Ambigu (% Ambiguous command)',bad:'Ditolak (mode salah)'};
  function next(){q=pick(ABBR); done=false;
    $('#abBox').replaceChildren(h('div',{class:'qtext',id:'abQ'},h('span',{class:'mono'},q[0]+q[1]),h('span',null,'  Apa yang terjadi?')),
      h('div',{class:'answers',role:'group','aria-labelledby':'abQ'},['ok','amb','bad'].map(function(k){return h('button',{class:'btn',type:'button',onclick:function(){grade(k,this);}},LB[k]);})));}
  function grade(k,b){ if(done) return; done=true; tot++; var good=k===q[2]; if(good){ok++; addXp(5);}
    $$('#abBox .answers .btn').forEach(function(x){x.disabled=true;}); b.classList.add(good?'right':'wrong');
    $('#abScore').textContent='Benar '+ok+'/'+tot;
    $('#abBox').append(h('div',{class:'explain','aria-live':'polite'},h('p',{class:'fb '+(good?'ok':'no'),style:'margin-top:0'},good?'Benar. +5 XP':'Belum tepat. Jawabannya: '+LB[q[2]]+'.'),h('p',{style:'margin:0'},q[3]),
      h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',id:'abNext',onclick:next},'Soal berikutnya'))));
    $('#abNext').focus();}
  next();
  var CFG=['Building configuration...','','Current configuration : 612 bytes','!','version 15.1','no service timestamps log datetime msec','no service password-encryption','!','hostname R1','!',
    'interface GigabitEthernet0/0',' description Ke LAN Jakarta',' ip address 192.168.30.1 255.255.255.0',' duplex auto',' speed auto','!',
    'interface GigabitEthernet0/1',' description Ke WAN Surabaya',' ip address 10.20.0.1 255.255.255.252',' duplex auto',' speed auto','!',
    'interface GigabitEthernet0/2',' no ip address',' shutdown','!','ip route 172.18.5.0 255.255.255.0 10.20.0.2','!',
    'line con 0',' logging synchronous','line vty 0 4',' login',' transport input ssh','!','end'];
  var WHY={include:'include hanya menampilkan baris yang mengandung kata itu.',exclude:'exclude menampilkan semua baris kecuali yang mengandung kata itu.',begin:'begin menampilkan output mulai dari baris pertama yang cocok sampai akhir.',section:'section menampilkan bagian konfigurasi utuh (baris induk beserta baris yang menjorok di bawahnya) yang mengandung kata itu.'};
  function run(op,w){ if(!w){$('#pipeOut').textContent='% Incomplete command.'; return;}
    var res=pipeFilter(CFG,op+' '+w); $('#pipeOut').textContent='R1#show running-config | '+op+' '+w+'\n'+(res.join('\n')||'')+'\nR1#';
    $('#pipeWhy').textContent=res.length?WHY[op]:'Tidak ada output. Pencarian pipe membedakan huruf besar dan kecil, dan "'+w+'" tidak ada di konfigurasi persis seperti itu.';}
  $('#pipeGo').addEventListener('click',function(){run($('#pipeOp').value,$('#pipeWord').value.trim());});
  $('#pipeWord').addEventListener('keydown',function(e){ if(e.key==='Enter'){e.preventDefault(); run($('#pipeOp').value,$('#pipeWord').value.trim());}});
  $$('[data-pipe]').forEach(function(b){b.addEventListener('click',function(){var p=b.getAttribute('data-pipe').split('|'); $('#pipeOp').value=p[0]; $('#pipeWord').value=p[1]; run(p[0],p[1]);});});
  run('include','interface');
})();

/* ================= L6: memory sim ================= */
(function(){
  var cli, view=$('#memView');
  function box(cls,title,where,lines,badge){return h('div',{class:'mem-b '+cls},h('p',{class:'mem-where'},where),h('h4',null,title),h('pre',{class:'mem-c'},lines),badge?h('span',{class:'mem-badge'},badge):null);}
  function render(st){
    view.replaceChildren(
      box('fl','Image IOS','Flash','c2900-universalk9-mz.SPA.bin'),
      h('div',{class:'mem-ar','aria-hidden':'true'},h('span',null,'dimuat saat boot')),
      box('nv','startup-config','NVRAM',st.start?'hostname '+st.start.host:'(kosong)',null),
      h('div',{class:'mem-ar two','aria-hidden':'true'},h('span',null,'saat boot: NVRAM ke RAM'),h('span',null,'copy running-config startup-config: RAM ke NVRAM')),
      box('ram','running-config','RAM','hostname '+st.run.host,st.modified?'Ada perubahan yang belum disimpan':null));
  }
  var M=[
    {t:'Ganti hostname menjadi Kantor1, lalu reload tanpa menyimpan (jawab no saat ditanya Save?). Perhatikan nama yang muncul setelah restart.',ok:function(ev){return ev.t==='reloaded'&&ev.unsavedLost&&ev.hostBefore==='Kantor1';}},
    {t:'Ganti hostname menjadi Kantor1 lagi, simpan dengan copy running-config startup-config, lalu reload.',ok:function(ev,st){return ev.t==='reloaded'&&ev.start&&st.run.host==='Kantor1';}},
    {t:'Kembalikan ke setelan pabrik: erase startup-config, lalu reload dan jawab no di setiap pertanyaan.',ok:function(ev,st){return ev.t==='reloaded'&&!ev.start&&st.run.host==='Router';}}];
  var HINT=['enable, configure terminal, hostname Kantor1, end, reload. Jawab no, lalu tekan Enter untuk confirm.','configure terminal, hostname Kantor1, end, copy running-config startup-config (Enter), reload, Enter.','erase startup-config (Enter untuk confirm), reload. Kalau ditanya Save?, jawab no. Di setup dialog juga jawab no.'];
  var i=0, mbox=$('#memMissions');
  function rm(){ if(i>=M.length){mbox.replaceChildren(h('p',{class:'fb ok'},'Ketiga misi selesai. Kamu sudah menyimpan, kehilangan, dan menghapus konfigurasi dengan sengaja. +20 XP')); return;}
    mbox.replaceChildren(h('p',null,h('b',null,'Misi '+(i+1)+'/'+M.length+': '),M[i].t),h('details',null,h('summary',null,'Butuh petunjuk?'),h('p',{class:'sum'},HINT[i])));}
  cli=makeCli($('#term2'),{onEvent:function(ev,st){render(st); if(i<M.length&&M[i].ok(ev,st)){i++; toast(i>=M.length?'Semua misi selesai! +20 XP':'Misi selesai. +10 XP'); addXp(i>=M.length?20:10); rm();}}});
  render(cli.st); rm();
})();

/* ================= L7: sessions & ports ================= */
var PORTS=[['FTP','TCP 21'],['SSH','TCP 22'],['Telnet','TCP 23'],['SMTP','TCP 25'],['DNS','UDP dan TCP 53'],['TFTP','UDP 69'],['HTTP','TCP 80'],['SNMP','UDP 161'],['HTTPS','TCP 443']];
(function(){
  var APPS={http:['Tab web','TCP',80,'172.18.5.80'],https:['Tab web aman','TCP',443,'172.18.5.80'],smtp:['Email','TCP',25,'172.18.5.25'],ssh:['SSH','TCP',22,'172.18.5.80'],dns:['DNS','UDP',53,'192.168.40.53']};
  var ses=[], used={}, sel=-1, body=$('#sesBody');
  function eph(){var p; do{p=ri(49152,65535);}while(used[p]); used[p]=1; return p;}
  function render(){
    body.replaceChildren.apply(body,ses.length?ses.map(function(s,k){return h('tr',{class:k===sel?'sel':null},h('td',null,h('button',{class:'linkbtn',type:'button','aria-pressed':k===sel?'true':'false',onclick:function(){sel=k; render();}},s.name+' #'+s.n)),h('td',null,s.proto),h('td',{class:'mono'},String(s.sp)),h('td',{class:'mono'},String(s.dp)));}):[h('tr',null,h('td',{colspan:'4',class:'muted'},'Belum ada sesi. Klik salah satu tombol di atas.'))]);
    drawSel();}
  function drawSel(){var box=$('#sesSvg'); if(sel<0){box.replaceChildren(); $('#sesSay').textContent=''; return;}
    var s=ses[sel], W=NARROW.matches?380:760, H=170, L=NARROW.matches?60:130, R=W-L;
    var svg=sv('svg',{viewBox:'0 0 '+W+' '+H,class:'seq',role:'img','aria-label':'Permintaan dari '+s.src+' port '+s.sp+' ke '+s.dst+' port '+s.dp+', dan balasannya dengan port yang dibalik'});
    [[L,'Laptop',s.src],[R,s.dst==='192.168.40.53'?'DNS server':'Server',s.dst]].forEach(function(n){svg.append(sv('rect',{class:'seq-box',x:n[0]-55,y:8,width:110,height:40,rx:6}),sv('text',{class:'seq-t',x:n[0],y:26,'text-anchor':'middle'},n[1]),sv('text',{class:'seq-s',x:n[0],y:42,'text-anchor':'middle'},n[2]));});
    var fs=NARROW.matches?'seq-l sm':'seq-l';
    svg.append(sv('line',{class:'seq-a req',x1:L,y1:80,x2:R-6,y2:80,'marker-end':'url(#arrH)'}),sv('text',{class:fs,x:W/2,y:72,'text-anchor':'middle'},'Port sumber '+s.sp+' → port tujuan '+s.dp),
      sv('line',{class:'seq-a rep',x1:R,y1:130,x2:L+6,y2:130,'marker-end':'url(#arrH)'}),sv('text',{class:fs,x:W/2,y:122,'text-anchor':'middle'},'Balasan: port sumber '+s.dp+' → port tujuan '+s.sp));
    var defs=sv('defs'), mk=sv('marker',{id:'arrH',viewBox:'0 0 10 10',refX:'9',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto-start-reverse'}); mk.append(sv('path',{d:'M0 0L10 5L0 10z',class:'seq-head'})); defs.append(mk); svg.prepend(defs);
    box.replaceChildren(svg);
    $('#sesSay').textContent='Server membalas ke port '+s.sp+'. Karena tiap sesi punya port sumber sendiri, laptop tahu balasan ini milik "'+s.name+' #'+s.n+'", bukan sesi lain.';}
  var count={};
  $$('[data-app]').forEach(function(b){b.addEventListener('click',function(){ if(ses.length>=8){toast('Maksimal 8 sesi di simulator ini.'); return;}
    var a=APPS[b.getAttribute('data-app')]; count[a[0]]=(count[a[0]]||0)+1; ses.push({name:a[0],n:count[a[0]],proto:a[1],dp:a[2],sp:eph(),src:'192.168.30.25',dst:a[3]}); sel=ses.length-1; render();
    if(ses.length===3) addXp(5);});});
  $('#sesClear').addEventListener('click',function(){ses=[]; used={}; count={}; sel=-1; render();});
  NARROW.addEventListener('change',drawSel);
  render();
  var OPT={}; PORTS.forEach(function(p){OPT[p[1]]=p[1];});
  matchGame('#portMatch','#portCheck',PORTS.map(function(p){return [p[0],p[1],p[0]+' memakai '+p[1]+'.'];}),OPT,'Port untuk: ');
})();

/* ================= L8: TCP vs UDP ================= */
(function(){
  function proto(){return $('input[name="proto"]:checked').value;}
  function plan(){var tcp=proto()==='tcp', lose=$('#lose3').checked, swap=$('#swap45').checked;
    var arrive=[1,2,3,4,5].filter(function(n){return !(lose&&n===3);}); if(swap){var i4=arrive.indexOf(4), i5=arrive.indexOf(5); arrive[i4]=5; arrive[i5]=4;}
    var app=tcp?[1,2,3,4,5]:arrive.slice(); return {tcp:tcp,lose:lose,swap:swap,arrive:arrive,app:app};}
  function askRender(){var p=plan(), right=p.app.join(' '), opts=[right,'1 2 3 4 5','1 2 4 5','1 2 5 4','1 2 3 5 4'].filter(function(v,i,a){return a.indexOf(v)===i;}).slice(0,4);
    opts=shuffle(opts); var box=$('#tuAsk');
    box.replaceChildren(h('p',{class:'qq'},'Tebak dulu: segmen mana saja yang akhirnya diterima aplikasi penerima, dan dalam urutan apa?'),
      h('div',{class:'answers',role:'group'},opts.map(function(o){return h('button',{class:'btn mono',type:'button',onclick:function(){
        var ok=o===right; $$('#tuAsk .btn').forEach(function(b){b.disabled=true; if(b.textContent===right) b.classList.add('right');}); if(!ok) this.classList.add('wrong');
        box.append(h('p',{class:'fb '+(ok?'ok':'no')},ok?'Benar. +10 XP. Lihat prosesnya di bawah.':'Belum tepat. Lihat prosesnya di bawah.')); if(ok) addXp(10); run();}},o);})));}
  var busy=false;
  async function run(){ if(busy) return; busy=true; $('#tuRun').disabled=true; var p=plan(), W=NARROW.matches?380:760, L=NARROW.matches?55:150, R=W-L, rows=[];
    if(p.tcp){rows.push(['r','SYN','ctl'],['l','SYN-ACK','ctl'],['r','ACK','ctl']);}
    var sendOrder=[1,2,3,4,5]; sendOrder.forEach(function(n){rows.push(['seg',n]);});
    if(p.tcp){ if(p.lose){rows.push(['l','ACK: masih menunggu segmen 3','ack'],['r','Segmen 3 dikirim ulang','re'],['l','ACK: 1 sampai 5 lengkap','ack']);} else rows.push(['l','ACK: 1 sampai 5 lengkap','ack']); }
    var y0=70, step=38, H=y0+rows.length*step+30;
    var svg=sv('svg',{viewBox:'0 0 '+W+' '+H,class:'seq',role:'img','aria-label':'Diagram urutan pengiriman '+(p.tcp?'TCP':'UDP')});
    var defs=sv('defs'), mk=sv('marker',{id:'arrT',viewBox:'0 0 10 10',refX:'9',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto-start-reverse'}); mk.append(sv('path',{d:'M0 0L10 5L0 10z',class:'seq-head'})); defs.append(mk); svg.append(defs);
    [[L,'Pengirim'],[R,'Penerima']].forEach(function(n){svg.append(sv('rect',{class:'seq-box',x:n[0]-55,y:8,width:110,height:34,rx:6}),sv('text',{class:'seq-t',x:n[0],y:30,'text-anchor':'middle'},n[1]),sv('line',{class:'seq-life',x1:n[0],y1:42,x2:n[0],y2:H-10}));});
    $('#tuSvg').replaceChildren(svg); $('#tuApp').replaceChildren();
    var fs=NARROW.matches?'seq-l sm':'seq-l', segY={};
    // posisi tiba tiap segmen (untuk tukar 4 dan 5)
    for(var i=0;i<rows.length;i++){var r=rows[i], y=y0+i*step; await sleep(RM.matches?0:260);
      if(r[0]==='seg'){var n=r[1], lost=p.lose&&n===3, yEnd=y+step*0.6;
        if(p.swap&&n===4) yEnd=y+step*1.6; if(p.swap&&n===5) yEnd=y+step*0.2;
        if(lost){svg.append(sv('line',{class:'seq-a seg',x1:L,y1:y,x2:(L+R)/2,y2:y+step*0.3}),sv('text',{class:'seq-x',x:(L+R)/2+6,y:y+step*0.3+6},'hilang'));}
        else svg.append(sv('line',{class:'seq-a seg',x1:L,y1:y,x2:R-6,y2:yEnd,'marker-end':'url(#arrT)'}));
        svg.append(sv('text',{class:fs,x:L+12,y:y-4},'Segmen '+n+(p.tcp?' (nomor urut '+n+')':'')));}
      else {var toR=r[0]==='r', dy=step*0.4; svg.append(sv('line',{class:'seq-a '+r[2],x1:toR?L:R,y1:y,x2:toR?R-6:L+6,y2:y+dy,'marker-end':'url(#arrT)'}),sv('text',{class:fs,x:(L+R)/2,y:y+dy/2-7,'text-anchor':'middle'},r[1]));}}
    var note=p.tcp?(p.lose?'TCP tahu segmen 3 hilang karena tidak ada konfirmasinya, lalu mengirimnya ulang. ':'')+(p.swap?'Segmen 4 dan 5 disusun ulang memakai nomor urut. ':'')+'Aplikasi menerima semuanya lengkap dan berurutan. (Di TCP sungguhan nomor urut dihitung dalam byte, bukan nomor segmen.)'
      :(p.lose?'Segmen 3 hilang dan tidak ada yang tahu, karena UDP tidak memakai ACK. ':'')+(p.swap?'Segmen 4 dan 5 diteruskan ke aplikasi sesuai urutan tiba. ':'')+'Kalau aplikasi butuh keandalan, aplikasi itu sendiri yang harus mengurusnya.';
    $('#tuApp').replaceChildren(h('p',{class:'app-strip'},h('b',null,'Diterima aplikasi: '),p.app.map(function(n){return h('span',{class:'seg-chip'},String(n));})),h('p',{class:'sum'},note));
    busy=false; $('#tuRun').disabled=false;}
  $('#tuRun').addEventListener('click',run);
  $$('input[name="proto"], #lose3, #swap45').forEach(function(x){x.addEventListener('change',function(){askRender(); $('#tuSvg').replaceChildren(); $('#tuApp').replaceChildren();});});
  askRender();
})();

/* ================= L9: arena ================= */
(function(){
  var A={total:0,ok:0,streak:0,done:false,q:null};
  function mc(text,correct,wrongs,explain){wrongs=wrongs.filter(function(w,i,a){return w!==correct&&a.indexOf(w)===i;}); var opts=shuffle([correct].concat(shuffle(wrongs).slice(0,3))); return {text:text,opts:opts,a:opts.indexOf(correct),explain:explain};}
  var NAMES=OSI.map(function(L){return 'Layer '+L.n+': '+L.name;});
  var GEN={
    osi:function(){var it=pick(LAYER_ITEMS); return mc('Layer OSI untuk: '+it[0]+'?','Layer '+it[1]+': '+OSI[7-it[1]].name,NAMES,it[2]);},
    pdu:function(){var I=[['PDU di Layer 4 disebut...','Segment',['Packet','Frame','Bit'],'Segment di L4, packet di L3, frame di L2.'],
        ['PDU di Layer 2 disebut...','Frame',['Packet','Segment','Bit'],'Frame di Layer 2.'],
        ['PDU di Layer 3 disebut...','Packet',['Frame','Segment','Data'],'Packet di Layer 3.'],
        ['Layer TCP/IP yang setara dengan Layer 3 OSI adalah...','Internet',['Link','Transport','Application'],'Internet di TCP/IP = Network di OSI.'],
        ['Layer TCP/IP yang mencakup Layer 1 dan 2 OSI adalah...','Link',['Internet','Physical','Transport'],'Link = Data Link + Physical.'],
        ['Layer TCP/IP yang mencakup Session, Presentation, dan Application OSI adalah...','Application',['Transport','Session','Internet'],'Tiga layer atas OSI digabung jadi Application.'],
        ['Router bekerja di layer OSI...','Layer 3',['Layer 2','Layer 1','Layer 4'],'Router membaca IP address.'],
        ['Hub bekerja di layer OSI...','Layer 1',['Layer 2','Layer 3','Layer 4'],'Hub hanya mengulang sinyal.'],
        ['Proses membuka header satu per satu di penerima disebut...','De-enkapsulasi',['Enkapsulasi','Segmentasi','Multiplexing'],'Di pengirim enkapsulasi, di penerima de-enkapsulasi.']];
      var it=pick(I); return mc(it[0],it[1],it[2],it[3]);},
    cli:function(){var I=[['Prompt Router# menandakan mode...','Privileged EXEC',['User EXEC','Global configuration','Interface configuration'],'# tanpa (config) = Privileged EXEC.'],
        ['Prompt Router> menandakan mode...','User EXEC',['Privileged EXEC','Global configuration','Interface configuration'],'Tanda > = User EXEC.'],
        ['Perintah untuk masuk dari User EXEC ke Privileged EXEC adalah...','enable',['configure terminal','end','login'],'enable, atau singkatnya en.'],
        ['Perintah untuk masuk Global configuration dari Privileged EXEC adalah...','configure terminal',['enable','interface','config mode'],'configure terminal, atau conf t.'],
        ['Kata yang ditaruh di depan perintah show agar bisa dijalankan di mode konfigurasi adalah...','do',['run','exec','sh'],'Misalnya do show ip interface brief.'],
        ['Dari Router(config-if)#, perintah exit membawa kamu ke...','Router(config)#',['Router#','Router>','Router(config-if)#'],'exit turun satu tingkat.'],
        ['Dari Router(config-if)#, perintah end membawa kamu ke...','Router#',['Router(config)#','Router>','Router(config-if)#'],'end langsung ke Privileged EXEC.'],
        ['Di Router# kamu mengetik "di". Hasilnya...','% Ambiguous command',['Masuk mode disable','Perintah dir dijalankan','% Invalid input'],'dir, disable, dan disconnect sama-sama diawali "di".'],
        ['show running-config | begin hostname menampilkan...','Output mulai dari baris hostname sampai akhir',['Hanya baris yang berisi hostname','Semua baris kecuali hostname','Bagian hostname saja'],'begin mulai dari kecocokan pertama.']];
      var it=pick(I); return mc(it[0],it[1],it[2],it[3]);},
    mem:function(){var I=[['Running-config disimpan di...','RAM',['NVRAM','Flash','ROM'],'Running di RAM.'],['Startup-config disimpan di...','NVRAM',['RAM','Flash','ROM'],'Startup di NVRAM.'],
        ['Image sistem operasi IOS disimpan di...','Flash',['NVRAM','RAM','ROM'],'IOS di Flash.'],
        ['Perintah untuk menyimpan konfigurasi supaya bertahan setelah restart adalah...','copy running-config startup-config',['copy startup-config running-config','save config','erase startup-config'],'Dari RAM ke NVRAM.'],
        ['Langkah factory reset router adalah...','erase startup-config, lalu reload',['reload saja','copy running-config startup-config, lalu reload','delete flash'],'Hapus startup-config dulu, lalu restart tanpa menyimpan.'],
        ['Kamu mengubah konfigurasi lalu reload dan menjawab no saat ditanya Save?. Perubahan tadi...','Hilang',['Tetap ada','Tersimpan di Flash','Disimpan sebagian'],'Saat boot, running-config dimuat dari startup-config yang lama.']];
      var it=pick(I); return mc(it[0],it[1],it[2],it[3]);},
    port:function(){var p=pick(PORTS), inv=Math.random()<.35;
      if(inv){var num=p[1].match(/\d+$/)[0]; return mc('Port tujuan '+num+' biasanya dipakai protokol...',p[0],PORTS.map(function(x){return x[0];}),p[0]+' memakai '+p[1]+'.');}
      return mc('Port tujuan untuk '+p[0]+' adalah...',p[1],PORTS.map(function(x){return x[1];}),p[0]+' memakai '+p[1]+'.');},
    tu:function(){var I=[['Membangun koneksi dulu dengan three-way handshake','TCP'],['Tidak ada handshake, data langsung dikirim','UDP'],['Penerima mengirim ACK, segmen yang hilang dikirim ulang','TCP'],
        ['Segmen yang hilang tidak dikirim ulang','UDP'],['Menyusun segmen sesuai nomor urutnya','TCP'],['Dipilih untuk panggilan suara dan video real-time','UDP'],['Melakukan flow control','TCP'],['Best effort','UDP'],['Dipakai HTTP, SSH, dan FTP','TCP'],['Dipakai TFTP dan SNMP','UDP']];
      var it=pick(I); return mc('TCP atau UDP: '+it[0]+'?',it[1],[it[1]==='TCP'?'UDP':'TCP','Keduanya','Tidak keduanya'],it[1]==='TCP'?'Itu ciri TCP yang connection-oriented dan andal.':'Itu ciri UDP yang best effort.');}
  };
  function newQ(){var mode=$('#aMode').value, k=mode==='mix'?pick(Object.keys(GEN)):mode; A.q=GEN[k](); A.done=false; render();}
  function render(){var q=A.q, box=$('#aBox');
    box.replaceChildren(h('div',{class:'qtext',id:'aQ'},q.text), h('div',{class:'answers',role:'group','aria-labelledby':'aQ'},q.opts.map(function(o,i){return h('button',{class:'btn',type:'button',style:'justify-content:flex-start;text-align:left',onclick:function(){grade(i);}},o);})));}
  function grade(i){ if(A.done) return; A.done=true; var ok=i===A.q.a; A.total++;
    if(ok){A.ok++; A.streak++; addXp(10); S.arena=(S.arena||0)+1; save(); if(S.arena>=5) clearLevel('L9');} else A.streak=0;
    $$('#aBox .answers .btn').forEach(function(b,j){b.disabled=true; if(j===A.q.a) b.classList.add('right'); else if(j===i) b.classList.add('wrong');});
    $('#aScore').textContent='Benar '+A.ok+'/'+A.total; $('#aStreak').textContent='Beruntun '+A.streak;
    $('#aBox').append(h('div',{class:'explain','aria-live':'polite'},h('p',{class:'fb '+(ok?'ok':'no'),style:'margin-top:0'},ok?'Benar! +10 XP.':'Belum tepat.'),h('p',{style:'margin:0'},A.q.explain),h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',id:'aNext',onclick:newQ},'Soal berikutnya'))));
    $('#aNext').focus();}
  $('#aMode').addEventListener('change',newQ); newQ();
})();

/* ================= init ================= */
$$('.quiz').forEach(buildQuiz); applyTheme(); renderXp();
if(/^https?:$/.test(location.protocol)) $('#homeLink').hidden=false;
show((location.hash||'').slice(1)||S.last||'L0',false);
})();
