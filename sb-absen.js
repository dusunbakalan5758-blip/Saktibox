/* Sakti Box – Absen & Gaji (dipakai Panel admin). Karyawan mengabsen lewat absen.html. */
(function(){
"use strict";
var AB={v:"hari",d:"",ym:"",ef:null,mm:""},ATD={},KEY={emp:"sb_emp_v1",att:"sb_att_v1",adj:"sb_adj_v1",pay:"sb_payroll_v1",set:"sb_abset_v1"};
var HRN=["Min","Sen","Sel","Rab","Kam","Jum","Sab"],BLN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
var DEFS={tol:10,pt:0,wd:[1,2,3,4,5,6],sk:1,cu:1,iz:0,ot:1};
function J(k,d){try{return JSON.parse(localStorage.getItem(k)||"null")||d}catch(e){return d}}
function W(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){SB.toast("Gagal menyimpan");return false}}
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function R(n){return "Rp"+Math.round(n||0).toLocaleString("id-ID")}
function P2(n){return ("0"+n).slice(-2)}
function wib(ms){return new Date(ms+7*36e5)}
function ymdW(ms){var d=wib(ms);return d.getUTCFullYear()+"-"+P2(d.getUTCMonth()+1)+"-"+P2(d.getUTCDate())}
function hmW(ms){var d=wib(ms);return P2(d.getUTCHours())+":"+P2(d.getUTCMinutes())}
function modW(ms){var d=wib(ms);return d.getUTCHours()*60+d.getUTCMinutes()}
function toMs(d,t){var p=d.split("-"),q=String(t||"").split(":");if(q.length<2||q[0]==="")return null;return Date.UTC(+p[0],p[1]-1,+p[2],+q[0]-7,+q[1])}
function dow(d){var p=d.split("-");return new Date(Date.UTC(+p[0],p[1]-1,+p[2])).getUTCDay()}
function today(){return ymdW(Date.now())}
function labD(k){var p=k.split("-");return HRN[dow(k)]+", "+(+p[2])+" "+BLN[p[1]-1].slice(0,3)}
function labM(ym){var p=ym.split("-");return BLN[p[1]-1]+" "+p[0]}
function mins(t){var q=String(t||"").split(":");return q.length<2?0:(+q[0])*60+(+q[1])}
function monthDays(ym){var p=ym.split("-"),n=new Date(Date.UTC(+p[0],+p[1],0)).getUTCDate(),o=[];for(var i=1;i<=n;i++)o.push(ym+"-"+P2(i));return o}
function SET(){return Object.assign({},DEFS,J(KEY.set,{}))}
function EMPS(){return J(KEY.emp,[])}
function eById(id){return EMPS().filter(function(e){return e.id===id})[0]}
function uid(){return "k"+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
/* catatan efektif: koreksi admin menimpa catatan karyawan */
function rec(e,d){var b=e.u&&ATD[e.u]&&ATD[e.u].d&&ATD[e.u].d[d]||null,o=(J(KEY.att,{})[e.id]||{})[d]||null;if(!b&&!o)return null;return Object.assign({},b||{},o||{})}
function dayInfo(e,d,S){
  var r=rec(e,d),wd=S.wd.indexOf(dow(d))>=0,t=today();
  if(e.ms&&d<e.ms)return {st:"-"};
  if(r&&r.st==="libur")return {st:"libur"};
  if(r&&r.st&&r.st!=="hadir"&&r.st!=="auto"){if(r.q)return {st:"menunggu",req:r.st,n:r.n};return {st:r.st,n:r.n}}
  var si=mins(e.si||"06:00"),so=mins(e.so||"14:00"),sl=Math.max(1,so-si);
  if(r&&r.i){
    var wk=r.o?Math.max(0,Math.round((r.o-r.i)/60000)):sl,late=Math.max(0,modW(r.i)-si-S.tol),ot=S.ot?Math.max(0,wk-sl):0;
    if(!wd){ot=S.ot?wk:0}
    return {st:"hadir",i:r.i,o:r.o||0,wk:wk,late:late,ot:ot,noOut:!r.o,extra:!wd,n:r.n}}
  if(!wd)return {st:"libur"};
  if(d>t)return {st:"-"};
  if(d===t)return {st:"belum"};
  return {st:"alpa"}}
function calc(e,ym,A){
  var S=SET(),days=monthDays(ym),t=today(),c={hadir:0,izin:0,sakit:0,cuti:0,alpa:0,late:0,ot:0,wk:0,wdays:0,noOut:0},i;
  days.forEach(function(d){if(S.wd.indexOf(dow(d))>=0&&!(e.ms&&d<e.ms)){var r=rec(e,d);if(!(r&&r.st==="libur"))c.wdays++}});
  days.forEach(function(d){var x=dayInfo(e,d,S);if(x.st==="hadir"){c.hadir++;c.late+=x.late;c.ot+=x.ot;c.wk+=x.wk;if(x.noOut)c.noOut++}else if(x.st==="izin"||x.st==="sakit"||x.st==="cuti"||x.st==="alpa")c[x.st]++});
  var rate=+e.rate||0,pd=c.wdays?rate/c.wdays:0,base=0,pk=e.pk||"harian";
  var pay={sakit:S.sk?1:0,cuti:S.cu?1:0,izin:S.iz?1:0};
  if(pk==="harian")base=rate*(c.hadir+c.sakit*pay.sakit+c.cuti*pay.cuti+c.izin*pay.izin);
  else if(pk==="bulanan")base=Math.max(0,rate-pd*(c.alpa+c.izin*(1-pay.izin)+c.sakit*(1-pay.sakit)+c.cuti*(1-pay.cuti)));
  else base=rate*(c.wk/60);
  base=Math.round(base);
  var mk=Math.round((+e.mk||0)*c.hadir),tj=Math.round(+e.tj||0),lm=Math.round((+e.lm||0)*c.ot/60),tl=Math.round((+S.pt||0)*c.late);
  var a=((A||{})[e.id])||{},bo=Math.round(+a.bo||0),ks=Math.round(+a.ks||0),pl=Math.round(+a.pl||0);
  var total=base+mk+tj+lm+bo-tl-ks-pl;
  return {id:e.id,n:e.n,role:e.role||"",pk:pk,c:c,base:base,mk:mk,tj:tj,lm:lm,bo:bo,tl:tl,ks:ks,pl:pl,total:total,nb:a.nb||""}}
function slipText(r,ym){var c=r.c,L=["*SLIP GAJI SAKTI BOX*","Nama: "+r.n+(r.role?" ("+r.role+")":""),"Periode: "+labM(ym),"",
  "Hadir: "+c.hadir+" hari"+(c.izin||c.sakit||c.cuti||c.alpa?" (izin "+c.izin+", sakit "+c.sakit+", cuti "+c.cuti+", alpa "+c.alpa+")":""),"Jam kerja: "+Math.floor(c.wk/60)+" j "+P2(c.wk%60)+" m"+(c.late?" · telat "+c.late+" menit":""),"",
  "Gaji ("+(r.pk==="harian"?"harian":r.pk==="bulanan"?"bulanan":"per jam")+"): "+R(r.base)];
  if(r.mk)L.push("Uang makan: "+R(r.mk));if(r.tj)L.push("Tunjangan: "+R(r.tj));if(r.lm)L.push("Lembur ("+Math.floor(c.ot/60)+" j "+P2(c.ot%60)+" m): "+R(r.lm));if(r.bo)L.push("Bonus: "+R(r.bo));
  if(r.tl)L.push("Potongan telat: -"+R(r.tl));if(r.ks)L.push("Kasbon: -"+R(r.ks));if(r.pl)L.push("Potongan lain: -"+R(r.pl));if(r.nb)L.push("Catatan: "+r.nb);
  L.push("","*Total diterima: "+R(r.total)+"*","Terima kasih atas kerja kerasnya 🙏");return L.join("\n")}
function waNum(n){n=String(n||"").replace(/\D/g,"");if(n.charAt(0)==="0")n="62"+n.slice(1);return n}
/* ---------- tampilan ---------- */
function nav(){return '<div class="row" style="flex-wrap:wrap;margin:8px 0">'+[["hari","🕒 Absensi"],["kar","👥 Karyawan"],["gaji","💰 Gaji"],["set","⚙️ Aturan"]].map(function(x){return '<button class="chip'+(AB.v===x[0]?" on":"")+'" data-abv="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'}
window.absV=function(){
  if(!AB.d)AB.d=today();if(!AB.ym)AB.ym=today().slice(0,7);
  var h=nav();
  h+=AB.v==="kar"?karV():AB.v==="gaji"?gajiV():AB.v==="set"?setV():hariV();
  return h};
function stLabel(x){
  if(x.st==="hadir")return '<span class="bd">✔ Hadir</span>'+(x.late?' <span class="bd w">telat '+x.late+' m</span>':'')+(x.noOut?' <span class="bd w">belum pulang</span>':'')+(x.extra?' <span class="bd">hari libur</span>':'');
  if(x.st==="menunggu")return '<span class="bd w">⏳ Ajukan '+E(x.req)+'</span>';
  if(x.st==="belum")return '<span class="bd w">Belum masuk</span>';
  if(x.st==="alpa")return '<span class="bd e">Alpa</span>';
  if(x.st==="libur")return '<span class="bd">Libur</span>';
  if(x.st==="-")return '<small>–</small>';
  return '<span class="bd">'+E(x.st)+'</span>'}
function hariV(){
  var S=SET(),L=EMPS().filter(function(e){return e.on!==0}),d=AB.d,h='<div class="card"><b>🕒 Absensi harian</b><label class="f">Tanggal</label><input type="date" data-abd="1" value="'+E(d)+'"><small>Karyawan dengan akun mengabsen sendiri lewat halaman absen. Kamu bisa menambah atau mengoreksi jam di sini, dan koreksi ini yang dipakai untuk menghitung gaji.</small></div>';
  if(!L.length)return h+'<div class="card"><small>Belum ada karyawan. Tambahkan di tab Karyawan.</small></div>';
  var pend=0;
  h+=L.map(function(e){var r=rec(e,d)||{},x=dayInfo(e,d,S),ov=((J(KEY.att,{})[e.id]||{})[d])||null;if(x.st==="menunggu")pend++;
    return '<div class="card" data-abe="'+E(e.id)+'"><div class="row" style="justify-content:space-between"><b>'+E(e.n)+'</b>'+stLabel(x)+'</div><small>'+E(e.role||"")+(e.si?" · shift "+E(e.si)+"–"+E(e.so):"")+(r.is==="dev"||r.os==="dev"?" · ⚠️ jam HP":"")+(ov?" · dikoreksi admin":"")+(r.n?" · 📝 "+E(r.n):"")+'</small>'+
     '<div class="row" style="margin-top:8px"><div style="flex:1"><small>Masuk</small><input type="time" data-abi="'+E(e.id)+'" value="'+(r.i?hmW(r.i):"")+'"></div><div style="flex:1"><small>Pulang</small><input type="time" data-abo="'+E(e.id)+'" value="'+(r.o?hmW(r.o):"")+'"></div></div>'+
     '<div class="row" style="margin-top:6px"><select data-abt="'+E(e.id)+'" style="flex:1">'+[["","Otomatis (hadir bila ada jam)"],["izin","Izin"],["sakit","Sakit"],["cuti","Cuti"],["alpa","Alpa"],["libur","Libur"]].map(function(o){var cur=(r.st&&r.st!=="hadir"&&!r.q)?r.st:(r.q?"":"");return '<option value="'+o[0]+'"'+(o[0]===cur?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select><input data-abn="'+E(e.id)+'" placeholder="Catatan" value="'+E(r.n||"")+'" style="flex:1"></div>'+
     '<div class="row" style="flex-wrap:wrap;margin-top:8px"><button class="btn" data-absv="'+E(e.id)+'">Simpan</button>'+(r.q?'<button class="btn o" data-abok="'+E(e.id)+'">✅ Setujui '+E(r.st)+'</button><button class="btn r" data-abno="'+E(e.id)+'">Tolak</button>':'')+(!r.i&&!r.q?'<button class="btn o" data-abnw="'+E(e.id)+'|i">Masuk sekarang</button>':'')+(r.i&&!r.o?'<button class="btn o" data-abnw="'+E(e.id)+'|o">Pulang sekarang</button>':'')+(ov?'<button class="btn r" data-abrs="'+E(e.id)+'">Batalkan koreksi</button>':'')+'</div></div>'}).join("");
  return h}
function karV(){
  var L=EMPS(),f=AB.ef,h='<div class="card"><b>👥 Karyawan</b><br><small>Karyawan yang punya HP absen sendiri di halaman absen. Yang tidak punya HP tetap bisa kamu absenkan di tab Absensi.</small><div class="row" style="margin-top:8px"><input readonly value="'+E(link())+'" id="abl" style="flex:1"><button class="btn o" data-abcp="1">Salin tautan absen</button></div><small>Kirim tautan ini ke karyawan. Mereka membuka dengan akun Sakti Box, lalu mengirim ID yang tampil ke kamu.</small></div>';
  h+='<div class="card"><button class="btn" data-abne="1" style="width:100%">➕ Tambah karyawan</button></div>';
  if(f)h+=formV(f);
  h+=L.map(function(e){return '<div class="card"><div class="row" style="justify-content:space-between"><b>'+E(e.n)+(e.on===0?' <small>(nonaktif)</small>':'')+'</b><button class="btn o" data-abed="'+E(e.id)+'">Ubah</button></div><small>'+E(e.role||"")+' · '+(e.pk==="bulanan"?"bulanan ":e.pk==="jam"?"per jam ":"harian ")+R(e.rate)+(e.mk?" · makan "+R(e.mk):"")+(e.tj?" · tunjangan "+R(e.tj):"")+(e.lm?" · lembur "+R(e.lm)+"/jam":"")+'<br>Shift '+E(e.si||"06:00")+'–'+E(e.so||"14:00")+(e.u?' · akun tertaut …'+E(String(e.u).slice(-6)):' · tanpa akun (diabsenkan admin)')+'</small></div>'}).join("")||'<div class="card"><small>Belum ada karyawan.</small></div>';
  return h}
function link(){var p=location.href.split("#")[0].split("?")[0];return p.replace(/[^\/]*$/,"")+"absen.html"}
function formV(f){
  var ids=Object.keys(window.STFS||{});
  return '<div class="card"><b>'+(f.old?"Ubah karyawan":"Karyawan baru")+'</b>'+
   '<label class="f">Nama</label><input data-aff="n" value="'+E(f.n)+'"><label class="f">Peran (mis. Dapur, Kasir, Kurir)</label><input data-aff="role" value="'+E(f.role)+'">'+
   '<label class="f">ID akun karyawan (opsional, untuk absen sendiri)</label><input data-aff="u" list="abu" placeholder="u_xxxxxxxx" value="'+E(f.u)+'"><datalist id="abu">'+ids.map(function(u){return '<option value="'+E(u)+'">'+E((window.STFS[u]||{}).n||"")+'</option>'}).join("")+'</datalist><small>Karyawan membuka halaman absen, lalu mengirim ID yang tampil. Akun didaftarkan otomatis saat disimpan.</small>'+
   '<label class="f">Nomor WhatsApp (untuk slip, opsional)</label><input data-aff="ph" inputmode="tel" value="'+E(f.ph)+'">'+
   '<label class="f">Jenis gaji</label><select data-aff="pk"><option value="harian"'+(f.pk==="harian"?" selected":"")+'>Harian (tarif × hari hadir)</option><option value="bulanan"'+(f.pk==="bulanan"?" selected":"")+'>Bulanan (dipotong bila alpa)</option><option value="jam"'+(f.pk==="jam"?" selected":"")+'>Per jam (tarif × jam kerja)</option></select>'+
   '<label class="f">Tarif / gaji pokok (Rp)</label><input data-aff="rate" inputmode="numeric" value="'+E(f.rate)+'"><label class="f">Uang makan per hari hadir (Rp)</label><input data-aff="mk" inputmode="numeric" value="'+E(f.mk)+'"><label class="f">Tunjangan tetap per bulan (Rp)</label><input data-aff="tj" inputmode="numeric" value="'+E(f.tj)+'"><label class="f">Lembur per jam (Rp, kosong = tanpa lembur)</label><input data-aff="lm" inputmode="numeric" value="'+E(f.lm)+'">'+
   '<div class="row"><div style="flex:1"><label class="f">Shift mulai</label><input type="time" data-aff="si" value="'+E(f.si)+'"></div><div style="flex:1"><label class="f">Shift selesai</label><input type="time" data-aff="so" value="'+E(f.so)+'"></div></div>'+
   '<label class="f">Mulai bekerja (opsional)</label><input type="date" data-aff="ms" value="'+E(f.ms)+'">'+
   '<div class="row" style="margin-top:8px"><button class="chip'+(f.on!==0?" on":"")+'" data-afon="1">'+(f.on!==0?"Aktif":"Nonaktif")+'</button></div>'+
   '<div class="row" style="flex-wrap:wrap;margin-top:10px"><button class="btn" data-afsv="1">Simpan</button><button class="btn o" data-afcx="1">Batal</button>'+(f.old?'<button class="btn r" data-afdl="'+E(f.id)+'">'+(AB.dl===f.id?"Yakin hapus?":"Hapus")+'</button>':'')+'</div></div>'}
function gajiV(){
  var L=EMPS().filter(function(e){return e.on!==0}),ym=AB.ym,P=J(KEY.pay,{}),locked=P[ym],A=(J(KEY.adj,{})[ym])||{},t=today();
  var h='<div class="card"><b>💰 Penggajian</b><label class="f">Bulan</label><input type="month" data-abm="1" value="'+E(ym)+'">'+(locked?'<p><span class="bd">🔒 Terkunci '+E(new Date(locked.t).toLocaleDateString("id-ID"))+'</span></p>':'<small>Hitungan dari absensi bulan ini. Kunci bulan setelah gaji dibayar supaya angkanya tidak berubah.</small>')+'</div>';
  if(!L.length&&!locked)return h+'<div class="card"><small>Belum ada karyawan.</small></div>';
  var rows=locked?locked.rows:L.map(function(e){return calc(e,ym,A)}),tot=0;
  rows.forEach(function(r){tot+=r.total});
  h+=rows.map(function(r){var c=r.c;return '<div class="card"><div class="row" style="justify-content:space-between"><b>'+E(r.n)+'</b><b style="color:var(--gd)">'+R(r.total)+'</b></div><small>Hadir '+c.hadir+' · izin '+c.izin+' · sakit '+c.sakit+' · cuti '+c.cuti+' · alpa '+c.alpa+' · telat '+c.late+' m · lembur '+Math.floor(c.ot/60)+' j'+(c.noOut?' · ⚠️ '+c.noOut+' hari lupa pulang':'')+'</small>'+
    '<div style="margin-top:6px;font-size:13.5px;line-height:1.7">Gaji '+R(r.base)+(r.mk?' · makan '+R(r.mk):'')+(r.tj?' · tunjangan '+R(r.tj):'')+(r.lm?' · lembur '+R(r.lm):'')+(r.bo?' · bonus '+R(r.bo):'')+(r.tl?' · telat −'+R(r.tl):'')+(r.ks?' · kasbon −'+R(r.ks):'')+(r.pl?' · potongan −'+R(r.pl):'')+'</div>'+
    (locked?'':'<div class="row" style="margin-top:8px"><div style="flex:1"><small>Bonus</small><input data-aba="'+E(r.id)+'|bo" inputmode="numeric" value="'+((A[r.id]||{}).bo||"")+'"></div><div style="flex:1"><small>Kasbon</small><input data-aba="'+E(r.id)+'|ks" inputmode="numeric" value="'+((A[r.id]||{}).ks||"")+'"></div><div style="flex:1"><small>Potongan lain</small><input data-aba="'+E(r.id)+'|pl" inputmode="numeric" value="'+((A[r.id]||{}).pl||"")+'"></div></div><input data-aba="'+E(r.id)+'|nb" placeholder="Catatan slip (opsional)" value="'+E((A[r.id]||{}).nb||"")+'" style="margin-top:6px">')+
    '<div class="row" style="flex-wrap:wrap;margin-top:8px"><button class="btn o" data-abs="'+E(r.id)+'">🧾 Slip</button></div></div>'}).join("");
  h+='<div class="card"><div class="row" style="justify-content:space-between"><b>Total gaji '+E(labM(ym))+'</b><b style="color:var(--gd)">'+R(tot)+'</b></div><div class="row" style="flex-wrap:wrap;margin-top:10px"><button class="btn o" data-abcsv="1">📊 Ekspor CSV</button>'+(locked?'<button class="btn r" data-abul="1">'+(AB.ul?"Yakin buka kunci?":"🔓 Buka kunci")+'</button>':'<button class="btn" data-abkc="1">🔒 Kunci & catat ke Pengeluaran</button>')+'</div>'+(locked?'<small>Total sudah dicatat sebagai pengeluaran "Gaji / upah" di tab Laporan.</small>':'<small>Mengunci akan menyimpan angka bulan ini dan mencatat total gaji ke Pengeluaran (kategori Gaji / upah).</small>')+'</div>';
  return h}
function setV(){
  var S=SET();
  return '<div class="card"><b>⚙️ Aturan absen & gaji</b>'+
   '<label class="f">Hari kerja</label><div class="row" style="flex-wrap:wrap;gap:6px">'+[1,2,3,4,5,6,0].map(function(i){return '<button class="chip'+(S.wd.indexOf(i)>=0?" on":"")+'" data-abwd="'+i+'">'+HRN[i]+'</button>'}).join("")+'</div>'+
   '<label class="f">Toleransi telat (menit)</label><input data-abs2="tol" inputmode="numeric" value="'+S.tol+'"><label class="f">Potongan per menit telat (Rp, 0 = tanpa potongan)</label><input data-abs2="pt" inputmode="numeric" value="'+S.pt+'">'+
   '<label class="f">Hari yang tetap dibayar</label><div class="row" style="flex-wrap:wrap;gap:6px"><button class="chip'+(S.sk?" on":"")+'" data-abpd="sk">Sakit</button><button class="chip'+(S.cu?" on":"")+'" data-abpd="cu">Cuti</button><button class="chip'+(S.iz?" on":"")+'" data-abpd="iz">Izin</button></div>'+
   '<label class="f">Lembur</label><div class="row"><button class="chip'+(S.ot?" on":"")+'" data-abpd="ot">Hitung lembur bila kerja melebihi shift</button></div>'+
   '<div class="row" style="margin-top:10px"><button class="btn" data-abss="1">Simpan aturan</button></div><small>Perubahan aturan memengaruhi bulan yang belum dikunci.</small></div>'}
/* ---------- aksi ---------- */
function setAtt(id,d,fn){var A=J(KEY.att,{}),m=A[id]||{},o=Object.assign({},m[d]||{});fn(o);if(!Object.keys(o).length)delete m[d];else m[d]=o;if(Object.keys(m).length)A[id]=m;else delete A[id];return W(KEY.att,A)}
function qv(sel){return document.querySelector(sel)}
function csvq(v){v=String(v==null?"":v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function curRows(){var ym=AB.ym,P=J(KEY.pay,{});if(P[ym])return P[ym].rows;var A=(J(KEY.adj,{})[ym])||{};return EMPS().filter(function(e){return e.on!==0}).map(function(e){return calc(e,ym,A)})}
function redraw(){if(typeof draw==="function")draw()}
document.getElementById("v").addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;var d=b.dataset;
  if(d.abv){AB.v=d.abv;AB.ef=null;redraw();return}
  if(d.abcp){var i=document.getElementById("abl");try{navigator.clipboard.writeText(i.value).then(function(){SB.toast("Tautan disalin")},function(){i.select();SB.toast("Tekan lama untuk menyalin")})}catch(x){SB.toast(i.value)}return}
  /* absensi */
  if(d.absv!==undefined){var id=d.absv,dt=AB.d,i=(qv('[data-abi="'+id+'"]')||{}).value,o=(qv('[data-abo="'+id+'"]')||{}).value,st=(qv('[data-abt="'+id+'"]')||{}).value,n=((qv('[data-abn="'+id+'"]')||{}).value||"").trim();
    if(i&&o&&toMs(dt,o)<toMs(dt,i)){SB.toast("Jam pulang lebih awal dari jam masuk");return}
    if(setAtt(id,dt,function(x){delete x.i;delete x.o;delete x.st;delete x.n;delete x.q;if(i)x.i=toMs(dt,i);if(o)x.o=toMs(dt,o);if(st)x.st=st;if(n)x.n=n;if(i||o){x.is="adm";x.os="adm"}if(!st&&!i&&!o&&!n){x.st="auto"}if(x.st==="auto"&&(i||o||n))delete x.st})){var emp=eById(id);try{SB.log("Absen dikoreksi: "+(emp&&emp.n)+" · "+dt)}catch(x){}SB.toast("Tersimpan");redraw()}return}
  if(d.abnw){var z=d.abnw.split("|"),dt2=AB.d;if(dt2!==today()){SB.toast("Tombol cepat hanya untuk hari ini. Isi jam manual.");return}if(setAtt(z[0],dt2,function(x){if(z[1]==="i"){x.i=Date.now();x.is="adm";delete x.st}else{x.o=Date.now();x.os="adm"}})){redraw()}return}
  if(d.abok){var emp2=eById(d.abok),r=rec(emp2,AB.d)||{};if(setAtt(d.abok,AB.d,function(x){x.st=r.st;delete x.q;x.n=r.n||x.n})){try{SB.log("Menyetujui "+r.st+": "+emp2.n+" · "+AB.d)}catch(x){}redraw()}return}
  if(d.abno){var emp3=eById(d.abno);if(setAtt(d.abno,AB.d,function(x){x.st="alpa";delete x.q})){redraw()}return}
  if(d.abrs){if(setAtt(d.abrs,AB.d,function(x){for(var k in x)delete x[k]}))redraw();return}
  /* karyawan */
  if(d.abne){AB.ef={id:uid(),n:"",role:"",u:"",ph:"",pk:"harian",rate:"",mk:"",tj:"",lm:"",si:"06:00",so:"14:00",ms:"",on:1,old:0};redraw();window.scrollTo(0,document.body.scrollHeight);return}
  if(d.abed){var e0=eById(d.abed);if(e0){AB.ef=Object.assign({},e0,{old:1});redraw();window.scrollTo(0,document.body.scrollHeight)}return}
  if(d.afcx){AB.ef=null;AB.dl="";redraw();return}
  if(d.afon){AB.ef.on=AB.ef.on===0?1:0;redraw();return}
  if(d.afsv){var f=AB.ef;if(!f.n.trim()){SB.toast("Isi nama karyawan");return}
    var L=EMPS(),o={id:f.id,n:f.n.trim(),role:(f.role||"").trim(),u:(f.u||"").trim(),ph:(f.ph||"").trim(),pk:f.pk,rate:Math.max(0,+String(f.rate).replace(/\D/g,"")||0),mk:Math.max(0,+String(f.mk).replace(/\D/g,"")||0),tj:Math.max(0,+String(f.tj).replace(/\D/g,"")||0),lm:Math.max(0,+String(f.lm).replace(/\D/g,"")||0),si:f.si||"06:00",so:f.so||"14:00",ms:f.ms||"",on:f.on===0?0:1};
    if(o.u&&L.some(function(x){return x.u===o.u&&x.id!==o.id})){SB.toast("ID akun itu sudah dipakai karyawan lain");return}
    if(mins(o.so)<=mins(o.si)){SB.toast("Shift selesai harus setelah shift mulai");return}
    var ix=-1;L.forEach(function(x,k){if(x.id===o.id)ix=k});if(ix>=0)L[ix]=o;else L.push(o);
    if(W(KEY.emp,L)){if(o.u&&SB.db&&!(window.STFS||{})[o.u]){try{SB.db.doc("staff/"+o.u).set(Object.assign({n:o.n,t:Date.now()},SB.br?{br:SB.br}:{}))}catch(x){}}
      try{SB.log((f.old?"Karyawan diubah: ":"Karyawan ditambah: ")+o.n)}catch(x){}AB.ef=null;SB.toast("Karyawan tersimpan");redraw()}return}
  if(d.afdl){if(AB.dl!==d.afdl){AB.dl=d.afdl;redraw();return}var L2=EMPS().filter(function(x){return x.id!==d.afdl});if(W(KEY.emp,L2)){AB.ef=null;AB.dl="";SB.toast("Karyawan dihapus. Data absen lama tetap tersimpan di bulan yang sudah dikunci.");redraw()}return}
  /* gaji */
  if(d.abs){var rr=curRows().filter(function(x){return x.id===d.abs})[0];if(!rr)return;var tx=slipText(rr,AB.ym),emp4=eById(rr.id);
    var m=document.createElement("div");m.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99990;display:flex;align-items:flex-end;justify-content:center";
    m.innerHTML='<div style="background:var(--sf,#fff);color:var(--k,#111);width:100%;max-width:560px;max-height:90vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px"><b>Slip gaji · '+E(rr.n)+'</b><textarea readonly rows="14" style="width:100%;margin-top:8px;font:14px/1.5 system-ui;border:1px solid var(--l,#ddd);border-radius:12px;padding:10px;background:var(--bg,#f6f8f6);color:inherit">'+E(tx)+'</textarea><div class="row" style="flex-wrap:wrap;margin-top:10px"><button class="btn" id="slcp">📋 Salin</button><a class="btn o" target="_blank" rel="noopener" style="text-decoration:none;text-align:center" href="https://wa.me/'+(emp4&&emp4.ph?waNum(emp4.ph):"")+'?text='+encodeURIComponent(tx)+'">📤 Kirim WhatsApp</a><button class="btn r" id="slx">Tutup</button></div></div>';
    document.body.appendChild(m);m.querySelector("#slx").onclick=function(){m.remove()};m.onclick=function(ev){if(ev.target===m)m.remove()};
    m.querySelector("#slcp").onclick=function(){var ta=m.querySelector("textarea");try{navigator.clipboard.writeText(tx).then(function(){SB.toast("Slip disalin")},function(){ta.select();SB.toast("Tekan lama untuk menyalin")})}catch(x){ta.select()}};return}
  if(d.abcsv){var rows=[["Nama","Peran","Jenis","Hadir","Izin","Sakit","Cuti","Alpa","Menit telat","Jam lembur","Gaji pokok","Uang makan","Tunjangan","Lembur","Bonus","Potongan telat","Kasbon","Potongan lain","Total"]];
    curRows().forEach(function(r){rows.push([r.n,r.role,r.pk,r.c.hadir,r.c.izin,r.c.sakit,r.c.cuti,r.c.alpa,r.c.late,(r.c.ot/60).toFixed(1),r.base,r.mk,r.tj,r.lm,r.bo,r.tl,r.ks,r.pl,r.total])});
    var bl=new Blob(["﻿"+rows.map(function(r){return r.map(csvq).join(",")}).join("\r\n")],{type:"text/csv;charset=utf-8"}),nm="gaji-"+AB.ym+".csv";
    SB.saveFile(nm,bl).then(function(x){SB.toast(x==="declined"?"Dibatalkan":"✅ "+nm+" tersimpan")}).catch(function(er){SB.toast((er&&er.message)||"Gagal menyimpan")});return}
  if(d.abkc){var ym=AB.ym,P=J(KEY.pay,{}),rows2=curRows(),tt=0;rows2.forEach(function(r){tt+=r.total});if(!rows2.length){SB.toast("Belum ada karyawan");return}
    var Ex=J("sb_exp_v1",[]),eid="e"+Date.now().toString(36)+"g",last=ym===today().slice(0,7)?today():monthDays(ym).slice(-1)[0];
    if(tt>0)Ex.push({id:eid,d:last,c:"Gaji / upah",a:tt,n:"Gaji "+labM(ym)+" ("+rows2.length+" karyawan)",t:Date.now()});
    P[ym]={t:Date.now(),rows:rows2,total:tt,eid:tt>0?eid:""};
    if(W(KEY.pay,P)&&(tt<=0||W("sb_exp_v1",Ex))){try{SB.log("Gaji "+labM(ym)+" dikunci: "+R(tt))}catch(x){}SB.toast("🔒 Gaji dikunci dan dicatat ke Pengeluaran");redraw()}return}
  if(d.abul){if(!AB.ul){AB.ul=1;redraw();return}AB.ul=0;var ym2=AB.ym,P2x=J(KEY.pay,{}),pp=P2x[ym2];if(pp){if(pp.eid)W("sb_exp_v1",J("sb_exp_v1",[]).filter(function(x){return x.id!==pp.eid}));delete P2x[ym2];W(KEY.pay,P2x);try{SB.log("Kunci gaji "+labM(ym2)+" dibuka")}catch(x){}}redraw();return}
  /* aturan */
  if(d.abwd!==undefined){var S=SET(),n2=+d.abwd,ix2=S.wd.indexOf(n2);if(ix2>=0)S.wd.splice(ix2,1);else S.wd.push(n2);S.wd.sort();W(KEY.set,S);redraw();return}
  if(d.abpd){var S2=SET();S2[d.abpd]=S2[d.abpd]?0:1;W(KEY.set,S2);redraw();return}
  if(d.abss){var S3=SET();document.querySelectorAll("[data-abs2]").forEach(function(i){S3[i.dataset.abs2]=Math.max(0,+String(i.value).replace(/\D/g,"")||0)});W(KEY.set,S3);SB.toast("Aturan tersimpan");redraw();return}
});
document.getElementById("v").addEventListener("input",function(e){
  var t=e.target,d=t.dataset;if(!d)return;
  if(d.aff!==undefined&&AB.ef){AB.ef[d.aff]=t.value;return}
  if(d.aba){var z=d.aba.split("|"),A=J(KEY.adj,{}),m=A[AB.ym]||(A[AB.ym]={}),r=m[z[0]]||(m[z[0]]={});if(z[1]==="nb")r.nb=t.value;else r[z[1]]=Math.max(0,+String(t.value).replace(/\D/g,"")||0);W(KEY.adj,A)}
});
document.getElementById("v").addEventListener("change",function(e){
  var t=e.target,d=t.dataset;if(!d)return;
  if(d.abd){AB.d=t.value||today();redraw();return}
  if(d.abm){AB.ym=t.value||today().slice(0,7);AB.ul=0;redraw()}
  if(d.aba)redraw();
});
/* kehadiran karyawan secara langsung */
SB.onReady(function(){if(!(SB.db&&SB.admin))return;
  try{SB.db.collection("attend").onSnapshot(function(sn){var m={};sn.docs.forEach(function(x){m[x.id]=JSON.parse(JSON.stringify(x.data()))});ATD=m;
    var a=document.activeElement;if(typeof tab!=="undefined"&&(tab==="abs"||(tab==="staf"&&SUB.staf==="abs"))&&!(a&&(a.tagName==="INPUT"||a.tagName==="SELECT"||a.tagName==="TEXTAREA")))redraw()},function(){})}catch(e){}
});
})();
