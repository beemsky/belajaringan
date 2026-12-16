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
var KEY='consoleQuest.v1', S=cleanState(null);
try{var raw=localStorage.getItem(KEY); if(raw&&raw.length<10000) S=cleanState(JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
var LEVELS=[{id:'L0',t:'Metode troubleshooting'},{id:'L1',t:'Kasus DNS kantor'},{id:'L2',t:'Konfigurasi dasar'},{id:'L3',t:'Speed dan duplex'},{id:'L4',t:'CDP dan LLDP'},{id:'L5',t:'Status interface'},{id:'L6',t:'Proses boot'},{id:'L7',t:'Password recovery'},{id:'L8',t:'Backup & upgrade (boss)'},{id:'L9',t:'Arena latihan'}];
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

/* replaceChildren mencetak teks "null" kalau diberi null, jadi anak yang kosong dibuang dulu. */
function put(el){var k=[].slice.call(arguments,1).filter(function(x){return x!=null&&x!==false;}); el.replaceChildren.apply(el,k);}

/* ================= quizzes ================= */
var QUIZ={
L0:[{q:'Seorang pengguna melapor printer lantai 3 tidak bisa dipakai. Menurut metode Cisco, yang pertama dilakukan adalah...',o:['Me-reload switch lantai 3','Memperjelas masalahnya: apa yang gagal, sejak kapan, dan siapa saja yang kena','Mengganti kabel printer','Membandingkan konfigurasi dengan printer lain'],a:1,e:'Langkah 1 adalah mendefinisikan masalah. Tanpa itu, perbaikan apa pun cuma tebakan.'},
    {q:'Ping dari PC ke server berhasil, tapi aplikasi web di server itu tidak bisa dibuka. Pendekatan yang paling efisien...',o:['Bottom up dari kabel PC','Divide and conquer: Layer 3 sudah terbukti jalan, jadi cari ke layer di atasnya','Mengganti switch','Top down dimulai dari Layer 1'],a:1,e:'Ping yang berhasil membuktikan Layer 1 sampai 3 jalan, jadi yang tersisa Layer 4 ke atas.'}],
L1:[{q:'Ping dari router menghasilkan U.U.U. Artinya...',o:['Semua ping berhasil','Ada router di jalur yang membalas bahwa tujuan tidak bisa dicapai','Ping pertama gagal karena ARP','Tujuan mati tanpa ada yang membalas'],a:1,e:'U adalah pesan ICMP unreachable dari router yang tidak punya jalan ke tujuan.'},
    {q:'telnet 10.88.8.53 53 menghasilkan "Connection refused". Kesimpulannya...',o:['Host tidak terjangkau','Host terjangkau, tapi tidak ada layanan yang menerima koneksi TCP di port 53','DNS berjalan normal','Kabel server putus'],a:1,e:'Penolakan itu dikirim oleh host-nya sendiri, jadi jalurnya hidup. Yang tidak ada adalah layanannya.'}],
L2:[{q:'SW1 bisa ping gateway 10.20.30.1, tapi tidak bisa ping alamat di subnet lain. Yang kemungkinan terlupa adalah...',o:['no shutdown di Vlan1','ip default-gateway di SW1','ip address di Fa0/1','hostname SW1'],a:1,e:'Tanpa default gateway, switch tidak tahu ke mana mengirim paket untuk subnet lain.'},
    {q:'Di switch Layer 2, IP address untuk mengelola switch dipasang di...',o:['Port FastEthernet0/1','Interface Vlan1 (SVI)','Port console','Mode global configuration'],a:1,e:'Port switch adalah port Layer 2. IP manajemen dipasang di switched virtual interface VLAN 1.'}],
L3:[{q:'Fa0/1 di SW1 di-set speed 100 dan duplex full, sedangkan port R2 dibiarkan auto. Apa yang terjadi?',o:['Keduanya 100 Mbps full duplex','R2 memakai 100 Mbps tapi memilih half duplex, jadi terjadi duplex mismatch','Link langsung down','R2 turun ke 10 Mbps'],a:1,e:'Sisi auto bisa membaca kecepatan, tapi tidak bisa membaca duplex. Pada 100 Mbps dia jatuh ke half.'},
    {q:'Gejala duplex mismatch di perangkat sungguhan biasanya...',o:['Link mati total','Link tetap up, tapi lambat, dengan late collision di sisi half dan CRC di sisi full','Interface berstatus administratively down','Tidak ada gejala sama sekali'],a:1,e:'Itulah kenapa duplex mismatch sering lolos dari pengecekan cepat: lampunya tetap hijau.'}],
L4:[{q:'Server Linux tersambung ke SW-INTI tapi tidak muncul di show cdp neighbors. Kenapa?',o:['Kabelnya putus','CDP adalah protokol milik Cisco. Untuk melihat server itu, pakai LLDP','Server belum punya IP','CDP hanya jalan di router'],a:1,e:'LLDP adalah standar terbuka yang bisa dijalankan server Linux, misalnya dengan lldpd.'},
    {q:'Supaya SW-INTI berhenti mengirim informasi CDP ke router di Fa0/1 saja, perintahnya...',o:['no cdp run di global configuration','no cdp enable di interface Fa0/1','shutdown di Fa0/1','no lldp transmit'],a:1,e:'no cdp run mematikan CDP di semua port. no cdp enable hanya di satu interface.'}],
L5:[{q:'show ip interface brief menunjukkan Fa0/3 berstatus down/down. Yang paling dulu dicek adalah...',o:['Konfigurasi VLAN','Kabel di kedua ujung dan apakah perangkat di seberang menyala','Perintah no shutdown','Default gateway'],a:1,e:'down/down adalah masalah Layer 1. Kalau administratively down, baru no shutdown.'},
    {q:'Counter late collision yang naik terus di port half duplex paling mungkin disebabkan...',o:['Kabel terlalu pendek','Duplex mismatch','Switch kehabisan memori','VLAN salah'],a:1,e:'Sisi full duplex mengirim tanpa menunggu, sehingga sisi half duplex mendeteksi tabrakan terlambat.'}],
L6:[{q:'Router boot dan tidak menemukan image IOS di Flash. Ia akan...',o:['Masuk setup dialog','Masuk ROMMON','Boot dengan konfigurasi kosong','Mati'],a:1,e:'Tanpa IOS tidak ada yang bisa dijalankan, jadi router berhenti di ROM Monitor.'},
    {q:'show version menampilkan "Configuration register is 0x2102 (will be 0x2142 at next reload)". Artinya...',o:['Router sekarang mengabaikan startup-config','Sekarang normal, tapi pada boot berikutnya startup-config akan diabaikan','Router akan masuk ROMMON','Konfigurasi sudah terhapus'],a:1,e:'Register baru berlaku saat reload.'}],
L7:[{q:'Setelah boot dengan 0x2142, kamu langsung menjalankan copy running-config startup-config. Akibatnya...',o:['Password lama terhapus, konfigurasi lain aman','Startup-config lama tertimpa konfigurasi kosong','Tidak ada perubahan','Router masuk ROMMON'],a:1,e:'Running-config saat itu kosong. Salin startup ke running dulu, baru simpan.'},
    {q:'Setelah copy startup-config running-config, semua interface berstatus administratively down. Kenapa?',o:['Kabel tercabut saat reload','no shutdown tidak pernah tertulis di konfigurasi, jadi status default shutdown tetap berlaku','Config register masih 0x2142','IP address hilang'],a:1,e:'Menyalin ke running-config itu menggabungkan, dan baris yang tidak ada tidak mengubah apa pun.'}],
L8:[{q:'Image baru sudah tersalin ke Flash, tapi image lama juga masih ada. Supaya router memakai image baru saat boot...',o:['Cukup reload','boot system flash:nama-image-baru lalu simpan konfigurasinya','copy tftp: running-config','config-register 0x2142'],a:1,e:'Tanpa boot system, router memakai image pertama yang ditemukan di Flash.'},
    {q:'Semua image di Flash terhapus dan router masuk ROMMON. Cara mengambil image dari TFTP adalah...',o:['copy tftp: flash:','Mengisi variabel IP_ADDRESS, IP_SUBNET_MASK, DEFAULT_GATEWAY, TFTP_SERVER, TFTP_FILE lalu tftpdnld','confreg 0x2142','reload'],a:1,e:'Di ROMMON tidak ada perintah IOS. tftpdnld membaca variabel itu, dan namanya harus huruf besar.'}]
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




/* Game mencocokkan: dipakai di beberapa level. */
function matchGame(boxSel,btnSel,M,OPT,aria){
  var box=$(boxSel), rows=[];
  shuffle(M.slice()).forEach(function(m){var sel=h('select',{'aria-label':aria+m[0]},h('option',{value:''},'Pilih'),Object.keys(OPT).map(function(k){return h('option',{value:k},OPT[k]);}));
    var why=h('p',{class:'why'}), row=h('div',{class:'row'},h('span',{style:'font-weight:700'},m[0]),sel,why); rows.push([row,sel,why,m]); box.append(row);});
  $(btnSel).addEventListener('click',function(){var ok=0; rows.forEach(function(r){var g=r[1].value===r[3][1]; r[0].classList.remove('ok','no'); r[0].classList.add(g?'ok':'no'); r[2].textContent=g?r[3][2]:(r[1].value?'Belum tepat.':'Belum dipilih.'); if(g) ok++;});
    if(ok===rows.length){toast('Semua cocok! +10 XP'); addXp(10);}});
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

/* ================= CLI engine (L2, L7, L8) =================
   Satu objek = satu perangkat (router atau switch) lengkap dengan Flash, NVRAM, config register, dan ROMMON.
   Jaringan di sekitarnya (link, ping, TFTP) disediakan tiap level lewat opt.net. Semua output ditulis lewat textContent. */
function clone(o){return o==null?o:JSON.parse(JSON.stringify(o));}
var RT_IFS=['GigabitEthernet0/0','GigabitEthernet0/1','GigabitEthernet0/2'];
var SW_IFS=['FastEthernet0/1','FastEthernet0/2','FastEthernet0/3','FastEthernet0/4','Vlan1'];
function blankCfg(kind){var c={host:kind==='sw'?'Switch':'Router',ifs:{},gw:null,ns:null,secret:null,cdp:true,boot:null};
  (kind==='sw'?SW_IFS:RT_IFS).forEach(function(n){c.ifs[n]={ip:null,mask:null,shut:kind==='rt'||n==='Vlan1',desc:null,speed:'auto',duplex:'auto',cdp:true};}); return c;}
function isIp(s){var m=/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s||''); return !!m&&m.slice(1).every(function(x){return +x<=255;});}
function ipN(s){return s.split('.').reduce(function(a,b){return a*256+(+b);},0);}
function isMask(s){ if(!isIp(s)) return false; var n=ipN(s), seen0=false; for(var i=31;i>=0;i--){var bit=Math.floor(n/Math.pow(2,i))%2; if(bit===0) seen0=true; else if(seen0) return false;} return n>0;}
function sameNet(a,b,m){var M=ipN(m); function and(x){var r=0,p=1; for(var i=0;i<32;i++){var xb=Math.floor(x/p)%2, mb=Math.floor(M/p)%2; if(xb&&mb) r+=p; p*=2;} return r;} return and(ipN(a))===and(ipN(b));}
function fakeHash(s){var a='./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', h=2166136261, out='';
  for(var i=0;i<26;i++){ h^=(s.charCodeAt(i%s.length)+i*31); h=Math.imul(h,16777619)>>>0; out+=a[h%64]; } return '$1$'+out.slice(0,4)+'$'+out.slice(4);}
function isImg(f){return /\.bin$/i.test(f.n);}
function verOf(file){var m=/^(c\d+)-([a-z0-9]+)-mz(?:\.SPA)?\.(\d)(\d)(\d)-(\d+)\.([A-Z]+\d*)\.bin$/i.exec(file||'');
  if(!m) return 'Version tidak dikenal'; return m[1].toUpperCase()+' Software ('+m[1].toUpperCase()+'-'+m[2].toUpperCase()+'-M), Version '+m[3]+m[4]+'.'+m[5]+'('+m[6]+')'+m[7];}
function pad(s,n){s=String(s); while(s.length<n) s+=' '; return s;}
var CM={
  user:[['enable','Turn on privileged commands'],['exit','Exit from the EXEC'],['logout','Exit from the EXEC'],['ping','Send echo messages'],['show','Show running system information'],['telnet','Open a telnet connection'],['traceroute','Trace route to destination']],
  priv:[['configure','Enter configuration mode'],['copy','Copy from one file to another'],['delete','Delete a file'],['dir','List files on a filesystem'],['disable','Turn off privileged commands'],['erase','Erase a filesystem'],['exit','Exit from the EXEC'],['logout','Exit from the EXEC'],['ping','Send echo messages'],['reload','Halt and perform a cold restart'],['show','Show running system information'],['telnet','Open a telnet connection'],['traceroute','Trace route to destination'],['write','Write running configuration to memory, network, or terminal']],
  config:[['boot','Modify system boot parameters'],['cdp','Global CDP configuration subcommands'],['config-register','Define the configuration register'],['do','To run exec commands in config mode'],['enable','Modify enable password parameters'],['end','Exit from configure mode'],['exit','Exit from configure mode'],['hostname',"Set system's network name"],['interface','Select an interface to configure'],['ip','Global IP configuration subcommands'],['line','Configure a terminal line'],['lldp','Global LLDP configuration subcommands'],['no','Negate a command or set its defaults']],
  'if':[['cdp','CDP interface subcommands'],['description','Interface specific description'],['do','To run exec commands in config mode'],['duplex','Configure duplex operation'],['end','Exit from configure mode'],['exit','Exit from interface configuration mode'],['ip','Interface Internet Protocol config commands'],['no','Negate a command or set its defaults'],['shutdown','Shutdown the selected interface'],['speed','Configure speed operation']]
};
var SHOWL={user:[['history','Display the session command history'],['ip','IP information'],['version','System hardware and software status']],
  priv:[['cdp','CDP information'],['flash:','display information about flash: file system'],['history','Display the session command history'],['interfaces','Interface status and configuration'],['ip','IP information'],['running-config','Current operating configuration'],['startup-config','Contents of startup configuration'],['version','System hardware and software status']]};
var ROMC=[['boot','boot up an external process'],['confreg','configuration register utility'],['dir','list files in file system'],['reset','system reset'],['set','display the monitor variables'],['tftpdnld','tftp image download']];
function matchKw(list,tok){tok=String(tok).toLowerCase(); var ex=list.filter(function(c){return c[0]===tok;}); if(ex.length) return {hit:ex[0][0]};
  var c=list.filter(function(x){return x[0].indexOf(tok)===0;}); if(c.length===1) return {hit:c[0][0]}; if(c.length>1) return {amb:true}; return {none:true};}
function helpList(list){var w=Math.max.apply(null,list.map(function(c){return c[0].length;}))+2; return list.map(function(c){return '  '+pad(c[0],w)+c[1];}).join('\n');}
function kwIs(tok,word,min){tok=String(tok||'').toLowerCase(); return tok.length>=(min||1)&&word.indexOf(tok)===0;}

function makeCon(el,opt){
  var kind=opt.kind, net=opt.net||{}, tftp=opt.tftp||null;
  var d={kind:kind,start:clone(opt.start),run:null,flash:clone(opt.flash||[]),cap:opt.cap||256000000,image:opt.image||null,reg:'0x2102',regNext:'0x2102',modified:false,meth:{},arp:{},lldp:false,rv:{}};
  d.run=d.start?clone(d.start):blankCfg(kind); if(d.start) Object.keys(d.run.ifs).forEach(function(n){ if(d.run.ifs[n].ip) d.meth[n]='NVRAM'; });
  var st={mode:opt.mode||'user',iface:null,pending:null,hist:{exec:[],config:[]},hi:-1,rom:1,brk:false,bad:0,up:5};
  var out=h('pre',{class:'term-out',role:'log','aria-label':'Output CLI '+(opt.label||'')}), pr=h('span',{class:'term-pr','aria-hidden':'true'});
  var inp=h('input',{class:'term-in',type:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false',maxlength:'160','aria-label':'Ketik perintah untuk '+(opt.label||'perangkat')+' lalu tekan Enter'});
  var row=h('label',{class:'term-row'},pr,inp), brkBtn=h('button',{class:'btn small',type:'button',disabled:true,onclick:function(){doBreak(); inp.focus();}},'Break');
  var keys=h('div',{class:'term-keys',role:'group','aria-label':'Tombol bantu'},
    h('button',{class:'btn small',type:'button',onclick:function(){inp.value+='?'; submit(); inp.focus();}},'?'),
    h('button',{class:'btn small',type:'button',onclick:function(){tab(); inp.focus();}},'Tab'),
    h('button',{class:'btn small',type:'button',onclick:function(){ctrlZ(); inp.focus();}},'Ctrl+Z'),
    opt.power?h('button',{class:'btn small',type:'button',onclick:function(){powerCycle(); inp.focus();}},'Matikan lalu nyalakan'):null,
    opt.power?brkBtn:null,
    h('button',{class:'btn small',type:'button',onclick:function(){out.textContent=''; inp.focus();}},'Bersihkan layar'));
  el.replaceChildren(out,row,keys);
  function promptStr(){ if(st.pending) return st.pending.text; if(st.mode==='rommon') return 'rommon '+st.rom+' > '; if(st.mode==='boot') return '';
    return d.run.host+{user:'>',priv:'#',config:'(config)#','if':'(config-if)#'}[st.mode];}
  function print(t){out.textContent+=t+'\n'; out.scrollTop=out.scrollHeight;}
  function redraw(){pr.textContent=promptStr(); inp.type=st.pending&&st.pending.pw?'password':'text'; brkBtn.disabled=!st.brk;}
  function emit(ev){ if(opt.onEvent) opt.onEvent(ev,d,st); if(opt.onChange) opt.onChange(d,st); }
  function group(){return (st.mode==='config'||st.mode==='if')?'config':'exec';}
  function tokIdx(line,n){var re=/\S+/g, m, k=0; while((m=re.exec(line))){ if(k===n) return m.index; k++; } return line.length;}
  function caret(line,idx){print(' '.repeat(promptStr().length+idx)+'^'); print("% Invalid input detected at '^' marker."); print('');}
  function incomplete(){print('% Incomplete command.'); print('');}
  function notSim(name){print('(Perintah '+name+' ada di IOS sungguhan, tapi tidak disimulasikan di modul ini.)'); print('');}
  function ask(text,fn,pw){st.pending={text:text,fn:fn,pw:!!pw};}
  function changed(){d.modified=true; emit({t:'cfg'});}

  /* ---------- tampilan konfigurasi dan status ---------- */
  function cfgLines(c){var L=['!','version 15.2','!','hostname '+c.host,'!'];
    if(c.boot) L.push('boot-start-marker','boot system flash:'+c.boot,'boot-end-marker','!');
    if(c.secret) L.push('enable secret 5 '+fakeHash(c.secret),'!');
    if(!c.cdp) L.push('no cdp run','!');
    Object.keys(c.ifs).forEach(function(n){var f=c.ifs[n]; L.push('interface '+n); if(f.desc) L.push(' description '+f.desc);
      if(f.ip) L.push(' ip address '+f.ip+' '+f.mask); else if(kind==='rt'||n==='Vlan1') L.push(' no ip address');
      if(n!=='Vlan1'&&(kind==='rt'||f.duplex!=='auto')) L.push(' duplex '+f.duplex); if(n!=='Vlan1'&&(kind==='rt'||f.speed!=='auto')) L.push(' speed '+f.speed);
      if(!f.cdp) L.push(' no cdp enable'); if(f.shut) L.push(' shutdown'); L.push('!');});
    if(c.gw) L.push('ip default-gateway '+c.gw); if(c.ns) L.push('ip name-server '+c.ns);
    L.push('!','line con 0','line vty 0 4',' login','!','end'); return L;}
  function status(n){var f=d.run.ifs[n]; if(f.shut) return ['administratively down','down']; if(n==='Vlan1') return ['up','up'];
    return net.link&&net.link(d,n)?['up','up']:['down','down'];}
  function ipBrief(){print(pad('Interface',23)+pad('IP-Address',16)+'OK? Method Status                Protocol');
    Object.keys(d.run.ifs).forEach(function(n){var f=d.run.ifs[n], s=status(n);
      print(pad(n,23)+pad(f.ip||'unassigned',16)+'YES '+pad(f.ip?(d.meth[n]||'manual'):'unset',7)+pad(s[0],22)+s[1]);}); print('');}
  function flashList(){print('Directory of flash:/'); print(''); var used=0;
    d.flash.forEach(function(f,i){used+=f.size; print('  '+pad(String(i+1),3)+'-rw-  '+pad(String(f.size),10)+'<no date>  '+f.n);});
    print(''); print(d.cap+' bytes total ('+(d.cap-used)+' bytes free)'); print('');}
  function hasFile(n){return d.flash.some(function(f){return f.n===n;});}
  function freeSpace(){return d.cap-d.flash.reduce(function(a,f){return a+f.size;},0);}

  /* ---------- simpan, gabung, boot ---------- */
  function save(){d.start=clone(d.run); d.modified=false; emit({t:'saved'});}
  function merge(src){var r=d.run; r.host=src.host; ['gw','ns','secret','boot'].forEach(function(k){ if(src[k]) r[k]=src[k]; }); if(!src.cdp) r.cdp=false;
    Object.keys(src.ifs).forEach(function(n){var a=src.ifs[n], b=r.ifs[n]; if(!b) return; ['ip','mask','desc'].forEach(function(k){ if(a[k]) b[k]=a[k]; });
      if(a.ip) d.meth[n]='NVRAM'; b.speed=a.speed; b.duplex=a.duplex; if(!a.cdp) b.cdp=false; if(a.shut) b.shut=true;}); d.modified=true;}
  function toRommon(msg){st.mode='rommon'; st.rom=1; if(msg) print(msg); print(''); emit({t:'rommon'});}
  function boot(){d.reg=d.regNext; st.mode='boot'; st.iface=null; print(''); print('System Bootstrap, Version 15.0(1r)M15, RELEASE SOFTWARE (fc1)'); print('(output boot disingkat di simulator ini)'); print('');
    if(opt.power){st.brk=true; ask('[Simulator] Tekan tombol Break sekarang untuk masuk ROMMON, atau Enter untuk lanjut boot: ',function(){st.brk=false; cont();}); return;}
    cont();}
  function cont(){
    if(d.reg==='0x2120'){toRommon('Config register 0x2120: berhenti di ROM Monitor.'); return;}
    var img=null, bs=d.start&&d.start.boot;
    if(bs){ if(hasFile(bs)) img=bs; else {print('%Error: boot system flash:'+bs+' tidak ditemukan.'); print('Mencoba image pertama di Flash...');} }
    if(!img){var f=d.flash.filter(isImg)[0]; img=f?f.n:null;}
    if(!img){print('Boot process failed...'); print('The system is unable to boot automatically. The BOOT'); print('environment variable needs to be set to a bootable image.'); toRommon(); emit({t:'noimage'}); return;}
    print('Loading flash:'+img); print('Self decompressing the image : ############################## [OK]'); print(''); print('Cisco IOS Software, '+verOf(img)); d.image=img; d.arp={};
    if(d.reg==='0x2142'||!d.start){d.run=blankCfg(kind); d.meth={}; d.modified=false; print(''); print('         --- System Configuration Dialog ---'); print('');
      ask('Would you like to enter the initial configuration dialog? [yes/no]: ',function(a){ if(/^y/i.test(a)) print('(Setup dialog tidak disimulasikan. Anggap jawabannya no.)');
        print(''); print('Press RETURN to get started!'); print(''); st.mode='user'; emit({t:'booted',blank:true,reg:d.reg,image:img});}); return;}
    d.run=clone(d.start); d.meth={}; Object.keys(d.run.ifs).forEach(function(n){ if(d.run.ifs[n].ip) d.meth[n]='NVRAM'; }); d.modified=false;
    print(''); print('Press RETURN to get started!'); print(''); st.mode='user'; emit({t:'booted',blank:false,reg:d.reg,image:img});}
  function powerCycle(){st.pending=null; st.brk=false; print(''); print('[Simulator] Listrik dimatikan lalu dinyalakan lagi. Isi RAM hilang.'); boot(); redraw();}
  function doBreak(){ if(!st.brk) return; st.brk=false; st.pending=null; print('^C  (sinyal Break diterima)'); toRommon('Monitor: masuk ROMMON karena Break.'); redraw();}
  function reloadFlow(){var go=function(){ask('Proceed with reload? [confirm]',function(a){ if(/^n/i.test(a)){print(''); return;} boot();});};
    if(d.modified){ask('System configuration has been modified. Save? [yes/no]: ',function(a){
        if(/^y(es?)?$/i.test(a)){print('Building configuration...'); print('[OK]'); save(); go(); return;}
        if(/^no?$/i.test(a)){go(); return;} print("% Please answer 'yes' or 'no'."); reloadFlow();});}
    else go();}

  /* ---------- TFTP dan copy ---------- */
  function reachT(ip){return !!(tftp&&net.tftp&&net.tftp(d,ip));}
  function tftpPut(ip,name,size,kindF,payload){ if(!reachT(ip)){print('%Error opening tftp://'+ip+'/'+name+' (Timed out)'); print(''); return false;}
    print('!!'+(kindF==='img'?'!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!':'')); print('[OK - '+size+' bytes]'); print('');
    tftp.files[name]={size:size,kind:kindF,cfg:payload||null}; emit({t:'tftpput',name:name,kind:kindF}); return true;}
  function cfgSize(c){return cfgLines(c).join('\n').length;}
  function copyCmd(line,a){
    function norm(t){t=String(t||'').toLowerCase(); if(kwIs(t,'running-config',3)) return 'run'; if(kwIs(t,'startup-config',3)) return 'start';
      if(t==='flash'||t==='flash:') return 'flash'; if(t==='tftp'||t==='tftp:') return 'tftp'; if(/^flash:./.test(t)) return 'flashfile'; if(/^usb/.test(t)) return 'usb'; return null;}
    if(a.length<2){incomplete(); return;}
    var s=norm(a[0]), t=norm(a[1]); if(!s){caret(line,tokIdx(line,1)); return;} if(!t){caret(line,tokIdx(line,2)); return;}
    if(s==='usb'||t==='usb'){notSim('copy ke USB'); return;}
    if(s==='run'&&t==='start'){ask('Destination filename [startup-config]? ',function(){print('Building configuration...'); print('[OK]'); print(''); save();}); return;}
    if(s==='start'&&t==='run'){ if(!d.start){print('%% Non-volatile configuration memory is not present'); print(''); return;}
      ask('Destination filename [running-config]? ',function(){merge(d.start); print(cfgSize(d.start)+' bytes copied in 0.416 secs'); print(''); emit({t:'merged'});}); return;}
    if((s==='run'||s==='start')&&t==='flash'){var src=s==='run'?d.run:d.start; if(!src){print('startup-config is not present'); print(''); return;}
      ask('Destination filename [running-config]? ',function(n){n=n||'running-config'; if(!/^[A-Za-z0-9._-]{1,40}$/.test(n)){print('%Error: nama file tidak valid'); print(''); return;}
        print('Building configuration...'); print('[OK]'); print(''); d.flash=d.flash.filter(function(f){return f.n!==n;}); d.flash.push({n:n,size:cfgSize(src),cfg:clone(src)}); emit({t:'copy',src:s,dst:'flash',name:n});}); return;}
    if((s==='run'||s==='start')&&t==='tftp'){var src2=s==='run'?d.run:d.start; if(!src2){print('startup-config is not present'); print(''); return;}
      ask('Address or name of remote host []? ',function(ip){ if(!isIp(ip)){print('%Error parsing address'); print(''); return;}
        var def=d.run.host.toLowerCase()+'-confg';
        ask('Destination filename ['+def+']? ',function(n){n=n||def; print('Writing '+(s==='run'?'running-config':'startup-config')+'...'); tftpPut(ip,n,cfgSize(src2),'cfg',clone(src2));});}); return;}
    if((s==='flash'||s==='flashfile')&&t==='tftp'){var pre=s==='flashfile'?a[0].replace(/^flash:/i,''):null;
      var step2=function(fn){ if(!hasFile(fn)){print('%Error opening flash:'+fn+' (File not found)'); print(''); return;}
        ask('Address or name of remote host []? ',function(ip){ if(!isIp(ip)){print('%Error parsing address'); print(''); return;}
          ask('Destination filename ['+fn+']? ',function(n){n=n||fn; var f=d.flash.filter(function(x){return x.n===fn;})[0]; print('Writing '+n+'...'); tftpPut(ip,n,f.size,isImg(f)?'img':'cfg',f.cfg||null);});});};
      if(pre) step2(pre); else ask('Source filename []? ',function(fn){step2(fn);}); return;}
    if(t==='flash'&&s==='tftp'){
      ask('Address or name of remote host []? ',function(ip){ if(!isIp(ip)){print('%Error parsing address'); print(''); return;}
        ask('Source filename []? ',function(fn){
          ask('Destination filename ['+fn+']? ',function(n){n=n||fn; print('Accessing tftp://'+ip+'/'+fn+'...');
            if(!reachT(ip)){print('%Error opening tftp://'+ip+'/'+fn+' (Timed out)'); print(''); return;}
            var f=tftp.files[fn]; if(!f){print('%Error opening tftp://'+ip+'/'+fn+' (No such file or directory)'); print(''); return;}
            if(f.size>freeSpace()){print('%Error copying tftp://'+ip+'/'+fn+' (Not enough space on device)'); print(''); return;}
            print('Loading '+fn+' from '+ip+': !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!'); print('[OK - '+f.size+' bytes]'); print('');
            d.flash=d.flash.filter(function(x){return x.n!==n;}); d.flash.push({n:n,size:f.size,cfg:f.cfg?clone(f.cfg):null}); emit({t:'copy',src:'tftp',dst:'flash',name:n,kind:f.kind});});});}); return;}
    notSim('copy '+a[0]+' '+a[1]);}

  /* ---------- EXEC ---------- */
  function exec(line,toks,mode,viaDo){
    var m=matchKw(CM[mode],toks[0]), base=viaDo?1:0;
    if(m.amb){print('% Ambiguous command:  "'+toks[0]+'"'); print(''); return;}
    if(m.none){ if(toks.length===1&&!viaDo){print('Translating "'+toks[0]+'"...domain server ('+(d.run.ns||'255.255.255.255')+')'); print('% Unknown command or computer name, or unable to find computer address'); print(''); return;}
      caret(line,tokIdx(line,base)); return;}
    var c=m.hit, a=toks.slice(1);
    if(c==='enable'){ if(mode!=='user') return;
      if(!d.run.secret){st.mode='priv'; emit({t:'mode'}); return;}
      var tries=0, tryPw=function(){ask('Password: ',function(p){ if(p===d.run.secret){st.mode='priv'; emit({t:'mode'}); return;} tries++; if(tries>=3){print('% Bad secrets'); print(''); emit({t:'badpw'}); return;} tryPw();},true);}; tryPw(); return;}
    if(c==='disable'){ if(!viaDo){st.mode='user'; emit({t:'mode'});} return;}
    if(c==='exit'||c==='logout'){ if(viaDo) return; st.mode='user'; print(''); print(d.run.host+' con0 is now available'); print(''); print('Press RETURN to get started.'); print(''); emit({t:'mode'}); return;}
    if(c==='configure'){ if(viaDo){caret(line,tokIdx(line,base)); return;} if(a.length&&!kwIs(a[0],'terminal')){caret(line,tokIdx(line,1)); return;}
      print('Enter configuration commands, one per line.  End with CNTL/Z.'); st.mode='config'; emit({t:'mode'}); return;}
    if(c==='show') return show(line,a,mode,base);
    if(c==='dir'){flashList(); return;}
    if(c==='ping'){ if(!a.length){incomplete(); return;} var tgt=a[0];
      if(!isIp(tgt)){print('Translating "'+tgt+'"...domain server ('+(d.run.ns||'255.255.255.255')+')'); print('% Unrecognized host or address, or protocol not running.'); print(''); return;}
      var r=net.ping?net.ping(d,tgt):'none', pat;
      if(r==='ok'){pat=d.arp[tgt]?'!!!!!':'.!!!!'; d.arp[tgt]=true;} else if(r==='unreach') pat='U.U.U'; else pat='.....';
      print('Type escape sequence to abort.'); print('Sending 5, 100-byte ICMP Echos to '+tgt+', timeout is 2 seconds:'); print(pat);
      var ok=(pat.match(/!/g)||[]).length; print('Success rate is '+(ok*20)+' percent ('+ok+'/5)'+(ok?', round-trip min/avg/max = 1/1/2 ms':'')); print('');
      emit({t:'ping',ip:tgt,ok:ok>0}); return;}
    if(c==='traceroute'||c==='telnet'){notSim(c+' (dibahas di Level 1)'); return;}
    if(c==='copy'){ if(viaDo){notSim('do copy'); return;} copyCmd(line,a); return;}
    if(c==='write'){ if(!a.length||kwIs(a[0],'memory')){print('Building configuration...'); print('[OK]'); print(''); save(); return;}
      if(kwIs(a[0],'erase')){eraseNv(); return;} caret(line,tokIdx(line,base+1)); return;}
    if(c==='erase'){ if(!a.length){incomplete(); return;} if(kwIs(a[0],'startup-config',3)||a[0].toLowerCase()==='nvram:'){eraseNv(); return;} caret(line,tokIdx(line,base+1)); return;}
    if(c==='delete'){ if(!a.length){incomplete(); return;} var fn=a[a.length-1].replace(/^flash:\/?/i,'');
      ask('Delete filename ['+fn+']? ',function(x){x=x||fn; ask('Delete flash:/'+x+'? [confirm]',function(y){ if(/^n/i.test(y)) return;
        if(!hasFile(x)){print('%Error deleting flash:/'+x+' (No such file or directory)'); print(''); return;}
        d.flash=d.flash.filter(function(f){return f.n!==x;}); print(''); emit({t:'delete',name:x});});}); return;}
    if(c==='reload'){ if(viaDo){notSim('do reload'); return;} reloadFlow(); return;}
    notSim(c);}
  function eraseNv(){ask('Erasing the nvram filesystem will remove all configuration files! Continue? [confirm]',function(a){ if(/^n/i.test(a)) return; print('[OK]'); print('Erase of nvram: complete'); print(''); d.start=null; emit({t:'erased'});});}
  function show(line,a,mode,base){var list=SHOWL[mode==='user'?'user':'priv'];
    if(!a.length){print('% Type "show ?" for a list of subcommands'); print(''); return;}
    var s=matchKw(list,a[0]); if(s.amb){print('% Ambiguous command:  "show '+a[0]+'"'); print(''); return;} if(s.none){caret(line,tokIdx(line,base+1)); return;}
    var pi=line.indexOf('|');
    function outLines(L){ if(pi>=0) L=pipeFilter(L,line.slice(pi+1)); L.forEach(print); print('');}
    if(s.hit==='running-config'){var L=cfgLines(d.run); outLines(['Building configuration...','','Current configuration : '+L.join('\n').length+' bytes'].concat(L)); emit({t:'showrun'}); return;}
    if(s.hit==='startup-config'){ if(!d.start){print('startup-config is not present'); print(''); return;} var S2=cfgLines(d.start); outLines(['Using '+S2.join('\n').length+' out of 262136 bytes'].concat(S2)); emit({t:'showstart'}); return;}
    if(s.hit==='version'){var L2=['Cisco IOS Software, '+verOf(d.image)+', RELEASE SOFTWARE (fc1)','(output show version disederhanakan)','',d.run.host+' uptime is '+st.up+' minutes','System image file is "flash:'+d.image+'"','','Configuration register is '+d.reg+(d.regNext!==d.reg?' (will be '+d.regNext+' at next reload)':'')];
      outLines(L2); emit({t:'version'}); return;}
    if(s.hit==='history'){st.hist[group()].forEach(function(x){print('  '+x);}); print(''); return;}
    if(s.hit==='flash:'){flashList(); return;}
    if(s.hit==='cdp'){ if(!a[1]||!kwIs(a[1],'neighbors')){notSim('show cdp itu'); return;} if(net.cdp) net.cdp(d).forEach(print); else print('(Tidak ada tetangga CDP di lab ini.)'); print(''); return;}
    if(s.hit==='interfaces'){var n=a.length>1?parseIf(a.slice(1)):null; if(a.length>1&&!n){caret(line,tokIdx(line,base+2)); return;}
      (n?[n]:Object.keys(d.run.ifs)).forEach(function(k){var x=status(k), f=d.run.ifs[k], lk=x[0]==='up';
        print(k+' is '+x[0]+', line protocol is '+x[1]); if(f.desc) print('  Description: '+f.desc); if(f.ip) print('  Internet address is '+f.ip+'/'+maskLen(f.mask));
        if(k!=='Vlan1') print('  '+(lk?(f.duplex==='half'?'Half':'Full')+'-duplex, '+(f.speed==='auto'?(kind==='rt'?'1Gbps':'100Mb/s'):f.speed+'Mb/s'):(f.duplex==='auto'?'Auto':f.duplex==='half'?'Half':'Full')+'-duplex, '+(f.speed==='auto'?'Auto':f.speed+'Mb/s')+'-speed'));
        print('     0 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored'); print('     0 output errors, 0 collisions, 0 late collision');}); print(''); return;}
    if(s.hit==='ip'){ if(!a[1]){print('% Type "show ip ?" for a list of subcommands'); print(''); return;}
      if(kwIs(a[1],'interface')&&a[2]&&kwIs(a[2],'brief')){ipBrief(); emit({t:'ipbrief'}); return;}
      if(kwIs(a[1],'interface')&&!a[2]){print('(Output show ip interface lengkap tidak disimulasikan. Coba show ip interface brief.)'); print(''); return;}
      notSim('show ip '+a.slice(1).join(' ')); return;}
  }
  function maskLen(m){return ipN(m).toString(2).replace(/0/g,'').length;}
  function parseIf(rest){var s=rest.join('').toLowerCase(), m=/^([a-z]+)(\d+(?:\/\d+)?)$/.exec(s); if(!m) return null;
    var full=['gigabitethernet','fastethernet','vlan'].filter(function(w){return w.indexOf(m[1])===0;})[0]; if(!full) return null;
    var name={gigabitethernet:'GigabitEthernet',fastethernet:'FastEthernet',vlan:'Vlan'}[full]+m[2]; return d.run.ifs[name]?name:null;}

  /* ---------- konfigurasi ---------- */
  function cfg(line,toks){
    var m=matchKw(CM[st.mode],toks[0]); if(m.amb){print('% Ambiguous command:  "'+toks[0]+'"'); print(''); return;}
    /* Seperti IOS: perintah global yang diketik di mode interface tetap dijalankan, dan mode kembali ke (config). */
    if(m.none&&st.mode==='if'&&matchKw(CM.config,toks[0]).hit){st.mode='config'; st.iface=null; return cfg(line,toks);}
    if(m.none){caret(line,tokIdx(line,0)); return;}
    var c=m.hit, a=toks.slice(1), r=d.run, f=st.iface?r.ifs[st.iface]:null;
    if(c==='do'){ if(!a.length){incomplete(); return;} exec(line,a,'priv',true); return;}
    if(c==='end'){st.mode='priv'; st.iface=null; emit({t:'mode',from:'end'}); return;}
    if(c==='exit'){ if(st.mode==='if'){st.mode='config'; st.iface=null;} else st.mode='priv'; emit({t:'mode'}); return;}
    if(c==='no'){ if(!a.length){incomplete(); return;} return negate(line,a);}
    if(c==='hostname'){ if(!a.length){incomplete(); return;} if(a.length>1||!/^[A-Za-z][A-Za-z0-9-]{0,62}$/.test(a[0])){caret(line,tokIdx(line,a.length>1?2:1)); return;} r.host=a[0]; changed(); return;}
    if(c==='interface'){ if(!a.length){incomplete(); return;} var n=parseIf(a); if(!n){caret(line,tokIdx(line,1)); return;} st.mode='if'; st.iface=n; emit({t:'mode',iface:n}); return;}
    if(c==='ip'&&st.mode==='config'){ if(!a.length){incomplete(); return;}
      if(kwIs(a[0],'default-gateway',3)){ if(!isIp(a[1])){ if(!a[1]) incomplete(); else caret(line,tokIdx(line,2)); return;} r.gw=a[1]; changed(); return;}
      if(kwIs(a[0],'name-server',3)){ if(!isIp(a[1])){ if(!a[1]) incomplete(); else caret(line,tokIdx(line,2)); return;} r.ns=a[1]; changed(); return;}
      if(kwIs(a[0],'domain-lookup',3)) return;
      notSim('ip '+a[0]); return;}
    if(c==='ip'){ if(!kwIs(a[0],'address',2)){ if(!a[0]) incomplete(); else notSim('ip '+a[0]+' di interface'); return;}
      if(kind==='sw'&&st.iface!=='Vlan1'){print('% IP addresses may not be configured on L2 links.'); print(''); return;}
      if(!isIp(a[1])){ if(!a[1]) incomplete(); else caret(line,tokIdx(line,2)); return;} if(!isMask(a[2])){ if(!a[2]) incomplete(); else caret(line,tokIdx(line,3)); return;}
      var clash=Object.keys(r.ifs).filter(function(k){return k!==st.iface&&r.ifs[k].ip&&sameNet(r.ifs[k].ip,a[1],a[2]);})[0];
      if(clash){print('% '+a[1]+' overlaps with '+clash); print(''); return;}
      f.ip=a[1]; f.mask=a[2]; d.meth[st.iface]='manual'; changed(); return;}
    if(c==='shutdown'){f.shut=true; print('%LINK-5-CHANGED: Interface '+st.iface+', changed state to administratively down'); changed(); return;}
    if(c==='description'){ if(!a.length){incomplete(); return;} f.desc=a.join(' ').slice(0,60); changed(); return;}
    if(c==='speed'){var sp=(a[0]||'').toLowerCase(), ok=kind==='sw'?['10','100','auto']:['10','100','1000','auto']; if(ok.indexOf(sp)<0){ if(!a[0]) incomplete(); else caret(line,tokIdx(line,1)); return;} f.speed=sp; changed(); return;}
    if(c==='duplex'){var dp=['auto','full','half'].filter(function(x){return a[0]&&x.indexOf(a[0].toLowerCase())===0;})[0]; if(!dp){ if(!a[0]) incomplete(); else caret(line,tokIdx(line,1)); return;} f.duplex=dp; changed(); return;}
    if(c==='cdp'){ if(st.mode==='config'&&kwIs(a[0],'run')){r.cdp=true; changed(); return;} if(st.mode==='if'&&kwIs(a[0],'enable')){f.cdp=true; changed(); return;} if(!a[0]) incomplete(); else caret(line,tokIdx(line,1)); return;}
    if(c==='lldp'){ if(kwIs(a[0],'run')){d.lldp=true; changed(); return;} notSim('lldp '+(a[0]||'')); return;}
    if(c==='enable'){ if(kwIs(a[0],'secret')){var pw=a.slice(1).join(' '); if(/^[05]$/.test(a[1]||'')&&a.length>2) pw=a.slice(2).join(' '); if(!pw){incomplete(); return;} r.secret=pw; changed(); emit({t:'secret'}); return;}
      if(kwIs(a[0],'password')){print('(Di modul ini, pakai enable secret. enable password disimpan tanpa hash yang kuat.)'); print(''); return;} if(!a[0]) incomplete(); else caret(line,tokIdx(line,1)); return;}
    if(c==='config-register'){var v=(a[0]||'').toLowerCase(); if(!/^0x[0-9a-f]{1,4}$/.test(v)){ if(!a[0]) incomplete(); else caret(line,tokIdx(line,1)); return;}
      d.regNext='0x'+('0000'+v.slice(2)).slice(-4); emit({t:'reg'}); return;}
    if(c==='boot'){ if(!kwIs(a[0],'system')){ if(!a[0]) incomplete(); else caret(line,tokIdx(line,1)); return;} var rest=a.slice(1).filter(function(x){return x.toLowerCase()!=='flash';}); var fn=(rest[0]||'').replace(/^flash:/i,'');
      if(!fn){incomplete(); return;} r.boot=fn; changed(); return;}
    if(c==='line'){notSim('line'); return;}
    notSim(c);}
  function negate(line,a){var r=d.run, f=st.iface?r.ifs[st.iface]:null, w=a[0].toLowerCase();
    if(st.mode==='if'){
      if(kwIs(w,'shutdown',2)){ if(f.shut){f.shut=false; print('%LINK-5-CHANGED: Interface '+st.iface+', changed state to '+status(st.iface)[0]); print('%LINEPROTO-5-UPDOWN: Line protocol on Interface '+st.iface+', changed state to '+status(st.iface)[1]);} changed(); emit({t:'noshut',iface:st.iface}); return;}
      if(kwIs(w,'ip')&&kwIs(a[1],'address')){f.ip=null; f.mask=null; changed(); return;}
      if(kwIs(w,'description')){f.desc=null; changed(); return;}
      if(kwIs(w,'cdp')&&kwIs(a[1],'enable')){f.cdp=false; changed(); return;}
      if(kwIs(w,'speed')){f.speed='auto'; changed(); return;} if(kwIs(w,'duplex')){f.duplex='auto'; changed(); return;}}
    else {
      if(kwIs(w,'cdp')&&kwIs(a[1],'run')){r.cdp=false; changed(); return;}
      if(kwIs(w,'lldp')&&kwIs(a[1],'run')){d.lldp=false; changed(); return;}
      if(kwIs(w,'enable')&&kwIs(a[1],'secret')){r.secret=null; changed(); return;}
      if(kwIs(w,'ip')&&kwIs(a[1],'default-gateway',3)){r.gw=null; changed(); return;}
      if(kwIs(w,'ip')&&kwIs(a[1],'name-server',3)){r.ns=null; changed(); return;}
      if(kwIs(w,'boot')&&kwIs(a[1],'system')){r.boot=null; changed(); return;}}
    caret(line,tokIdx(line,1));}

  /* ---------- ROMMON ---------- */
  var RV_REQ=['IP_ADDRESS','IP_SUBNET_MASK','DEFAULT_GATEWAY','TFTP_SERVER','TFTP_FILE'];
  function rommon(line){var t=line.trim(), toks=t.split(/\s+/), c=toks[0];
    var kv=/^([A-Za-z_][A-Za-z0-9_]*)=(\S*)$/.exec(t); if(kv){d.rv[kv[1]]=kv[2]; emit({t:'rvar'}); return;}
    if(c==='?'||c==='help'){print(helpList(ROMC)); return;}
    if(c==='confreg'){ if(!toks[1]){print('(Mode interaktif confreg tidak disimulasikan. Pakai confreg 0x2142 atau confreg 0x2102.)'); return;}
      var v=toks[1].toLowerCase(); if(!/^0x[0-9a-f]{1,4}$/.test(v)){print('bad value for confreg: '+toks[1]); return;} d.regNext='0x'+('0000'+v.slice(2)).slice(-4);
      print(''); print('You must reset or power cycle for new config to take effect'); emit({t:'reg'}); return;}
    if(c==='reset'||c==='boot'){boot(); return;}
    if(c==='dir'){ if(!d.flash.length) print('(flash kosong)'); d.flash.forEach(function(f){print('  '+pad(String(f.size),10)+f.n);}); return;}
    if(c==='set'){var ks=Object.keys(d.rv); if(!ks.length) print('(belum ada variabel)'); ks.forEach(function(k){print(k+'='+d.rv[k]);}); return;}
    if(c==='tftpdnld'){var miss=RV_REQ.filter(function(k){return d.rv[k]==null||d.rv[k]==='';})[0];
      if(miss){ if(miss==='TFTP_FILE') print('Missing or illegal value for variable TFTP_FILE'); else print('Missing or illegal ip address for variable '+miss);
        print('usage: tftpdnld'); print('  Variabel wajib (huruf besar semua): '+RV_REQ.join(', ')); return;}
      var bad=['IP_ADDRESS','IP_SUBNET_MASK','DEFAULT_GATEWAY','TFTP_SERVER'].filter(function(k){return k==='IP_SUBNET_MASK'?!isMask(d.rv[k]):!isIp(d.rv[k]);})[0];
      if(bad){print('Missing or illegal ip address for variable '+bad); return;}
      RV_REQ.forEach(function(k){print('   '+pad(k+':',17)+d.rv[k]);});
      print('Invoke this command for disaster recovery only.'); print('WARNING: all existing data in all partitions on flash will be lost!');
      ask('Do you wish to continue? y/n:  [n]:  ',function(y){ if(!/^y/i.test(y)) return;
        var ip=d.rv.IP_ADDRESS, mk=d.rv.IP_SUBNET_MASK, srv=d.rv.TFTP_SERVER, gw=d.rv.DEFAULT_GATEWAY, fn=d.rv.TFTP_FILE;
        var local=sameNet(ip,srv,mk), viaGw=sameNet(ip,gw,mk)&&!!(net.rgw&&net.rgw(gw));
        var linkOk=!net.romLink||net.romLink(d,ip,mk);
        if(!(tftp&&srv===tftp.ip&&linkOk&&(local||viaGw))){print('Receiving '+fn+' from '+srv+' ......'); print('TFTP: timeout. Cek IP_ADDRESS, IP_SUBNET_MASK, dan TFTP_SERVER.'); emit({t:'tftpfail'}); return;}
        var f=tftp.files[fn]; if(!f||f.kind!=='img'){print('Receiving '+fn+' from '+srv+' '); print('TFTP: File not found (nama file peka huruf besar-kecil)'); emit({t:'tftpfail'}); return;}
        print('Receiving '+fn+' from '+srv+' !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!'); print('File reception completed.'); print('Validating checksum.'); print('Copying file '+fn+' to flash.'); print('program flash location 0x60440000 ... selesai');
        d.flash=[{n:fn,size:f.size}]; emit({t:'tftpdnld',name:fn});}); return;}
    if(!c) return;
    print('monitor: command "'+c+'" not found');}

  /* ---------- bantuan ---------- */
  function help(raw){var body=raw.slice(0,-1), spaced=/\s$/.test(body)||body==='', toks=body.trim()?body.trim().split(/\s+/):[], mode=st.mode;
    if(mode==='rommon'){print(helpList(ROMC)); print(''); inp.value=body; return;}
    if(toks[0]&&(mode==='config'||mode==='if')&&toks[0].toLowerCase()==='do'){toks=toks.slice(1); mode='priv';}
    var list=CM[mode];
    if(!toks.length||(toks.length===1&&!spaced)){var pre=(toks[0]||'').toLowerCase(), hits=list.filter(function(c){return c[0].indexOf(pre)===0;});
      if(!spaced) print(hits.length?hits.map(function(c){return c[0];}).join('  '):'% Unrecognized command'); else print(helpList(list)); print(''); inp.value=body; emit({t:'help'}); return;}
    var first=matchKw(list,toks[0]), sub=null; if(!first.hit){print('% Unrecognized command'); print(''); inp.value=body; return;}
    var c=first.hit;
    if(c==='show'&&toks.length===1) sub=SHOWL[mode==='user'?'user':'priv'];
    else if(c==='copy'&&toks.length===1) sub=[['flash:','Copy from flash: file system'],['running-config','Copy from current system configuration'],['startup-config','Copy from startup configuration'],['tftp:','Copy from tftp: file system']];
    else if(c==='copy'&&toks.length===2) sub=[['flash:','Copy to flash: file system'],['running-config','Update (merge with) current system configuration'],['startup-config','Copy to startup configuration'],['tftp:','Copy to tftp: file system']];
    else if(c==='interface'&&toks.length===1) sub=kind==='sw'?[['FastEthernet','FastEthernet IEEE 802.3'],['Vlan','Catalyst Vlans']]:[['GigabitEthernet','GigabitEthernet IEEE 802.3z']];
    else if(c==='ip'&&st.mode==='if') sub=[['address','Set the IP address of an interface']];
    else if(c==='ip') sub=[['default-gateway','Specify default gateway (if not routing IP)'],['domain-lookup','Enable IP Domain Name System hostname translation'],['name-server','Specify address of name server to use']];
    else if(c==='speed') sub=(kind==='sw'?[['10','Force 10 Mbps operation'],['100','Force 100 Mbps operation']]:[['10','Force 10 Mbps operation'],['100','Force 100 Mbps operation'],['1000','Force 1000 Mbps operation']]).concat([['auto','Enable AUTO speed configuration']]);
    else if(c==='duplex') sub=[['auto','Enable AUTO duplex configuration'],['full','Force full duplex operation'],['half','Force half-duplex operation']];
    else if(c==='config-register') sub=[['<0x0-0xFFFF>','Config register number']];
    else if(c==='boot') sub=[['system','System image file']];
    else if(c==='enable') sub=[['secret','Assign the privileged level secret']];
    else if(c==='cdp') sub=st.mode==='if'?[['enable','Enable CDP on interface']]:[['run','Enable CDP']];
    if(sub&&spaced) print(helpList(sub)); else print(spaced?'  <cr>':'% Unrecognized command'); print(''); inp.value=body; emit({t:'help',cmd:c});}

  /* ---------- input ---------- */
  function submit(){var raw=inp.value; inp.value=''; st.hi=-1;
    if(st.pending){var p=st.pending; print(p.text+(p.pw?'':raw)); st.pending=null; if(p.text.indexOf('[Simulator]')===0) st.brk=false; p.fn(raw.trim()); redraw(); return;}
    if(st.mode==='boot'){redraw(); return;}
    print(promptStr()+raw); var line=raw.replace(/\s+$/,'');
    if(st.mode==='rommon'){ if(/\?$/.test(line)) help(line); else rommon(line); if(line.trim()) st.rom++; redraw(); return;}
    if(!line.trim()){redraw(); return;}
    if(/\?$/.test(line)){help(line); redraw(); return;}
    var g=group(); st.hist[g].push(line.trim()); if(st.hist[g].length>30) st.hist[g].shift();
    var toks=line.trim().split(/\s+/);
    if(st.mode==='user'||st.mode==='priv') exec(line.trim(),toks,st.mode,false); else cfg(line.trim(),toks);
    emit({t:'cmd',line:line.trim()}); redraw();}
  function tab(){ if(st.pending||st.mode==='rommon'||st.mode==='boot') return; var toks=inp.value.split(' '); if(toks.length!==1||!toks[0]) return; var m=matchKw(CM[st.mode],toks[0]); if(m.hit) inp.value=m.hit+' ';}
  function ctrlZ(){ if(st.pending) return; if(st.mode==='config'||st.mode==='if'){print(promptStr()+'^Z'); st.mode='priv'; st.iface=null; emit({t:'mode',from:'end'}); redraw();}}
  inp.addEventListener('keydown',function(e){
    if(e.key==='Enter'){e.preventDefault(); submit(); return;}
    if(e.key==='Tab'&&!e.shiftKey&&inp.value){e.preventDefault(); tab(); return;}
    if(e.ctrlKey&&!e.altKey){var k=e.key.toLowerCase(); if(k==='z'){e.preventDefault(); ctrlZ(); return;} if(k==='u'){e.preventDefault(); inp.value=''; return;}
      if(k==='c'&&st.brk){e.preventDefault(); doBreak(); return;}}
    if((e.key==='ArrowUp'||e.key==='ArrowDown')&&!st.pending&&st.mode!=='rommon'){var hs=st.hist[group()]; if(!hs.length) return; e.preventDefault();
      if(e.key==='ArrowUp') st.hi=st.hi<0?hs.length-1:Math.max(0,st.hi-1); else st.hi=st.hi<0?-1:(st.hi+1>=hs.length?-1:st.hi+1);
      inp.value=st.hi<0?'':hs[st.hi];}});
  out.addEventListener('click',function(){inp.focus();});
  if(opt.intro) opt.intro.forEach(print);
  print('Press RETURN to get started!'); print(''); redraw();
  return {d:d,st:st,run:function(cmd){inp.value=cmd; submit();},redraw:redraw,power:powerCycle,brk:doBreak,print:print,emit:emit,refresh:function(){emit({t:'refresh'}); redraw();}};
}

/* ================= L0: tujuh langkah dan teknik ================= */
(function(){
  var STEPS=['Definisikan masalah','Kumpulkan informasi','Analisis informasi','Coret penyebab yang tidak mungkin','Ajukan dugaan','Uji dugaan','Selesaikan dan dokumentasikan'];
  var picked=[], btns=$('#stepBtns'), outL=$('#stepOut'), fb=$('#stepFb');
  function render(){btns.replaceChildren.apply(btns,shuffle(STEPS).map(function(s){return h('button',{class:'btn',type:'button',onclick:function(e){
      if(picked.indexOf(s)>=0) return; picked.push(s); e.currentTarget.disabled=true; outL.append(h('li',null,s));
      if(picked.length===STEPS.length){var ok=picked.every(function(x,i){return x===STEPS[i];});
        fb.className='fb '+(ok?'ok':'no'); fb.replaceChildren(ok?'Urutannya tepat. +10 XP.':'Belum tepat. Langkah 1 selalu memperjelas masalah, dan langkah terakhir mencatat solusinya. ',
          h('button',{class:'linkbtn',type:'button',onclick:reset},'Ulangi'));
        if(ok) addXp(10);}}},s);}));}
  function reset(){picked=[]; outL.replaceChildren(); fb.textContent=''; fb.className='fb'; render();}
  render();
  var OPT={td:'Top down',bu:'Bottom up',dc:'Divide and conquer',cmp:'Bandingkan konfigurasi',trace:'Telusuri jalur',swap:'Tukar komponen'};
  var M=[['Satu lantai tidak bisa internet dan semua lampu port di switch lantai itu mati','bu','Gejalanya fisik, jadi mulai dari Layer 1.'],
    ['Email bisa dikirim, tapi lampiran besar selalu gagal. Layanan lain normal','td','Keluhannya di level aplikasi, jadi mulai dari atas.'],
    ['Belum ada petunjuk apa pun, dan kamu ingin cepat membuang separuh kemungkinan','dc','Ping dulu di Layer 3, lalu naik atau turun sesuai hasilnya.'],
    ['Dari sepuluh switch akses yang disetel sama, hanya SW-07 yang bermasalah','cmp','Bandingkan konfigurasinya dengan switch akses yang sehat.'],
    ['Paket ke kantor cabang hilang di salah satu dari empat router di jalurnya','trace','Telusuri hop demi hop, misalnya dengan traceroute.'],
    ['Port sebuah PC sering putus-sambung dan kamu curiga kabelnya','swap','Ganti kabelnya. Kalau masalahnya hilang, kabel itu penyebabnya.']];
  matchGame('#methMatch','#methCheck',M,OPT,'Teknik untuk: ');
})();

/* ================= L1: kasus DNS kantor ================= */
(function(){
  var nodes={PC:{t:'pc',label:'PC staf',sub:'192.168.50.20',w:84},SWA:{t:'sw',label:'SW-GDA',w:84},RG:{t:'rt',label:'R-GEDUNG',r:50},RD:{t:'rt',label:'R-DC',r:36},SWD:{t:'sw',label:'SW-DC',w:80},DNS:{t:'pc',label:'DNS',sub:'10.88.8.53',w:70},APP:{t:'pc',label:'absen',sub:'10.88.8.80',w:70}};
  var links=[{a:'PC',b:'SWA'},{a:'SWA',b:'RG',bp:'Gi0/0',bf:.42},{a:'RG',b:'RD',ap:'Gi0/1',bp:'Gi0/1',af:.4,bf:.3},{a:'RD',b:'SWD',ap:'Gi0/0',af:.42},{a:'SWD',b:'DNS'},{a:'SWD',b:'APP'}];
  var POS={wide:{vb:[900,230],PC:[60,115],SWA:[195,115],RG:[360,115],RD:[545,115],SWD:[700,115],DNS:[835,55],APP:[835,175]},
           tall:{vb:[380,760],PC:[190,50],SWA:[190,150],RG:[190,265],RD:[190,400],SWD:[190,520],DNS:[100,660],APP:[280,660]}};
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1];});
    var T=drawTopo({vb:P.vb,label:'PC staf di Gedung A tersambung ke SW-GDA, lalu R-GEDUNG, R-DC, SW-DC, dan dua server: DNS 10.88.8.53 dan aplikasi absen 10.88.8.80.',nodes:nodes,links:links});
    $('#caseSvg').replaceChildren(T.svg);}
  build(); NARROW.addEventListener('change',build);
  var F, steps, seen, done, logEl=$('#caseLog');
  function reset(){F={sh:true,dns:true,rec:true}; steps=0; seen={}; done=false; logEl.textContent=''; log(['Kasus dimulai. Laporan dari Gedung A:','absen.kantor.local tidak bisa dibuka.','']); stat(); renderBtns();}
  function log(L){L.forEach(function(x){logEl.textContent+=x+'\n';}); logEl.scrollTop=logEl.scrollHeight;}
  function fixed(){return ['sh','dns','rec'].filter(function(k){return !F[k];}).length;}
  function stat(msg){$('#caseStat').textContent=(msg?msg+' ':'')+'Penyebab sudah diperbaiki: '+fixed()+'/3. Langkah dipakai: '+steps+'.';}
  var DIAG=[
    ['PC: ping 10.88.8.53',function(){var L=['C:\\> ping 10.88.8.53',''];
      for(var i=0;i<4;i++) L.push(F.sh?'Reply from 10.55.0.2: Destination host unreachable.':'Reply from 10.88.8.53: bytes=32 time=2ms TTL=126'); return L;}],
    ['PC: tracert 10.88.8.53',function(){var L=['C:\\> tracert 10.88.8.53','','  1     1 ms    1 ms    1 ms  192.168.50.1','  2     2 ms    1 ms    2 ms  10.55.0.2'];
      if(F.sh) L.push('  3  10.55.0.2  reports: Destination host unreachable.'); else L.push('  3     2 ms    2 ms    2 ms  10.88.8.53'); L.push('','Trace complete.'); return L;}],
    ['PC: ipconfig /all',function(){return ['C:\\> ipconfig /all','','   DHCP Enabled. . . . . . . . . . : Yes','   IPv4 Address. . . . . . . . . . : 192.168.50.20','   Subnet Mask . . . . . . . . . . : 255.255.255.0','   Default Gateway . . . . . . . . : 192.168.50.1','   DNS Servers . . . . . . . . . . : '+(F.dns?'10.88.8.35':'10.88.8.53')];}],
    ['PC: nslookup absen.kantor.local',function(){var L=['C:\\> nslookup absen.kantor.local'];
      if(F.dns||F.sh) return L.concat(['DNS request timed out.','    timeout was 2 seconds.','Server:  UnKnown','Address:  '+(F.dns?'10.88.8.35':'10.88.8.53'),'','*** Request to UnKnown timed-out']);
      if(F.rec) return L.concat(['Server:  dns1.kantor.local','Address:  10.88.8.53','',"*** dns1.kantor.local can't find absen.kantor.local: Non-existent domain"]);
      return L.concat(['Server:  dns1.kantor.local','Address:  10.88.8.53','','Name:    absen.kantor.local','Address:  10.88.8.80']);}],
    ['PC: telnet 10.88.8.53 53',function(){return F.sh?['C:\\> telnet 10.88.8.53 53','Connecting To 10.88.8.53...Could not open connection to the host, on port 53: Connect failed']
      :['C:\\> telnet 10.88.8.53 53','(Layar kosong: koneksi TCP ke port 53 terbuka. Layanan DNS mendengarkan.)'];}],
    ['R-GEDUNG: show ip interface brief',function(){return ['R-GEDUNG# show ip interface brief','Interface              IP-Address      OK? Method Status                Protocol','GigabitEthernet0/0     192.168.50.1    YES NVRAM  up                    up','GigabitEthernet0/1     10.55.0.1       YES NVRAM  up                    up','GigabitEthernet0/2     unassigned      YES unset  administratively down down'];}],
    ['R-DC: show ip interface brief',function(){return ['R-DC# show ip interface brief','Interface              IP-Address      OK? Method Status                Protocol','GigabitEthernet0/0     10.88.8.1       YES NVRAM  '+(F.sh?'administratively down down':'up                    up'),'GigabitEthernet0/1     10.55.0.2       YES NVRAM  up                    up'];}],
    ['Server DNS: lihat daftar record',function(){return ['Zona kantor.local di dns1:','  dns1       A   10.88.8.53','  '+(F.rec?'absne ':'absen ')+'     A   10.88.8.80','  intranet   A   10.88.8.81'];}],
    ['PC: buka http://absen.kantor.local',function(){ if(!F.sh&&!F.dns&&!F.rec){ if(!done){done=true; addXp(20); toast('Kasus selesai! +20 XP');}
        return ['Browser: halaman login absensi terbuka.','','Langkah 7, dokumentasi:','  1. Gi0/0 R-DC dalam keadaan shutdown. Diperbaiki dengan no shutdown.','  2. Opsi DNS di DHCP Gedung A salah ketik (10.88.8.35). Diubah ke 10.88.8.53.','  3. Record DNS tertulis "absne". Diganti menjadi "absen".','Selesai dalam '+steps+' langkah.'];}
      return ['Browser: This site can\'t be reached. absen.kantor.local tidak bisa ditemukan.'];}]];
  var FIX=[
    ['R-DC: no shutdown di Gi0/0','sh','R-DC(config-if)# no shutdown','%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0, changed state to up'],
    ['DHCP Gedung A: ubah opsi DNS ke 10.88.8.53, lalu ipconfig /renew','dns','Opsi DNS di scope DHCP Gedung A diubah ke 10.88.8.53. PC mengambil ulang alamatnya.'],
    ['Server DNS: ubah record absne menjadi absen','rec','Record "absne" diganti menjadi "absen" (A 10.88.8.80).'],
    ['Reload R-GEDUNG',null,'R-GEDUNG reload. Seluruh Gedung A terputus sekitar 5 menit, lalu kembali seperti semula.'],
    ['Ganti kabel PC ke switch',null,'Kabel diganti. Tidak ada yang berubah: link PC memang sudah up.'],
    ['Restart layanan web di server absen',null,'Layanan web di-restart. Tidak ada yang berubah.']];
  function renderBtns(){
    $('#caseDiag').replaceChildren.apply($('#caseDiag'),DIAG.map(function(x){return h('button',{class:'btn small',type:'button',onclick:function(){steps++; log(x[1]().concat([''])); stat();}},x[0]);}));
    $('#caseFix').replaceChildren.apply($('#caseFix'),FIX.map(function(x){return h('button',{class:'btn small',type:'button',onclick:function(){steps++;
        if(x[1]&&F[x[1]]){F[x[1]]=false; log(x.slice(2).concat([''])); stat('Perubahan diterapkan. Uji lagi untuk memastikan.');}
        else if(x[1]){log(['Tidak ada yang perlu diubah: bagian ini sudah benar.','']); stat();}
        else {log(x.slice(2).concat(['Perubahan tanpa bukti cuma menambah langkah.',''])); stat();}}},x[0]);}).concat([h('button',{class:'btn small',type:'button',onclick:reset},'Ulangi kasus')]));}
  reset();
})();

/* ================= L2: lab R1 dan SW1 ================= */
(function(){
  var nodes={PC:{t:'pc',label:'PC-ADMIN',sub:'10.20.30.50',w:96},SW:{t:'sw',label:'SW1',w:80},R:{t:'rt',label:'R1',r:32},LG:{t:'pc',label:'LAN Gudang',sub:'172.16.20.0/24',w:110}};
  var links=[{a:'PC',b:'SW',bp:'Fa0/2'},{a:'SW',b:'R',ap:'Fa0/1',bp:'Gi0/0'},{a:'R',b:'LG',ap:'Gi0/1'}];
  var POS={wide:{vb:[760,170],PC:[80,85],SW:[270,85],R:[470,85],LG:[670,85]},tall:{vb:[360,520],PC:[180,50],SW:[180,175],R:[180,305],LG:[180,450]}};
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1];});
    var T=drawTopo({vb:P.vb,label:'PC-ADMIN 10.20.30.50 ke SW1 port Fa0/2. SW1 Fa0/1 ke R1 Gi0/0. R1 Gi0/1 ke LAN Gudang 172.16.20.0/24.',nodes:nodes,links:links});
    $('#labSvg').replaceChildren(T.svg);}
  build(); NARROW.addEventListener('change',build);
  var r1, sw, flags={gw:false,far:false};
  function up(dev,n){var f=dev.run.ifs[n]; return !f.shut&&link(dev,n);}
  function link(dev,n){ if(dev===r1.d){ if(n==='GigabitEthernet0/0') return !sw.d.run.ifs['FastEthernet0/1'].shut; return n==='GigabitEthernet0/1';}
    if(n==='FastEthernet0/1') return !r1.d.run.ifs['GigabitEthernet0/0'].shut; return n==='FastEthernet0/2';}
  function ping(dev,ip){var R=r1.d.run.ifs, g0=R['GigabitEthernet0/0'], g1=R['GigabitEthernet0/1'], V=sw.d.run.ifs.Vlan1;
    var g0ok=up(r1.d,'GigabitEthernet0/0')&&up(sw.d,'FastEthernet0/1')&&g0.ip, g1ok=up(r1.d,'GigabitEthernet0/1')&&g1.ip, vok=!V.shut&&V.ip;
    function inG1(x){return g1ok&&sameNet(x,g1.ip,g1.mask)&&(x===g1.ip||x==='172.16.20.10');}
    if(dev===sw.d){ if(!vok) return 'none'; if(ip===V.ip) return 'ok';
      if(sameNet(ip,V.ip,V.mask)){ if(ip==='10.20.30.50') return 'ok'; return g0ok&&ip===g0.ip&&sameNet(g0.ip,V.ip,V.mask)?'ok':'none';}
      if(!sw.d.run.gw||!g0ok||sw.d.run.gw!==g0.ip||!sameNet(g0.ip,V.ip,V.mask)) return 'none';
      return inG1(ip)?'ok':'unreach';}
    if(g0.ip&&ip===g0.ip||g1.ip&&ip===g1.ip) return 'ok';
    if(g0ok&&sameNet(ip,g0.ip,g0.mask)){ if(ip==='10.20.30.50') return 'ok'; return vok&&ip===V.ip&&sameNet(V.ip,g0.ip,g0.mask)?'ok':'none';}
    return inG1(ip)?'ok':'none';}
  var M=[
    {t:'Di R1: ganti hostname menjadi R1.',h:'enable, configure terminal, hostname R1.',ok:function(){return r1.d.run.host==='R1';}},
    {t:'Di R1: pasang 10.20.30.1/24 di Gi0/0 dan nyalakan interface-nya.',h:'interface g0/0, ip address 10.20.30.1 255.255.255.0, no shutdown.',ok:function(){var f=r1.d.run.ifs['GigabitEthernet0/0']; return f.ip==='10.20.30.1'&&f.mask==='255.255.255.0'&&!f.shut;}},
    {t:'Di R1: pasang 172.16.20.1/24 di Gi0/1 dan nyalakan.',h:'interface g0/1, ip address 172.16.20.1 255.255.255.0, no shutdown.',ok:function(){var f=r1.d.run.ifs['GigabitEthernet0/1']; return f.ip==='172.16.20.1'&&f.mask==='255.255.255.0'&&!f.shut;}},
    {t:'Pindah ke SW1: hostname SW1, lalu IP manajemen 10.20.30.5/24 di Vlan1 dan nyalakan.',h:'Klik "Console ke SW1". hostname SW1, interface vlan 1, ip address 10.20.30.5 255.255.255.0, no shutdown.',ok:function(){var v=sw.d.run.ifs.Vlan1; return sw.d.run.host==='SW1'&&v.ip==='10.20.30.5'&&v.mask==='255.255.255.0'&&!v.shut;}},
    {t:'Dari SW1: ping gateway-nya, 10.20.30.1.',h:'Dari mode # (atau pakai do): ping 10.20.30.1.',ok:function(){return flags.gw;}},
    {t:'Dari SW1: ping 172.16.20.1 di subnet lain sampai berhasil.',h:'Kalau gagal, SW1 belum tahu harus lewat mana. ip default-gateway 10.20.30.1 di global configuration.',ok:function(){return flags.far;}},
    {t:'Pasang description di SW1 Fa0/1 dan di R1 Gi0/0 yang menyebut perangkat di seberangnya.',h:'Contoh di SW1: interface fa0/1, description Ke R1 Gi0/0.',ok:function(){return !!sw.d.run.ifs['FastEthernet0/1'].desc&&!!r1.d.run.ifs['GigabitEthernet0/0'].desc;}},
    {t:'Simpan konfigurasi di kedua perangkat.',h:'copy running-config startup-config di R1 dan di SW1.',ok:function(){return r1.d.start&&sw.d.start&&!r1.d.modified&&!sw.d.modified;}}];
  var i=0, box=$('#labMissions');
  function render(){ if(i>=M.length){box.replaceChildren(h('p',{class:'fb ok'},'Semua misi selesai. +30 XP sudah masuk. Kedua console tetap bisa dipakai bebas.')); return;}
    box.replaceChildren(h('p',null,h('b',null,'Misi '+(i+1)+'/'+M.length+': '),M[i].t),h('details',null,h('summary',null,'Butuh petunjuk?'),h('p',{class:'sum'},M[i].h)));}
  function check(){var moved=false; while(i<M.length&&M[i].ok()){i++; moved=true;}
    if(moved){addXp(i>=M.length?30:5); toast(i>=M.length?'Lab konfigurasi dasar selesai! +30 XP':'Misi selesai. +5 XP'); render();}}
  function onEv(ev,d){ if(ev.t==='ping'&&d===sw.d&&ev.ok){ if(ev.ip==='10.20.30.1') flags.gw=true; if(ev.ip==='172.16.20.1') flags.far=true; } check();}
  var NET={link:link,ping:ping};
  r1=makeCon($('#termR1'),{kind:'rt',label:'R1',net:NET,image:'c2900-universalk9-mz.SPA.152-4.M7.bin',flash:[{n:'c2900-universalk9-mz.SPA.152-4.M7.bin',size:98965916}],onEvent:onEv});
  sw=makeCon($('#termSW1'),{kind:'sw',label:'SW1',net:NET,image:'c2960-lanbasek9-mz.150-2.SE4.bin',flash:[{n:'c2960-lanbasek9-mz.150-2.SE4.bin',size:4670455}],cap:64016384,onEvent:onEv});
  function tabTo(which){var isR=which==='r'; $('#termR1').hidden=!isR; $('#termSW1').hidden=isR; $('#tabR1').setAttribute('aria-pressed',String(isR)); $('#tabSW1').setAttribute('aria-pressed',String(!isR));
    var t=(isR?$('#termR1'):$('#termSW1')).querySelector('.term-in'); t.focus({preventScroll:true});}
  $('#tabR1').addEventListener('click',function(){tabTo('r');}); $('#tabSW1').addEventListener('click',function(){tabTo('s');});
  render();
})();

/* ================= L3: lab speed dan duplex ================= */
(function(){
  var OPTS=[['auto','Auto (speed dan duplex auto)'],['100f','Manual 100 Mbps, full'],['100h','Manual 100 Mbps, half'],['10f','Manual 10 Mbps, full'],['10h','Manual 10 Mbps, half']];
  [$('#lnA'),$('#lnB')].forEach(function(s,k){OPTS.forEach(function(o){s.append(h('option',{value:o[0]},o[1]));}); s.value=k?'auto':'100f';});
  var G=[['clean','Up, 100 Mbps full duplex, bersih'],['slow','Up, tapi di kecepatan atau duplex yang lebih rendah'],['mis','Up, tapi duplex mismatch'],['down','Down karena speed tidak cocok']];
  function resolve(x,o){ if(x!=='auto') return {s:x.slice(0,-1),d:x.slice(-1)}; if(o==='auto') return {s:'100',d:'f'}; return {s:o.slice(0,-1),d:'h'};}
  function outcome(a,b){var A=resolve(a,b), B=resolve(b,a), k;
    if(A.s!==B.s) k='down'; else if(A.d!==B.d) k='mis'; else if(A.s==='100'&&A.d==='f') k='clean'; else k='slow'; return {A:A,B:B,k:k};}
  function side(name,me,other,o){var lines=[], up=o.k!=='down';
    lines.push(name+' is '+(up?'up':'down')+', line protocol is '+(up?'up':'down'));
    lines.push('  '+(me.d==='f'?'Full':'Half')+'-duplex, '+me.s+'Mb/s');
    var crc=0, runts=0, col=0, late=0;
    if(o.k==='mis'){ if(me.d==='h'){col=1032; late=214;} else {crc=389; runts=156;} }
    else if(o.k==='slow'&&me.d==='h'){col=37;}
    lines.push('     '+(crc+runts)+' input errors, '+crc+' CRC, 0 frame, 0 overrun, 0 ignored'); lines.push('     '+runts+' runts, 0 giants');
    lines.push('     0 output errors, '+col+' collisions, '+late+' late collision'); return lines.join('\n');}
  var TIME={clean:'Salin file 100 MB: sekitar 9 detik.',slow:null,mis:'Salin file 100 MB: lebih dari 2 menit, karena banyak frame rusak dan harus dikirim ulang.',down:'Salin file gagal: tidak ada link.'};
  function slowTime(o){var t=o.A.s==='10'?85:9; if(o.A.d==='h') t=Math.round(t*1.3); return 'Salin file 100 MB: sekitar '+t+' detik.';}
  var WHY={clean:'Kedua sisi sepakat 100 Mbps full duplex.',slow:'Kedua sisi cocok, tapi di setelan yang lebih lambat. Ini bukan error, tapi belum optimal.',
    mis:'Speed-nya sama, duplex-nya beda. Sisi full mengirim kapan saja, sisi half menganggap itu tabrakan. Lihat late collision di sisi half dan CRC di sisi full.',
    down:'Kedua sisi dipaksa ke kecepatan berbeda, jadi sinyalnya tidak bisa saling dibaca dan link tidak pernah naik.'};
  var guessed=null;
  function render(){var gb=$('#lnGuess'); guessed=null; $('#lnRes').replaceChildren();
    gb.replaceChildren.apply(gb,G.map(function(g){return h('button',{class:'btn',type:'button',onclick:function(){answer(g[0]);}},g[1]);}));}
  function answer(g){ if(guessed) return; guessed=g; var a=$('#lnA').value, b=$('#lnB').value, o=outcome(a,b), ok=g===o.k;
    $$('#lnGuess .btn').forEach(function(x,i){x.disabled=true; if(G[i][0]===o.k) x.classList.add('right'); else if(G[i][0]===g) x.classList.add('wrong');});
    if(a==='auto'&&b!=='auto'||b==='auto'&&a!=='auto') var note='Sisi auto membaca kecepatan '+(a==='auto'?o.B.s:o.A.s)+' Mbps dari lawannya, tapi duplex tidak bisa dibaca, jadi dia memilih half.';
    $('#lnRes').replaceChildren(h('p',{class:'fb '+(ok?'ok':'no')},ok?'Tebakanmu tepat. +5 XP.':'Belum tepat.'),
      h('p',null,WHY[o.k]+(note?' '+note:'')),
      h('div',{class:'grid2'},h('pre',{class:'cli'},'SW1# show interfaces fa0/1\n'+side('FastEthernet0/1',o.A,o.B,o)),h('pre',{class:'cli'},'R2# show interfaces gi0/0\n'+side('GigabitEthernet0/0',o.B,o.A,o))),
      h('p',{class:'sum'},o.k==='slow'?slowTime(o):TIME[o.k]),
      h('div',{class:'ctrl'},h('button',{class:'btn',type:'button',onclick:render},'Coba setelan lain')));
    if(ok) addXp(5);}
  $('#lnA').addEventListener('change',render); $('#lnB').addEventListener('change',render); render();
})();

/* ================= L4: CDP dan LLDP ================= */
(function(){
  var nodes={C:{t:'sw',label:'SW-INTI',w:96},R:{t:'rt',label:'R-PUSAT',r:36},S:{t:'sw',label:'SW-LT2',w:84},L:{t:'pc',label:'srv-linux',w:90},P:{t:'pc',label:'PC',w:56}};
  var links=[{a:'C',b:'R',ap:'Fa0/1',bp:'Gi0/1'},{a:'C',b:'S',ap:'Fa0/2',bp:'Fa0/24'},{a:'C',b:'L',ap:'Fa0/3',bp:'eth0'},{a:'C',b:'P',ap:'Fa0/4'}];
  var POS={wide:{vb:[720,250],C:[360,125],R:[110,60],S:[610,60],L:[110,195],P:[610,195]},tall:{vb:[380,430],C:[190,215],R:[95,60],S:[290,60],L:[95,375],P:[290,375]}};
  function build(){var P=NARROW.matches?POS.tall:POS.wide; Object.keys(nodes).forEach(function(k){nodes[k].x=P[k][0]; nodes[k].y=P[k][1];});
    var T=drawTopo({vb:P.vb,label:'SW-INTI tersambung ke R-PUSAT lewat Fa0/1, ke SW-LT2 lewat Fa0/2, ke server Linux lewat Fa0/3, dan ke sebuah PC lewat Fa0/4.',nodes:nodes,links:links});
    $('#cdpSvg').replaceChildren(T.svg);}
  build(); NARROW.addEventListener('change',build);
  function render(){var cdp=$('#cdpRun').checked, f1=$('#cdpF1').checked, ll=$('#lldpRun').checked;
    $('#cdpF1').disabled=!cdp;
    var C=['Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge','                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone','',pad('Device ID',17)+pad('Local Intrfce',15)+pad('Holdtme',10)+pad('Capability',12)+pad('Platform',11)+'Port ID'];
    if(cdp&&!f1) C.push(pad('R-PUSAT',17)+pad('Fas 0/1',15)+pad('152',10)+pad('R B S I',12)+pad('C2900',11)+'Gig 0/1');
    if(cdp) C.push(pad('SW-LT2',17)+pad('Fas 0/2',15)+pad('171',10)+pad('S I',12)+pad('WS-C2960',11)+'Fas 0/24');
    $('#cdpOut').textContent=cdp?C.join('\n'):'% CDP is not enabled';
    var L=['Capability codes:','    (R) Router, (B) Bridge, (T) Telephone, (C) DOCSIS Cable Device','    (W) WLAN Access Point, (P) Repeater, (S) Station, (O) Other','',pad('Device ID',20)+pad('Local Intf',15)+pad('Hold-time',11)+pad('Capability',12)+'Port ID'];
    var rows=[[ 'R-PUSAT','Fa0/1','120','R','Gi0/1'],['SW-LT2','Fa0/2','120','B','Fa0/24'],['srv-linux','Fa0/3','120','S','eth0']];
    rows.forEach(function(r){L.push(pad(r[0],20)+pad(r[1],15)+pad(r[2],11)+pad(r[3],12)+r[4]);}); L.push('','Total entries displayed: '+rows.length);
    $('#lldpOut').textContent=ll?L.join('\n'):'% LLDP is not enabled';}
  ['#cdpRun','#cdpF1','#lldpRun'].forEach(function(s){$(s).addEventListener('change',render);}); render();
  $('#cdpRead').textContent=['SW-LT5# show cdp neighbors',pad('Device ID',17)+pad('Local Intrfce',15)+pad('Holdtme',10)+pad('Capability',12)+pad('Platform',11)+'Port ID',
    pad('SW-CORE-A',17)+pad('Gig 0/1',15)+pad('137',10)+pad('R S I',12)+pad('WS-C3850',11)+'Gig 1/0/12',
    pad('SW-CORE-B',17)+pad('Gig 0/2',15)+pad('141',10)+pad('R S I',12)+pad('WS-C3850',11)+'Gig 1/0/12',
    pad('AP-LT5-01',17)+pad('Fas 0/3',15)+pad('128',10)+pad('T B I',12)+pad('AIR-AP280',11)+'Gig 0',
    pad('IPPHONE-LT5-10',17)+pad('Fas 0/10',15)+pad('162',10)+pad('H P M',12)+pad('CP-8845',11)+'Port 1'].join('\n');
  var OPT={ca:'SW-CORE-A',cb:'SW-CORE-B',ap:'Access point',ph:'Telepon IP',none:'Tidak terlihat di CDP'};
  var M=[['Gi0/1 di SW-LT5','ca','Baris SW-CORE-A, kolom Local Intrfce: Gig 0/1.'],['Gi0/2 di SW-LT5','cb','SW-CORE-B, di port Gig 1/0/12 miliknya sendiri.'],['Fa0/3 di SW-LT5','ap','AP-LT5-01, platform AIR-AP280.'],['Fa0/10 di SW-LT5','ph','IPPHONE-LT5-10, capability P (Phone).'],['Fa0/11 di SW-LT5','none','Fa0/11 tidak ada di tabel. Bisa jadi PC, printer, atau port kosong.']];
  matchGame('#cdpMatch','#cdpCheck',M,OPT,'Perangkat di ');
})();

/* ================= L5: diagnosis status dan counter ================= */
(function(){
  var DX={adm:'Interface di-shutdown. Jalankan no shutdown.',l1:'Masalah Layer 1: kabel lepas atau rusak, atau perangkat di seberang mati.',l2:'Layer 1 jalan, tapi ada masalah Layer 2 atau speed di kedua sisi tidak cocok.',
    dup:'Duplex mismatch antara kedua sisi link.',cab:'Kabel rusak atau ada interferensi listrik (EMI).'};
  function ifn(){return pick(['FastEthernet0/','GigabitEthernet0/'])+ri(1,12);}
  function brief(n,s,p){return 'Interface              IP-Address      OK? Method Status                Protocol\n'+pad(n,23)+pad('unassigned',16)+'YES unset  '+pad(s,22)+p;}
  var GEN=[
    function(){return {k:'adm',ctx:'Pengguna di meja 14 tidak bisa terhubung.',out:brief(ifn(),'administratively down','down')};},
    function(){return {k:'l1',ctx:'Printer lantai 2 tiba-tiba tidak bisa dipakai.',out:brief(ifn(),'down','down')};},
    function(){return {k:'l2',ctx:'Link antar-switch baru dipasang tapi tidak meneruskan trafik.',out:brief(ifn(),'up','down')};},
    function(){var n=ifn(), lc=ri(120,480); return {k:'dup',ctx:'Transfer file ke server sangat lambat. Port server di-set manual 100/full, port ini dibiarkan auto.',
      out:n+' is up, line protocol is up\n  Half-duplex, 100Mb/s\n     0 input errors, 0 CRC, 0 frame\n     0 output errors, '+(lc*4)+' collisions, '+lc+' late collision'};},
    function(){var n=ifn(), c=ri(200,900); return {k:'dup',ctx:'Link ke switch lain lambat. Port ini di-set manual 100/full, port seberang auto.',
      out:n+' is up, line protocol is up\n  Full-duplex, 100Mb/s\n     '+(c+ri(50,200))+' input errors, '+c+' CRC, 0 frame\n     '+ri(60,180)+' runts, 0 giants\n     0 output errors, 0 collisions, 0 late collision'};},
    function(){var n=ifn(), c=ri(1200,5000); return {k:'cab',ctx:'Kedua sisi link sama-sama auto dan sepakat di full duplex. Kabelnya lewat dekat ruang genset.',
      out:n+' is up, line protocol is up\n  Full-duplex, 100Mb/s\n     '+(c+ri(5,40))+' input errors, '+c+' CRC, 0 frame\n     0 output errors, 0 collisions, 0 late collision'};}];
  var A={ok:0,n:0,done:false,q:null,doneAll:false};
  function newQ(){A.q=pick(GEN)(); A.done=false; var keys=[A.q.k].concat(shuffle(Object.keys(DX).filter(function(k){return k!==A.q.k;})).slice(0,3)); A.keys=shuffle(keys);
    $('#dxBox').replaceChildren(h('p',{class:'qtext',id:'dxQ'},A.q.ctx),h('pre',{class:'cli'},A.q.out),
      h('div',{class:'answers',role:'group','aria-labelledby':'dxQ'},A.keys.map(function(k){return h('button',{class:'btn',type:'button',style:'justify-content:flex-start;text-align:left',onclick:function(){grade(k);}},DX[k]);})));}
  function grade(k){ if(A.done) return; A.done=true; A.n++; var ok=k===A.q.k; if(ok) A.ok++;
    $$('#dxBox .answers .btn').forEach(function(b,j){b.disabled=true; if(A.keys[j]===A.q.k) b.classList.add('right'); else if(A.keys[j]===k) b.classList.add('wrong');});
    $('#dxScore').textContent='Benar '+A.ok+'/'+A.n;
    if(ok&&A.ok===5&&!A.doneAll){A.doneAll=true; addXp(20); toast('Lima diagnosis tepat! +20 XP');}
    $('#dxBox').append(h('div',{class:'explain'},h('p',{class:'fb '+(ok?'ok':'no'),style:'margin-top:0'},ok?'Tepat.':'Belum tepat. Jawabannya: '+DX[A.q.k]),h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',id:'dxNext',onclick:newQ},'Kasus berikutnya'))));
    $('#dxNext').focus();}
  newQ();
})();

/* ================= L6: simulator boot ================= */
(function(){
  var END={normal:'Prompt normal dengan konfigurasi tersimpan',setup:'Setup dialog dengan konfigurasi kosong',rommon:'Berhenti di ROMMON'};
  function flow(img,cfg,bs,reg){var S=[['ROM menjalankan POST (Power On Self Test)','ok'],['ROM menjalankan bootstrap','ok'],['Bootstrap membaca config register: '+reg,'ok']];
    if(reg==='0x2120'){S.push(['0x2120 berarti berhenti di ROM Monitor','end']); return {s:S,e:'rommon'};}
    if(bs==='ok') S.push(['boot system menunjuk image yang ada di Flash','ok']);
    if(bs==='miss') S.push(['File yang ditunjuk boot system tidak ada. Bootstrap mencoba image pertama di Flash','warn']);
    if(bs!=='ok'){ if(!img){S.push(['Tidak ada image IOS di Flash','bad']); return {s:S,e:'rommon'};} S.push(['Bootstrap menemukan image IOS pertama di Flash','ok']);}
    S.push(['Image IOS dimuat dari Flash ke RAM','ok']);
    if(reg==='0x2142'){S.push(['Register 0x2142: startup-config di NVRAM diabaikan','warn']); return {s:S,e:'setup'};}
    if(!cfg){S.push(['NVRAM kosong, tidak ada startup-config','warn']); return {s:S,e:'setup'};}
    S.push(['startup-config dari NVRAM dimuat ke RAM sebagai running-config','ok']); return {s:S,e:'normal'};}
  var busy=false;
  function sync(){var o=$('#bBoot').querySelector('option[value="ok"]'); o.disabled=!$('#bImg').checked; if(!$('#bImg').checked&&$('#bBoot').value==='ok') $('#bBoot').value='none';
    $('#bFlow').replaceChildren(); $('#bFb').textContent=''; $('#bFb').className='fb';
    var g=$('#bGuess'); g.replaceChildren.apply(g,Object.keys(END).map(function(k){return h('button',{class:'btn',type:'button',onclick:function(){run(k);}},END[k]);}));}
  async function run(guess){ if(busy) return; busy=true;
    var f=flow($('#bImg').checked,$('#bCfg').checked,$('#bBoot').value,$('#bReg').value), ol=$('#bFlow');
    $$('#bGuess .btn').forEach(function(b){b.disabled=true;}); ol.replaceChildren();
    for(var i=0;i<f.s.length;i++){ol.append(h('li',{class:'bf-'+f.s[i][1]},f.s[i][0])); await sleep(320);}
    var ok=guess===f.e; $$('#bGuess .btn').forEach(function(b,j){var k=Object.keys(END)[j]; if(k===f.e) b.classList.add('right'); else if(k===guess) b.classList.add('wrong');});
    $('#bFb').className='fb '+(ok?'ok':'no'); $('#bFb').textContent=(ok?'Tepat. +5 XP. ':'Belum tepat. ')+'Hasilnya: '+END[f.e]+'. Ubah setelan di atas untuk mencoba lagi.';
    if(ok) addXp(5); busy=false;}
  ['#bImg','#bCfg','#bBoot','#bReg'].forEach(function(s){$(s).addEventListener('change',sync);}); sync();
})();

/* ================= L7: password recovery ================= */
(function(){
  var IMG='c2900-universalk9-mz.SPA.152-4.M7.bin', con, i, warned;
  function startCfg(){var c=blankCfg('rt'); c.host='R-GUDANG'; c.secret='Gdg'+ri(1000,9999)+'#lupa';
    c.ifs['GigabitEthernet0/0']=Object.assign(c.ifs['GigabitEthernet0/0'],{ip:'10.31.0.1',mask:'255.255.255.0',shut:false,desc:'Ke SW-GUDANG'});
    c.ifs['GigabitEthernet0/1']=Object.assign(c.ifs['GigabitEthernet0/1'],{ip:'10.31.9.1',mask:'255.255.255.0',shut:false,desc:'Ke kamera CCTV'}); return c;}
  var NET={link:function(d,n){return n!=='GigabitEthernet0/2';}};
  var M=[
    {t:'Masuk ke ROMMON: klik "Matikan lalu nyalakan", lalu tekan Break saat diminta.',h:'Tombol Break baru aktif selama router menunggu di awal boot. Ctrl+C di kolom ketik juga bisa.',ok:function(d,st){return st.mode==='rommon';}},
    {t:'Suruh router mengabaikan startup-config di boot berikutnya, lalu jalankan ulang dari ROMMON.',h:'confreg 0x2142, lalu reset. Saat diminta Break lagi, cukup tekan Enter.',ok:function(d,st,ev){return ev.t==='booted'&&ev.reg==='0x2142';}},
    {t:'Jawab no di setup dialog, lalu masuk ke Privileged EXEC. Kali ini tidak ada password yang diminta.',h:'no, lalu Enter, lalu enable.',ok:function(d,st){return st.mode==='priv'&&d.reg==='0x2142';}},
    {t:'Kembalikan konfigurasi lama ke running-config. Hati-hati dengan arah copy-nya.',h:'copy startup-config running-config. Prompt-nya akan berubah jadi R-GUDANG#.',ok:function(d){return d.run.host==='R-GUDANG';}},
    {t:'Pasang enable secret baru yang kamu ingat.',h:'configure terminal, lalu enable secret (kata sandi baru).',ok:function(d){return !!d.run.secret&&(!d.start||d.run.secret!==d.start.secret);}},
    {t:'Cek interface dengan show ip interface brief, lalu nyalakan lagi Gi0/0 dan Gi0/1.',h:'interface g0/0, no shutdown, lalu interface g0/1, no shutdown.',ok:function(d){return !d.run.ifs['GigabitEthernet0/0'].shut&&!d.run.ifs['GigabitEthernet0/1'].shut;}},
    {t:'Kembalikan config register supaya boot berikutnya normal.',h:'Di global configuration: config-register 0x2102.',ok:function(d){return d.regNext==='0x2102';}},
    {t:'Simpan konfigurasi.',h:'copy running-config startup-config.',ok:function(d){return d.start&&d.start.secret===d.run.secret&&!d.start.ifs['GigabitEthernet0/0'].shut&&!d.start.ifs['GigabitEthernet0/1'].shut&&!d.modified;}},
    {t:'Reload dan pastikan router boot normal: hostname R-GUDANG, interface up, dan enable meminta secret yang baru.',h:'reload, Enter, Enter, lalu show ip interface brief setelah enable.',ok:function(d,st,ev){return ev.t==='booted'&&!ev.blank&&d.reg==='0x2102'&&d.run.host==='R-GUDANG';}}];
  var box=$('#pwMissions');
  function render(){ if(i>=M.length){box.replaceChildren(h('p',{class:'fb ok'},'Akses R-GUDANG pulih tanpa kehilangan konfigurasi. +40 XP sudah masuk.'),h('button',{class:'linkbtn',type:'button',onclick:setup},'Ulangi skenario')); return;}
    put(box,h('p',null,h('b',null,'Misi '+(i+1)+'/'+M.length+': '),M[i].t),h('details',null,h('summary',null,'Butuh petunjuk?'),h('p',{class:'sum'},M[i].h)),
      warned?h('p',{class:'warn'},warned,' ',h('button',{class:'linkbtn',type:'button',onclick:setup},'Ulangi skenario')):null);}
  function onEv(ev,d,st){
    if(ev.t==='saved'&&d.start.host!=='R-GUDANG'&&i<4){warned='Startup-config lama baru saja tertimpa konfigurasi kosong. Di router sungguhan, konfigurasinya hilang dan harus dibuat ulang dari backup.'; render(); return;}
    var moved=false; while(i<M.length&&M[i].ok(d,st,ev)){i++; moved=true; ev={t:'x'};}
    if(moved){addXp(i>=M.length?40:5); toast(i>=M.length?'Password recovery berhasil! +40 XP':'Misi selesai. +5 XP'); render();}}
  function setup(){i=0; warned=null; con=makeCon($('#termPw'),{kind:'rt',label:'R-GUDANG',net:NET,power:true,start:startCfg(),image:IMG,flash:[{n:IMG,size:98965916}],onEvent:onEv,
    intro:['[Simulator] Kamu tersambung lewat kabel console ke R-GUDANG.','']}); render();}
  setup();
})();

/* ================= L8: boss backup, upgrade, pemulihan ================= */
(function(){
  var OLD='c2900-universalk9-mz.SPA.152-4.M7.bin', NEW='c2900-universalk9-mz.SPA.157-3.M9.bin', con, tftp, i, disaster;
  function startCfg(){var c=blankCfg('rt'); c.host='R-PUSAT';
    c.ifs['GigabitEthernet0/0']=Object.assign(c.ifs['GigabitEthernet0/0'],{ip:'10.40.0.1',mask:'255.255.255.0',shut:false,desc:'Ke SW-SERVER'});
    c.ifs['GigabitEthernet0/1']=Object.assign(c.ifs['GigabitEthernet0/1'],{ip:'10.40.8.1',mask:'255.255.255.0',shut:false,desc:'Ke LAN staf'}); return c;}
  var NET={link:function(d,n){return n!=='GigabitEthernet0/2';},
    tftp:function(d,ip){var f=d.run.ifs['GigabitEthernet0/0']; return ip===tftp.ip&&!f.shut&&!!f.ip&&sameNet(f.ip,ip,f.mask);},
    ping:function(d,ip){var f=d.run.ifs['GigabitEthernet0/0']; if(ip==='10.40.0.1'||ip==='10.40.8.1') return 'ok'; return (ip===tftp.ip&&!f.shut&&sameNet(f.ip,ip,f.mask))?'ok':'none';},
    romLink:function(){return true;},rgw:function(g){return g==='10.40.0.1';}};
  var M=[
    {t:'Backup running-config ke Flash dengan nama file buatanmu sendiri.',h:'copy running-config flash:, lalu ketik nama, misalnya backup-pusat.cfg.',ok:function(d){return d.flash.some(function(f){return !isImg(f)&&f.n!=='running-config';});}},
    {t:'Backup startup-config ke server TFTP 10.40.0.50.',h:'copy startup-config tftp:, alamat 10.40.0.50, nama file bebas.',ok:function(){return Object.keys(tftp.files).some(function(k){return tftp.files[k].kind==='cfg';});}},
    {t:'Backup image IOS yang sedang dipakai ke server TFTP.',h:'show flash: untuk melihat nama persisnya. Lalu copy flash: tftp: dan ketik nama file itu.',ok:function(){return !!tftp.files[OLD];}},
    {t:'Ambil image baru '+NEW+' dari TFTP ke Flash.',h:'copy tftp: flash:, alamat 10.40.0.50, lalu nama file persis seperti di daftar server.',ok:function(d){return d.flash.some(function(f){return f.n===NEW;});}},
    {t:'Pastikan router memakai image baru saat boot berikutnya, lalu simpan.',h:'Global configuration: boot system flash:'+NEW+'. Lalu copy running-config startup-config.',ok:function(d){return d.start&&d.start.boot===NEW;}},
    {t:'Reload, lalu buktikan dengan show version bahwa versinya sudah 15.7.',h:'reload, Enter saat diminta Break, lalu show version.',ok:function(d,st,ev){return ev.t==='version'&&d.image===NEW;}},
    {t:'Bencana: semua image di Flash terhapus dan router restart. Pulihkan dari ROMMON.',h:'Di ROMMON: IP_ADDRESS=10.40.0.1, IP_SUBNET_MASK=255.255.255.0, DEFAULT_GATEWAY=10.40.0.1, TFTP_SERVER=10.40.0.50, TFTP_FILE=(nama image), lalu tftpdnld, y, dan reset.',ok:function(d,st,ev){return disaster&&ev.t==='booted'&&!!d.image;}}];
  var box=$('#upMissions');
  function pips(){var p=$('#bossPips'), left=M.length-i; p.setAttribute('aria-label','Pertahanan boss '+left+' dari '+M.length); p.replaceChildren.apply(p,M.map(function(_,k){return h('i',{class:k<left?'on':null});}));}
  function render(){pips();
    if(i>=M.length){box.replaceChildren(h('p',{class:'fb ok'},'Boss kalah! R-PUSAT jalan dengan IOS 15.7 dan kamu sudah membuktikan bisa memulihkannya dari nol. +60 XP.'),h('p',{class:'sum'},'Perhatikan: tftpdnld menghapus seluruh isi Flash, termasuk backup konfigurasi yang kamu simpan di sana. Backup di TFTP yang menyelamatkan.'),h('button',{class:'linkbtn',type:'button',onclick:setup},'Ulangi boss')); return;}
    var extra=null;
    if(i===6&&!disaster) extra=h('div',{class:'ctrl'},h('button',{class:'btn primary',type:'button',onclick:boom},'Jalankan bencana'));
    put(box,h('p',null,h('b',null,'Misi '+(i+1)+'/'+M.length+': '),M[i].t),h('details',null,h('summary',null,'Butuh petunjuk?'),h('p',{class:'sum'},M[i].h)),extra);}
  function lists(){var t=$('#tftpList'), f=$('#flashList');
    t.replaceChildren.apply(t,Object.keys(tftp.files).map(function(k){return h('li',null,h('span',{class:'mono'},k),' ',h('span',{class:'muted'},tftp.files[k].size+' B'));}));
    f.replaceChildren.apply(f,con.d.flash.length?con.d.flash.map(function(x){return h('li',null,h('span',{class:'mono'},x.n),' ',h('span',{class:'muted'},x.size+' B'));}):[h('li',{class:'muted'},'(kosong)')]);}
  function boom(){disaster=true; con.d.flash=con.d.flash.filter(function(f){return !isImg(f);});
    con.print(''); con.print('[Simulator] Seorang rekan menjalankan delete untuk semua file .bin di Flash, lalu listrik gedung padam.'); render(); con.power(); lists();
    $('#termUp .term-in').focus();}
  function onEv(ev,d,st){var moved=false; while(i<M.length&&i<6+(disaster?1:0)&&M[i].ok(d,st,ev)){i++; moved=true; ev={t:'x'};}
    if(moved){addXp(i>=M.length?60:5); toast(i>=M.length?'Boss Console Quest kalah! +60 XP':'Serangan kena. +5 XP'); render();}}
  function setup(){i=0; disaster=false; tftp={ip:'10.40.0.50',files:{}}; tftp.files[NEW]={size:106319700,kind:'img'};
    con=makeCon($('#termUp'),{kind:'rt',label:'R-PUSAT',net:NET,tftp:tftp,power:true,start:startCfg(),image:OLD,flash:[{n:OLD,size:98965916}],mode:'priv',onEvent:onEv,onChange:function(){lists();},
      intro:['[Simulator] Kamu sudah login ke R-PUSAT di mode privileged.','']});
    render(); lists();}
  setup();
})();

/* ================= L9: arena ================= */
(function(){
  var A={total:0,ok:0,streak:0,done:false,q:null};
  function mc(text,correct,wrongs,explain,code){wrongs=wrongs.filter(function(w,i,a){return w!==correct&&a.indexOf(w)===i;}); var opts=shuffle([correct].concat(shuffle(wrongs).slice(0,3))); return {text:text,code:code||null,opts:opts,a:opts.indexOf(correct),explain:explain};}
  var STEPS=['Definisikan masalah','Kumpulkan informasi','Analisis informasi','Coret penyebab yang tidak mungkin','Ajukan dugaan','Uji dugaan','Selesaikan dan dokumentasikan'];
  var GEN={
    ts:function(){ if(Math.random()<.5){var k=ri(0,5); return mc('Dalam metode troubleshooting Cisco, langkah sesudah "'+STEPS[k]+'" adalah...',STEPS[k+1],STEPS,'Urutannya: '+STEPS.join(', ')+'.');}
      var I=[['Gejalanya fisik: lampu port mati semua','Bottom up',['Top down','Divide and conquer','Tukar komponen'],'Mulai dari Layer 1 kalau gejalanya fisik.'],
        ['Keluhan hanya di satu aplikasi, jaringan lain normal','Top down',['Bottom up','Divide and conquer','Telusuri jalur'],'Mulai dari aplikasi.'],
        ['Belum ada petunjuk, mulai dari ping di Layer 3','Divide and conquer',['Top down','Bottom up','Bandingkan konfigurasi'],'Divide and conquer mulai di tengah.'],
        ['Satu dari banyak switch sejenis bermasalah','Bandingkan konfigurasi',['Bottom up','Telusuri jalur','Top down'],'Bandingkan dengan switch yang sehat.'],
        ['Curiga kabel atau modul SFP','Tukar komponen',['Top down','Divide and conquer','Bandingkan konfigurasi'],'Ganti komponennya dan lihat apakah masalahnya ikut pindah.']];
      var it=pick(I); return mc('Teknik yang paling pas: '+it[0]+'?',it[1],it[2],it[3]);},
    ping:function(){var I=[['!!!!!','Kelima ping dibalas'],['.!!!!','Ping pertama habis waktu karena ARP, sisanya berhasil'],['.....','Tidak ada balasan sama sekali'],['U.U.U','Router di jalur membalas destination unreachable']];
      if(Math.random()<.7){var it=pick(I); return mc('Hasil ping di router Cisco ini artinya...',it[1],I.map(function(x){return x[1];}),'Simbol ping: ! balasan, . habis waktu, U unreachable.',it[0]);}
      var J=[['telnet 10.9.0.5 22: Connection refused','Host terjangkau, tapi tidak ada layanan di port 22',['Host mati','Kabel putus','SSH berjalan normal'],'Penolakan dikirim oleh host itu sendiri.'],
        ['traceroute berhenti di hop 3 dengan !H','Hop 3 terjangkau, tapi tidak bisa meneruskan ke tujuan',['Tujuan berhasil dicapai','Hop 1 mati','DNS salah'],'Cari masalahnya di sekitar hop 3.']];
      var j=pick(J); return mc('Hasil ini artinya...',j[1],j[2],j[3],j[0]);},
    cfg:function(){var I=[['Memberi IP manajemen ke switch Layer 2','interface vlan 1, lalu ip address',['interface fa0/1, lalu ip address','ip management','hostname dengan IP'],'IP switch dipasang di SVI VLAN 1.'],
        ['Supaya switch bisa dihubungi dari subnet lain','ip default-gateway',['ip route','default-router','ip name-server'],'Switch Layer 2 memakai ip default-gateway.'],
        ['Menyalakan interface router yang baru diberi IP','no shutdown',['shutdown','enable','ip enable'],'Interface router mati secara default.'],
        ['Mematikan CDP di semua interface','no cdp run',['no cdp enable','cdp off','no lldp run'],'no cdp run di global configuration.'],
        ['Mematikan CDP di satu interface saja','no cdp enable',['no cdp run','shutdown','no lldp transmit'],'Perintah interface: no cdp enable.'],
        ['Menyalakan LLDP di perangkat Cisco','lldp run',['cdp run','lldp enable','lldp on'],'Di global configuration: lldp run.'],
        ['Memaksa port ke 100 Mbps full duplex','speed 100 dan duplex full',['speed full 100','bandwidth 100','duplex 100'],'Dua perintah terpisah di interface.']];
      var it=pick(I); return mc('Perintah untuk: '+it[0]+'?',it[1],it[2],it[3]);},
    dup:function(){var I=[['Auto lawan auto','Keduanya 100 Mbps full duplex',['Duplex mismatch','Link down','Keduanya half duplex'],'Dua sisi auto bernegosiasi ke setelan terbaik.'],
        ['Manual 100/full lawan auto','Duplex mismatch: sisi auto jatuh ke half',['Keduanya full','Link down','Keduanya 10 Mbps'],'Duplex tidak bisa dibaca oleh sisi auto.'],
        ['Manual 100/full lawan manual 10/full','Link down karena speed berbeda',['Duplex mismatch','Jalan di 10 Mbps','Jalan di 100 Mbps'],'Speed yang dipaksa berbeda membuat link tidak naik.'],
        ['Manual 100/half lawan auto','Jalan di 100 Mbps half duplex, cocok tapi lebih lambat',['Duplex mismatch','Link down','100 Mbps full'],'Sisi auto memilih half, sama dengan lawannya.']];
      var it=pick(I); return mc('Setelan link: '+it[0]+'. Hasilnya?',it[1],it[2],it[3]);},
    st:function(){var I=[['administratively down / down','Interface di-shutdown, perlu no shutdown'],['down / down','Masalah Layer 1: kabel atau perangkat seberang'],['up / down','Layer 2 bermasalah atau speed tidak cocok'],['up / up tapi late collision naik','Duplex mismatch'],['up / up tapi CRC naik di link yang setelannya cocok','Kabel rusak atau interferensi']];
      var it=pick(I); return mc('Status atau gejala: '+it[0]+'. Penyebab paling mungkin?',it[1],I.map(function(x){return x[1];}),'Lihat tabel di Level 5.');},
    boot:function(){var I=[['Config register 0x2142','Muat IOS tapi abaikan startup-config',['Boot normal','Masuk ROMMON','Hapus NVRAM']],['Config register 0x2102','Boot normal',['Abaikan startup-config','Masuk ROMMON','Boot dari TFTP']],['Config register 0x2120','Masuk ROMMON',['Boot normal','Abaikan startup-config','Setup dialog']],
        ['Flash tidak berisi image IOS','Router berhenti di ROMMON',['Setup dialog','Boot normal','Boot dari NVRAM']],['NVRAM kosong, image ada, register 0x2102','Setup dialog',['ROMMON','Boot dengan konfigurasi lama','Router mati']],
        ['Isi memori ini hilang saat listrik mati','RAM',['NVRAM','Flash','ROM']],['startup-config disimpan di','NVRAM',['RAM','Flash','ROM']],['POST dan bootstrap disimpan di','ROM',['Flash','NVRAM','RAM']]];
      var it=pick(I); return mc(it[0]+'?',it[1],it[2],'Lihat Level 6.');},
    mgmt:function(){var I=[['Backup image IOS ke server TFTP','copy flash: tftp:',['copy tftp: flash:','copy run tftp:','backup flash']],['Mengambil image baru dari TFTP ke Flash','copy tftp: flash:',['copy flash: tftp:','tftpdnld','boot system tftp']],
        ['Memilih image yang dipakai saat boot','boot system flash:nama-file',['config-register 0x2102','copy tftp: flash:','reload flash']],['Factory reset','write erase, lalu reload',['reload saja','delete flash:','copy run start']],
        ['Langkah pertama di ROMMON saat password recovery','confreg 0x2142',['confreg 0x2102','copy start run','tftpdnld']],['Langkah yang wajib sebelum copy run start saat password recovery','copy startup-config running-config',['write erase','config-register 0x2142','reload']],
        ['Mengambil image dari TFTP saat sudah di ROMMON','tftpdnld setelah variabel TFTP di-set',['copy tftp: flash:','boot tftp','confreg']]];
      var it=pick(I); return mc('Perintah untuk: '+it[0]+'?',it[1],it[2],'Lihat Level 7 dan 8.');}
  };
  function newQ(){var mode=$('#aMode').value, k=mode==='mix'?pick(Object.keys(GEN)):mode; A.q=GEN[k](); A.done=false; render();}
  function render(){var q=A.q, box=$('#aBox');
    box.replaceChildren.apply(box,[h('div',{class:'qtext',id:'aQ'},q.text), q.code?h('pre',{class:'cli'},q.code):null,
      h('div',{class:'answers',role:'group','aria-labelledby':'aQ'},q.opts.map(function(o,i){return h('button',{class:'btn',type:'button',style:'justify-content:flex-start;text-align:left',onclick:function(){grade(i);}},o);}))].filter(Boolean));}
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
