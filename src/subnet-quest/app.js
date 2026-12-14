(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
function h(tag,attrs){
  var e=document.createElement(tag);
  if(attrs){for(var k in attrs){var v=attrs[k]; if(v==null||v===false) continue;
    if(k==='class') e.className=v; else if(k==='text') e.textContent=v;
    else if(k.slice(0,2)==='on') e.addEventListener(k.slice(2),v); else e.setAttribute(k,v===true?'':v);}}
  for(var i=2;i<arguments.length;i++) add(e,arguments[i]);
  return e;
}
function add(e,c){ if(c==null||c===false) return; if(Array.isArray(c)){c.forEach(function(x){add(e,x);});return;} e.append(c.nodeType?c:document.createTextNode(String(c))); }
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function pick(a){return a[Math.floor(Math.random()*a.length)];}

/* ================= IP math ================= */
var IPRE=/^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/;
function parseIp(s){var m=IPRE.exec(s||''); if(!m) return null; var o=m.slice(1).map(Number); if(o.some(function(x){return x>255;})) return null; return o[0]*16777216+o[1]*65536+o[2]*256+o[3];}
function ipStr(n){n=n>>>0; return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join('.');}
function maskOf(p){return p===0?0:(0xFFFFFFFF<<(32-p))>>>0;}
function popcnt(m){var c=0; for(var i=0;i<32;i++) if((m>>>i)&1) c++; return c;}
function maskToPrefix(m){var p=popcnt(m); return maskOf(p)===(m>>>0)?p:null;}
function bits32(n){return (n>>>0).toString(2).padStart(32,'0');}
function octet(n,i){return (n>>>(24-8*i))&255;}
function parsePrefix(s){s=String(s==null?'':s).trim().replace(/^\//,''); if(!/^\d{1,2}$/.test(s)) return null; var p=+s; return p<=32?p:null;}
function readPrefix(s){s=String(s||'').trim(); if(s.indexOf('.')>=0){var m=parseIp(s); return m==null?null:maskToPrefix(m);} return parsePrefix(s);}
function info(ip,p){
  var mask=maskOf(p), wild=(~mask)>>>0, net=(ip&mask)>>>0, bc=(net|wild)>>>0, total=Math.pow(2,32-p), first,last,usable;
  if(p<=30){first=net+1;last=bc-1;usable=total-2;} else if(p===31){first=net;last=bc;usable=2;} else {first=net;last=net;usable=1;}
  var oi=p===0?0:Math.floor((p-1)/8), mo=octet(mask,oi);
  return {ip:ip,p:p,mask:mask,wild:wild,net:net,bc:bc,total:total,first:first,last:last,usable:usable,oi:oi,mo:mo,block:256-mo};
}
function parseCidr(s){
  s=(s||'').trim(); var ipPart,pPart;
  if(s.indexOf('/')>=0){var sp=s.split('/'); ipPart=sp[0]; pPart=sp[1];} else {var sp2=s.split(/\s+/); ipPart=sp2[0]; pPart=sp2[1];}
  var ip=parseIp(ipPart); if(ip==null) return {err:'Format IP belum benar. Contoh: 192.168.20.37/24'};
  if(pPart==null||pPart.trim()==='') return {err:'Prefix atau mask belum diisi. Contoh: 192.168.20.37/24 atau 192.168.20.37 255.255.255.0'};
  var p; if(pPart.indexOf('.')>=0){var m=parseIp(pPart); p=m==null?null:maskToPrefix(m); if(p==null) return {err:'Subnet mask tidak valid. Bit 1 harus berurutan dari kiri.'};}
  else {p=parsePrefix(pPart); if(p==null) return {err:'Prefix harus angka 0 sampai 32.'};}
  return {ip:ip,p:p};
}
function hostsText(i){ if(i.p<=30) return fmt(i.usable); if(i.p===31) return '2 (khusus link point-to-point)'; return '1 (satu alamat, misal loopback)'; }

/* ================= storage & progress ================= */
var KEY='subnetQuest.v1';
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
var S=cleanState(null);
try{var raw=localStorage.getItem(KEY); if(raw&&raw.length<10000) S=cleanState(JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
var LEVELS=[
  {id:'L0',t:'Kenapa subnetting?'},{id:'L1',t:'8 lampu biner'},{id:'L2',t:'Mask & garis pemisah'},
  {id:'L3',t:'Network & broadcast'},{id:'L4',t:'Magic number'},{id:'L5',t:'Pinjam bit (FLSM)'},
  {id:'L6',t:'VLSM (boss)'},{id:'L7',t:'Oktet 3'},{id:'L8',t:'IP private & CIDR'},{id:'L9',t:'Arena latihan'}];
var toastT;
function toast(msg){var t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(function(){t.classList.remove('show');},2600);}
function addXp(n){S.xp+=n; save(); renderXp();}
function clearLevel(id){ if(!S.cleared[id]){S.cleared[id]=true; S.xp+=50; save(); toast('Level '+id.slice(1)+' selesai! +50 XP');} renderXp(); renderMap(); }
function renderXp(){
  var c=LEVELS.filter(function(l){return S.cleared[l.id];}).length;
  $('#xpText').textContent='XP '+S.xp; $('#lvText').textContent=c+'/10';
  $('#xpFill').style.width=(c*10)+'%'; $('#xpBar').setAttribute('aria-valuenow',String(c));
}
function renderMap(){
  var ol=$('#mapList'); ol.replaceChildren();
  var cur=(location.hash||'').slice(1)||S.last;
  LEVELS.forEach(function(l,i){
    var done=!!S.cleared[l.id];
    var a=h('a',{href:'#'+l.id,class:done?'done':null,'aria-current':l.id===cur?'page':null},
      h('span',{class:'num','aria-hidden':'true'},String(i)),
      h('span',null,l.t),
      done?h('span',{class:'chk'},'selesai'):null,
      h('span',{class:'sr'},done?' (selesai)':''));
    ol.append(h('li',null,a));
  });
  var curA=ol.querySelector('[aria-current="page"]');
  if(curA&&window.matchMedia('(max-width: 920px)').matches){ ol.scrollLeft=Math.max(0,curA.parentNode.offsetLeft-16); }
}
function show(id,focus){
  if(!LEVELS.some(function(l){return l.id===id;})) id='L0';
  $$('.level').forEach(function(s){s.hidden=s.id!==id;});
  S.last=id; save(); renderMap(); window.scrollTo(0,0);
  if(focus){var h2=$('#h-'+id); h2.setAttribute('tabindex','-1'); h2.focus({preventScroll:true});}
}
window.addEventListener('hashchange',function(){show(location.hash.slice(1),true);});

/* ================= theme ================= */
function applyTheme(){
  var root=document.documentElement;
  if(S.theme) root.setAttribute('data-theme',S.theme); else root.removeAttribute('data-theme');
  var dark=isDark(); $('#themeBtn').setAttribute('aria-label',dark?'Pakai tema terang':'Pakai tema gelap');
}
function isDark(){ if(S.theme) return S.theme==='dark'; return window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches; }
$('#themeBtn').addEventListener('click',function(){S.theme=isDark()?'light':'dark'; save(); applyTheme();});

/* ================= bit strip ================= */
function strip(n,p,o){
  o=o||{}; var b=bits32(n);
  var wrap=h('div',{class:'strip',role:'img','aria-label':o.label||(ipStr(n)+' dalam biner, garis di /'+p)});
  for(var k=0;k<4;k++){
    var g=h('div',{class:'oct-bits'});
    for(var j=0;j<8;j++){var i=k*8+j, cls='bit '+(i<p?'n':'h');
      if(o.borrowFrom!=null&&i>=o.borrowFrom&&i<p) cls+=' br';
      if(p>0&&p<32&&i===p-1) cls+=' edge';
      if(o.hl&&i>=p) cls+=' hl';
      g.append(h('span',{class:cls},b[i]));}
    wrap.append(h('div',{class:'oct'},g,o.dec===false?null:h('span',{class:'oct-dec'},String(octet(n,k)))));
  }
  return wrap;
}
function stat(label,val,cls){return h('div',{class:'stat'+(cls?' '+cls:'')},h('b',null,label),h('span',null,val));}

/* ================= quizzes ================= */
var QUIZ={
L0:[{q:'PC 192.168.20.37/24 mau kirim paket ke 192.168.21.80. Bagaimana paketnya dikirim?',o:['Langsung lewat switch','Lewat router (default gateway)','Tidak bisa dikirim sama sekali'],a:1,e:'Bagian network beda (192.168.20 vs 192.168.21), jadi beda subnet. Paket dikirim ke default gateway, yaitu router.'}],
L1:[{q:'11100000 dalam desimal adalah...',o:['192','224','240','112'],a:1,e:'128 + 64 + 32 = 224.'},
    {q:'Angka 248 dalam biner adalah...',o:['11111000','11110000','11111100','10001000'],a:0,e:'128 + 64 + 32 + 16 + 8 = 248, jadi 5 lampu pertama nyala: 11111000.'}],
L2:[{q:'/27 sama dengan subnet mask...',o:['255.255.255.192','255.255.255.224','255.255.255.240','255.255.255.248'],a:1,e:'27 = 24 + 3. Tiga bit nyala di oktet 4: 128 + 64 + 32 = 224.'},
    {q:'Berapa host valid di subnet /27?',o:['32','30','62','14'],a:1,e:'Bit host = 32 - 27 = 5. 2^5 = 32 alamat, dikurangi 2 = 30 host.'}],
L3:[{q:'Alamat dengan semua bit host bernilai 1 disebut...',o:['Network address','Broadcast address','Default gateway','Host pertama'],a:1,e:'Semua 1 di bagian host = broadcast. Semua 0 = network address.'},
    {q:'172.20.14.201/26. Mana range host valid yang benar?',o:['172.20.14.192 sampai 172.20.14.255','172.20.14.193 sampai 172.20.14.254','172.20.14.193 sampai 172.20.14.255','172.20.14.1 sampai 172.20.14.254'],a:1,e:'Block 64: network .192, broadcast .255, jadi host valid .193 sampai .254.'}],
L4:[{q:'10.40.7.93 255.255.255.240. Network address-nya?',o:['10.40.7.64','10.40.7.80','10.40.7.93','10.40.7.96'],a:1,e:'Block size 256 - 240 = 16. Kelipatan 16: 64, 80, 96. Angka 93 ada di antara 80 dan 96, jadi network 10.40.7.80.'},
    {q:'172.18.4.141/29. Broadcast-nya?',o:['172.18.4.143','172.18.4.144','172.18.4.142','172.18.4.136'],a:0,e:'/29 = 255.255.255.248, block 8. Network 136, network berikutnya 144, jadi broadcast 143.'}],
L5:[{q:'Class C /24 dibagi pakai /28. Hasilnya?',o:['8 subnet, 30 host','16 subnet, 14 host','16 subnet, 16 host','14 subnet, 16 host'],a:1,e:'Pinjam 4 bit: 2^4 = 16 subnet. Sisa 4 bit host: 2^4 - 2 = 14 host.'},
    {q:'Butuh link antar-router (2 host). Di ujian CCNA, kalau soal tidak menyebut /31, pakai prefix...',o:['/29','/30','/31','/32'],a:1,e:'Pakai /30 untuk 2 host, kecuali soal menyuruh /31.'}],
L6:[{q:'Langkah pertama VLSM adalah...',o:['Mulai dari segmen terkecil','Urutkan, lalu mulai dari segmen dengan host terbanyak','Pakai /24 untuk semua segmen','Alokasikan link antar-router dulu'],a:1,e:'Mulai dari yang terbesar supaya blok besar dapat posisi yang rapi (kelipatan ukurannya) dan nggak ada celah terbuang.'},
    {q:'Segmen butuh 7 host. Prefix terkecil yang muat?',o:['/29','/28','/30','/27'],a:1,e:'/29 cuma 6 host valid (8 - 2). /28 punya 14 host, jadi /28.'}],
L7:[{q:'172.25.141.9/22. Broadcast-nya?',o:['172.25.143.0','172.25.141.255','172.25.143.255','172.25.144.0'],a:2,e:'/22 motong di oktet 3, block 4: network 172.25.140.0, berikutnya 172.25.144.0, jadi broadcast 172.25.143.255.'},
    {q:'10.130.77.4/19. Network address-nya?',o:['10.130.64.0','10.130.77.0','10.130.96.0','10.130.0.0'],a:0,e:'/19 = 255.255.224.0, block 32 di oktet 3. Angka 77 ada di blok 64 sampai 95, jadi network 10.130.64.0.'}],
L8:[{q:'Mana yang IP private?',o:['172.32.1.1','192.169.1.1','172.20.5.1','11.0.0.1'],a:2,e:'172.16.0.0 sampai 172.31.255.255 adalah private. 172.20 masuk range itu.'},
    {q:'Interface loopback biasanya diberi prefix...',o:['/24','/30','/31','/32'],a:3,e:'Loopback cuma butuh 1 alamat, jadi /32.'}]
};
function buildQuiz(box){
  var id=box.getAttribute('data-quiz'), qs=QUIZ[id]; if(!qs) return;
  var head=h('h3',null,'Cek pemahaman',S.cleared[id]?h('span',{class:'cleared'},'Level selesai'):null);
  var form=h('form',{novalidate:true});
  qs.forEach(function(q,qi){
    var fs=h('fieldset',null,h('legend',null,(qi+1)+'. '+q.q));
    q.o.forEach(function(opt,oi){
      fs.append(h('label',{class:'opt'},h('input',{type:'radio',name:id+'q'+qi,value:String(oi)}),h('span',null,opt)));
    });
    fs.append(h('p',{class:'fb','aria-live':'polite'}));
    form.append(fs);
  });
  form.append(h('button',{class:'btn primary',type:'submit'},'Cek jawaban'));
  form.addEventListener('submit',function(ev){
    ev.preventDefault(); var allOk=true;
    qs.forEach(function(q,qi){
      var fs=form.querySelectorAll('fieldset')[qi], sel=form.querySelector('input[name="'+id+'q'+qi+'"]:checked'), fb=fs.querySelector('.fb');
      $$('.opt',fs).forEach(function(l){l.classList.remove('right','wrong');});
      if(!sel){allOk=false; fb.className='fb no'; fb.textContent='Pilih salah satu jawaban dulu.'; return;}
      var ok=+sel.value===q.a; if(!ok) allOk=false;
      sel.closest('.opt').classList.add(ok?'right':'wrong');
      fb.className='fb '+(ok?'ok':'no'); fb.textContent=(ok?'Benar. ':'Belum tepat. ')+(ok?q.e:'Coba lagi. Petunjuk: lihat lagi bagian di atas.');
    });
    if(allOk){clearLevel(id); if(!head.querySelector('.cleared')) head.append(h('span',{class:'cleared'},'Level selesai'));}
  });
  box.replaceChildren(head,form);
}

/* ================= Level 0: pairs ================= */
(function(){
  var pairs=[['192.168.20.37','192.168.20.80'],['192.168.20.37','192.168.21.80'],['10.1.1.5','10.1.1.200'],['10.1.1.5','10.1.2.5']];
  var box=$('#pairs');
  pairs.forEach(function(pr){
    var same=(parseIp(pr[0])&maskOf(24))===(parseIp(pr[1])&maskOf(24));
    var res=h('p',{class:'res','aria-live':'polite'});
    function ans(direct){
      var ok=direct===same; var a=pr[0].split('.').slice(0,3).join('.'), b=pr[1].split('.').slice(0,3).join('.');
      res.className='res fb '+(ok?'ok':'no');
      res.textContent=(ok?'Benar. ':'Belum tepat. ')+(same?('Network sama-sama '+a+', satu jalan. Kirim langsung lewat switch.'):('Network beda ('+a+' vs '+b+'). Harus lewat router (default gateway).'));
    }
    box.append(h('div',{class:'pair'},
      h('div',{class:'q'},pr[0]+'/24 kirim ke '+pr[1]),
      h('div',{class:'opts'},h('button',{class:'btn small',type:'button',onclick:function(){ans(true);}},'Langsung (switch)'),h('button',{class:'btn small',type:'button',onclick:function(){ans(false);}},'Lewat router')),
      res));
  });
})();

/* ================= Level 1: lamps ================= */
(function(){
  var VALS=[128,64,32,16,8,4,2,1], state=0, target=200, wins=0, box=$('#lamps'), btns=[];
  VALS.forEach(function(v){
    var b=h('button',{type:'button',class:'lamp','aria-pressed':'false','aria-label':'Bit bernilai '+v},h('span',{class:'v','aria-hidden':'true'},String(v)),h('span',{class:'b','aria-hidden':'true'},'0'));
    b.addEventListener('click',function(){state^=v; render(true);});
    btns.push(b); box.append(b);
  });
  function render(check){
    btns.forEach(function(b,i){var on=!!(state&VALS[i]); b.setAttribute('aria-pressed',String(on)); b.querySelector('.b').textContent=on?'1':'0';});
    $('#lampDec').textContent=state; $('#lampBin').textContent=state.toString(2).padStart(8,'0');
    var parts=VALS.filter(function(v){return state&v;});
    $('#lampSum').textContent=parts.length?(parts.join(' + ')+' = '+state):'Belum ada lampu yang nyala';
    if(check&&state===target){wins++; $('#lampProg').textContent=Math.min(wins,3)+'/3 berhasil'; addXp(10); toast(wins>=3?'Misi lampu tuntas! +10 XP':'Pas! '+target+' = '+state.toString(2).padStart(8,'0')+'. +10 XP'); setTimeout(newTarget,900);}
  }
  function newTarget(){var pool=[200,172,10,255,99,224,192,168,15,63,127,240,85,33,150,248,1,100,201,77].filter(function(x){return x!==target;}); target=pick(pool); $('#lampTarget').textContent=target;}
  $('#lampReset').addEventListener('click',function(){state=0; render(false);});
  $('#lampNew').addEventListener('click',newTarget);
  var lad=$('#ladder');
  [0,128,192,224,240,248,252,254,255].forEach(function(v,n){
    var bits=h('span',{class:'bits8','aria-hidden':'true'});
    for(var i=0;i<8;i++) bits.append(h('i',{class:i<n?'on':null}));
    var b=h('button',{type:'button','aria-label':n+' bit nyala sama dengan '+v},bits,h('span',{class:'pfx'},n+' bit nyala'),h('span',{class:'val'},String(v)));
    b.addEventListener('click',function(){state=v; render(false); $('#lamps').scrollIntoView({behavior:'smooth',block:'center'});});
    lad.append(b);
  });
  render(false);
})();

/* ================= Level 2: slider ================= */
(function(){
  var r=$('#pfxRange');
  function setP(p){
    p=Math.max(0,Math.min(32,p)); r.value=p; $('#pfxBig').textContent='/'+p;
    var i=info(0,p);
    $('#maskStrip').replaceChildren(strip(i.mask,p,{label:'Subnet mask /'+p+' = '+ipStr(i.mask)}));
    $('#maskStats').replaceChildren(
      stat('Subnet mask',ipStr(i.mask),'key'),
      stat('Bit network',p+' bit','net'),
      stat('Bit host',(32-p)+' bit','host'),
      stat('Jumlah alamat','2^'+(32-p)+' = '+fmt(i.total)),
      stat('Host valid',p<=30?('2^'+(32-p)+' - 2 = '+fmt(i.usable)):hostsText(i)),
      stat('Oktet terpotong',p===0?'tidak ada':('oktet '+(i.oi+1)+', block '+i.block)),
      stat('Wildcard (dipakai OSPF & ACL)',ipStr(i.wild)));
  }
  r.addEventListener('input',function(){setP(+r.value);});
  $('#pfxMinus').addEventListener('click',function(){setP(+r.value-1);});
  $('#pfxPlus').addEventListener('click',function(){setP(+r.value+1);});
  setP(24);
})();

/* ================= Level 3: AND steps ================= */
(function(){
  var list=$('#andSteps'), shown=0;
  function run(){
    var ip=parseIp($('#andIp').value), p=parsePrefix($('#andPfx').value), err=$('#andErr');
    $('#andIp').setAttribute('aria-invalid',ip==null?'true':'false');
    err.replaceChildren(); list.replaceChildren(); shown=0;
    if(ip==null){err.append(h('p',{class:'err'},'Format IP belum benar. Contoh: 172.20.14.201'));return;}
    if(p==null){err.append(h('p',{class:'err'},'Prefix harus angka 0 sampai 32.'));return;}
    var i=info(ip,p);
    var steps=[
      [h('b',null,'Tulis IP dalam biner. '),'Garis pemisah ada setelah bit ke-'+p+'.',h('div',{class:'row-lab'},'IP ',h('span',{class:'dec'},ipStr(ip))),strip(ip,p)],
      [h('b',null,'Tulis subnet mask di bawahnya. '),'Bit 1 = network, bit 0 = host.',h('div',{class:'row-lab'},'Mask ',h('span',{class:'dec'},ipStr(i.mask)+' (/'+p+')')),strip(i.mask,p)],
      [h('b',null,'Network address: semua bit host jadi 0. '),'Bit network disalin apa adanya dari IP (ini hasil operasi AND).',h('div',{class:'row-lab'},'Network ',h('span',{class:'dec'},ipStr(i.net))),strip(i.net,p,{hl:true})],
      [h('b',null,'Broadcast address: semua bit host jadi 1. '),'Bit network tetap sama.',h('div',{class:'row-lab'},'Broadcast ',h('span',{class:'dec'},ipStr(i.bc))),strip(i.bc,p,{hl:true})],
      [h('b',null,'Range host valid. '),
        p<=30?('Mulai dari network + 1 sampai broadcast - 1: '):(p===31?'/31 kasus khusus link point-to-point, dua alamatnya dipakai host: ':'/32 cuma satu alamat: '),
        h('span',{class:'mono'},p===32?ipStr(i.first):(ipStr(i.first)+' sampai '+ipStr(i.last))),
        h('div',{class:'stats'},stat('Network',ipStr(i.net),'net'),stat('Host pertama',ipStr(i.first)),stat('Host terakhir',ipStr(i.last)),stat('Broadcast',ipStr(i.bc),'host'),stat('Host valid',hostsText(i),'key'))]
    ];
    steps.forEach(function(s){list.append(h('li',{hidden:true},s));});
    next();
  }
  function next(){var li=list.children; if(shown>=li.length) return; $$('li',list).forEach(function(x){x.classList.remove('now');}); li[shown].hidden=false; li[shown].classList.add('now'); shown++; $('#andNext').disabled=shown>=li.length;}
  $('#andForm').addEventListener('submit',function(e){e.preventDefault(); run();});
  $('#andNext').addEventListener('click',next);
  $('#andAll').addEventListener('click',function(){while(shown<list.children.length) next();});
  run();
})();

/* ================= magic number widget (Level 4 & 7) ================= */
function ipOctets(n,oi){
  var w=h('span',{class:'mono'});
  for(var k=0;k<4;k++){ if(k) w.append('.'); var v=String(octet(n,k)); w.append(k===oi?h('b',{style:'background:var(--host-soft);color:var(--host-text);padding:0 4px;border-radius:4px;text-decoration:underline'},v):v); }
  return w;
}
function numberLine(v,B){
  var count=256/B, ci=Math.floor(v/B), wrap=h('div',{class:'nl','aria-hidden':'true'}), track=h('div',{class:'nl-track'});
  var from=0,to=count-1, windowed=count>32;
  if(windowed){from=Math.max(0,ci-5); to=Math.min(count-1,ci+5);}
  if(windowed&&from>0) track.append(h('div',{class:'seg gap'}));
  for(var k=from;k<=to;k++){
    var start=k*B, label=(!windowed&&count>16)?(k===ci?String(start):''):String(start);
    var seg=h('div',{class:'seg'+(k===ci?' cur':(k%2?' alt':''))},label);
    if(k===ci){ seg.append(h('span',{class:'pin',style:'left:'+(((v-start)+0.5)/B*100)+'%'},String(v))); }
    track.append(seg);
  }
  if(windowed&&to<count-1) track.append(h('div',{class:'seg gap'}));
  wrap.append(track,h('div',{class:'nl-cap'},h('span',null,String(from*B)),h('span',null,windowed?'(diperbesar di sekitar '+v+')':'oktet ini: 0 sampai 255'),h('span',null,String(to*B+B-1))));
  return wrap;
}
function makeMagic(box,presets,title){
  var inp=h('input',{class:'ip',type:'text',id:box.id+'In',value:presets[0],maxlength:'40',autocomplete:'off',spellcheck:'false','aria-describedby':box.id+'Hint'});
  var out=h('div',{'aria-live':'polite'});
  var form=h('form',{class:'ctrl'},h('label',{for:box.id+'In'},'IP + prefix'),inp,h('button',{class:'btn primary',type:'submit'},'Hitung'));
  var pre=h('div',{class:'presets'},h('span',{style:'font-weight:700;align-self:center'},'Contoh:'));
  presets.forEach(function(p){pre.append(h('button',{class:'btn small',type:'button',onclick:function(){inp.value=p; run();}},p));});
  function run(){
    var r=parseCidr(inp.value); inp.setAttribute('aria-invalid',r.err?'true':'false'); out.replaceChildren();
    if(r.err){out.append(h('p',{class:'err'},r.err));return;}
    var i=info(r.ip,r.p), oi=i.oi, v=octet(r.ip,oi), B=i.block, start=Math.floor(v/B)*B, nextS=start+B;
    if(r.p===0){out.append(h('p',{class:'empty'},'/0 artinya semua alamat IPv4 jadi satu network (0.0.0.0/0, rute default). Coba prefix lain.'));return;}
    var chips=h('div',{class:'mult','aria-label':'Kelipatan block size'});
    var s0=Math.max(0,start-2*B);
    for(var m=s0;m<=Math.min(256,nextS+B);m+=B){chips.append(h('span',{class:m===start?'cur':(m===nextS?'next':null)},String(m)));}
    var after=oi<3?h('p',null,'Oktet setelah oktet '+(oi+1)+': isi ',h('b',null,'0'),' untuk network, ',h('b',null,'255'),' untuk broadcast.'):null;
    var ol=h('ol',{class:'steps'},
      h('li',null,h('b',null,'Cari oktet yang terpotong. '),'Mask /'+r.p+' = ',h('span',{class:'mono'},ipStr(i.mask)),'. Oktet ke-'+(oi+1)+' nilainya '+i.mo+'. Di IP: ',ipOctets(r.ip,oi)),
      h('li',null,h('b',null,'Block size = 256 - '+i.mo+' = '+B+'. '),'Network address naik kelipatan '+B+' di oktet '+(oi+1)+'.'),
      h('li',null,h('b',null,'Cari kelipatan '+B+' terbesar yang ≤ '+v+'. '),'Ketemu '+start+'. Kelipatan berikutnya '+nextS+(nextS===256?' (sudah lewat 255, berarti ini blok terakhir di oktet itu).':'.'),chips,numberLine(v,B)),
      h('li',null,h('b',null,'Hitung hasilnya. '),'Broadcast = network berikutnya - 1.',after,
        h('div',{class:'stats'},stat('Network',ipStr(i.net)+'/'+r.p,'net'),stat('Network berikutnya',i.bc===0xFFFFFFFF?'-':ipStr(i.bc+1)),stat('Broadcast',ipStr(i.bc),'host'),stat('Host valid',r.p===32?ipStr(i.first):(ipStr(i.first)+' sampai '+ipStr(i.last)),'key'),stat('Jumlah host',hostsText(i)))));
    $$('li',ol).forEach(function(li){li.style.animationDelay='0s';});
    out.append(ol);
  }
  form.addEventListener('submit',function(e){e.preventDefault(); run();});
  box.replaceChildren(h('h3',null,title),h('p',{id:box.id+'Hint',class:'sum'},'Tulis seperti 10.40.7.93/28 atau 10.40.7.93 255.255.255.240.'),form,pre,out);
  run();
}
makeMagic($('#magic4'),['10.40.7.93/28','172.20.14.201/26','172.18.4.141/29','192.168.33.200/27'],'Coba sendiri (oktet 4)');
makeMagic($('#magic7'),['172.25.141.9/22','10.130.77.4/19','10.20.130.7/18','172.16.77.200/21'],'Coba sendiri (oktet 3 dan 2)');

/* ================= Level 5: split ================= */
(function(){
  var sel=$('#splitBase'), r=$('#splitRange');
  function base(){return parseCidr(sel.value);}
  function setup(){var b=base(); r.min=b.p; r.max=30; r.value=Math.min(30,b.p+2); render();}
  function render(){
    var b=base(), p=+r.value, n=p-b.p, cnt=Math.pow(2,n), size=Math.pow(2,32-p), bi=info(b.ip,p);
    $('#splitBig').textContent='/'+p;
    $('#splitStrip').replaceChildren(h('div',{class:'row-lab'},'Network jatah dengan garis baru ',h('span',{class:'dec'},ipStr(b.ip)+'/'+p)),strip(b.ip,p,{borrowFrom:b.p,label:'Bit yang dipinjam dari bit '+(b.p+1)+' sampai '+p}),
      h('div',{class:'legend'},h('span',null,h('i',{style:'background:var(--net)'}),'network asli (/'+b.p+')'),h('span',null,h('i',{style:'background:var(--line)'}),'bit yang dipinjam ('+n+')'),h('span',null,h('i',{style:'background:var(--host)'}),'sisa bit host ('+(32-p)+')')));
    var drawN=Math.min(cnt,128), bar=h('div',{class:'split'+(drawN>48?' many':''),'aria-hidden':'true'});
    for(var k=0;k<drawN;k++) bar.append(h('i'));
    var rows=[], idx=[];
    if(cnt<=6){for(var k2=0;k2<cnt;k2++) idx.push(k2);} else {idx=[0,1,2,3,-1,cnt-1];}
    idx.forEach(function(k){
      if(k<0){rows.push(h('tr',null,h('td',{colspan:'4',style:'text-align:center'},'... '+fmt(cnt-5)+' subnet lain ...')));return;}
      var net=b.ip+k*size, ii=info(net,p);
      rows.push(h('tr',null,h('td',null,String(k+1)),h('td',{class:'mono'},ipStr(ii.net)+'/'+p),h('td',{class:'mono'},p<=30?(ipStr(ii.first)+' sampai '+ipStr(ii.last)):'-'),h('td',{class:'mono'},ipStr(ii.bc))));
    });
    $('#splitOut').replaceChildren(
      h('div',{class:'stats'},stat('Bit dipinjam',p+' - '+b.p+' = '+n),stat('Jumlah subnet','2^'+n+' = '+fmt(cnt),'net'),stat('Host per subnet','2^'+(32-p)+' - 2 = '+fmt(size-2),'host'),stat('Mask baru',ipStr(maskOf(p)),'key'),stat('Block size','oktet '+(bi.oi+1)+', naik '+bi.block)),
      n===0?h('p',{class:'empty',style:'margin-top:12px'},'Garis belum digeser. Geser slider ke kanan untuk mulai membagi.'):h('div',null,bar,h('p',{class:'sum'},cnt>128?('Gambar diperkecil: cuma 128 kotak yang digambar, aslinya '+fmt(cnt)+' subnet.'):('Tiap kotak = 1 subnet, total '+cnt+'.'))),
      h('div',{class:'tbl-wrap'},h('table',null,h('thead',null,h('tr',null,h('th',{scope:'col'},'#'),h('th',{scope:'col'},'Network'),h('th',{scope:'col'},'Host valid'),h('th',{scope:'col'},'Broadcast'))),h('tbody',null,rows))));
  }
  sel.addEventListener('change',setup); r.addEventListener('input',render); setup();

  function needSub(){
    var x=parseInt($('#needSub').value,10), bp=+$('#needSubBase').value, o=$('#needSubOut');
    if(!(x>=1)){o.replaceChildren(h('p',{class:'err'},'Isi jumlah subnet minimal 1.'));return;}
    var n=Math.ceil(Math.log2(x)); if(Math.pow(2,n)<x) n++; var p=bp+n;
    if(p>30){o.replaceChildren(h('p',{class:'err'},'Nggak muat: dari /'+bp+' paling banyak 2^'+(30-bp)+' = '+fmt(Math.pow(2,30-bp))+' subnet (sampai /30).'));return;}
    o.replaceChildren(
      h('p',null,n===0?'1 subnet nggak perlu pinjam bit.':['2^'+(n-1)+' = '+Math.pow(2,n-1)+' (kurang), 2^'+n+' = '+fmt(Math.pow(2,n))+' (cukup). Jadi pinjam ',h('b',null,n+' bit'),'.']),
      h('p',null,'Prefix baru: /'+bp+' + '+n+' = ',h('b',{class:'mono'},'/'+p),' (',h('span',{class:'mono'},ipStr(maskOf(p))),'). Host per subnet: 2^'+(32-p)+' - 2 = '+fmt(Math.pow(2,32-p)-2)+'.'));
  }
  function needHost(){
    var y=parseInt($('#needHost').value,10), o=$('#needHostOut');
    if(!(y>=1)){o.replaceChildren(h('p',{class:'err'},'Isi jumlah host minimal 1.'));return;}
    var hb=2; while(Math.pow(2,hb)-2<y) hb++;
    if(hb>31){o.replaceChildren(h('p',{class:'err'},'Terlalu besar untuk IPv4.'));return;}
    var p=32-hb, prev=Math.pow(2,hb-1)-2;
    o.replaceChildren(
      h('p',null,y+' host + 2 (network & broadcast) = '+(y+2)+' alamat. Butuh 2^'+hb+' = '+fmt(Math.pow(2,hb))+' alamat, jadi ',h('b',null,hb+' bit host'),'.'),
      h('p',null,'Prefix: 32 - '+hb+' = ',h('b',{class:'mono'},'/'+p),' (',h('span',{class:'mono'},ipStr(maskOf(p))),'), muat '+fmt(Math.pow(2,hb)-2)+' host.'),
      hb>2&&prev>=1?h('p',{class:'sum'},'Kenapa nggak /'+(p+1)+'? Karena /'+(p+1)+' cuma muat '+fmt(prev)+' host.'):null);
  }
  ['input','change'].forEach(function(ev){$('#needSub').addEventListener(ev,needSub);$('#needSubBase').addEventListener(ev,needSub);$('#needHost').addEventListener(ev,needHost);});
  needSub(); needHost();
})();

/* ================= Level 6: VLSM ================= */
(function(){
  var PRESET=[{name:'Staf Jakarta',hosts:50},{name:'Staf Bandung',hosts:25},{name:'Server Jakarta',hosts:15},{name:'Printer Bandung',hosts:5},{name:'Link Jakarta - Bandung',hosts:2}];
  var rows=PRESET.map(function(x){return {name:x.name,hosts:x.hosts};}), step=0, plan=null, newIds={};
  function compute(){
    var b=parseCidr($('#vBase').value);
    if(b.err) return {err:b.err};
    var bi=info(b.ip,b.p);
    if(b.ip!==bi.net) return {err:'Network jatah harus network address, misalnya '+ipStr(bi.net)+'/'+b.p+'.'};
    if(!rows.length) return {empty:true,base:bi};
    for(var k=0;k<rows.length;k++){ if(!(rows[k].hosts>=1)) return {err:'Jumlah host untuk "'+(rows[k].name||'segmen '+(k+1))+'" harus angka 1 atau lebih.',base:bi}; }
    var sorted=rows.map(function(r,i){return {name:r.name||('Segmen '+(i+1)),hosts:r.hosts,i:i};}).sort(function(a,c){return c.hosts-a.hosts||a.i-c.i;});
    var ptr=bi.net, out=[], fail=null;
    for(var j=0;j<sorted.length;j++){
      var r=sorted[j], hb=2; while(Math.pow(2,hb)-2<r.hosts) hb++;
      var size=Math.pow(2,hb), p=32-hb;
      if(p<b.p){fail={idx:j,msg:r.name+' butuh '+r.hosts+' host (/'+p+'), lebih besar dari seluruh jatah /'+b.p+'.'};break;}
      var aligned=Math.ceil(ptr/size)*size;
      if(aligned+size-1>bi.bc){fail={idx:j,msg:'Alamat habis. '+r.name+' butuh blok '+size+' alamat (/'+p+'), tapi sisa jatah nggak cukup.'};break;}
      var ii=info(aligned,p);
      out.push({name:r.name,hosts:r.hosts,hb:hb,size:size,p:p,net:aligned,bc:ii.bc,first:ii.first,last:ii.last,skip:aligned-ptr,ptr:ptr});
      ptr=aligned+size;
    }
    return {base:bi,bp:b.p,sorted:sorted,alloc:out,fail:fail};
  }
  function renderList(){
    var ul=$('#vList'); ul.replaceChildren();
    if(!rows.length){ul.append(h('li',{class:'empty',style:'display:block'},'Belum ada segmen. Tambahkan segmen di bawah.'));}
    rows.forEach(function(r,i){
      var nm=h('input',{type:'text',value:r.name,maxlength:'40','aria-label':'Nama segmen '+(i+1)});
      var hs=h('input',{type:'number',min:'1',value:String(r.hosts),'aria-label':'Jumlah host '+(r.name||'segmen '+(i+1))});
      nm.addEventListener('input',function(){r.name=nm.value; reset();});
      hs.addEventListener('input',function(){r.hosts=parseInt(hs.value,10); reset();});
      var del=h('button',{class:'btn small icon-btn',type:'button','aria-label':'Hapus segmen '+(r.name||(i+1))},'×');
      del.addEventListener('click',function(){rows.splice(i,1); renderList(); reset();});
      ul.append(h('li',null,nm,hs,del));
    });
  }
  function reset(){step=0; plan=compute(); render();}
  function render(){
    var err=$('#vErr'), sb=$('#vStep'), bar=$('#vBar'), cap=$('#vCap'), tb=$('#vTable');
    err.replaceChildren(); bar.replaceChildren(); tb.replaceChildren(); cap.replaceChildren();
    $('#vNext').disabled=true; $('#vAll').disabled=true;
    if(plan.err){err.append(h('p',{class:'err'},plan.err)); sb.textContent='Perbaiki dulu isian di atas.'; return;}
    var bi=plan.base;
    cap.append(h('span',null,ipStr(bi.net)),h('span',null,fmt(bi.total)+' alamat'),h('span',null,ipStr(bi.bc)));
    if(plan.empty){sb.textContent='Tambahkan minimal satu segmen untuk mulai.'; return;}
    var total=plan.alloc.length+(plan.fail?1:0);
    $('#vNext').disabled=step>=total; $('#vAll').disabled=step>=total;
    if(step===0){
      sb.replaceChildren(h('b',null,'Siap. '),'Urutan setelah disortir dari host terbanyak: ',plan.sorted.map(function(r){return r.name+' ('+r.hosts+')';}).join(', ')+'. Klik "Langkah berikutnya".');
    } else if(plan.fail&&step>plan.alloc.length){
      sb.replaceChildren(h('b',{style:'color:var(--bad)'},'Gagal: '),plan.fail.msg+' Coba kurangi host, hapus segmen, atau pakai jatah yang lebih besar.');
    } else {
      var a=plan.alloc[step-1], halfHosts=Math.pow(2,a.hb-1)-2;
      var parts=[h('b',null,'Langkah '+step+': '),a.name+' butuh '+a.hosts+' host. '+a.hosts+' + 2 = '+(a.hosts+2)+' alamat, muat di 2^'+a.hb+' = '+a.size+'. Jadi '+a.hb+' bit host, ',h('b',{class:'mono'},'/'+a.p),' ('+ipStr(maskOf(a.p))+'). '];
      if(a.hb>2&&a.hosts>halfHosts&&a.hosts<=halfHosts+2) parts.push(h('span',{style:'color:var(--line);font-weight:700'},'Hati-hati: /'+(a.p+1)+' punya '+(halfHosts+2)+' alamat tapi cuma '+halfHosts+' host valid. '));
      parts.push('Alamat kosong pertama '+ipStr(a.ptr)+(a.skip?(', dimajukan ke '+ipStr(a.net)+' supaya kelipatan '+a.size+'. '):', sudah kelipatan '+a.size+'. '));
      parts.push('Network ',h('b',{class:'mono'},ipStr(a.net)+'/'+a.p),', broadcast '+ipStr(a.bc)+'.');
      if(step===plan.alloc.length&&!plan.fail){var used=plan.alloc.reduce(function(s,x){return s+x.size;},0); parts.push(h('br'),h('b',{style:'color:var(--net-text)'},'Selesai! '),'Terpakai '+fmt(used)+' dari '+fmt(bi.total)+' alamat. Sisa '+fmt(bi.total-used)+' alamat kosong untuk pertumbuhan.');}
      sb.replaceChildren.apply(sb,parts);
    }
    var shownA=plan.alloc.slice(0,Math.min(step,plan.alloc.length));
    shownA.forEach(function(a,k){
      var left=(a.net-bi.net)/bi.total*100, w=a.size/bi.total*100, isNew=k===step-1;
      var blk=h('div',{class:'blk c'+(k%4)+(isNew?' new':''),style:'left:'+left+'%;width:'+w+'%',title:a.name+' '+ipStr(a.net)+'/'+a.p});
      if(w>=7) blk.append(h('span',null,a.name),h('small',null,'/'+a.p+' .'+octet(a.net,3)));
      else if(w>=2.5) blk.append(h('small',null,'/'+a.p));
      bar.append(blk);
    });
    if(shownA.length){
      var trs=shownA.map(function(a,k){return h('tr',{class:k===step-1?'hl':null},h('td',null,a.name),h('td',null,String(a.hosts)),h('td',{class:'mono'},'/'+a.p+' ('+ipStr(maskOf(a.p))+')'),h('td',{class:'mono'},ipStr(a.net)),h('td',{class:'mono'},ipStr(a.first)+' sampai '+ipStr(a.last)),h('td',{class:'mono'},ipStr(a.bc)),h('td',{class:'mono'},ipStr(a.first)),h('td',null,String(a.size-2-a.hosts)));});
      tb.append(h('div',{class:'tbl-wrap'},h('table',null,h('caption',{class:'sr'},'Hasil alokasi VLSM'),h('thead',null,h('tr',null,['Segmen','Host butuh','Prefix (mask)','Network','Host valid','Broadcast','Gateway (host pertama)','Sisa host'].map(function(t){return h('th',{scope:'col'},t);}))),h('tbody',null,trs))));
      tb.append(h('p',{class:'sum'},'Di contoh ini gateway = alamat host pertama di tiap subnet, konvensi yang umum dipakai.'));
    }
  }
  $('#vNext').addEventListener('click',function(){step++; render();});
  $('#vAll').addEventListener('click',function(){step=plan.alloc.length+(plan.fail?1:0); render();});
  $('#vReset').addEventListener('click',reset);
  $('#vPreset').addEventListener('click',function(){rows=PRESET.map(function(x){return {name:x.name,hosts:x.hosts};}); $('#vBase').value='192.168.100.0/24'; renderList(); reset();});
  $('#vBase').addEventListener('input',reset);
  $('#vAdd').addEventListener('submit',function(e){e.preventDefault(); var n=$('#vNewName').value.trim()||('Segmen '+(rows.length+1)), c=parseInt($('#vNewHosts').value,10);
    if(!(c>=1)){toast('Isi jumlah host minimal 1.');return;} if(rows.length>=30){toast('Maksimal 30 segmen.');return;} rows.push({name:n.slice(0,40),hosts:c}); $('#vNewName').value=''; renderList(); reset();});
  renderList(); reset();
})();

/* ================= Level 8: private checker ================= */
(function(){
  function check(){
    var ip=parseIp($('#privIp').value), o=$('#privOut'); $('#privIp').setAttribute('aria-invalid',ip==null?'true':'false');
    if(ip==null){o.replaceChildren(h('p',{class:'err'},'Format IP belum benar. Contoh: 172.20.5.1'));return;}
    var a=ip>>>24, b=(ip>>>16)&255, r=null;
    if(a===10) r='10.0.0.0/8'; else if(a===172&&b>=16&&b<=31) r='172.16.0.0/12 (172.16 sampai 172.31)'; else if(a===192&&b===168) r='192.168.0.0/16';
    var msg;
    if(r) msg=h('p',{class:'fb ok'},ipStr(ip)+' = PRIVATE, masuk range '+r+'.');
    else if(a===127) msg=h('p',{class:'fb no'},ipStr(ip)+' = alamat loopback (127.0.0.0/8), bukan range private RFC 1918.');
    else {var why=(a===172)?' Range private 172 cuma 172.16 sampai 172.31, dan oktet kedua di sini '+b+'.':((a===192)?' Range private 192 cuma 192.168.x.x.':''); msg=h('p',{class:'fb no'},ipStr(ip)+' = PUBLIK (bukan RFC 1918).'+why);}
    o.replaceChildren(msg);
  }
  $('#privForm').addEventListener('submit',function(e){e.preventDefault(); check();});
  check();
})();

/* ================= Level 9: arena ================= */
(function(){
  var A={total:0,ok:0,streak:0,q:null,t0:0,done:false,timer:null};
  function randIp(){var a=pick([10,172,192,ri(1,223)]); if(a===127) a=126; var b=a===172?ri(16,31):(a===192?168:ri(0,255)); return a*16777216+b*65536+ri(0,255)*256+ri(0,255);}
  function magicExplain(i){
    var oi=i.oi, v=octet(i.ip,oi), start=Math.floor(v/i.block)*i.block;
    return h('ol',null,
      h('li',null,'/'+i.p+' = '+ipStr(i.mask)+'. Oktet yang terpotong: oktet '+(oi+1)+' (nilai '+i.mo+').'),
      h('li',null,'Block size = 256 - '+i.mo+' = '+i.block+'.'),
      h('li',null,'Angka IP di oktet '+(oi+1)+' = '+v+'. Kelipatan '+i.block+' terbesar yang ≤ '+v+' adalah '+start+', berikutnya '+(start+i.block)+'.'),
      h('li',null,'Network '+ipStr(i.net)+', broadcast '+ipStr(i.bc)+(oi<3?' (oktet setelahnya 0 dan 255)':'')+'. Host valid '+ipStr(i.first)+' sampai '+ipStr(i.last)+'.'));
  }
  var GEN={
    r4:function(){return rangeQ(ri(25,30));},
    r3:function(){return rangeQ(ri(17,23));},
    hp:function(){
      var y=pick([2,5,7,12,14,20,28,30,31,50,60,62,63,100,120,126,127,200,250,254,255,500,1000,2000]), hb=2; while(Math.pow(2,hb)-2<y) hb++; var p=32-hb;
      return {text:[h('span',null,'Satu subnet harus muat '),h('b',null,y+' host'),h('span',null,'. Prefix terkecil (paling hemat) yang muat berapa? (boleh tulis /'+'xx atau mask)')],
        fields:[{k:'p',l:'Prefix atau mask'}],
        check:function(v){var q=readPrefix(v.p); return {p:q===p};},
        explain:function(){return h('ol',null,h('li',null,y+' + 2 = '+(y+2)+' alamat.'),h('li',null,'2^'+(hb-1)+' = '+Math.pow(2,hb-1)+' belum cukup, 2^'+hb+' = '+Math.pow(2,hb)+' cukup, jadi '+hb+' bit host.'),h('li',null,'Prefix 32 - '+hb+' = /'+p+' ('+ipStr(maskOf(p))+'), muat '+fmt(Math.pow(2,hb)-2)+' host.'));}};
    },
    sp:function(){
      var bp=pick([8,16,24]), base=bp===8?'10.0.0.0':(bp===16?'172.16.0.0':'192.168.1.0'), x=ri(2,bp===24?60:500), n=0; while(Math.pow(2,n)<x) n++; var p=bp+n;
      return {text:[h('span',null,'Network '),h('span',{class:'mono'},base+'/'+bp),h('span',null,' harus dibagi jadi minimal '),h('b',null,x+' subnet'),h('span',null,' yang sama besar. Prefix baru berapa?')],
        fields:[{k:'p',l:'Prefix atau mask'}],
        check:function(v){return {p:readPrefix(v.p)===p};},
        explain:function(){return h('ol',null,h('li',null,'2^'+(n-1)+' = '+Math.pow(2,n-1)+' kurang dari '+x+', 2^'+n+' = '+Math.pow(2,n)+' cukup. Pinjam '+n+' bit.'),h('li',null,'Prefix /'+bp+' + '+n+' = /'+p+' ('+ipStr(maskOf(p))+').'),h('li',null,'Host per subnet 2^'+(32-p)+' - 2 = '+fmt(Math.pow(2,32-p)-2)+'.'));}};
    },
    mk:function(){
      var p=ri(8,30), m=ipStr(maskOf(p));
      if(Math.random()<.5) return {text:[h('span',null,'Prefix '),h('span',{class:'mono'},'/'+p),h('span',null,' kalau ditulis sebagai subnet mask?')],fields:[{k:'m',l:'Subnet mask'}],check:function(v){var q=parseIp(v.m); return {m:q===maskOf(p)};},explain:function(){return h('p',null,'/'+p+': '+Math.floor(p/8)+' oktet penuh (255)'+(p%8?(', lalu '+(p%8)+' bit nyala di oktet berikutnya = '+octet(maskOf(p),Math.floor(p/8))):'')+'. Hasil: '+m+'.');}};
      return {text:[h('span',null,'Subnet mask '),h('span',{class:'mono'},m),h('span',null,' itu prefix berapa?')],fields:[{k:'p',l:'Prefix (contoh /24)'}],check:function(v){return {p:parsePrefix(v.p)===p};},explain:function(){return h('p',null,'Hitung bit 1: tiap 255 = 8 bit'+(p%8?(', dan '+octet(maskOf(p),Math.floor(p/8))+' = '+(p%8)+' bit'):'')+'. Total /'+p+'.');}};
    },
    ss:function(){
      var p=ri(20,29), ia=info(randIp(),p), a=ia.first+ri(0,Math.max(0,ia.usable-1)), same=Math.random()<.5, size=ia.total, b;
      if(same) b=ia.net+1+ri(0,Math.max(0,ia.usable-1)); else b=(Math.random()<.5&&ia.net>=size)?ia.net-size+1+ri(0,size-3):ia.bc+2+ri(0,size-3);
      b=b>>>0; var ib=info(b,p), truth=ia.net===ib.net;
      return {text:[h('span',{class:'mono'},ipStr(a)+'/'+p),h('span',null,' dan '),h('span',{class:'mono'},ipStr(b)+'/'+p),h('span',null,'. Satu subnet atau beda?')],
        choice:[{v:true,l:'Satu subnet'},{v:false,l:'Beda subnet'}],
        check:function(v){return {c:v.c===truth};},
        explain:function(){return h('ol',null,h('li',null,'Block size '+ia.block+' di oktet '+(ia.oi+1)+'.'),h('li',null,ipStr(a)+' ada di network '+ipStr(ia.net)+'.'),h('li',null,ipStr(b)+' ada di network '+ipStr(ib.net)+'.'),h('li',null,truth?'Network sama, jadi satu subnet.':'Network beda, jadi beda subnet (harus lewat router).'));}};
    }
  };
  function rangeQ(p){
    var ip, i, guard=0; do{ip=randIp(); i=info(ip,p); guard++;}while((ip===i.net||ip===i.bc)&&guard<20);
    return {text:[h('span',null,'Untuk IP '),h('span',{class:'mono'},ipStr(ip)+'/'+p),h('span',null,', tentukan network, broadcast, host pertama, dan host terakhir.')],
      fields:[{k:'net',l:'Network address'},{k:'bc',l:'Broadcast address'},{k:'first',l:'Host pertama'},{k:'last',l:'Host terakhir'}],
      check:function(v){return {net:parseIp(v.net)===i.net,bc:parseIp(v.bc)===i.bc,first:parseIp(v.first)===i.first,last:parseIp(v.last)===i.last};},
      explain:function(){return magicExplain(i);}};
  }
  function newQ(){
    var mode=$('#aMode').value, key=mode==='mix'?pick(['r4','r4','r3','r3','hp','sp','mk','ss']):mode;
    A.q=GEN[key](); A.done=false; A.t0=Date.now(); render();
  }
  function render(){
    var box=$('#aBox'), q=A.q, form=h('form',{novalidate:true});
    box.replaceChildren(h('p',{class:'qtext',id:'aQ'},q.text));
    if(q.choice){
      var c=h('div',{class:'ctrl',role:'group','aria-labelledby':'aQ'});
      q.choice.forEach(function(ch){c.append(h('button',{class:'btn',type:'button',onclick:function(){if(!A.done) grade({c:ch.v});}},ch.l));});
      box.append(c);
    } else {
      var g=h('div',{class:'answers'});
      q.fields.forEach(function(f){g.append(h('label',null,f.l,h('input',{type:'text',name:f.k,maxlength:'40',autocomplete:'off',spellcheck:'false',inputmode:'decimal'})));});
      form.append(g,h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'submit'},'Cek jawaban'),h('button',{class:'btn small',type:'button',onclick:function(){if(!A.done) grade(null);}},'Nyerah, lihat pembahasan')));
      form.addEventListener('submit',function(e){e.preventDefault(); if(A.done) return; var v={}; q.fields.forEach(function(f){v[f.k]=form.elements[f.k].value;}); grade(v,form);});
      box.append(form);
      var first=form.querySelector('input'); if(first&&!$('#L9').hidden) first.focus({preventScroll:true});
    }
  }
  function grade(v,form){
    var q=A.q, res=v?q.check(v):null, ok=!!res&&Object.keys(res).every(function(k){return res[k];});
    A.done=true; A.total++; var secs=Math.round((Date.now()-A.t0)/1000);
    if(ok){A.ok++; A.streak++; addXp(10); S.arena=(S.arena||0)+1; save(); if(S.arena>=5) clearLevel('L9');} else A.streak=0;
    if(form&&res){Object.keys(res).forEach(function(k){var e=form.elements[k]; if(e){e.classList.add(res[k]?'ok':'no'); e.setAttribute('aria-invalid',res[k]?'false':'true');}});}
    $('#aScore').textContent='Benar '+A.ok+'/'+A.total; $('#aStreak').textContent='Beruntun '+A.streak; $('#aTime').textContent=secs+' dtk';
    var box=$('#aBox');
    box.append(h('div',{class:'explain','aria-live':'polite'},
      h('p',{class:'fb '+(ok?'ok':'no'),style:'margin-top:0'},ok?('Benar! +10 XP. Waktu '+secs+' detik.'):(v?(q.choice?'Belum tepat. Ini pembahasannya:':'Belum tepat. Kolom merah yang salah. Ini pembahasannya:'):'Pembahasan:')),
      q.explain(),
      h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',id:'aNext',onclick:newQ},'Soal berikutnya'))));
    $('#aNext').focus({preventScroll:false});
  }
  setInterval(function(){ if(A.q&&!A.done&&!$('#L9').hidden) $('#aTime').textContent=Math.round((Date.now()-A.t0)/1000)+' dtk'; },1000);
  $('#aMode').addEventListener('change',newQ);
  newQ();
})();

/* ================= cheat sheet ================= */
(function(){
  var tb=$('#cheatBody');
  for(var p=8;p<=32;p++){var i=info(0,p); tb.append(h('tr',{class:p===24||p===30?'hl':null},h('td',{class:'mono'},'/'+p),h('td',{class:'mono'},ipStr(i.mask)),h('td',{class:'mono'},i.block+' (oktet '+(i.oi+1)+')'),h('td',{class:'mono'},fmt(i.total)),h('td',{class:'mono'},p<=30?fmt(i.usable):(p===31?'2 (p2p)':'1'))));}
  var d=$('#cheat');
  $('#openCheat').addEventListener('click',function(){ if(d.showModal) d.showModal(); else d.setAttribute('open',''); });
  $('#closeCheat').addEventListener('click',function(){ if(d.close) d.close(); else d.removeAttribute('open'); });
  d.addEventListener('click',function(e){ if(e.target===d && d.close) d.close(); });
})();

/* ================= init ================= */
$$('.quiz').forEach(buildQuiz);
applyTheme(); renderXp();
if(/^https?:$/.test(location.protocol)) $('#homeLink').hidden=false;
show((location.hash||'').slice(1)||S.last||'L0',false);
})();
