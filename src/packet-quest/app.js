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
var KEY='packetQuest.v1', S=cleanState(null);
try{var raw=localStorage.getItem(KEY); if(raw&&raw.length<10000) S=cleanState(JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
var LEVELS=[{id:'L0',t:'Sebelum berangkat'},{id:'L1',t:'DNS'},{id:'L2',t:'DNS di router'},{id:'L3',t:'ARP'},{id:'L4',t:'ARP untuk siapa?'},{id:'L5',t:'ARP lewat router'},{id:'L6',t:'Perjalanan lengkap (boss)'},{id:'L7',t:'ARP cache router'},{id:'L8',t:'Empat tabel'},{id:'L9',t:'Arena latihan'}];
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
L0:[{q:'Laptop mau membuka http://wiki.kantor.lab dan belum pernah mengaksesnya. Hal pertama yang harus ia cari tahu adalah...',o:['MAC address server web','IP address dari nama wiki.kantor.lab','Nomor port switch','Routing table router'],a:1,e:'Tanpa IP tujuan, paket tidak bisa dibuat. IP didapat dari DNS.'},
    {q:'MAC tujuan di frame yang keluar dari laptop didapat dari...',o:['DNS','ARP','Routing table','Subnet mask'],a:1,e:'ARP mencari MAC dari IP: MAC tujuan itu sendiri kalau satu subnet, MAC default gateway kalau beda subnet.'}],
L1:[{q:'Pertanyaan DNS dari laptop ke DNS server biasanya dikirim lewat...',o:['TCP port 80','UDP port 53','UDP port 67','TCP port 23'],a:1,e:'DNS memakai UDP port 53, dan beralih ke TCP 53 kalau jawabannya terlalu besar.'},
    {q:'Laptop sudah pernah membuka wiki.kantor.lab satu menit lalu. Saat dibuka lagi, yang terjadi biasanya...',o:['Laptop bertanya ke DNS server lagi','Laptop memakai IP dari cache DNS-nya','Laptop mengirim ARP ke DNS server','Router menjawab dari routing table'],a:1,e:'Jawaban DNS disimpan di cache selama masih berlaku, jadi tidak perlu bertanya lagi.'}],
L2:[{q:'Perintah untuk memberi tahu router alamat DNS server yang harus ditanya adalah...',o:['ip domain-name 10.1.1.53','ip name-server 10.1.1.53','ip dns server 10.1.1.53','ip host dns 10.1.1.53'],a:1,e:'ip name-server menentukan DNS server yang dipakai router. ip dns server membuat router menjadi DNS server.'},
    {q:'Di lab tanpa DNS server, kamu salah ketik perintah dan router diam beberapa detik. Perintah yang biasanya dipakai untuk mencegahnya adalah...',o:['no ip domain-lookup','no ip name-server','no ip routing','clear arp-cache'],a:0,e:'Dengan domain-lookup aktif, perintah yang salah dianggap nama host dan dicari lewat DNS sampai timeout.'}],
L3:[{q:'MAC tujuan pada ARP request adalah...',o:['MAC default gateway','MAC si penanya','FFFF.FFFF.FFFF','0000.0000.0000'],a:2,e:'ARP request adalah broadcast, dikirim ke semua perangkat di subnet.'},
    {q:'Laptop baru saja mengirim ARP request ke printer dan printer membalas. Sesaat kemudian printer mengirim paket ke laptop. Apakah printer perlu ARP dulu?',o:['Ya, cache printer masih kosong','Tidak, printer sudah mencatat MAC laptop dari ARP request','Ya, karena ARP reply tidak disimpan','Tidak, printer memakai MAC broadcast'],a:1,e:'Pemilik IP yang ditanya ikut mencatat IP dan MAC si penanya dari ARP request.'}],
L4:[{q:'Host 192.168.10.70/26 dengan gateway 192.168.10.65 mau mengirim ke 192.168.10.130. Host itu akan ARP untuk...',o:['192.168.10.130','192.168.10.65','192.168.10.127','192.168.10.255'],a:1,e:'/26: host ada di 192.168.10.64, tujuan di 192.168.10.128. Beda subnet, jadi ARP untuk gateway.'},
    {q:'Host 10.4.9.200/23 mau mengirim ke 10.4.8.15. Host itu akan ARP untuk...',o:['10.4.8.15','Default gateway','10.4.9.255','Tidak perlu ARP'],a:0,e:'/23: keduanya di 10.4.8.0/23 (10.4.8.0 sampai 10.4.9.255). Satu subnet, jadi ARP langsung untuk 10.4.8.15.'}],
L5:[{q:'Paket dari PC-A melewati router R1 menuju PC-B. Setelah keluar dari R1, MAC sumber frame-nya adalah...',o:['MAC PC-A','MAC interface R1 yang menghadap PC-B','MAC PC-B','MAC interface R1 yang menghadap PC-A'],a:1,e:'Router membuat header Ethernet baru: MAC sumbernya adalah MAC interface keluar router.'},
    {q:'Router menerima ARP request broadcast dari PC-A untuk sebuah IP di subnet lain. Apa yang dilakukan router dengan broadcast itu?',o:['Meneruskannya ke semua interface','Tidak meneruskannya','Meneruskannya ke default route','Mengubahnya jadi unicast'],a:1,e:'Router tidak meneruskan broadcast. Itulah sebabnya host harus ARP untuk gateway, bukan untuk host di subnet lain.'}],
L6:[{q:'Sepanjang perjalanan dari laptop ke server web lewat dua router, bagian yang tidak berubah adalah...',o:['MAC sumber dan MAC tujuan','IP sumber dan IP tujuan','Semua header','Tidak ada yang tetap'],a:1,e:'IP tetap dari ujung ke ujung, MAC dibuat ulang di setiap hop.'},
    {q:'R1 punya route 172.18.5.0/24 via 10.20.0.2. Untuk meneruskan paket ke 172.18.5.80, R1 akan ARP untuk...',o:['172.18.5.80','10.20.0.2','172.18.5.1','192.168.30.1'],a:1,e:'Tujuan tidak terhubung langsung, jadi R1 butuh MAC next hop 10.20.0.2.'}],
L7:[{q:'R1 dan R3 tidak berada di subnet yang sama, dengan R2 di tengah. Setelah R1 ping R3, apakah IP R3 muncul di ARP cache R1?',o:['Ya, selalu','Tidak, R1 hanya mencatat MAC next hop (R2)','Ya, kalau ping-nya pakai nama','Tergantung DNS'],a:1,e:'ARP tidak melewati router. R1 cuma perlu MAC R2 untuk mengirim ke R3.'},
    {q:'Di output show ip arp router Cisco, entri dengan Age "-" adalah...',o:['Entri yang sudah kedaluwarsa','Alamat milik interface router itu sendiri','Entri statis dari DNS','Entri yang gagal'],a:1,e:'Alamat interface router sendiri ikut tampil dengan Age "-".'}],
L8:[{q:'Switch menentukan port keluar untuk sebuah frame dengan melihat...',o:['Routing table','ARP cache','MAC address table','Cache DNS'],a:2,e:'MAC address table memetakan MAC ke port.'},
    {q:'Router memutuskan interface keluar untuk paket ke 172.18.5.80 dengan melihat...',o:['MAC address table','Routing table','Cache DNS','ARP cache'],a:1,e:'Routing table menjawab network mana lewat interface atau next hop mana. ARP cache dipakai sesudahnya untuk mencari MAC next hop.'}]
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


/* ================= shared network data ================= */
var NET={
  LP:{label:'Laptop',ip:'192.168.30.25',mac:'5c26.0a8f.11e4'},
  PR:{label:'Printer',ip:'192.168.30.40',mac:'2c41.38b7.90d2'},
  AD:{label:'PC Admin',ip:'192.168.30.61',mac:'e8d8.d1a2.4c07'},
  R1g0:{ip:'192.168.30.1',mac:'00d0.ba31.7a01',int:'G0/0'},
  R1g1:{ip:'10.20.0.1',mac:'00d0.ba31.7a02',int:'G0/1'},
  R1g2:{ip:'192.168.40.1',mac:'00d0.ba31.7a03',int:'G0/2'},
  DNS:{label:'DNS server',ip:'192.168.40.53',mac:'9c8e.99d2.4b10'},
  R2g0:{ip:'10.20.0.2',mac:'0019.e7c4.2201',int:'G0/0'},
  R2g1:{ip:'172.18.5.1',mac:'0019.e7c4.2202',int:'G0/1'},
  WEB:{label:'Server web',ip:'172.18.5.80',mac:'3417.eb5a.c09d'}
};
var BC='FFFF.FFFF.FFFF';
function ipI(s){return s.split('.').reduce(function(a,o){return a*256+(+o);},0);}
function ipS(n){return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join('.');}
function maskN(p){return p?((0xFFFFFFFF<<(32-p))>>>0):0;}
function netOf(ip,p){return ipS((ipI(ip)&maskN(p))>>>0);}

/* Panel header paket: dipakai di beberapa level. */
function hdrView(hd,prev){
  if(!hd) return h('p',{class:'sum'},'Belum ada paket yang dikirim.');
  var F=[['Jenis',hd.type],['MAC sumber',hd.smac],['MAC tujuan',hd.dmac],['IP sumber',hd.sip],['IP tujuan',hd.dip]];
  if(hd.info) F.push(['Isi',hd.info]);
  return h('div',{class:'hdr','aria-label':'Header paket saat ini'},F.map(function(f,i){var key=['type','smac','dmac','sip','dip','info'][i], ch=prev&&prev[key]!==hd[key]&&key!=='type'&&key!=='info';
    return h('div',{class:'hf'+(ch?' ch':'')+(f[1]===BC?' bc':'')},h('span',{class:'hk'},f[0]),h('span',{class:'hv mono'},f[1]||'-'),ch?h('span',{class:'sr'},' (berubah)'):null);}));
}
function cacheTable(title,rows,empty){
  return h('div',{class:'mt'},h('h4',{class:'mono'},title),h('div',{class:'tbl-wrap',style:'margin-top:4px'},h('table',null,
    h('thead',null,h('tr',null,rows.head.map(function(c){return h('th',{scope:'col'},c);}))),
    h('tbody',null,rows.body.length?rows.body.map(function(r){return h('tr',{class:r.fresh?'new':null},r.cells.map(function(c){return h('td',null,c);}));}):h('tr',{class:'none'},h('td',{colspan:String(rows.head.length)},empty||'Kosong'))))));
}

/* ================= L0: four questions ================= */
(function(){
  var T=[
    {k:'web',lbl:'Buka http://wiki.kantor.lab',qa:[
      ['Sudah tahu IP tujuan?','Belum. Yang diketik nama, jadi laptop bertanya dulu ke DNS server 192.168.40.53. Jawabannya: 172.18.5.80.'],
      ['Tujuan satu subnet?','Tidak. Laptop ada di 192.168.30.0/24, server web di 172.18.0.0 kalau dihitung dengan mask laptop. Berbeda. Pertanyaan ke DNS server (192.168.40.53) juga beda subnet.'],
      ['MAC siapa yang dicari?','MAC default gateway 192.168.30.1, karena tujuannya di subnet lain.'],
      ['MAC itu sudah ada di ARP cache?','Belum, laptop baru menyala. Laptop mengirim ARP request untuk 192.168.30.1.']]},
    {k:'pr',lbl:'ping 192.168.30.40 (printer)',qa:[
      ['Sudah tahu IP tujuan?','Sudah, IP-nya diketik langsung. DNS tidak dipakai.'],
      ['Tujuan satu subnet?','Ya. 192.168.30.40 dengan mask /24 ada di 192.168.30.0, sama dengan laptop.'],
      ['MAC siapa yang dicari?','MAC printer itu sendiri. Router tidak ikut campur.'],
      ['MAC itu sudah ada di ARP cache?','Belum. Laptop mengirim ARP request untuk 192.168.30.40.']]},
    {k:'ip',lbl:'ping 172.18.5.80',qa:[
      ['Sudah tahu IP tujuan?','Sudah, IP diketik langsung, jadi tidak perlu DNS.'],
      ['Tujuan satu subnet?','Tidak, network-nya berbeda dengan 192.168.30.0/24.'],
      ['MAC siapa yang dicari?','MAC default gateway 192.168.30.1. Laptop tidak pernah ARP untuk 172.18.5.80.'],
      ['MAC itu sudah ada di ARP cache?','Belum. ARP request untuk 192.168.30.1 dikirim dulu.']]}];
  var box=$('#taskBtns'), out=$('#taskQA'), btns=[];
  function pickT(t,b){btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    out.replaceChildren.apply(out,t.qa.map(function(q,i){return h('li',null,h('span',{class:'qq'},(i+1)+'. '+q[0]),h('span',{class:'qa-a'},q[1]));}));}
  T.forEach(function(t,i){var b=h('button',{class:'btn',type:'button','aria-pressed':'false',onclick:function(){pickT(t,b);}},t.lbl); btns.push(b); box.append(b);});
  pickT(T[0],btns[0]);
})();

/* ================= L1: DNS simulator ================= */
(function(){
  var ZONE={'wiki.kantor.lab':'172.18.5.80','mail.kantor.lab':'172.18.5.25','printer.kantor.lab':'192.168.30.40','dns.kantor.lab':'192.168.40.53'};
  var PUBLIC={'toko.example':'198.51.100.24'};
  var lpCache={}, srvCache={}, busy=false, fresh=null, log=$('#dnsLog'), T;
  var nodes={LP:{t:'pc',label:'Laptop',w:90},DNS:{t:'pc',label:'DNS kantor',w:110},PUB:{t:'pc',label:'DNS publik',w:110}};
  var links=[{a:'LP',b:'DNS'},{a:'DNS',b:'PUB'}];
  var POS={wide:{vb:[760,170],LP:[110,85],DNS:[380,85],PUB:[650,85]},tall:{vb:[400,420],LP:[200,60],DNS:[200,210],PUB:[200,360]}};
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1];});
    nodes.LP.sub='192.168.30.25'; nodes.DNS.sub='192.168.40.53'; nodes.PUB.sub='di internet';
    T=drawTopo({vb:P.vb,label:'Laptop bertanya ke DNS server kantor, yang meneruskan ke DNS server publik',nodes:nodes,links:links}); $('#dnsSvg').replaceChildren(T.svg);}
  function tables(){
    var lp=Object.keys(lpCache).map(function(n){return {fresh:fresh===n,cells:[n,lpCache[n]]};});
    var zr=Object.keys(ZONE).map(function(n){return {cells:[n,ZONE[n]]};}).concat(Object.keys(srvCache).map(function(n){return {fresh:fresh==='srv:'+n,cells:[n+' (cache)',srvCache[n]]};}));
    $('#dnsTables').replaceChildren(cacheTable('Cache DNS laptop',{head:['Nama','IP'],body:lp},'Kosong'),cacheTable('DNS server kantor (192.168.40.53)',{head:['Nama','IP'],body:zr}));
  }
  async function go(){
    if(busy) return; busy=true; $('#dnsGo').disabled=true; resetTopo(T); fresh=null;
    var n=$('#dnsName').value;
    logTo(log,null,[h('b',null,'Akses '),h('span',{class:'mono'},n)]);
    if(lpCache[n]){fresh=n; tables(); T.nd.LP.classList.add('ok'); logTo(log,'k',[h('b',null,'Laptop: '),'nama ini ada di cache, IP-nya '+lpCache[n]+'. Tidak ada pertanyaan ke DNS server.']); busy=false; $('#dnsGo').disabled=false; return;}
    logTo(log,null,'Laptop: tidak ada di cache. Kirim DNS query (UDP 53) ke 192.168.40.53.');
    await hop(T,'LP','DNS','on');
    var ip=ZONE[n], how='';
    if(ip){how='DNS kantor: nama ini terdaftar di zone kantor.lab, langsung dijawab.';}
    else if(srvCache[n]){ip=srvCache[n]; how='DNS kantor: bukan nama internal, tapi jawabannya masih ada di cache server. Langsung dijawab tanpa tanya DNS publik.';}
    else if(/\.kantor\.lab$/.test(n)){how='DNS kantor: nama ini tidak ada di zone kantor.lab.';}
    else {logTo(log,null,'DNS kantor: bukan nama internal. Pertanyaan diteruskan ke DNS server publik.'); await hop(T,'DNS','PUB','on'); ip=PUBLIC[n]; await hop(T,'PUB','DNS','on'); srvCache[n]=ip; fresh='srv:'+n; how='DNS publik menjawab '+ip+'. DNS kantor menyimpannya di cache, lalu meneruskan jawabannya.';}
    logTo(log,ip?'k':'x',[h('b',null,'Jawaban: '),how]);
    await hop(T,'DNS','LP',ip?'on':'bad');
    if(ip){lpCache[n]=ip; fresh=n; T.nd.LP.classList.add('ok'); logTo(log,'k',[h('b',null,'Laptop: '),'menyimpan '+n+' = '+ip+' di cache, lalu mulai membuat paket ke '+ip+'.']);}
    else {T.nd.LP.classList.add('drop'); logTo(log,'x',[h('b',null,'Laptop: '),'nama tidak ditemukan (non-existent domain). Browser menampilkan error, tidak ada paket ke server.']);}
    tables(); busy=false; $('#dnsGo').disabled=false;
  }
  $('#dnsGo').addEventListener('click',go);
  $('#dnsFlush').addEventListener('click',function(){ if(busy) return; lpCache={}; fresh=null; tables(); resetTopo(T); logTo(log,null,'C:\\>ipconfig /flushdns: cache DNS laptop dikosongkan.');});
  build(); tables(); NARROW.addEventListener('change',function(){ if(!busy) build(); });
})();

/* ================= L2: DNS on Cisco router ================= */
(function(){
  var out=$('#cliOut'), why=$('#cliWhy');
  var PING_OK='Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to 172.18.5.80, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5)';
  var UNREC='% Unrecognized host or address, or protocol not running.';
  function cfg(){return {lookup:$('#cLookup').checked,ns:$('#cNs').checked,dom:$('#cDom').checked,host:$('#cHost').checked};}
  function run(cmd){
    var c=cfg(), lines=['R1#'+cmd], w='';
    var server=c.ns?'192.168.40.53':'255.255.255.255';
    if(cmd==='pnig'){
      if(c.lookup){lines.push('Translating "pnig"...domain server ('+server+')'); lines.push('% Unknown command or computer name, or unable to find computer address'); w='Perintah salah ketik dianggap nama host. Karena domain-lookup aktif, router mencoba bertanya ke DNS'+(c.ns?'':' lewat broadcast 255.255.255.255')+' dan menunggu dulu sebelum menyerah. Matikan domain-lookup lalu ulangi.';}
      else {lines.push('% Unknown command or computer name, or unable to find computer address'); w='Domain-lookup mati, jadi router langsung menolak tanpa bertanya ke DNS. Tidak ada jeda.';}
    } else {
      var name=cmd.slice(5), short=name==='wiki';
      if(short&&c.host){lines.push(PING_OK); w='Nama "wiki" ada di tabel host lokal (ip host), jadi tidak perlu DNS server sama sekali.';}
      else if(!c.lookup){lines.push(UNREC); w='Domain-lookup mati, jadi router tidak mencoba DNS. Nama ini juga tidak ada di ip host.';}
      else if(!c.ns){lines.push('Translating "'+name+'"...domain server (255.255.255.255)'); lines.push(UNREC); w='Belum ada ip name-server, jadi router bertanya lewat broadcast dan tidak ada yang menjawab.';}
      else {var q=short?(c.dom?'wiki.kantor.lab':'wiki'):name;
        if(q==='wiki.kantor.lab'){lines.push('Translating "'+name+'"...domain server (192.168.40.53) [OK]'); lines.push(''); lines.push(PING_OK); w=short?'Router menambahkan akhiran dari ip domain-name, jadi yang ditanyakan ke DNS adalah wiki.kantor.lab. Nama itu terdaftar.':'Nama lengkap ditanyakan langsung ke DNS server dan terdaftar.';}
        else {lines.push('Translating "wiki"...domain server (192.168.40.53)'); lines.push(UNREC); w='Router bertanya "wiki" apa adanya karena ip domain-name belum diisi. DNS server hanya punya wiki.kantor.lab, jadi tidak ketemu.';}
      }
    }
    var cur=out.textContent.replace(/R1#$/,''); out.textContent=(cur+lines.join('\n')+'\n\nR1#').replace(/^\n+/,''); out.scrollTop=out.scrollHeight; why.textContent=w;
  }
  $$('[data-cmd]').forEach(function(b){b.addEventListener('click',function(){run(b.getAttribute('data-cmd'));});});
  $('#cliClear').addEventListener('click',function(){out.textContent='R1#'; why.textContent='';});
})();

/* ================= L3: ARP in one subnet ================= */
(function(){
  var H=['LP','PR','AD'], cache={LP:{},PR:{},AD:{}}, fresh={}, busy=false, T, log=$('#arpLog');
  var nodes={SW:{t:'sw',label:'SW1',w:90},LP:{t:'pc',label:'Laptop',w:90},PR:{t:'pc',label:'Printer',w:90},AD:{t:'pc',label:'PC Admin',w:96}};
  var links=[{a:'LP',b:'SW'},{a:'PR',b:'SW'},{a:'AD',b:'SW'}];
  var POS={wide:{vb:[760,330],SW:[380,160],LP:[110,70],PR:[650,70],AD:[380,262]},tall:{vb:[400,520],SW:[200,250],LP:[90,70],PR:[310,70],AD:[200,450]}};
  function nm(k){return NET[k].label;}
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1]; if(NET[k]) nodes[k].sub=NET[k].ip;});
    T=drawTopo({vb:P.vb,label:'Laptop, printer, dan PC Admin tersambung ke SW1',nodes:nodes,links:links}); $('#arpSvg').replaceChildren(T.svg);}
  function tables(){$('#arpTables').replaceChildren.apply($('#arpTables'),H.map(function(k){
    return cacheTable(nm(k)+' (arp -a)',{head:['Internet Address','Physical Address'],body:Object.keys(cache[k]).map(function(ip){return {fresh:fresh[k]===ip,cells:[ip,cache[k][ip].replace(/\./g,'').replace(/(..)(?=.)/g,'$1-')]};})},'Tidak ada entri');}));}
  function learn(k,from){cache[k][NET[from].ip]=NET[from].mac; fresh[k]=NET[from].ip;}
  async function ping(s,d,quiet){
    if(busy) return; if(s===d){toast('Pilih tujuan yang berbeda.');return;}
    busy=true; $('#arpSend').disabled=true; resetTopo(T); fresh={};
    logTo(log,null,[h('b',null,nm(s)+' ping '+NET[d].ip)]);
    if(!cache[s][NET[d].ip]){
      logTo(log,'f',[h('b',null,'ARP request (broadcast): '),'"Siapa yang punya '+NET[d].ip+'? Beritahu '+NET[s].ip+'." MAC tujuan '+BC+'.']);
      await hop(T,s,'SW','fl'); await Promise.all(H.filter(function(k){return k!==s;}).map(function(k){return hop(T,'SW',k,'fl');}));
      H.filter(function(k){return k!==s&&k!==d;}).forEach(function(k){T.nd[k].classList.add('drop'); logTo(log,null,nm(k)+': menerima broadcast, tapi IP yang ditanya bukan miliknya. Diabaikan.');});
      learn(d,s); tables(); logTo(log,'k',[h('b',null,nm(d)+': '),'itu IP saya. Saya catat dulu '+NET[s].ip+' = '+NET[s].mac+', lalu kirim ARP reply.']);
      resetTopo(T); await hop(T,d,'SW','on'); await hop(T,'SW',s,'on');
      learn(s,d); tables(); logTo(log,'k',[h('b',null,'ARP reply (unicast): '),NET[d].ip+' ada di '+NET[d].mac+'. '+nm(s)+' menyimpannya di ARP cache.']);
    } else logTo(log,null,nm(s)+': MAC '+NET[d].ip+' sudah ada di ARP cache, langsung kirim tanpa ARP.');
    resetTopo(T); await hop(T,s,'SW','on'); await hop(T,'SW',d,'on'); T.nd[d].classList.add('ok');
    logTo(log,'k',[h('b',null,'Ping: '),nm(s)+' ke '+nm(d)+' sampai. Balasannya dikirim tanpa ARP, karena '+nm(d)+' sudah tahu MAC '+nm(s)+'.']);
    busy=false; $('#arpSend').disabled=false;
  }
  var M=[{s:'LP',d:'PR',a:true,why:'Cache laptop masih kosong.'},{s:'LP',d:'PR',a:false,why:'MAC printer sudah tersimpan dari ARP tadi.'},{s:'PR',d:'LP',a:false,why:'Printer mencatat MAC laptop saat menerima ARP request.'},{s:'AD',d:'LP',a:true,why:'PC Admin belum pernah bicara dengan laptop. Ia cuma melihat broadcast yang bukan untuknya.'}], mi=0;
  function mission(){var box=$('#arpMission');
    if(mi>=M.length){box.replaceChildren(h('b',null,'Misi tuntas. '),'Coba kombinasi lain di bawah, atau kosongkan cache lalu ulangi. ',h('button',{class:'btn small',type:'button',onclick:restart},'Ulang misi'));return;}
    var m=M[mi]; box.replaceChildren(h('b',null,'Misi '+(mi+1)+'/'+M.length+': '),nm(m.s)+' ping '+nm(m.d)+'. Apakah '+nm(m.s)+' perlu mengirim ARP request dulu?',
      h('div',{class:'ctrl'},h('button',{class:'btn small',type:'button',onclick:function(){ans(true);}},'Ya, perlu ARP'),h('button',{class:'btn small',type:'button',onclick:function(){ans(false);}},'Tidak perlu')));}
  async function ans(g){ if(busy) return; var m=M[mi], ok=g===m.a; if(ok){addXp(10); toast('Tebakan benar! +10 XP');}
    $('#arpMission').replaceChildren(h('span',{class:'fb '+(ok?'ok':'no')},ok?'Benar. ':'Belum tepat. '),m.why);
    await ping(m.s,m.d); mi++; await sleep(600); mission();}
  function restart(){ if(busy) return; cache={LP:{},PR:{},AD:{}}; fresh={}; mi=0; log.replaceChildren(); resetTopo(T); tables(); mission();}
  $('#arpSend').addEventListener('click',function(){ping($('#arpSrc').value,$('#arpDst').value);});
  $('#arpFlush').addEventListener('click',function(){ if(busy) return; cache={LP:{},PR:{},AD:{}}; fresh={}; tables(); logTo(log,null,'Semua ARP cache dikosongkan.');});
  build(); tables(); mission(); NARROW.addEventListener('change',function(){ if(!busy) build(); });
})();

/* ================= ARP target generator (L4 & arena) ================= */
function genArpTarget(){
  var p=pick([24,25,26,27,28,29,23,22,20]), base=pick([[192,168,ri(1,250)],[10,ri(1,200),ri(0,250)],[172,ri(16,31),ri(0,250)]]);
  var hostN=(((base[0]<<24)>>>0)+(base[1]<<16)+(base[2]<<8)+ri(1,254))>>>0, size=Math.pow(2,32-p);
  var net=(hostN&maskN(p))>>>0, bc=net+size-1;
  if(hostN===net||hostN===bc||hostN===net+1) hostN=net+2;
  var gw=net+1, same=Math.random()<.5, dst;
  if(same){do{dst=net+ri(2,size-2);}while(dst===hostN);}
  else{var other=Math.random()<.5&&net>=size?net-size:net+size; dst=other+ri(1,Math.max(1,size-2));}
  var H=ipS(hostN), G=ipS(gw), D=ipS(dst), dn=netOf(D,p);
  return {host:H,p:p,gw:G,dst:D,same:same,ans:same?D:G,why:'Network pengirim '+ipS(net)+'/'+p+', network tujuan dihitung dengan mask yang sama: '+dn+'. '+(same?'Sama, jadi ARP langsung untuk '+D+'.':'Berbeda, jadi ARP untuk default gateway '+G+'.')};
}

/* ================= L4: who to ARP for ================= */
(function(){
  var ok=0, tot=0, q=null, done=false;
  function next(){q=genArpTarget(); done=false; render();}
  function render(){var box=$('#lgBox');
    box.replaceChildren(h('div',{class:'qtext',id:'lgQ'},h('span',null,'Host '),h('span',{class:'mono'},q.host+'/'+q.p),h('span',null,' dengan gateway '),h('span',{class:'mono'},q.gw),h('span',null,' mau mengirim ke '),h('span',{class:'mono'},q.dst),h('span',null,'. ARP untuk siapa?')),
      h('div',{class:'answers',role:'group','aria-labelledby':'lgQ'},[['ARP untuk '+q.dst+' (tujuan)',q.dst],['ARP untuk '+q.gw+' (gateway)',q.gw]].map(function(o){return h('button',{class:'btn',type:'button',onclick:function(){grade(o[1],this);}},o[0]);})));}
  function grade(v,btn){ if(done) return; done=true; tot++; var good=v===q.ans; if(good){ok++; addXp(5);}
    $$('#lgBox .answers .btn').forEach(function(b){b.disabled=true;}); btn.classList.add(good?'right':'wrong');
    $('#lgScore').textContent='Benar '+ok+'/'+tot;
    $('#lgBox').append(h('div',{class:'explain','aria-live':'polite'},h('p',{class:'fb '+(good?'ok':'no'),style:'margin-top:0'},good?'Benar. +5 XP':'Belum tepat.'),h('p',{style:'margin:0'},q.why),h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',id:'lgNext',onclick:next},'Soal berikutnya'))));
    $('#lgNext').focus();}
  next();
})();

/* ================= L5: two segments ================= */
(function(){
  var A={ip:'10.50.1.20',mac:'6c4b.90aa.1201'}, G0={ip:'10.50.1.1',mac:'a4b2.3c10.0001'}, G1={ip:'10.50.2.1',mac:'a4b2.3c10.0002'}, B={ip:'10.50.2.30',mac:'d8bb.c1f0.7e3a'};
  var nodes={A:{t:'pc',label:'PC-A',w:80},S1:{t:'sw',label:'SW-A',w:80},R1:{t:'rt',label:'R1'},S2:{t:'sw',label:'SW-B',w:80},B:{t:'pc',label:'PC-B',w:80}};
  var links=[{a:'A',b:'S1'},{a:'S1',b:'R1',bp:'G0/0'},{a:'R1',b:'S2',ap:'G0/1'},{a:'S2',b:'B'}];
  var POS={wide:{vb:[760,180],A:[70,90],S1:[230,90],R1:[380,90],S2:[530,90],B:[690,90]},tall:{vb:[400,640],A:[200,50],S1:[200,170],R1:[200,310],S2:[200,450],B:[200,580]}};
  var T, st=-1, busy=false;
  var STEPS=[
    {say:'PC-A membandingkan network: 10.50.1.0/24 dan 10.50.2.0/24 berbeda. Jadi PC-A ARP untuk gateway 10.50.1.1, bukan untuk PC-B.',path:[],hd:null},
    {say:'ARP request dari PC-A di segmen kiri: "Siapa yang punya 10.50.1.1?" Router menerimanya karena ia anggota segmen itu.',path:[['A','S1','fl'],['S1','R1','fl']],hd:{type:'ARP request',smac:A.mac,dmac:BC,sip:A.ip,dip:G0.ip,info:'Siapa yang punya 10.50.1.1?'}},
    {say:'R1 membalas dengan MAC G0/0. PC-A menyimpannya di ARP cache.',path:[['R1','S1','on'],['S1','A','on']],hd:{type:'ARP reply',smac:G0.mac,dmac:A.mac,sip:G0.ip,dip:A.ip,info:'10.50.1.1 ada di '+G0.mac}},
    {say:'PC-A mengirim ping. IP tujuan 10.50.2.30, tapi MAC tujuan milik R1 G0/0.',path:[['A','S1','on'],['S1','R1','on']],hd:{type:'ICMP echo (ping)',smac:A.mac,dmac:G0.mac,sip:A.ip,dip:B.ip}},
    {say:'R1 melihat 10.50.2.0/24 terhubung langsung di G0/1. MAC PC-B belum ia ketahui, jadi R1 mengirim ARP request di segmen kanan.',path:[['R1','S2','fl'],['S2','B','fl']],hd:{type:'ARP request',smac:G1.mac,dmac:BC,sip:G1.ip,dip:B.ip,info:'Siapa yang punya 10.50.2.30?'}},
    {say:'PC-B membalas dengan MAC-nya.',path:[['B','S2','on'],['S2','R1','on']],hd:{type:'ARP reply',smac:B.mac,dmac:G1.mac,sip:B.ip,dip:G1.ip,info:'10.50.2.30 ada di '+B.mac}},
    {say:'R1 meneruskan ping dengan header Ethernet baru. Bandingkan dengan langkah 4: MAC sumber dan tujuan berganti, IP tetap.',path:[['R1','S2','on'],['S2','B','on']],hd:{type:'ICMP echo (ping)',smac:G1.mac,dmac:B.mac,sip:A.ip,dip:B.ip},cmp:3}
  ];
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1];});
    nodes.A.sub=A.ip; nodes.B.sub=B.ip; T=drawTopo({vb:P.vb,label:'PC-A di 10.50.1.0/24, R1 di tengah, PC-B di 10.50.2.0/24',nodes:nodes,links:links}); $('#rtSvg').replaceChildren(T.svg);}
  function say(){var s=STEPS[st];
    $('#rtSay').replaceChildren(st<0?'Tekan "Langkah berikutnya" untuk mulai.':h('span',null,h('b',null,'Langkah '+(st+1)+'/'+STEPS.length+'. '),s.say));
    $('#rtHdr').replaceChildren(st<0?hdrView(null):hdrView(s.hd,s.cmp!=null?STEPS[s.cmp].hd:null));
    $('#rtPrev').disabled=st<0||busy; $('#rtNext').disabled=st>=STEPS.length-1||busy;}
  async function go(d){ if(busy) return; st+=d; busy=true; say(); resetTopo(T);
    if(d>0){var s=STEPS[st]; for(var i=0;i<s.path.length;i++){await hop(T,s.path[i][0],s.path[i][1],s.path[i][2]);}}
    busy=false; say();}
  $('#rtNext').addEventListener('click',function(){go(1);}); $('#rtPrev').addEventListener('click',function(){go(-1);});
  $('#rtReset').addEventListener('click',function(){ if(busy) return; st=-1; resetTopo(T); say();});
  build(); say(); NARROW.addEventListener('change',function(){ if(!busy) build(); });
  // segment exercise
  var MACS=[['PC-A',A.mac],['R1 G0/0',G0.mac],['R1 G0/1',G1.mac],['PC-B',B.mac]], IPS=[['PC-A',A.ip],['R1 G0/0',G0.ip],['R1 G0/1',G1.ip],['PC-B',B.ip]];
  var ANS={s1:{smac:A.mac,dmac:G0.mac,sip:A.ip,dip:B.ip},s2:{smac:G1.mac,dmac:B.mac,sip:A.ip,dip:B.ip}};
  var form=h('form',{novalidate:true}), sels=[];
  [['s1','Segmen 1: PC-A ke R1'],['s2','Segmen 2: R1 ke PC-B']].forEach(function(sg){
    var fs=h('fieldset',{class:'seg'},h('legend',null,sg[1]));
    [['smac','MAC sumber',MACS],['dmac','MAC tujuan',MACS],['sip','IP sumber',IPS],['dip','IP tujuan',IPS]].forEach(function(f){
      var id='seg-'+sg[0]+'-'+f[0], sel=h('select',{id:id},h('option',{value:''},'Pilih'),f[2].map(function(o){return h('option',{value:o[1]},o[0]+' ('+o[1]+')');}));
      sels.push({sel:sel,want:ANS[sg[0]][f[0]]}); fs.append(h('div',{class:'segrow'},h('label',{for:id},f[1]),sel));});
    form.append(fs);});
  var fb=h('p',{class:'fb','aria-live':'polite'}); form.append(h('button',{class:'btn primary',type:'submit'},'Cek header'),fb);
  form.addEventListener('submit',function(e){e.preventDefault(); var good=0; sels.forEach(function(x){var ok=x.sel.value===x.want; x.sel.setAttribute('aria-invalid',ok?'false':'true'); x.sel.classList.toggle('ok',ok); if(ok) good++;});
    if(good===sels.length){fb.className='fb ok'; fb.textContent='Semua benar. IP sama di kedua segmen, MAC berganti. +10 XP'; addXp(10);}
    else {fb.className='fb no'; fb.textContent=good+' dari '+sels.length+' benar. Ingat: MAC hanya berlaku di satu segmen, IP dari ujung ke ujung.';}});
  $('#segForm').replaceChildren(form);
})();

/* ================= L6: boss, the life of a packet ================= */
var BOSS={
  nodes:{LP:{t:'pc',label:'Laptop',w:84},PR:{t:'pc',label:'Printer',w:84},SW1:{t:'sw',label:'SW1',w:70,h:42},R1:{t:'rt',label:'R1'},SW2:{t:'sw',label:'SW2',w:70,h:42},DNS:{t:'pc',label:'DNS',w:72},R2:{t:'rt',label:'R2'},SW3:{t:'sw',label:'SW3',w:70,h:42},WEB:{t:'pc',label:'Web',w:72}},
  links:[{a:'LP',b:'SW1'},{a:'PR',b:'SW1'},{a:'SW1',b:'R1',bp:'G0/0'},{a:'R1',b:'SW2',ap:'G0/2'},{a:'SW2',b:'DNS'},{a:'R1',b:'R2',ap:'G0/1',bp:'G0/0'},{a:'R2',b:'SW3',ap:'G0/1'},{a:'SW3',b:'WEB'}],
  POS:{wide:{vb:[900,330],LP:[70,70],PR:[70,250],SW1:[220,160],R1:[400,160],SW2:[400,280],DNS:[560,280],R2:[600,70],SW3:[760,70],WEB:[760,230]},
       tall:{vb:[400,860],LP:[90,60],PR:[310,60],SW1:[200,180],R1:[200,330],SW2:[90,470],DNS:[90,610],R2:[310,470],SW3:[310,620],WEB:[310,770]}},
  subs:{LP:'.30.25',PR:'.30.40',DNS:'.40.53',WEB:'172.18.5.80'}
};
(function(){
  var T, st=-1, busy=false, waiting=false, S0, prevData=null;
  function fresh0(){return {arp:{LP:{},R1:{},R2:{},DNS:{},WEB:{}},mac:{SW1:{},SW2:{},SW3:{}},dns:{},nw:{}};}
  var D=fresh0();
  function A(dev,ip,mac,intf){D.arp[dev][ip]={mac:mac,int:intf}; D.nw[dev+'|'+ip]=true;}
  function M(sw,mac,port){D.mac[sw][mac]=port; D.nw[sw+'|'+mac]=true;}
  var N=NET;
  var STEPS=[
    {say:'Laptop belum tahu IP wiki.kantor.lab. Ia harus bertanya ke DNS server 192.168.40.53, yang berada di subnet lain.',
     ask:{q:'Untuk mengirim pertanyaan DNS, laptop harus ARP untuk alamat mana?',o:['192.168.30.1 (default gateway)','192.168.40.53 (DNS server)','172.18.5.80 (server web)','255.255.255.255'],a:0,e:'DNS server ada di subnet lain, jadi frame dikirim ke default gateway. ARP hanya untuk IP di subnet sendiri.'},path:[]},
    {say:'ARP request untuk 192.168.30.1. SW1 belum kenal siapa pun, jadi broadcast ini dikirim ke semua port lain. Printer mengabaikannya. R1 mencatat IP dan MAC laptop.',
     path:[[['LP','SW1','fl']],[['SW1','R1','fl'],['SW1','PR','fl']]],hd:{type:'ARP request',smac:N.LP.mac,dmac:BC,sip:N.LP.ip,dip:N.R1g0.ip,info:'Siapa yang punya 192.168.30.1?'},
     fx:function(){M('SW1',N.LP.mac,'Fa0/1'); A('R1',N.LP.ip,N.LP.mac,'G0/0');},drop:['PR']},
    {say:'R1 membalas langsung ke laptop. SW1 mencatat MAC R1 G0/0 di Fa0/24, dan laptop menyimpan MAC gateway di ARP cache.',
     path:[[['R1','SW1','on']],[['SW1','LP','on']]],hd:{type:'ARP reply',smac:N.R1g0.mac,dmac:N.LP.mac,sip:N.R1g0.ip,dip:N.LP.ip,info:'192.168.30.1 ada di '+N.R1g0.mac},
     fx:function(){M('SW1',N.R1g0.mac,'Fa0/24'); A('LP',N.R1g0.ip,N.R1g0.mac,'');}},
    {say:'Laptop mengirim DNS query ke 192.168.40.53, dengan frame yang ditujukan ke R1.',
     ask:{q:'MAC tujuan di frame DNS query yang keluar dari laptop adalah...',o:['00d0.ba31.7a01 (R1 G0/0)','9c8e.99d2.4b10 (DNS server)','FFFF.FFFF.FFFF','00d0.ba31.7a03 (R1 G0/2)'],a:0,e:'Frame hanya berlaku di segmen laptop, jadi tujuannya MAC gateway. IP tujuannya tetap DNS server.'},
     path:[[['LP','SW1','on']],[['SW1','R1','on']]],hd:{type:'DNS query (UDP 53)',smac:N.LP.mac,dmac:N.R1g0.mac,sip:N.LP.ip,dip:N.DNS.ip,info:'Berapa IP wiki.kantor.lab?'}},
    {say:'R1 melihat 192.168.40.0/24 terhubung langsung di G0/2. MAC DNS server belum ada di ARP cache, jadi R1 mengirim ARP request lewat G0/2. Broadcast itu tidak dikirim ke sisi laptop.',
     path:[[['R1','SW2','fl']],[['SW2','DNS','fl']]],hd:{type:'ARP request',smac:N.R1g2.mac,dmac:BC,sip:N.R1g2.ip,dip:N.DNS.ip,info:'Siapa yang punya 192.168.40.53?'},
     fx:function(){M('SW2',N.R1g2.mac,'Fa0/24'); A('DNS',N.R1g2.ip,N.R1g2.mac,'');}},
    {say:'DNS server membalas. SW2 mencatat MAC DNS server, dan R1 menyimpannya di ARP cache.',
     path:[[['DNS','SW2','on']],[['SW2','R1','on']]],hd:{type:'ARP reply',smac:N.DNS.mac,dmac:N.R1g2.mac,sip:N.DNS.ip,dip:N.R1g2.ip,info:'192.168.40.53 ada di '+N.DNS.mac},
     fx:function(){M('SW2',N.DNS.mac,'Fa0/1'); A('R1',N.DNS.ip,N.DNS.mac,'G0/2');}},
    {say:'R1 meneruskan DNS query dengan header Ethernet baru.',
     ask:{q:'Setelah diteruskan R1, IP sumber paket DNS query ini adalah...',o:['192.168.30.25 (laptop)','192.168.40.1 (R1 G0/2)','192.168.30.1 (R1 G0/0)','00d0.ba31.7a03'],a:0,e:'Router tidak mengubah IP. Yang berganti hanya MAC.'},
     path:[[['R1','SW2','on']],[['SW2','DNS','on']]],hd:{type:'DNS query (UDP 53)',smac:N.R1g2.mac,dmac:N.DNS.mac,sip:N.LP.ip,dip:N.DNS.ip,info:'Berapa IP wiki.kantor.lab?'},cmp:3},
    {say:'DNS server menjawab: wiki.kantor.lab = 172.18.5.80. Balasannya ke 192.168.30.25 lewat gateway-nya. MAC R1 G0/2 sudah ia catat dari ARP tadi, jadi tidak perlu ARP.',
     path:[[['DNS','SW2','on']],[['SW2','R1','on']]],hd:{type:'DNS response (UDP 53)',smac:N.DNS.mac,dmac:N.R1g2.mac,sip:N.DNS.ip,dip:N.LP.ip,info:'wiki.kantor.lab = 172.18.5.80'}},
    {say:'R1 sudah tahu MAC laptop sejak ARP pertama, jadi jawaban DNS langsung diteruskan. Laptop menyimpan hasilnya di cache DNS.',
     path:[[['R1','SW1','on']],[['SW1','LP','on']]],hd:{type:'DNS response (UDP 53)',smac:N.R1g0.mac,dmac:N.LP.mac,sip:N.DNS.ip,dip:N.LP.ip,info:'wiki.kantor.lab = 172.18.5.80'},
     fx:function(){D.dns['wiki.kantor.lab']='172.18.5.80'; D.nw['dns|wiki.kantor.lab']=true;}},
    {say:'Laptop sekarang mengirim HTTP GET ke 172.18.5.80 (TCP 80). Tujuan beda subnet, jadi lagi-lagi lewat gateway.',
     ask:{q:'Perlu ARP lagi sebelum laptop mengirim HTTP GET?',o:['Tidak, MAC gateway sudah ada di ARP cache','Ya, ARP untuk 172.18.5.80','Ya, ARP untuk gateway lagi','Ya, tanya DNS lagi'],a:0,e:'Gateway yang sama dipakai untuk semua tujuan di luar subnet, dan MAC-nya sudah tersimpan.'},
     path:[[['LP','SW1','on']],[['SW1','R1','on']]],hd:{type:'HTTP GET (TCP 80)',smac:N.LP.mac,dmac:N.R1g0.mac,sip:N.LP.ip,dip:N.WEB.ip,info:'GET / Host: wiki.kantor.lab'}},
    {say:'R1 mencari 172.18.5.80 di routing table: cocok dengan route statis 172.18.5.0/24 via 10.20.0.2 lewat G0/1. MAC next hop belum diketahui.',
     ask:{q:'R1 akan ARP untuk alamat mana?',o:['10.20.0.2 (next hop R2)','172.18.5.80 (server web)','172.18.5.1 (R2 G0/1)','255.255.255.255'],a:0,e:'Server web tidak terhubung langsung ke R1. R1 hanya perlu MAC next hop.'},
     path:[[['R1','R2','fl']]],hd:{type:'ARP request',smac:N.R1g1.mac,dmac:BC,sip:N.R1g1.ip,dip:N.R2g0.ip,info:'Siapa yang punya 10.20.0.2?'},
     fx:function(){A('R2',N.R1g1.ip,N.R1g1.mac,'G0/0');}},
    {say:'R2 membalas, R1 menyimpan MAC 10.20.0.2.',
     path:[[['R2','R1','on']]],hd:{type:'ARP reply',smac:N.R2g0.mac,dmac:N.R1g1.mac,sip:N.R2g0.ip,dip:N.R1g1.ip,info:'10.20.0.2 ada di '+N.R2g0.mac},
     fx:function(){A('R1',N.R2g0.ip,N.R2g0.mac,'G0/1');}},
    {say:'R1 meneruskan HTTP GET ke R2 dengan header Ethernet baru.',
     path:[[['R1','R2','on']]],hd:{type:'HTTP GET (TCP 80)',smac:N.R1g1.mac,dmac:N.R2g0.mac,sip:N.LP.ip,dip:N.WEB.ip,info:'GET / Host: wiki.kantor.lab'},cmp:9},
    {say:'R2 melihat 172.18.5.0/24 terhubung langsung di G0/1. Giliran R2 yang ARP untuk server web.',
     path:[[['R2','SW3','fl']],[['SW3','WEB','fl']]],hd:{type:'ARP request',smac:N.R2g1.mac,dmac:BC,sip:N.R2g1.ip,dip:N.WEB.ip,info:'Siapa yang punya 172.18.5.80?'},
     fx:function(){M('SW3',N.R2g1.mac,'Fa0/24'); A('WEB',N.R2g1.ip,N.R2g1.mac,'');}},
    {say:'Server web membalas, R2 menyimpan MAC-nya.',
     path:[[['WEB','SW3','on']],[['SW3','R2','on']]],hd:{type:'ARP reply',smac:N.WEB.mac,dmac:N.R2g1.mac,sip:N.WEB.ip,dip:N.R2g1.ip,info:'172.18.5.80 ada di '+N.WEB.mac},
     fx:function(){M('SW3',N.WEB.mac,'Fa0/1'); A('R2',N.WEB.ip,N.WEB.mac,'G0/1');}},
    {say:'R2 mengirim HTTP GET ke server web. Paket sampai. Server membuka header lapis demi lapis sampai TCP port 80, lalu menyerahkannya ke aplikasi web.',
     path:[[['R2','SW3','on']],[['SW3','WEB','on']]],hd:{type:'HTTP GET (TCP 80)',smac:N.R2g1.mac,dmac:N.WEB.mac,sip:N.LP.ip,dip:N.WEB.ip,info:'GET / Host: wiki.kantor.lab'},cmp:12,ok:'WEB'}
  ];
  function build(){var P=NARROW.matches?BOSS.POS.tall:BOSS.POS.wide; Object.keys(BOSS.nodes).forEach(function(k){BOSS.nodes[k].x=P[k][0]; BOSS.nodes[k].y=P[k][1]; BOSS.nodes[k].sub=BOSS.subs[k]||null; BOSS.nodes[k].subUp=false;});
    T=drawTopo({vb:P.vb,label:'Laptop dan printer di SW1, R1 di tengah dengan DNS server lewat SW2, R1 terhubung ke R2, server web di belakang R2 lewat SW3',nodes:BOSS.nodes,links:BOSS.links}); $('#bsSvg').replaceChildren(T.svg);}
  function tables(){
    var b=[];
    function arpT(dev,title){b.push(cacheTable(title,{head:['IP','MAC'],body:Object.keys(D.arp[dev]).map(function(ip){return {fresh:D.nw[dev+'|'+ip],cells:[ip,D.arp[dev][ip].mac]};})},'Kosong'));}
    arpT('LP','ARP cache Laptop'); arpT('R1','ARP cache R1'); arpT('R2','ARP cache R2'); arpT('DNS','ARP cache DNS server'); arpT('WEB','ARP cache server web');
    ['SW1','SW2','SW3'].forEach(function(sw){b.push(cacheTable('MAC table '+sw,{head:['MAC','Port'],body:Object.keys(D.mac[sw]).map(function(m){return {fresh:D.nw[sw+'|'+m],cells:[m,D.mac[sw][m]]};})},'Kosong'));});
    b.push(cacheTable('Cache DNS Laptop',{head:['Nama','IP'],body:Object.keys(D.dns).map(function(n){return {fresh:D.nw['dns|'+n],cells:[n,D.dns[n]]};})},'Kosong'));
    $('#bsTables').replaceChildren.apply($('#bsTables'),b);
  }
  function setBtn(){var b=$('#bsNext'); b.disabled=busy||waiting; b.textContent=st<0?'Mulai':(st>=STEPS.length-1?'Kirim permintaan kedua':'Langkah berikutnya');}
  function sayStep(){var s=STEPS[st]; $('#bsSay').replaceChildren(h('b',null,'Langkah '+(st+1)+'/'+STEPS.length+'. '),s.say);
    $('#bsHdr').replaceChildren(hdrView(s.hd||null,s.cmp!=null?STEPS[s.cmp].hd:null));}
  async function play(){var s=STEPS[st]; busy=true; setBtn(); resetTopo(T); D.nw={}; sayStep();
    for(var i=0;i<s.path.length;i++){await Promise.all(s.path[i].map(function(x){return hop(T,x[0],x[1],x[2]);}));}
    (s.drop||[]).forEach(function(k){T.nd[k].classList.add('drop');}); if(s.ok) T.nd[s.ok].classList.add('ok');
    if(s.fx) s.fx(); tables(); busy=false; setBtn();
    if(st===STEPS.length-1) summary();}
  function askThen(){var s=STEPS[st];
    if(!s.ask||!$('#bsAskOn').checked){play(); return;}
    waiting=true; setBtn(); $('#bsHdr').replaceChildren(hdrView(null));
    var box=h('div',{class:'ask'},h('p',{class:'qq'},s.ask.q),h('div',{class:'answers'},s.ask.o.map(function(o,i){return h('button',{class:'btn',type:'button',onclick:function(){
      var ok=i===s.ask.a; $$('.ask .btn',$('#bsSay')).forEach(function(b,j){b.disabled=true; if(j===s.ask.a) b.classList.add('right'); else if(j===i) b.classList.add('wrong');});
      if(ok){addXp(10); toast('Benar! +10 XP');}
      box.append(h('p',{class:'fb '+(ok?'ok':'no')},(ok?'Benar. ':'Belum tepat. ')+s.ask.e));
      var go=h('button',{class:'btn primary',type:'button',onclick:function(){waiting=false; play();}},'Lihat langkahnya'); box.append(h('div',{class:'ctrl'},go)); go.focus();}},o);})));
    $('#bsSay').replaceChildren(h('b',null,'Langkah '+(st+1)+'/'+STEPS.length+'. '),s.say,box);}
  function summary(){
    var rows=[[1,'Laptop ke R1',N.LP.mac,N.R1g0.mac],[2,'R1 ke R2',N.R1g1.mac,N.R2g0.mac],[3,'R2 ke server web',N.R2g1.mac,N.WEB.mac]];
    $('#bsSum').replaceChildren(h('h3',null,'HTTP GET di tiap segmen'),h('div',{class:'tbl-wrap'},h('table',null,h('thead',null,h('tr',null,['Segmen','MAC sumber','MAC tujuan','IP sumber','IP tujuan'].map(function(c){return h('th',{scope:'col'},c);}))),
      h('tbody',null,rows.map(function(r){return h('tr',null,h('td',null,r[0]+'. '+r[1]),h('td',{class:'mono'},r[2]),h('td',{class:'mono'},r[3]),h('td',{class:'mono'},N.LP.ip),h('td',{class:'mono'},N.WEB.ip));})))),
      h('p',{class:'sum',style:'margin-top:8px'},'Tiga segmen, tiga pasang MAC. IP sumber dan tujuan sama persis dari awal sampai akhir.'));
  }
  async function second(){busy=true; setBtn(); resetTopo(T); D.nw={};
    $('#bsSay').replaceChildren(h('b',null,'Permintaan kedua. '),'Laptop membuka halaman lain di wiki.kantor.lab. IP sudah di cache DNS, MAC gateway sudah di ARP cache, R1 dan R2 sudah tahu MAC next hop. Tidak ada DNS query maupun ARP sama sekali.');
    $('#bsHdr').replaceChildren(hdrView({type:'HTTP GET (TCP 80)',smac:N.LP.mac,dmac:N.R1g0.mac,sip:N.LP.ip,dip:N.WEB.ip,info:'GET /halaman-lain'}));
    var P=[['LP','SW1'],['SW1','R1'],['R1','R2'],['R2','SW3'],['SW3','WEB']]; for(var i=0;i<P.length;i++) await hop(T,P[i][0],P[i][1],'on',450);
    T.nd.WEB.classList.add('ok'); busy=false; setBtn(); toast('Boss level tuntas! +20 XP'); addXp(20);}
  $('#bsNext').addEventListener('click',function(){ if(busy||waiting) return; if(st>=STEPS.length-1){second(); return;} st++; askThen();});
  $('#bsReset').addEventListener('click',function(){ if(busy) return; st=-1; waiting=false; D=fresh0(); resetTopo(T); tables(); $('#bsSum').replaceChildren(); $('#bsHdr').replaceChildren(hdrView(null));
    $('#bsSay').replaceChildren('Tekan "Mulai". Semua tabel masih kosong.'); setBtn();});
  build(); tables(); $('#bsSay').replaceChildren('Tekan "Mulai". Semua tabel masih kosong.'); $('#bsHdr').replaceChildren(hdrView(null)); setBtn();
  NARROW.addEventListener('change',function(){ if(!busy) build(); });
})();

/* ================= L7: guess router ARP caches ================= */
(function(){
  var IPS={'172.31.1.1':['R1','G0/0','0024.97a1.0101'],'172.31.1.2':['R2','G0/0','0024.97a2.0201'],'172.31.1.53':['DNS','','b4a9.fc31.66e2'],'172.31.2.2':['R2','G0/1','0024.97a2.0202'],'172.31.2.3':['R3','G0/0','0024.97a3.0301']};
  var R={R1:{own:['172.31.1.1'],learned:['172.31.1.53','172.31.1.2'],int:{'172.31.1':'GigabitEthernet0/0'},
           why:'R1 hanya terhubung ke 172.31.1.0/24. Ia ARP untuk DNS server (172.31.1.53) dan untuk next hop R2 (172.31.1.2). R3 ada di subnet lain, jadi tidak pernah muncul.'},
         R2:{own:['172.31.1.2','172.31.2.2'],learned:['172.31.1.1','172.31.1.53','172.31.2.3'],int:{'172.31.1':'GigabitEthernet0/0','172.31.2':'GigabitEthernet0/1'},
           why:'R2 terhubung ke dua subnet. Ia mencatat R1 dari ARP request R1, R3 saat meneruskan ping ke R3, dan DNS server saat meneruskan pertanyaan DNS milik R3.'},
         R3:{own:['172.31.2.3'],learned:['172.31.2.2'],int:{'172.31.2':'GigabitEthernet0/0'},
           why:'R3 hanya kenal gateway-nya, R2 (172.31.2.2). Pertanyaan DNS dan ping ke R1 sama-sama dikirim lewat R2, jadi R3 tidak pernah ARP untuk DNS server atau R1.'}};
  var nodes={R1:{t:'rt',label:'R1'},DNS:{t:'pc',label:'DNS',w:72},SA:{t:'sw',label:'SW-A',w:80},R2:{t:'rt',label:'R2'},SB:{t:'sw',label:'SW-B',w:80},R3:{t:'rt',label:'R3'}};
  var links=[{a:'R1',b:'SA'},{a:'DNS',b:'SA'},{a:'SA',b:'R2'},{a:'R2',b:'SB'},{a:'SB',b:'R3'}];
  var POS={wide:{vb:[760,230],R1:[80,70],DNS:[80,180],SA:[240,125],R2:[400,125],SB:[560,125],R3:[690,125]},tall:{vb:[400,620],R1:[90,60],DNS:[310,60],SA:[200,170],R2:[200,300],SB:[200,430],R3:[200,560]}};
  var subs={R1:'172.31.1.1',DNS:'172.31.1.53',R2:'.1.2 | .2.2',R3:'172.31.2.3'};
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1]; nodes[k].sub=subs[k]||null;});
    var T=drawTopo({vb:P.vb,label:'R1 dan DNS server di 172.31.1.0/24 lewat SW-A, R2 di antara dua subnet, R3 di 172.31.2.0/24 lewat SW-B',nodes:nodes,links:links}); $('#cacheSvg').replaceChildren(T.svg);}
  var cur='R1', tabs=[];
  function out(r){var all=R[r].own.concat(R[r].learned).sort(function(a,b){return ipI(a)-ipI(b);});
    var lines=[r+'#show ip arp','Protocol  Address          Age (min)  Hardware Addr   Type   Interface'];
    all.forEach(function(ip){var own=R[r].own.indexOf(ip)>=0; lines.push('Internet  '+(ip+'                 ').slice(0,17)+(own?'-':'0').padStart(9)+'   '+IPS[ip][2]+'  ARPA   '+R[r].int[ip.split('.').slice(0,3).join('.')]);});
    return lines.join('\n');}
  function render(){
    tabs.forEach(function(t){t.setAttribute('aria-pressed',t.textContent===cur?'true':'false');});
    var form=h('form',{novalidate:true}), boxes=[];
    Object.keys(IPS).forEach(function(ip){var cb=h('input',{type:'checkbox',value:ip}); boxes.push(cb);
      form.append(h('label',{class:'cb'},cb,' ',h('span',{class:'mono'},ip),' ',h('span',{class:'muted'},'('+IPS[ip][0]+(IPS[ip][1]?' '+IPS[ip][1]:'')+')')));});
    var res=h('div',{'aria-live':'polite'});
    form.append(h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'submit'},'Cek '+cur)),res);
    form.addEventListener('submit',function(e){e.preventDefault(); var want=R[cur].own.concat(R[cur].learned), ok=true;
      boxes.forEach(function(b){var should=want.indexOf(b.value)>=0, good=b.checked===should; b.parentNode.classList.toggle('ok',good); b.parentNode.classList.toggle('no',!good); if(!good) ok=false;});
      res.replaceChildren(h('p',{class:'fb '+(ok?'ok':'no')},ok?'Tepat. +10 XP':'Belum tepat. Yang hijau sudah benar, yang merah perlu diubah.'),h('p',null,R[cur].why),h('p',{class:'sum'},'Alamat interface router sendiri juga tampil, dengan Age "-".'),h('pre',{class:'cli'},out(cur)));
      if(ok) addXp(10);});
    $('#cacheQ').replaceChildren(h('p',{class:'sum'},'IP mana saja yang ada di output show ip arp milik '+cur+'?'),form);
  }
  ['R1','R2','R3'].forEach(function(r){var b=h('button',{class:'btn',type:'button','aria-pressed':'false',onclick:function(){cur=r; render();}},r); tabs.push(b); $('#cacheTabs').append(b);});
  build(); render(); NARROW.addEventListener('change',build);
})();

/* ================= L8: four tables match ================= */
(function(){
  var OPT={dns:'Cache DNS',arp:'ARP cache',mac:'MAC address table',rt:'Routing table'};
  var M=[['Laptop mencari IP dari nama wiki.kantor.lab','dns','Nama ke IP adalah tugas DNS, dan jawabannya disimpan di cache DNS.'],
    ['Laptop mencari MAC default gateway 192.168.30.1','arp','IP ke MAC di subnet sendiri: ARP cache.'],
    ['SW1 memutuskan frame ke MAC 00d0.ba31.7a01 keluar lewat Fa0/24','mac','Switch memetakan MAC ke port di MAC address table.'],
    ['R1 memutuskan paket ke 172.18.5.80 dikirim via 10.20.0.2','rt','Memilih next hop untuk sebuah network adalah tugas routing table.'],
    ['R1 mencari MAC milik next hop 10.20.0.2','arp','Setelah tahu next hop dari routing table, router mencari MAC-nya lewat ARP.'],
    ['Switch mencatat MAC sumber dari frame yang masuk','mac','MAC learning mengisi MAC address table.']];
  var box=$('#tblMatch'), rows=[];
  shuffle(M).forEach(function(m){var sel=h('select',{'aria-label':'Tabel untuk: '+m[0]},h('option',{value:''},'Pilih tabel'),Object.keys(OPT).map(function(k){return h('option',{value:k},OPT[k]);}));
    var why=h('p',{class:'why'}), row=h('div',{class:'row'},h('span',{style:'font-weight:700'},m[0]),sel,why); rows.push([row,sel,why,m]); box.append(row);});
  $('#tblCheck').addEventListener('click',function(){var ok=0; rows.forEach(function(r){var g=r[1].value===r[3][1]; r[0].classList.remove('ok','no'); r[0].classList.add(g?'ok':'no'); r[2].textContent=g?r[3][2]:(r[1].value?'Belum tepat.':'Belum dipilih.'); if(g) ok++;});
    if(ok===rows.length){toast('Semua cocok! +10 XP'); addXp(10);}});
})();

/* ================= L9: arena ================= */
(function(){
  var A={total:0,ok:0,streak:0,done:false,q:null};
  function mc(text,correct,wrongs,explain,ctx){wrongs=wrongs.filter(function(w,i,a){return w!==correct&&a.indexOf(w)===i;}); var opts=shuffle([correct].concat(wrongs.slice(0,3))); return {text:text,opts:opts,a:opts.indexOf(correct),explain:explain,ctx:ctx||null};}
  // Pemilik tiap alamat, supaya pilihan jawaban tidak berupa angka tanpa konteks.
  var OWN={}; [['LP','Laptop'],['PR','Printer'],['AD','PC Admin'],['R1g0','R1 G0/0'],['R1g1','R1 G0/1'],['R1g2','R1 G0/2'],['DNS','DNS server'],['R2g0','R2 G0/0'],['R2g1','R2 G0/1'],['WEB','Server web']].forEach(function(x){OWN[NET[x[0]].ip]=x[1]; OWN[NET[x[0]].mac]=x[1];}); OWN[BC]='broadcast'; OWN['0000.0000.0000']='alamat kosong';
  function lab(v){return OWN[v]?v+' ('+OWN[v]+')':v;}
  function addrMap(keys,title){return h('details',{class:'ctxmap'},h('summary',null,title),h('div',{class:'tbl-wrap'},h('table',null,h('thead',null,h('tr',null,h('th',{scope:'col'},'Perangkat'),h('th',{scope:'col'},'IP'),h('th',{scope:'col'},'MAC'))),
    h('tbody',null,keys.map(function(k){return h('tr',null,h('td',null,OWN[NET[k].ip]),h('td',{class:'mono'},NET[k].ip),h('td',{class:'mono'},NET[k].mac));})))));}
  var N=NET;
  // segmen jalur laptop <-> server web di boss level
  var SEG=[{n:'Laptop ke R1',s:N.LP,d:N.R1g0},{n:'R1 ke R2',s:N.R1g1,d:N.R2g0},{n:'R2 ke server web',s:N.R2g1,d:N.WEB}];
  var GEN={
    arp:function(){var q=genArpTarget(); return mc([h('span',null,'Host '),h('span',{class:'mono'},q.host+'/'+q.p),h('span',null,' (gateway '),h('span',{class:'mono'},q.gw),h('span',null,') mengirim ke '),h('span',{class:'mono'},q.dst),h('span',null,'. Host itu ARP untuk...')],q.ans,[q.same?q.gw:q.dst,'255.255.255.255',netOf(q.dst,q.p)],q.why);},
    hop:function(){var back=Math.random()<.4, i=ri(0,2), sg=SEG[i], fld=pick(['smac','dmac','sip','dip']);
      var smac=back?sg.d.mac:sg.s.mac, dmac=back?sg.s.mac:sg.d.mac, sip=back?N.WEB.ip:N.LP.ip, dip=back?N.LP.ip:N.WEB.ip;
      var segName=back?sg.n.split(' ke ').reverse().join(' ke '):sg.n, val={smac:smac,dmac:dmac,sip:sip,dip:dip}[fld];
      var label={smac:'MAC sumber',dmac:'MAC tujuan',sip:'IP sumber',dip:'IP tujuan'}[fld];
      var pool=/mac/.test(fld)?[N.LP.mac,N.R1g0.mac,N.R1g1.mac,N.R2g0.mac,N.R2g1.mac,N.WEB.mac]:[N.LP.ip,N.WEB.ip,N.R1g0.ip,N.R1g1.ip,N.R2g0.ip,N.R2g1.ip];
      return mc([h('span',null,'Topologi boss Level 6: Laptop (192.168.30.25) ke R1, R1 ke R2, R2 ke server web (172.18.5.80). '+(back?'Balasan HTTP dari server web ke laptop':'HTTP GET dari laptop ke server web')+', di segmen '+segName+'. '+label+'-nya adalah...')],lab(val),shuffle(pool).map(lab),
        /mac/.test(fld)?'MAC hanya berlaku di satu segmen: sumbernya interface yang mengirim di segmen itu, tujuannya interface yang menerima.':'IP tidak berubah sepanjang jalan: '+(back?'dari 172.18.5.80 ke 192.168.30.25.':'dari 192.168.30.25 ke 172.18.5.80.'),addrMap(['LP','R1g0','R1g1','R2g0','R2g1','WEB'],'Lihat peta alamat topologi Level 6'));},
    arpf:function(){var t=ri(0,3), pair=shuffle(['LP','PR','AD']).slice(0,2), s=N[pair[0]], d=N[pair[1]];
      var map=addrMap(['LP','PR','AD'],'Lihat alamat perangkat di subnet ini');
      if(t===0) return mc([h('span',null,s.label+' ('+s.ip+') mengirim ARP request untuk '+d.label+' ('+d.ip+'). MAC tujuan frame-nya adalah...')],lab(BC),[lab(d.mac),lab(s.mac),lab('0000.0000.0000')],'ARP request selalu broadcast.',map);
      if(t===1) return mc([h('span',null,d.label+' ('+d.ip+') membalas ARP request dari '+s.label+' ('+s.ip+'). MAC tujuan ARP reply-nya adalah...')],lab(s.mac),[lab(BC),lab(d.mac),lab('0000.0000.0000')],'ARP reply dikirim unicast langsung ke si penanya.',map);
      if(t===2) return mc([h('span',null,'Setelah '+s.label+' mengirim ARP request untuk '+d.ip+' dan dijawab, siapa saja yang punya entri baru di ARP cache?')],'Keduanya, '+s.label+' dan '+d.label,['Hanya '+s.label,'Hanya '+d.label,'Semua perangkat di subnet'],'Penanya menyimpan jawaban, pemilik IP mencatat penanya dari request-nya. Perangkat lain mengabaikan broadcast itu.');
      return mc([h('span',null,'Router menerima ARP request broadcast di G0/0. Apakah broadcast itu diteruskan ke G0/1?')],'Tidak, router tidak meneruskan broadcast',['Ya, ke semua interface','Ya, kalau IP yang ditanya ada di G0/1','Hanya kalau ada default route'],'Router memisahkan broadcast domain. ARP selalu berhenti di router.');},
    dns:function(){var I=[['DNS biasanya memakai protokol dan port...','UDP 53',['TCP 80','UDP 67','TCP 22'],'UDP 53, dengan TCP 53 kalau jawabannya besar.'],
        ['Perintah di router untuk menentukan DNS server yang ditanya adalah...','ip name-server',['ip dns server','ip domain-name','ip host'],'ip name-server <alamat>.'],
        ['Perintah untuk membuat entri nama manual di router, tanpa DNS server, adalah...','ip host',['ip name-server','ip domain-list','ip dns server'],'Contoh: ip host wiki 172.18.5.80.'],
        ['Perintah yang membuat router menjawab pertanyaan DNS dari host lain adalah...','ip dns server',['ip name-server','ip domain-lookup','ip host'],'ip dns server menjadikan router DNS server.'],
        ['ip domain-name kantor.lab aktif. Kamu ping "wiki". Nama yang ditanyakan router ke DNS server adalah...','wiki.kantor.lab',['wiki','kantor.lab','wiki.lab'],'Nama pendek ditambah akhiran dari ip domain-name.'],
        ['Router diam lama setiap kali kamu salah ketik perintah. Perintah yang mematikan perilaku ini adalah...','no ip domain-lookup',['no ip name-server','no ip host','no ip routing'],'Tanpa domain-lookup, perintah salah langsung ditolak.'],
        ['Di Windows, perintah untuk mengosongkan cache DNS laptop adalah...','ipconfig /flushdns',['arp -d','nslookup /flush','ipconfig /release'],'ipconfig /flushdns.']];
      var it=pick(I); return mc([h('span',null,it[0])],it[1],it[2],it[3]);},
    cmd:function(){var I=[['Melihat ARP cache di Windows','arp -a',['show arp','arp -n','ipconfig /all'],'arp -a.'],
        ['Melihat ARP cache di router Cisco','show arp',['arp -a','show mac address-table','show ip route'],'show arp atau show ip arp.'],
        ['Mengosongkan ARP cache di router Cisco','clear arp-cache',['clear mac address-table','no arp','ip arp flush'],'clear arp-cache.'],
        ['Melihat ARP cache di Linux','arp -n',['arp -a -l','show arp','ip route'],'arp -n.'],
        ['Mengosongkan ARP cache di Linux','ip -s -s neigh flush all',['arp -a','clear arp-cache','netsh interface ip delete arpcache'],'ip -s -s neigh flush all.'],
        ['Mengosongkan ARP cache di Windows','netsh interface ip delete arpcache',['clear arp-cache','ip neigh flush all','ipconfig /flushdns'],'netsh interface ip delete arpcache.']];
      var it=pick(I); return mc([h('span',null,'Perintah untuk: '+it[0]+'?')],it[1],it[2],it[3]);}
  };
  function newQ(){var mode=$('#aMode').value, k=mode==='mix'?pick(['arp','arp','hop','hop','arpf','dns','cmd']):mode; A.q=GEN[k](); A.done=false; render();}
  function render(){var q=A.q, box=$('#aBox');
    box.replaceChildren.apply(box,[h('div',{class:'qtext',id:'aQ'},q.text), q.ctx, h('div',{class:'answers',role:'group','aria-labelledby':'aQ'},q.opts.map(function(o,i){return h('button',{class:'btn',type:'button',style:'justify-content:flex-start;text-align:left',onclick:function(){grade(i);}},o);}))].filter(Boolean));}
  function grade(i){ if(A.done) return; A.done=true; var ok=i===A.q.a; A.total++;
    if(ok){A.ok++; A.streak++; addXp(10); S.arena=(S.arena||0)+1; save(); if(S.arena>=5) clearLevel('L9');} else A.streak=0;
    $$('#aBox .answers .btn').forEach(function(b,j){b.disabled=true; if(j===A.q.a) b.classList.add('right'); else if(j===i) b.classList.add('wrong');});
    $('#aScore').textContent='Benar '+A.ok+'/'+A.total; $('#aStreak').textContent='Beruntun '+A.streak;
    $('#aBox').append(h('div',{class:'explain','aria-live':'polite'},h('p',{class:'fb '+(ok?'ok':'no'),style:'margin-top:0'},ok?'Benar! +10 XP.':'Belum tepat.'),h('p',{style:'margin:0'},A.q.explain),h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',id:'aNext',onclick:newQ},'Soal berikutnya'))));
    $('#aNext').focus();}
  $('#aMode').addEventListener('change',newQ); newQ();
  window.__pq={GEN:GEN};
})();

/* ================= init ================= */
$$('.quiz').forEach(buildQuiz); applyTheme(); renderXp();
if(/^https?:$/.test(location.protocol)) $('#homeLink').hidden=false;
show((location.hash||'').slice(1)||S.last||'L0',false);
})();
