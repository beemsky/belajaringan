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
var KEY='frameQuest.v1', S=cleanState(null);
try{var raw=localStorage.getItem(KEY); if(raw&&raw.length<10000) S=cleanState(JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
var LEVELS=[{id:'L0',t:'Peta layer'},{id:'L1',t:'Frame Ethernet'},{id:'L2',t:'MAC address'},{id:'L3',t:'Kabel, fiber & PoE'},{id:'L4',t:'Hub vs switch'},{id:'L5',t:'MAC learning (boss)'},{id:'L6',t:'Hitung domain'},{id:'L7',t:'Router & L3 switch'},{id:'L8',t:'Perangkat Cisco'},{id:'L9',t:'Arena latihan'}];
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

/* ================= quizzes ================= */
var QUIZ={
L0:[{q:'Perangkat yang membaca IP address untuk meneruskan paket adalah...',o:['Hub','Switch','Router','Kabel UTP'],a:2,e:'Router bekerja di Layer 3 dan membaca IP address.'},
    {q:'Nama PDU (unit data) di Layer 2 adalah...',o:['Segment','Packet','Frame','Bit'],a:2,e:'Layer 4 segment, Layer 3 packet, Layer 2 frame, Layer 1 bit.'}],
L1:[{q:'Bagian frame yang dipakai switch untuk belajar lokasi perangkat adalah...',o:['MAC tujuan','MAC sumber','FCS','Type'],a:1,e:'Switch belajar dari MAC sumber, lalu memutuskan pengiriman berdasarkan MAC tujuan.'},
    {q:'Kalau FCS hasil hitungan penerima berbeda dengan FCS di frame, penerima akan...',o:['Memperbaiki frame','Membuang frame','Meneruskan ke router','Mengirim broadcast'],a:1,e:'Frame rusak dibuang. Ethernet cuma mendeteksi error, pengiriman ulang diurus layer atas.'}],
L2:[{q:'MAC address panjangnya...',o:['32 bit','48 bit','64 bit','128 bit'],a:1,e:'48 bit, ditulis sebagai 12 digit heksadesimal.'},
    {q:'OUI dari MAC 3c52.8214.0a1f adalah...',o:['3C-52-82','14-0A-1F','3C-52','52-82-14-0A'],a:0,e:'OUI = 24 bit pertama = 6 digit hex pertama: 3C-52-82.'}],
L3:[{q:'Panjang maksimal kabel UTP adalah...',o:['55 meter','100 meter','185 meter','500 meter'],a:1,e:'UTP dengan konektor RJ-45 maksimal 100 meter.'},
    {q:'Kabel untuk switch ke switch (tanpa Auto MDI-X) adalah...',o:['Straight-through','Crossover','Rollover (console)','Wajib fiber single mode'],a:1,e:'Switch dan switch sama kelompok, jadi crossover.'}],
L4:[{q:'Hub bekerja dalam mode...',o:['Full-duplex','Half-duplex','Simplex','Auto MDI-X'],a:1,e:'Hub half-duplex, semua host berbagi satu collision domain.'},
    {q:'Mekanisme yang dipakai host di hub untuk menangani tabrakan adalah...',o:['CSMA/CD','CDP','STP','ARP'],a:0,e:'Carrier Sense Multiple Access with Collision Detection.'}],
L5:[{q:'Switch menerima frame broadcast di port Fa0/1. Apa yang dilakukan?',o:['Membuang frame','Mengirim ke Fa0/1 saja','Flood ke semua port kecuali Fa0/1','Mengirim ke router saja'],a:2,e:'Broadcast selalu di-flood ke semua port kecuali port asalnya.'},
    {q:'Switch baru menyala, tabel MAC kosong. Frame unicast pertama dari PC A ke PC B akan...',o:['Di-forward ke port PC B','Di-flood','Dibuang','Dikirim balik ke PC A'],a:1,e:'MAC PC B belum dikenal (unknown unicast), jadi di-flood. Sambil itu switch mencatat MAC PC A.'}],
L6:[{q:'Satu switch 24 port, semua port dipakai PC. Ada berapa collision domain dan broadcast domain?',o:['1 dan 1','24 dan 1','24 dan 24','1 dan 24'],a:1,e:'Tiap port switch = 1 collision domain. Satu switch = 1 broadcast domain.'},
    {q:'Router dengan 3 interface aktif, tiap interface ke switch yang berbeda. Ada berapa broadcast domain?',o:['1','3','6','Tergantung jumlah PC'],a:1,e:'Tiap interface router = 1 broadcast domain.'}],
L7:[{q:'PC 10.1.1.10/24 kirim ke 10.1.1.12/24. Siapa yang mengantar?',o:['Router','Switch saja','Switch dan router','Firewall'],a:1,e:'Masih satu subnet, cukup lewat switch.'},
    {q:'IP sudah dipasang di interface router yang baru, tapi interface masih down. Command yang kurang adalah...',o:['enable','no shutdown','copy run start','show ip route'],a:1,e:'Interface router default-nya shutdown. Perlu no shutdown.'}],
L8:[{q:'Perangkat Cisco untuk mengelola banyak access point secara terpusat adalah...',o:['Cisco ASA','Wireless LAN Controller','Cisco UCS','Cisco Nexus'],a:1,e:'WLC mengelola access point dari satu tempat.'},
    {q:'Cisco ASA termasuk kategori...',o:['Wireless','Collaboration','Security (firewall)','Data center'],a:2,e:'ASA = Adaptive Security Appliance, firewall.'}]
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

/* ================= L0: encapsulation & layer match ================= */
(function(){
  var ENC=[
    {pdu:'Data',layer:'Layer 7-5 (aplikasi)',add:'Mulai dari pesan aplikasi, misalnya isi halaman web.',b:[['Data','d']]},
    {pdu:'Segment',layer:'Layer 4 (transport)',add:'Ditambah header TCP atau UDP: nomor port sumber dan tujuan.',b:[['TCP/UDP','l4'],['Data','d']]},
    {pdu:'Packet',layer:'Layer 3 (network)',add:'Ditambah header IP: IP sumber dan tujuan. Bagian ini dibaca router.',b:[['IP','l3'],['TCP/UDP','l4'],['Data','d']]},
    {pdu:'Frame',layer:'Layer 2 (data link)',add:'Ditambah header Ethernet (MAC tujuan dan sumber) di depan, plus FCS di belakang. Bagian ini dibaca switch.',b:[['Ethernet','l2'],['IP','l3'],['TCP/UDP','l4'],['Data','d'],['FCS','l2']]},
    {pdu:'Bit',layer:'Layer 1 (physical)',add:'Frame diubah jadi sinyal listrik, cahaya, atau radio. Hub cuma menyalin sinyal ini.',bits:true}];
  var st=0;
  function render(){
    var e=ENC[st]; $('#encPdu').textContent=e.pdu; $('#encLayer').textContent=e.layer; $('#encAdd').textContent=e.add;
    var v=$('#encView'); v.replaceChildren();
    if(e.bits){var b=h('div',{class:'bits','aria-label':'Deretan bit'}); for(var i=0;i<48;i++){var on=Math.random()<.5; b.append(h('i',{class:on?'on':null},on?'1':'0'));} v.append(b);}
    else{var p=h('div',{class:'pdu','aria-label':'Isi '+e.pdu}); e.b.forEach(function(x){p.append(h('span',{class:x[1]},x[0]));}); v.append(p);}
    $('#encDown').disabled=st===ENC.length-1; $('#encUp').disabled=st===0;
  }
  $('#encDown').addEventListener('click',function(){if(st<ENC.length-1){st++; render();}});
  $('#encUp').addEventListener('click',function(){if(st>0){st--; render();}});
  render();
  var M=[['Hub','1','Hub cuma menyalin sinyal listrik, nggak baca alamat apa pun.'],['Switch','2','Switch membaca MAC address di header Ethernet.'],['Router','3','Router membaca IP address.'],['Layer 3 switch','3','Switch yang juga bisa routing antar-subnet, jadi paham IP.'],['Kabel UTP dan konektor RJ-45','1','Murni fisik: sinyal listrik.'],['MAC address di kartu jaringan (NIC)','2','MAC address adalah alamat Layer 2.']];
  var box=$('#matchLayer'), rows=[];
  shuffle(M).forEach(function(m,i){var sel=h('select',{'aria-label':'Layer untuk '+m[0]},h('option',{value:''},'Pilih layer'),h('option',{value:'1'},'Layer 1'),h('option',{value:'2'},'Layer 2'),h('option',{value:'3'},'Layer 3'));
    var why=h('p',{class:'why'}); var row=h('div',{class:'row'},h('span',{style:'font-weight:700'},m[0]),sel,why); rows.push([row,sel,why,m]); box.append(row);});
  $('#matchCheck').addEventListener('click',function(){var ok=0; rows.forEach(function(r){var good=r[1].value===r[3][1]; r[0].classList.remove('ok','no'); r[0].classList.add(good?'ok':'no'); r[2].textContent=good?r[3][2]:(r[1].value?'Belum tepat.':'Belum dipilih.'); if(good) ok++;});
    if(ok===rows.length){toast('Semua cocok! +10 XP'); addXp(10);} });
})();

/* ================= L1: frame strip & FCS ================= */
(function(){
  var F=[
    {k:'pre',n:'Preamble + SFD',b:'8 byte',d:'Pola bit 1010... untuk menyamakan ritme (sinkronisasi), diakhiri SFD (Start Frame Delimiter) sebagai tanda frame dimulai. Biasanya nggak dihitung sebagai bagian header.'},
    {k:'dst',n:'MAC tujuan',b:'6 byte',d:'Alamat Layer 2 penerima. Letaknya paling depan, jadi switch bisa langsung tahu tujuan begitu frame mulai masuk. Bisa unicast, multicast, atau broadcast (FFFF.FFFF.FFFF).'},
    {k:'src',n:'MAC sumber',b:'6 byte',d:'Alamat Layer 2 pengirim. Dari sini switch belajar: "MAC ini ada di port ini". Selalu unicast.'},
    {k:'type',n:'Type',b:'2 byte',d:'Memberi tahu isi frame ini protokol apa. Contoh 0x0800 = IPv4, 0x86DD = IPv6, 0x0806 = ARP.'},
    {k:'data',n:'Data (payload)',b:'46 sampai 1500 byte',d:'Packet dari Layer 3 (misalnya packet IP). Maksimal 1500 byte, ini MTU default Ethernet. Kalau datanya kurang dari 46 byte, ditambah padding.'},
    {k:'fcs',n:'FCS',b:'4 byte',d:'Frame Check Sequence. Pengirim menghitung CRC dari isi frame, penerima menghitung ulang. Kalau beda, frame rusak dan dibuang.'}];
  var strip=$('#frameStrip'), btns=[];
  F.forEach(function(f){var b=h('button',{type:'button',class:'fld '+f.k,'aria-pressed':'false',style:f.k==='data'?'flex-grow:2.4':(f.k==='type'?'flex-grow:.7':null)},h('span',null,f.n),h('small',null,f.b));
    b.addEventListener('click',function(){btns.forEach(function(x){x.setAttribute('aria-pressed','false');}); b.setAttribute('aria-pressed','true'); $('#fldInfo').replaceChildren(h('b',null,f.n+' ('+f.b+'): '),f.d);});
    btns.push(b); strip.append(b);});
  var msg='HALO';
  function sum(s){var t=0; for(var i=0;i<s.length;i++) t+=s.charCodeAt(i); return t%256;}
  var box=$('#fcsDemo'), out=h('div',{'aria-live':'polite'});
  function row(label,s,f,bad){var w=h('div',{class:'pdu'}); w.append(h('span',{class:'l2'},label)); s.split('').forEach(function(c,i){w.append(h('span',{class:'d',style:bad===i?'background:var(--bad-soft);border-color:var(--bad)':null},c));}); w.append(h('span',{class:'l2'},'FCS '+f)); return w;}
  function send(corrupt){
    var f=sum(msg), recv=msg, idx=-1;
    if(corrupt){idx=ri(0,msg.length-1); var c=msg.charCodeAt(idx)^1; recv=msg.slice(0,idx)+String.fromCharCode(c)+msg.slice(idx+1);}
    var g=sum(recv), ok=g===f;
    out.replaceChildren(
      h('p',{style:'margin:10px 0 0;font-weight:700'},'Pengirim: isi "'+msg+'", jumlah kode huruf mod 256 = '+f+', ditaruh di FCS.'), row('Dikirim',msg,f),
      h('p',{style:'margin:10px 0 0;font-weight:700'},corrupt?('Di kabel ada gangguan: 1 bit di huruf ke-'+(idx+1)+' terbalik ('+msg[idx]+' jadi '+recv[idx]+').'):'Kabel aman, nggak ada gangguan.'), row('Diterima',recv,f,corrupt?idx:undefined),
      h('p',{class:'fb '+(ok?'ok':'no')},'Penerima menghitung ulang: '+g+(ok?(' = '+f+'. Cocok, frame diterima.'):(' tidak sama dengan '+f+'. Frame rusak, DIBUANG.'))));
  }
  box.append(h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',onclick:function(){send(false);}},'Kirim normal'),h('button',{class:'btn',type:'button',onclick:function(){send(true);}},'Kirim, tapi ada gangguan di kabel')),out);
  send(false);
})();

/* ================= MAC helpers ================= */
function parseMac(s){var x=String(s||'').replace(/[\s:.\-]/g,'').toLowerCase(); return /^[0-9a-f]{12}$/.test(x)?x:null;}
function fmtColon(m){return m.toUpperCase().match(/../g).join(':');}
function fmtDash(m){return m.toUpperCase().match(/../g).join('-');}
function fmtCisco(m){return m.match(/..../g).join('.');}
function macKind(m){ if(m==='ffffffffffff') return 'broadcast'; return (parseInt(m.slice(0,2),16)&1)?'multicast':'unicast'; }

/* ================= L2: hex lamps & MAC dissector ================= */
(function(){
  var V=[8,4,2,1], st=0, target=12, wins=0, box=$('#hexLamps'), btns=[];
  V.forEach(function(v){var b=h('button',{type:'button',class:'lamp','aria-pressed':'false','aria-label':'Bit bernilai '+v},h('span',{class:'v','aria-hidden':'true'},String(v)),h('span',{class:'b','aria-hidden':'true'},'0'));
    b.addEventListener('click',function(){st^=v; render(true);}); btns.push(b); box.append(b);});
  function render(chk){btns.forEach(function(b,i){var on=!!(st&V[i]); b.setAttribute('aria-pressed',String(on)); b.querySelector('.b').textContent=on?'1':'0';});
    $('#hexOut').textContent=st.toString(16).toUpperCase(); $('#hexBin').textContent=st.toString(2).padStart(4,'0'); $('#hexDec').textContent='desimal '+st;
    if(chk&&st===target){wins++; $('#hexProg').textContent=Math.min(wins,3)+'/3 berhasil'; addXp(10); toast('Pas! '+target.toString(16).toUpperCase()+' = '+st.toString(2).padStart(4,'0')+'. +10 XP'); setTimeout(nt,900);}}
  function nt(){var t; do{t=ri(1,15);}while(t===target); target=t; $('#hexTarget').textContent=t.toString(16).toUpperCase();}
  $('#hexNew').addEventListener('click',nt); render(false);
  var inp=$('#macIn'), out=$('#macOut');
  [['3c52.8214.0a1f','unicast, format Cisco'],['70:85:C2:D4:3B:62','unicast, format Linux'],['FFFF.FFFF.FFFF','broadcast'],['01-00-5E-00-00-05','multicast']].forEach(function(p){
    $('#macPresets').append(h('button',{class:'btn small',type:'button',onclick:function(){inp.value=p[0]; run();}},p[0]+' ('+p[1]+')'));});
  function run(){
    var m=parseMac(inp.value); inp.setAttribute('aria-invalid',m?'false':'true'); out.replaceChildren();
    if(!m){out.append(h('p',{class:'err'},'Format MAC belum benar. Butuh 12 digit hex (0-9, A-F), boleh pakai pemisah : - atau titik.'));return;}
    var kind=macKind(m), c=fmtColon(m), bin=h('div',{class:'bin48','aria-label':'48 bit dalam biner'});
    for(var i=0;i<6;i++){var byte=m.slice(i*2,i*2+2), bits=parseInt(byte,16).toString(2).padStart(8,'0');
      var sp=h('span',null,i===0?[bits.slice(0,7),h('span',{class:'ig'},bits[7])]:bits);
      bin.append(h('div',{class:'by'+(i>=3?' vv':'')},h('b',null,byte.toUpperCase()),sp));}
    var desc={broadcast:'BROADCAST: semua bit 1. Dikirim ke semua perangkat di LAN.',multicast:'MULTICAST: bit terakhir byte pertama (yang bergaris bawah) = 1. Dikirim ke sekelompok perangkat.',unicast:'UNICAST: bit terakhir byte pertama (yang bergaris bawah) = 0. Ditujukan ke satu kartu jaringan.'}[kind];
    out.append(
      h('div',{class:'macbig','aria-label':'OUI '+c.slice(0,8)+', bagian vendor '+c.slice(9)},h('span',{class:'o'},c.slice(0,8)),h('span',{class:'v'},c.slice(9))),
      h('div',{class:'addr-cap',style:'margin-top:6px'},h('span',{class:'cap-n'},'OUI (24 bit, dari IEEE untuk pabrik)'),h('span',{class:'cap-h'},'24 bit, diisi pabrik')),
      bin,
      h('div',{class:'stats'},h('div',{class:'stat'},h('b',null,'Format Linux'),h('span',null,c)),h('div',{class:'stat'},h('b',null,'Format Windows'),h('span',null,fmtDash(m))),h('div',{class:'stat key'},h('b',null,'Format Cisco IOS'),h('span',null,fmtCisco(m)))),
      h('p',{class:'fb '+(kind==='unicast'?'ok':'no'),style:'margin-top:12px'},desc));
  }
  $('#macForm').addEventListener('submit',function(e){e.preventDefault(); run();}); run();
})();

/* ================= L3: cable chooser & standards ================= */
var GROUP={PC:1,Router:1,Server:1,Switch:2,Hub:2};
(function(){
  function pinSvg(cross){
    var W=520,H=250, g=sv('svg',{class:'pinout',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':cross?'Kabel crossover: pin 1 ke 3, pin 2 ke 6':'Kabel straight-through: pin 1 ke 1, 2 ke 2, 3 ke 3, 6 ke 6'});
    g.append(sv('rect',{x:20,y:10,width:90,height:230,rx:10}),sv('rect',{x:W-110,y:10,width:90,height:230,rx:10}));
    g.append(sv('text',{x:30,y:30},'Ujung A'),sv('text',{x:W-100,y:30},'Ujung B'));
    var map=cross?{1:3,2:6,3:1,6:2}:{1:1,2:2,3:3,6:6};
    for(var p=1;p<=8;p++){var y=40+p*24;
      g.append(sv('text',{x:40,y:y+4},'pin '+p),sv('text',{x:W-100,y:y+4},'pin '+p));
      if(map[p]){var y2=40+map[p]*24; g.append(sv('path',{class:'w '+(p<=2?'tx':'rx'),d:'M112 '+y+' C 250 '+y+', 270 '+y2+', '+(W-112)+' '+y2}));
        g.append(sv('text',{x:120,y:y-5,style:'font-size:10px'},p<=2?'TX':'RX'));}
      else g.append(sv('path',{class:'w idle',d:'M112 '+y+' L '+(W-112)+' '+y}));}
    return g;
  }
  function run(){
    var a=$('#cabA').value, b=$('#cabB').value, cross=GROUP[a]===GROUP[b], out=$('#cabOut');
    out.replaceChildren(
      h('p',{class:'answer '+(cross?'cr':'st')},cross?'Crossover':'Straight-through'),
      h('p',null,a+' (kelompok '+GROUP[a]+') dan '+b+' (kelompok '+GROUP[b]+'): '+(cross?'sama kelompok. Keduanya kirim (TX) di pin yang sama, jadi kabelnya harus menyilangkan TX ke RX.':'beda kelompok. Pin kirim di satu sisi sudah otomatis ketemu pin terima di sisi lain, jadi kabel lurus cukup.')),
      pinSvg(cross),
      h('p',{class:'sum'},'Pin 1, 2, 3, dan 6 dipakai di 10/100 Mbps. Gigabit memakai keempat pasang kabel.'));
  }
  $('#cabA').addEventListener('change',run); $('#cabB').addEventListener('change',run); run();
})();
var STD=[
  {n:'10BASE-T',sp:'10 Mbps',m:'Tembaga UTP (T = twisted pair)',ieee:'802.3i',x:'Ethernet generasi awal.'},
  {n:'100BASE-TX',sp:'100 Mbps',m:'Tembaga UTP',ieee:'802.3u',x:'Disebut Fast Ethernet.'},
  {n:'1000BASE-T',sp:'1 Gbps',m:'Tembaga UTP, 4 pasang kabel',ieee:'802.3ab',x:'Gigabit Ethernet, minimal Cat 5e.'},
  {n:'10GBASE-T',sp:'10 Gbps',m:'Tembaga UTP',ieee:'802.3an',x:'Butuh Cat 6a untuk jarak 100 meter penuh.'},
  {n:'1000BASE-SX',sp:'1 Gbps',m:'Fiber multimode (S = short wavelength)',ieee:'802.3z',x:'Jarak pendek, misalnya di dalam gedung.'},
  {n:'1000BASE-LX',sp:'1 Gbps',m:'Fiber single mode atau multimode (L = long wavelength)',ieee:'802.3z',x:'Bisa lebih jauh dari SX.'},
  {n:'10GBASE-SR',sp:'10 Gbps',m:'Fiber multimode (SR = short range)',ieee:'802.3ae',x:'Jarak pendek.'},
  {n:'10GBASE-LR',sp:'10 Gbps',m:'Fiber single mode (LR = long range)',ieee:'802.3ae',x:'Jarak jauh, sampai skala kilometer.'}];
(function(){
  var sel=$('#stdSel'); STD.forEach(function(s,i){sel.append(h('option',{value:String(i)},s.n));}); sel.value='2';
  function run(){var s=STD[+sel.value], m=/^(\d+G?)BASE-(.+)$/.exec(s.n);
    $('#stdOut').replaceChildren(
      h('div',{class:'macbig'},h('span',{class:'o'},m[1]),h('span',{style:'background:var(--surface-2);padding:6px 12px;border:3px solid var(--edge);border-right:0;border-left:0'},'BASE'),h('span',{class:'v'},'-'+m[2])),
      h('div',{class:'stats'},h('div',{class:'stat net'},h('b',null,m[1]+' = kecepatan'),h('span',null,s.sp)),h('div',{class:'stat'},h('b',null,'BASE = baseband'),h('span',null,'1 sinyal per kabel')),h('div',{class:'stat host'},h('b',null,'-'+m[2]+' = media'),h('span',null,s.m)),h('div',{class:'stat'},h('b',null,'Standar IEEE'),h('span',null,s.ieee))),
      h('p',{style:'margin-top:10px'},s.x));}
  sel.addEventListener('change',run); run();
})();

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
function token(T,from){var n=T.nodes[from]; var c=sv('circle',{class:'tok',cx:n.x,cy:n.y,r:11}); T.top.append(c); return c;}
async function hop(T,a,b,cls,dur){var A=T.nodes[a],B=T.nodes[b], l=T.lk[a+'|'+b]; if(l) l.classList.add(cls||'on'); var t=token(T,a); await tween(t,A.x,A.y,B.x,B.y,dur||650); t.remove();}
function resetTopo(T){Object.keys(T.lk).forEach(function(k){T.lk[k].classList.remove('on','fl','bad');}); Object.keys(T.nd).forEach(function(k){T.nd[k].classList.remove('ok','drop');}); $$('.boom',T.svg).forEach(function(b){b.remove();});}
function logTo(ol,cls,parts){var li=h('li',{class:cls||null},parts); ol.append(li); ol.scrollTop=ol.scrollHeight;}

/* ================= L4: hub vs switch ================= */
(function(){
  var mode='hub', busy=false;
  var WIDE={vb:[600,320],n:{C:[300,160],PC1:[90,60],PC2:[90,260],PC3:[510,60],PC4:[510,260]}}, TALL={vb:[400,380],n:{C:[200,190],PC1:[70,55],PC2:[70,325],PC3:[330,55],PC4:[330,325]}};
  var cfg={vb:[600,320],label:'Empat PC tersambung ke satu perangkat di tengah',nodes:{C:{t:'hub',label:'HUB'},PC1:{t:'pc'},PC2:{t:'pc'},PC3:{t:'pc'},PC4:{t:'pc'}},links:[{a:'PC1',b:'C'},{a:'PC2',b:'C'},{a:'PC3',b:'C'},{a:'PC4',b:'C'}]};
  var T, log=$('#hsLog');
  function build(){var L=NARROW.matches?TALL:WIDE; cfg.vb=L.vb; Object.keys(L.n).forEach(function(k){cfg.nodes[k].x=L.n[k][0]; cfg.nodes[k].y=L.n[k][1];});
    cfg.nodes.C.t=mode==='hub'?'hub':'sw'; cfg.nodes.C.label=mode==='hub'?'HUB':'SWITCH'; T=drawTopo(cfg); $('#hsSvg').replaceChildren(T.svg); log.replaceChildren(); logTo(log,null,mode==='hub'?'Mode HUB: half-duplex, semua PC di satu collision domain.':'Mode SWITCH: full-duplex, tiap port punya collision domain sendiri. Anggap tabel MAC switch sudah terisi lengkap.');}
  function setMode(m){ if(busy) return; mode=m; $('#hsHub').setAttribute('aria-pressed',String(m==='hub')); $('#hsSw').setAttribute('aria-pressed',String(m==='sw')); build();}
  function lock(v){busy=v; ['#hsOne','#hsTwo','#hsHub','#hsSw'].forEach(function(s){$(s).disabled=v;});}
  async function deliver(src,dst,cls){
    if(mode==='hub'){await hop(T,src,'C',cls); var outs=['PC1','PC2','PC3','PC4'].filter(function(p){return p!==src;});
      await Promise.all(outs.map(function(p){return hop(T,'C',p,'fl');}));
      outs.forEach(function(p){T.nd[p].classList.add(p===dst?'ok':'drop');});
      logTo(log,'f',['Hub menyalin sinyal dari '+src+' ke SEMUA port lain: '+outs.join(', ')+'.']);
      logTo(log,null,[dst+' menerima frame. '+outs.filter(function(p){return p!==dst;}).join(' dan ')+' memeriksa MAC tujuan, bukan untuk mereka, jadi dibuang.']);}
    else {await hop(T,src,'C',cls); await hop(T,'C',dst,'on'); T.nd[dst].classList.add('ok'); logTo(log,'k',['Switch melihat MAC tujuan '+dst+' di tabel, lalu kirim cuma ke port '+dst+'. PC lain nggak terganggu.']);}
  }
  async function one(){ if(busy) return; lock(true); resetTopo(T); logTo(log,null,[h('b',null,'PC1 kirim ke PC3.')]); await deliver('PC1','PC3'); lock(false);}
  async function two(){ if(busy) return; lock(true); resetTopo(T); logTo(log,null,[h('b',null,'PC1 ke PC3 dan PC2 ke PC4 dikirim bersamaan.')]);
    if(mode==='hub'){
      await Promise.all([hop(T,'PC1','C','bad'),hop(T,'PC2','C','bad')]);
      var b=sv('circle',{class:'boom',cx:300,cy:160,r:12}); T.top.append(b);
      if(!RM){for(var r=12;r<=60;r+=6){b.setAttribute('r',r); b.setAttribute('opacity',String(1-(r-12)/70)); await sleep(30);}} else b.setAttribute('r',40);
      logTo(log,'x',[h('b',null,'TABRAKAN! '),'Dua sinyal bertemu di hub yang half-duplex. Dua-duanya rusak.']);
      logTo(log,null,'CSMA/CD: kedua PC mendeteksi tabrakan, mengirim sinyal jam, lalu menunggu waktu acak (backoff).');
      await sleep(900); b.remove(); resetTopo(T);
      logTo(log,null,'PC1 dapat waktu tunggu lebih pendek, jadi kirim ulang duluan.'); await deliver('PC1','PC3');
      await sleep(500); resetTopo(T); logTo(log,null,'Kabel sudah sepi, sekarang giliran PC2.'); await deliver('PC2','PC4');
      logTo(log,'f','Total butuh 3 kali kirim, dan cuma satu PC yang boleh bicara dalam satu waktu.');
    } else {
      await Promise.all([hop(T,'PC1','C'),hop(T,'PC2','C')]); await Promise.all([hop(T,'C','PC3'),hop(T,'C','PC4')]);
      T.nd.PC3.classList.add('ok'); T.nd.PC4.classList.add('ok');
      logTo(log,'k',['Dua frame sampai bersamaan, ',h('b',null,'tanpa tabrakan'),'. Tiap port switch punya collision domain sendiri dan full-duplex.']);
    }
    lock(false);}
  $('#hsHub').addEventListener('click',function(){setMode('hub');}); $('#hsSw').addEventListener('click',function(){setMode('sw');});
  $('#hsOne').addEventListener('click',one); $('#hsTwo').addEventListener('click',two); build();
  NARROW.addEventListener('change',function(){ if(!busy) build(); });
})();

/* ================= L5: MAC learning simulator (2 switch, 4 PC) ================= */
(function(){
  var MACS={simple:{A:'aaaa.0000.000a',B:'aaaa.0000.000b',C:'aaaa.0000.000c',D:'aaaa.0000.000d'},real:{A:'3c52.8214.0a1f',B:'7085.c2d4.3b62',C:'f4ce.4610.9a07',D:'1c69.7a3e.55d0'}};
  var mode='simple', busy=false, tables={SW1:{},SW2:{}}, fresh={SW1:{},SW2:{}};
  var nodes={SW1:{t:'sw',label:'SW1'},SW2:{t:'sw',label:'SW2'},A:{t:'pc',label:'PC-A',w:80},B:{t:'pc',label:'PC-B',w:80},C:{t:'pc',label:'PC-C',w:80},D:{t:'pc',label:'PC-D',w:80}};
  var links=[{a:'A',b:'SW1',bp:'Fa0/1'},{a:'B',b:'SW1',bp:'Fa0/2'},{a:'SW1',b:'SW2',ap:'Gi0/1',bp:'Gi0/1',af:.3,bf:.3},{a:'C',b:'SW2',bp:'Fa0/5'},{a:'D',b:'SW2',bp:'Fa0/6'}];
  var PORTS={SW1:{'Fa0/1':'A','Fa0/2':'B','Gi0/1':'SW2'},SW2:{'Fa0/5':'C','Fa0/6':'D','Gi0/1':'SW1'}};
  function nm(id){return id==='BC'?'broadcast':nodes[id].label;}
  function portTo(sw,peer){for(var p in PORTS[sw]) if(PORTS[sw][p]===peer) return p; return null;}
  function hostSw(r){return (r==='A'||r==='B')?'SW1':'SW2';}
  var T, log=$('#swLog');
  function mac(r){return r==='BC'?'FFFF.FFFF.FFFF':MACS[mode][r];}
  var POS={wide:{vb:[760,330],SW1:[255,165],SW2:[505,165],A:[80,62],B:[80,262],C:[680,62],D:[680,262]},tall:{vb:[400,660],SW1:[200,220],SW2:[200,460],A:[70,85],B:[330,85],C:[70,585],D:[330,585]}};
  function build(){
    var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1]; nodes[k].subUp=NARROW.matches&&(k==='A'||k==='B');});
    ['A','B','C','D'].forEach(function(r){nodes[r].sub=MACS[mode][r];});
    T=drawTopo({vb:P.vb,label:'Topologi: PC-A dan PC-B di SW1, PC-C dan PC-D di SW2, SW1 dan SW2 lewat Gi0/1',nodes:nodes,links:links});
    $('#swSvg').replaceChildren(T.svg);
  }
  function renderTables(){
    var box=$('#macTables'); box.replaceChildren();
    ['SW1','SW2'].forEach(function(sw){
      var rows=Object.keys(tables[sw]).map(function(m){return h('tr',{class:fresh[sw][m]?'new':null},h('td',null,'1'),h('td',null,m),h('td',null,'DYNAMIC'),h('td',null,tables[sw][m]));});
      if(!rows.length) rows=[h('tr',{class:'none'},h('td',{colspan:'4'},'Tabel kosong'))];
      box.append(h('div',{class:'mt'},h('h4',{class:'mono'},sw+'#show mac address-table dynamic'),h('div',{class:'tbl-wrap',style:'margin-top:4px'},h('table',null,h('thead',null,h('tr',null,h('th',{scope:'col'},'Vlan'),h('th',{scope:'col'},'Mac Address'),h('th',{scope:'col'},'Type'),h('th',{scope:'col'},'Ports'))),h('tbody',null,rows)))));
    });
  }
  function decide(sw,dstMac,inPort){
    if(dstMac==='FFFF.FFFF.FFFF') return {act:'flood',why:'tujuannya broadcast'};
    var p=tables[sw][dstMac];
    if(p==null) return {act:'flood',why:'MAC tujuan '+dstMac+' belum ada di tabel (unknown unicast)'};
    if(p===inPort) return {act:'filter',why:'MAC tujuan tercatat di port asal frame ('+p+')',port:p};
    return {act:'forward',why:'MAC tujuan '+dstMac+' tercatat di '+p,port:p};
  }
  async function arrive(node,from,fr){
    if(!PORTS[node]){
      var mine=fr.dst==='FFFF.FFFF.FFFF'||fr.dst===MACS[mode][node];
      T.nd[node].classList.add(mine?'ok':'drop');
      logTo(log,mine?'k':'x',[h('b',null,nm(node)+': '),mine?('menerima frame'+(fr.dst==='FFFF.FFFF.FFFF'?' (broadcast).':'. MAC tujuan cocok dengan miliknya.')):'MAC tujuan bukan miliknya, frame dibuang.']);
      return;
    }
    var sw=node, inPort=portTo(sw,from);
    var old=tables[sw][fr.src];
    if(old!==inPort){tables[sw][fr.src]=inPort; fresh[sw]={}; fresh[sw][fr.src]=true; renderTables();
      logTo(log,'k',[h('b',null,sw+' belajar: '),h('span',{class:'mono'},fr.src),' ada di port ',h('span',{class:'mono'},inPort),old?(' (sebelumnya '+old+')'):'','.']);}
    else logTo(log,null,[sw+': ',h('span',{class:'mono'},fr.src),' sudah tercatat di ',h('span',{class:'mono'},inPort),', tabel nggak berubah.']);
    var d=decide(sw,fr.dst,inPort);
    if(d.act==='filter'){logTo(log,'x',[h('b',null,sw+' FILTER: '),d.why+'. Frame dibuang.']); return;}
    var outs=d.act==='forward'?[d.port]:Object.keys(PORTS[sw]).filter(function(p){return p!==inPort;});
    logTo(log,d.act==='flood'?'f':'k',[h('b',null,sw+' '+(d.act==='flood'?'FLOOD':'FORWARD')+': '),d.why+(d.act==='flood'?', jadi dikirim ke '+outs.join(', ')+' (semua port kecuali '+inPort+').':', jadi dikirim cuma ke '+outs[0]+'.')]);
    await Promise.all(outs.map(function(p){var peer=PORTS[sw][p]; return hop(T,sw,peer,d.act==='flood'?'fl':'on').then(function(){return arrive(peer,sw,fr);});}));
  }
  async function send(src,dst){
    if(busy) return; if(src===dst){toast('Pilih tujuan yang berbeda dari pengirim.');return;}
    busy=true; $('#fSend').disabled=true; resetTopo(T);
    var fr={src:mac(src),dst:mac(dst)};
    logTo(log,null,[h('b',null,'Frame baru: '),nm(src)+' ('+fr.src+') ke '+nm(dst)+' ('+fr.dst+')']);
    var sw=hostSw(src); await hop(T,src,sw,'on'); await arrive(sw,src,fr);
    busy=false; $('#fSend').disabled=false;
  }
  // missions
  var M=[{s:'A',d:'B'},{s:'B',d:'A'},{s:'C',d:'A'},{s:'D',d:'BC'},{s:'A',d:'D'}], mi=0;
  function predictTruth(m){var sw=hostSw(m.s); return decide(sw,mac(m.d),portTo(sw,m.s)).act;}
  function renderMission(){
    var box=$('#mission');
    if(mi>=M.length){box.replaceChildren(h('b',{style:'color:var(--net-text)'},'Misi tuntas! '),'Sekarang pakai mode bebas di bawah: kirim frame apa saja, clear tabel, lalu tebak hasilnya sendiri. ',h('button',{class:'btn small',type:'button',onclick:restart},'Ulang misi dari awal'));return;}
    var m=M[mi], sw=hostSw(m.s);
    box.replaceChildren(h('b',null,'Misi '+(mi+1)+'/'+M.length+': '),nm(m.s)+' kirim frame ke '+nm(m.d)+'. Lihat tabel '+sw+' di bawah dulu. Apa yang dilakukan '+sw+'?',
      h('div',{class:'ctrl'},[['flood','Flood'],['forward','Forward ke satu port'],['filter','Filter (buang)']].map(function(o){return h('button',{class:'btn small',type:'button',onclick:function(){answer(o[0]);}},o[1]);}),h('button',{class:'btn small',type:'button',onclick:restart},'Ulang misi')));
  }
  async function answer(guess){
    if(busy) return; var m=M[mi], truth=predictTruth(m), ok=guess===truth;
    if(ok){addXp(10); toast('Tebakan benar! +10 XP');}
    $('#mission').replaceChildren(h('span',{class:'fb '+(ok?'ok':'no')},ok?'Tebakan benar. ':('Belum tepat, jawabannya '+truth.toUpperCase()+'. ')),'Lihat animasinya dan baca log di bawah.');
    await send(m.s,m.d); mi++; await sleep(500); renderMission();
  }
  function restart(){ if(busy) return; tables={SW1:{},SW2:{}}; fresh={SW1:{},SW2:{}}; mi=0; log.replaceChildren(); resetTopo(T); renderTables(); renderMission(); logTo(log,null,'Tabel MAC SW1 dan SW2 dikosongkan.');}
  $('#fSend').addEventListener('click',function(){send($('#fSrc').value,$('#fDst').value);});
  $('#fClear1').addEventListener('click',function(){ if(busy) return; tables.SW1={}; renderTables(); logTo(log,null,'SW1#clear mac address-table dynamic: tabel SW1 kosong.');});
  $('#fClear2').addEventListener('click',function(){ if(busy) return; tables.SW2={}; renderTables(); logTo(log,null,'SW2#clear mac address-table dynamic: tabel SW2 kosong.');});
  $('#macMode').addEventListener('change',function(){ if(busy){this.value=mode;return;} mode=this.value; build(); restart();});
  build(); renderTables(); renderMission();
  NARROW.addEventListener('change',function(){ if(!busy) build(); });
})();

/* ================= L6: domain puzzle ================= */
(function(){
  function pcs(list){var o={}; list.forEach(function(p,i){o['P'+(i+1)]={x:p[0],y:p[1],t:'pc',label:'PC'};}); return o;}
  var SC=[
    {n:'Hub + 4 PC',nodes:Object.assign({H:{x:320,y:150,t:'hub',label:'HUB'}},pcs([[110,55],[110,245],[530,55],[530,245]])),links:[['P1','H',1],['P2','H',1],['P3','H',1],['P4','H',1]],bd:[[30,15,580,270]],C:1,B:1,why:'Semua PC berbagi satu hub, jadi 1 collision domain. Tidak ada router, jadi 1 broadcast domain.'},
    {n:'Switch + 4 PC',nodes:Object.assign({S:{x:320,y:150,t:'sw',label:'SWITCH'}},pcs([[110,55],[110,245],[530,55],[530,245]])),links:[['P1','S',1],['P2','S',2],['P3','S',3],['P4','S',4]],bd:[[30,15,580,270]],C:4,B:1,why:'Tiap port switch 1 collision domain: 4. Switch meneruskan broadcast, jadi tetap 1 broadcast domain.'},
    {n:'Router + 2 switch',nodes:Object.assign({R:{x:320,y:52,t:'rt',label:'R',r:28},SA:{x:165,y:155,t:'sw',label:'SW-A',w:96},SB:{x:475,y:155,t:'sw',label:'SW-B',w:96}},pcs([[70,255],[165,255],[260,255],[420,255],[530,255]])),links:[['R','SA',1],['SA','P1',2],['SA','P2',3],['SA','P3',4],['R','SB',5],['SB','P4',6],['SB','P5',7]],bd:[[22,95,286,198],[332,95,286,198]],C:7,B:2,why:'Sisi SW-A: 3 port PC + 1 port ke router = 4. Sisi SW-B: 2 + 1 = 3. Total 7 collision domain. Router punya 2 interface terpakai, jadi 2 broadcast domain.'},
    {n:'Router, switch & hub',nodes:Object.assign({R:{x:320,y:52,t:'rt',label:'R',r:28},S:{x:165,y:155,t:'sw',label:'SWITCH',w:100},H:{x:475,y:155,t:'hub',label:'HUB',w:96}},pcs([[70,255],[165,255],[260,255],[385,255],[475,255],[565,255]])),links:[['R','S',1],['S','P1',2],['S','P2',3],['S','P3',4],['R','H',5],['H','P4',5],['H','P5',5],['H','P6',5]],bd:[[22,95,286,198],[332,95,286,198]],C:5,B:2,why:'Sisi switch: 3 PC + link ke router = 4 collision domain. Sisi hub: semuanya berbagi = 1. Total 5. Router 2 interface = 2 broadcast domain.'},
    {n:'Hub di belakang switch',nodes:Object.assign({S:{x:320,y:60,t:'sw',label:'SWITCH'},H:{x:320,y:170,t:'hub',label:'HUB',w:90}},pcs([[110,60],[530,60],[170,262],[320,262],[470,262]])),links:[['P1','S',1],['P2','S',2],['S','H',3],['H','P3',3],['H','P4',3],['H','P5',3]],bd:[[30,15,580,275]],C:3,B:1,why:'2 PC langsung di port switch = 2. Port switch ke hub beserta semua PC di hub = 1 collision domain bersama. Total 3. Tanpa router, 1 broadcast domain.'}];
  var cur=0, revealed=false, solved={};
  var tabs=$('#domTabs');
  SC.forEach(function(s,i){tabs.append(h('button',{class:'btn small',type:'button','aria-pressed':String(i===0),onclick:function(){cur=i; revealed=false; render();}},(i+1)+'. '+s.n));});
  function render(){
    $$('button',tabs).forEach(function(b,i){b.setAttribute('aria-pressed',String(i===cur));});
    var s=SC[cur], T=drawTopo({vb:[640,300],label:'Skenario '+s.n,nodes:s.nodes,links:s.links.map(function(l){return {a:l[0],b:l[1]};})});
    if(revealed){
      s.bd.forEach(function(r){T.svg.insertBefore(sv('rect',{class:'bd',x:r[0],y:r[1],width:r[2],height:r[3],rx:16}),T.svg.firstChild);});
      var done={};
      s.links.forEach(function(l){var A=s.nodes[l[0]],B=s.nodes[l[1]], x=(A.x+B.x)/2, y=(A.y+B.y)/2; T.lk[l[0]+'|'+l[1]].classList.add('fl');
        var key=l[2]; if(done[key]&&(s.nodes[l[0]].t==='hub'||s.nodes[l[1]].t==='hub')) return; done[key]=true;
        T.top.append(sv('circle',{class:'domc',cx:x,cy:y,r:12}),sv('text',{class:'dom',x:x,y:y+4,'text-anchor':'middle'},String(key)));});
    }
    $('#domSvg').replaceChildren(T.svg); $('#domC').value=''; $('#domB').value='';
    $('#domOut').replaceChildren(revealed?h('p',{class:'fb ok'},'Jawaban: '+s.C+' collision domain, '+s.B+' broadcast domain. '+s.why):h('p',{class:'sum'},'Hitung dulu, lalu isi jawabanmu.'));
  }
  $('#domForm').addEventListener('submit',function(e){e.preventDefault(); var s=SC[cur], c=parseInt($('#domC').value,10), b=parseInt($('#domB').value,10);
    if(isNaN(c)||isNaN(b)){$('#domOut').replaceChildren(h('p',{class:'err'},'Isi dua angka dulu.'));return;}
    var ok=c===s.C&&b===s.B;
    if(ok){ if(!solved[cur]){solved[cur]=true; addXp(10);} revealed=true; render(); toast('Benar! Domain ditandai di gambar.');}
    else $('#domOut').replaceChildren(h('p',{class:'fb no'},'Belum tepat'+(c===s.C?' (collision domain sudah benar)':(b===s.B?' (broadcast domain sudah benar)':''))+'. Ingat: hub = 1 bersama, tiap port switch = 1, tiap interface router = 1 broadcast domain.'));});
  $('#domShow').addEventListener('click',function(){revealed=true; render();});
  render();
})();

/* ================= L7: who delivers & lab routing sim ================= */
(function(){
  var W=[['10.1.1.12','sw','Masih 10.1.1.0/24, satu subnet. Cukup switch.'],['10.1.2.10','rt','Beda subnet (10.1.2.0/24). PC kirim ke default gateway, yaitu router.'],['10.1.1.200','sw','Masih di 10.1.1.0/24.'],['192.168.1.5','rt','Network lain sama sekali, harus lewat router.']];
  var box=$('#whoGame');
  W.forEach(function(w){var res=h('p',{class:'res','aria-live':'polite'});
    function ans(g){var ok=g===w[1]; res.className='res fb '+(ok?'ok':'no'); res.textContent=(ok?'Benar. ':'Belum tepat. ')+w[2];}
    box.append(h('div',{class:'pair'},h('div',{class:'q'},'Tujuan '+w[0]),h('div',{class:'opts'},h('button',{class:'btn small',type:'button',onclick:function(){ans('sw');}},'Cukup switch'),h('button',{class:'btn small',type:'button',onclick:function(){ans('rt');}},'Switch lalu router')),res));});
  var st, prev={};
  function reset(){st={ip:false,up:false,stat:false}; prev={}; $('#labOut').replaceChildren(h('p',{class:'sum'},'Mulai dengan show ip route untuk melihat kondisi awal.'));}
  function brief(){var g1=st.ip?'10.1.2.1':'unassigned', m1=st.ip?'manual':'unset ', s1=st.up?'up                   ':'administratively down', p1=st.up?'up':'down';
    return ['Interface              IP-Address      OK? Method Status                Protocol','GigabitEthernet0/0     10.1.1.1        YES manual up                    up','GigabitEthernet0/1     '+g1.padEnd(16)+'YES '+m1+' '+s1+' '+p1,'GigabitEthernet0/2     unassigned      YES unset  administratively down down','Vlan1                  unassigned      YES unset  administratively down down'];}
  function route(){var r=['C       10.1.1.0/24 is directly connected, GigabitEthernet0/0','L       10.1.1.1/32 is directly connected, GigabitEthernet0/0'];
    if(st.ip&&st.up) r.push('C       10.1.2.0/24 is directly connected, GigabitEthernet0/1','L       10.1.2.1/32 is directly connected, GigabitEthernet0/1');
    if(st.stat) r.push('S       10.1.3.0/24 [1/0] via 10.1.1.2');
    return ['Codes: L - local, C - connected, S - static, R - RIP, O - OSPF, ...','','Gateway of last resort is not set','','     10.0.0.0/8 is variably subnetted, '+r.length+' subnets, 2 masks'].concat(r);}
  function cli(cmd,lines,key,note){var old=prev[key]||null, pre=h('pre',{class:'cli'}); pre.append(cmd+'\n');
    lines.forEach(function(l){ if(old&&old.indexOf(l)<0&&l.trim()) pre.append(h('mark',null,l),'\n'); else pre.append(l+'\n');}); prev[key]=lines;
    $('#labOut').replaceChildren(pre); if(note) $('#labOut').append(h('p',{style:'margin-top:10px'},note));}
  var B=[
    ['show ip interface brief',function(){cli('R1#show ip interface brief',brief(),'b');}],
    ['show ip route',function(){cli('R1#show ip route',route(),'r',st.ip&&!st.up?'Rute untuk 10.1.2.0/24 belum muncul karena G0/1 masih administratively down.':null);}],
    ['ip address 10.1.2.1 255.255.255.0 (di G0/1)',function(){st.ip=true; cli('R1(config)#interface GigabitEthernet0/1\nR1(config-if)#ip address 10.1.2.1 255.255.255.0',[],'x','IP terpasang. Tapi interface router default-nya shutdown. Coba cek show ip interface brief dan show ip route.');}],
    ['no shutdown (di G0/1)',function(){st.up=true; cli('R1(config-if)#no shutdown',['%LINK-5-CHANGED: Interface GigabitEthernet0/1, changed state to up'],'x',st.ip?'Interface aktif. Router otomatis menambah connected route (C) untuk network-nya dan local route (L) /32 untuk IP-nya sendiri. Cek show ip route.':'Interface aktif, tapi belum ada IP, jadi belum ada rute baru.');}],
    ['ip route 10.1.3.0 255.255.255.0 10.1.1.2',function(){st.stat=true; cli('R1(config)#ip route 10.1.3.0 255.255.255.0 10.1.1.2',[],'x','Rute statis ke 10.1.3.0/24 lewat next hop 10.1.1.2. Cek show ip route: muncul baris S dengan [1/0] (administrative distance 1, metric 0).');}],
    ['Reset lab',reset]];
  B.forEach(function(b){$('#labBtns').append(h('button',{class:'btn small'+(b[0]==='Reset lab'?'':''),type:'button',onclick:b[1]},b[0]));});
  reset();
})();

/* ================= L8: device sort ================= */
(function(){
  var CATS={sec:'Security',wl:'Wireless',col:'Collaboration',dc:'Data Center'};
  var D=[['Cisco ASA (Adaptive Security Appliance)','sec','Firewall.'],['Cisco Firepower IPS','sec','Intrusion Prevention System: mendeteksi dan memblokir serangan.'],['Wireless LAN Controller (WLC)','wl','Mengelola banyak access point dari satu tempat.'],['Wireless Access Point','wl','Pemancar Wi-Fi yang disambung ke switch.'],['Unified Communications Manager','col','Server pengatur panggilan telepon IP.'],['IP Phone','col','Telepon yang bicara lewat jaringan IP.'],['TelePresence','col','Perangkat untuk video conference.'],['Webex','col','Layanan meeting online.'],['UCS (Unified Computing System)','dc','Platform server untuk data center.'],['Nexus switch','dc','Switch khusus data center.']];
  var rows=[], box=$('#sortRows');
  shuffle(D).forEach(function(d){var sel=h('select',{'aria-label':'Kategori untuk '+d[0]},h('option',{value:''},'Pilih kategori'),Object.keys(CATS).map(function(k){return h('option',{value:k},CATS[k]);}));
    var why=h('p',{class:'why'}), row=h('div',{class:'row'},h('span',{style:'font-weight:700'},d[0]),sel,why); rows.push([row,sel,why,d]); box.append(row);});
  $('#sortCheck').addEventListener('click',function(){var ok=0; rows.forEach(function(r){var g=r[1].value===r[3][1]; r[0].classList.remove('ok','no'); r[0].classList.add(g?'ok':'no'); r[2].textContent=g?r[3][2]:(r[1].value?'Belum tepat.':'Belum dipilih.'); if(g) ok++;});
    $('#sortOut').replaceChildren(h('p',{class:'fb '+(ok===rows.length?'ok':'no')},ok+' dari '+rows.length+' benar.')); if(ok===rows.length){addXp(10); toast('Semua benar! +10 XP');}});
  $('#sortShow').addEventListener('click',function(){var g=h('div',{class:'sort-cats'}); Object.keys(CATS).forEach(function(k){g.append(h('div',{class:'cat'},h('h4',null,CATS[k]),D.filter(function(d){return d[1]===k;}).map(function(d){return h('span',{class:'chip'},d[0]);})));}); $('#sortOut').replaceChildren(g);});
})();

/* ================= L9: arena ================= */
(function(){
  var A={total:0,ok:0,streak:0,done:false,q:null};
  function randMac(){var s=''; for(var i=0;i<12;i++) s+='0123456789abcdef'[ri(0,15)]; var f=parseInt(s.slice(0,2),16)&0xFE; return f.toString(16).padStart(2,'0')+s.slice(2);}
  function mc(text,correct,wrongs,explain){wrongs=wrongs.filter(function(w,i,a){return w!==correct&&a.indexOf(w)===i;}); var opts=shuffle([correct].concat(wrongs.slice(0,3))); return {text:text,opts:opts,a:opts.indexOf(correct),explain:explain};}
  var GEN={
    sw:function(){
      var ports=shuffle(['Fa0/1','Fa0/2','Fa0/3','Fa0/5','Fa0/7','Fa0/9']), macs=[randMac(),randMac(),randMac()].map(fmtCisco), tbl={}; macs.forEach(function(m,i){tbl[m]=ports[i];});
      var inPort=pick([ports[0],ports[3]]), kind=pick(['known','known','bc','unknown','same']), dst, ans, why;
      if(kind==='bc'){dst='ffff.ffff.ffff'; ans='Flood ke semua port kecuali '+inPort; why='Broadcast selalu di-flood ke semua port kecuali port asal.';}
      else if(kind==='unknown'){dst=fmtCisco(randMac()); ans='Flood ke semua port kecuali '+inPort; why='MAC tujuan belum ada di tabel (unknown unicast), jadi di-flood.';}
      else if(kind==='same'){inPort=ports[1]; dst=macs[1]; ans='Filter (frame dibuang)'; why='MAC tujuan tercatat di port yang sama dengan port asal frame, jadi dibuang.';}
      else {inPort=ports[3]; dst=macs[pick([0,2])]; ans='Forward hanya ke '+tbl[dst]; why='MAC tujuan ada di tabel, jadi frame dikirim cuma ke '+tbl[dst]+'.';}
      var table=h('div',{class:'tbl-wrap'},h('table',null,h('thead',null,h('tr',null,h('th',{scope:'col'},'Mac Address'),h('th',{scope:'col'},'Ports'))),h('tbody',null,macs.map(function(m){return h('tr',null,h('td',{class:'mono'},m),h('td',{class:'mono'},tbl[m]));}))));
      var wr=['Flood ke semua port kecuali '+inPort,'Filter (frame dibuang)','Forward hanya ke '+(tbl[dst]||ports[2]),'Kirim balik ke '+inPort].filter(function(x){return x!==ans;});
      return mc([h('span',null,'Switch punya tabel MAC di bawah. Frame masuk di '),h('span',{class:'mono'},inPort),h('span',null,' dengan MAC tujuan '),h('span',{class:'mono'},dst),h('span',null,'. Apa yang dilakukan switch?'),table],ans,wr,why);
    },
    dom:function(){
      var t=ri(0,3), n=ri(3,12), m=ri(2,8), k=ri(2,4), q,C,B,why;
      if(t===0){q='Satu switch dengan '+n+' PC.'; C=n; B=1; why='Tiap port switch 1 collision domain, satu switch 1 broadcast domain.';}
      else if(t===1){q='Satu hub dengan '+n+' PC.'; C=1; B=1; why='Hub = 1 collision domain bersama, 1 broadcast domain.';}
      else if(t===2){q='Router dengan '+k+' interface, tiap interface ke switch berbeda yang masing-masing berisi '+m+' PC.'; C=k*(m+1); B=k; why='Tiap switch: '+m+' port PC + 1 port ke router = '+(m+1)+'. Dikali '+k+' = '+C+'. Tiap interface router 1 broadcast domain = '+k+'.';}
      else {q='Router dengan 2 interface: satu ke hub berisi '+n+' PC, satu ke switch berisi '+m+' PC.'; C=1+(m+1); B=2; why='Sisi hub = 1 collision domain. Sisi switch = '+m+' + 1 = '+(m+1)+'. Total '+C+'. Broadcast domain = 2 interface router.';}
      var f=function(c,b){return c+' collision, '+b+' broadcast';};
      var wr=[f(B,C),f(C,1),f(C+1,B),f(Math.max(1,C-1),B+1),f(1,B)].filter(function(x){return x!==f(C,B);});
      return mc([h('span',null,'Ada berapa collision domain dan broadcast domain? '+q)],f(C,B),shuffle(wr),why);
    },
    cab:function(){var ks=Object.keys(GROUP), a=pick(ks), b=pick(ks), cross=GROUP[a]===GROUP[b];
      return mc([h('span',null,'Kabel UTP yang tepat untuk '+a+' ke '+b+' (anggap tanpa Auto MDI-X)?')],cross?'Crossover':'Straight-through',[cross?'Straight-through':'Crossover','Rollover (console)','Fiber single mode'],a+' kelompok '+GROUP[a]+', '+b+' kelompok '+GROUP[b]+'. '+(cross?'Sama kelompok = crossover.':'Beda kelompok = straight-through.'));},
    mac:function(){var m=randMac(), t=ri(0,2);
      if(t===0) return mc([h('span',null,'OUI dari MAC '),h('span',{class:'mono'},fmtDash(m)),h('span',null,' adalah...')],fmtDash(m).slice(0,8),[fmtDash(m).slice(9),fmtDash(m).slice(3,11),fmtDash(m).slice(0,5)],'OUI = 24 bit pertama = 6 digit hex pertama.');
      if(t===1) return mc([h('span',null,'MAC '),h('span',{class:'mono'},fmtColon(m)),h('span',null,' kalau ditulis dalam format Cisco IOS?')],fmtCisco(m),[fmtCisco(m).toUpperCase().replace(/\./g,':'),m.slice(0,6)+'.'+m.slice(6),fmtCisco(m.slice(2)+m.slice(0,2))],'Format Cisco: 3 kelompok 4 digit hex, dipisah titik.');
      return mc([h('span',null,'Alamat MAC broadcast adalah...')],'FFFF.FFFF.FFFF',['0000.0000.0000','0100.5E00.0001','FFFF.FFFF.0000'],'Broadcast = semua 48 bit bernilai 1.');},
    lay:function(){var I=[['Hub','Layer 1'],['Switch','Layer 2'],['Router','Layer 3'],['MAC address','Layer 2'],['IP address','Layer 3'],['Frame','Layer 2'],['Packet','Layer 3'],['Segment','Layer 4'],['Nomor port TCP/UDP','Layer 4']], it=pick(I);
      return mc([h('span',null,it[0]+' ada di layer berapa?')],it[1],['Layer 1','Layer 2','Layer 3','Layer 4'].filter(function(x){return x!==it[1];}),it[0]+' = '+it[1]+'.');},
    std:function(){var t=ri(0,2);
      if(t===0){var s=pick(STD); return mc([h('span',null,'Standar '),h('span',{class:'mono'},s.n),h('span',null,' memakai media apa?')],s.m,shuffle(STD.filter(function(x){return x.m!==s.m;}).map(function(x){return x.m;})).filter(function(v,i,a){return a.indexOf(v)===i;}),s.n+': '+s.sp+', '+s.m+'.');}
      if(t===1) return mc([h('span',null,'Kategori kabel UTP minimal untuk 1 Gbps?')],'Cat 5e',['Cat 5','Cat 3','Cat 8'],'Cat 5 = 100 Mbps, Cat 5e = 1 Gbps.');
      return mc([h('span',null,'Fiber yang mendukung jarak paling jauh dan bandwidth lebih tinggi adalah...')],'Single mode',['Multimode','UTP Cat 6','Coaxial'],'Single mode: jarak jauh dan bandwidth tinggi, tapi lebih mahal.');}
  };
  function newQ(){var mode=$('#aMode').value, k=mode==='mix'?pick(['sw','sw','dom','dom','cab','mac','lay','std']):mode; A.q=GEN[k](); A.done=false; render();}
  function render(){var q=A.q, box=$('#aBox');
    box.replaceChildren(h('div',{class:'qtext',id:'aQ'},q.text), h('div',{class:'answers',role:'group','aria-labelledby':'aQ'},q.opts.map(function(o,i){return h('button',{class:'btn',type:'button',style:'justify-content:flex-start;text-align:left',onclick:function(){grade(i,this);}},o);})));}
  function grade(i,btn){ if(A.done) return; A.done=true; var ok=i===A.q.a; A.total++;
    if(ok){A.ok++; A.streak++; addXp(10); S.arena=(S.arena||0)+1; save(); if(S.arena>=5) clearLevel('L9');} else A.streak=0;
    var bs=$$('#aBox .answers .btn'); bs.forEach(function(b,j){b.disabled=true; if(j===A.q.a) b.style.cssText+=';background:var(--ok-soft);border-color:var(--ok);opacity:1'; else if(j===i) b.style.cssText+=';background:var(--bad-soft);border-color:var(--bad);opacity:1';});
    $('#aScore').textContent='Benar '+A.ok+'/'+A.total; $('#aStreak').textContent='Beruntun '+A.streak;
    $('#aBox').append(h('div',{class:'explain','aria-live':'polite'},h('p',{class:'fb '+(ok?'ok':'no'),style:'margin-top:0'},ok?'Benar! +10 XP.':'Belum tepat.'),h('p',{style:'margin:0'},A.q.explain),h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',id:'aNext',onclick:newQ},'Soal berikutnya'))));
    $('#aNext').focus({preventScroll:false});}
  $('#aMode').addEventListener('change',newQ); newQ();
})();

/* ================= init ================= */
$$('.quiz').forEach(buildQuiz); applyTheme(); renderXp();
if(/^https?:$/.test(location.protocol)) $('#homeLink').hidden=false;
show((location.hash||'').slice(1)||S.last||'L0',false);
})();
