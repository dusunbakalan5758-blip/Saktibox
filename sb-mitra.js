/* Sakti Box – Warung Mitra (tab admin). Data publik: config/mitra · rahasia (WA, harga dasar, kontrak): admin/mitra */
(function(){
"use strict";
var $=function(i){return document.getElementById(i)};
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function R(n){return "Rp"+Math.round(n||0).toLocaleString("id-ID")}
function P2(n){return ("0"+n).slice(-2)}
var HRN=["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
var st=document.createElement("style");st.textContent=".xit{margin-bottom:10px}.xr{display:flex;gap:6px;align-items:center;margin-bottom:6px}.xr input{margin:0;flex:1;min-width:0}.xr .so{flex:0 0 42px}.xr .x{flex:0 0 38px;height:40px;border:0;border-radius:10px;background:var(--rl);color:var(--rd);cursor:pointer}label.f{display:block;font-size:12.5px;color:var(--m);margin-top:8px}";document.head.appendChild(st);
var OKD=5000,AP={},STM=null,PAIDONLY=false,ONLY=true,PUB=[],SEC={},PAID={},ORD=null,PER="bulan",TPN={menu:"Per menu (selisih harga)",harian:"Per hari (biaya tetap)",mingguan:"Per minggu (biaya tetap)",bulanan:"Per bulan (biaya tetap)",persen:"Persen dari omzet"};
var MODN={h1:"Pesan H-1 (hari sebelumnya)",same:"Pesan di hari yang sama",both:"H-1 (kapan saja) dan hari yang sama (sampai batas jam)"};
function uid(){return "w"+Date.now().toString(36)+Math.random().toString(36).slice(2,4)}
function num(v){var n=parseInt(String(v||"").replace(/\D/g,""),10);return isNaN(n)?0:n}
function redraw(force){if(DR&&!force)return;if(typeof draw==="function"&&typeof tab!=="undefined"&&tab==="mitra")draw()}
function today(){var d=new Date(Date.now()+7*36e5);return d.getUTCFullYear()+"-"+P2(d.getUTCMonth()+1)+"-"+P2(d.getUTCDate())}
function dow(k){var p=k.split("-");return new Date(Date.UTC(+p[0],p[1]-1,+p[2])).getUTCDay()}
function wkKey(k){var p=k.split("-"),d=new Date(Date.UTC(+p[0],p[1]-1,+p[2])),w=(d.getUTCDay()+6)%7;d=new Date(d.getTime()-w*864e5);return d.getUTCFullYear()+"-"+P2(d.getUTCMonth()+1)+"-"+P2(d.getUTCDate())}
function _unused(){
  var pub=PUB.map(function(w){return {id:w.id,nm:w.nm,em:w.em||"🏪",on:w.on?1:0,mode:w.mode||"h1",ob:w.ob||"",ot:w.ot||"",hari:w.hari||[1,2,3,4,5,6],min:w.min||0,nb:w.nb||"",pr:w.pr?1:0,pt:w.pt||"",ok:w.ok,it:(w.it||[]).map(function(x){var o={n:x.n,hj:x.hj};if(x.d)o.d=x.d;if(x.out)o.out=1;return o})}});
  var sec={};PUB.forEach(function(w){var s=SEC[w.id]||{};var hd={};(w.it||[]).forEach(function(x){if(x.hd>0)hd[x.n]=x.hd});sec[w.id]={wa:s.wa||"",ad:s.ad||"",tp:s.tp||"menu",fee:s.fee||0,hd:hd}});
  SEC=sec;
  return Promise.all([SB.setDoc("config/mitra",{w:pub}),SB.setDoc("admin/mitra",{w:sec,paid:PAID})]).then(function(){SB.toast("✅ Tersimpan");return 1},function(e){SB.toast("Gagal menyimpan: "+String(e&&(e.message||e.code)||e));return 0})}
function savePaid(){return SB.setDoc("admin/mitra",{w:SEC,paid:PAID,ap:AP}).then(function(){SB.toast("✅ Tersimpan")},function(e){SB.toast("Gagal: "+String(e&&e.message||e))})}
function wById(id){return PUB.filter(function(w){return w.id===id})[0]}
function itemsToText(w){var s=SEC[w.id]||{},hd=s.hd||{};return (w.it||[]).map(function(x){return [x.n,x.hj||0,(hd[x.n]!=null?hd[x.n]:x.hd)||0,x.d||"",x.out?"habis":""].join(" | ").replace(/( \| )+$/,"")}).join("\n")}
function textToItems(t){var out=[];String(t||"").split("\n").forEach(function(l){var p=l.split("|").map(function(x){return x.trim()});if(!p[0])return;out.push({n:p[0].replace(/[¦|]/g,""),hj:num(p[1]),hd:num(p[2]),d:p[3]||"",out:/^(habis|x|1|ya)$/i.test(p[4]||"")?1:0})});return out}

/* ---------- Tagihan ---------- */
function perRange(){var t=today(),p=t.split("-"),y=+p[0],m=+p[1];
  if(PER==="minggu"){var a=wkKey(t),d=new Date(Date.UTC(+a.slice(0,4),+a.slice(5,7)-1,+a.slice(8)));var e=new Date(d.getTime()+6*864e5);return {a:a,b:e.getUTCFullYear()+"-"+P2(e.getUTCMonth()+1)+"-"+P2(e.getUTCDate()),n:"Minggu ini"}}
  if(PER==="lalu"){var mm=m-1,yy=y;if(mm<1){mm=12;yy--}var last=new Date(Date.UTC(yy,mm,0)).getUTCDate();return {a:yy+"-"+P2(mm)+"-01",b:yy+"-"+P2(mm)+"-"+P2(last),n:"Bulan lalu"}}
  if(PER==="semua")return {a:"0000-00-00",b:"9999-99-99",n:"Semua"};
  var l2=new Date(Date.UTC(y,m,0)).getUTCDate();return {a:y+"-"+P2(m)+"-01",b:y+"-"+P2(m)+"-"+P2(l2),n:"Bulan ini"}}
var FEEN="🛵 Ongkir warung";
function calc(w,rg){
  var s=SEC[w.id]||{},hd=s.hd||{},days={},wks={},mons={},q=0,om=0,mg=0,rows={},ex=0;
  if(ORD)Object.keys(ORD).forEach(function(u){((ORD[u]||{}).h||[]).forEach(function(h){
    if(h.k!=="w"||!h.w||h.w.id!==w.id)return;
    (h.days||[]).forEach(function(d){if(d.d<rg.a||d.d>rg.b)return;if(d.x){ex++;return}var sv=STM&&STM[h.id+"_"+d.d];if(sv&&sv.del){ex++;return}if(PAIDONLY&&!(sv&&sv.st===4))return;var it=d.it||h.items||{};
      Object.keys(it).forEach(function(n){var c=it[n];if(!c||c.p<=0||n===FEEN)return;var line=Math.round(c.q*c.p*1000),base=(hd[n]!=null?hd[n]:c.p*1000)*c.q;q+=c.q;om+=line;mg+=line-base;
        var r=rows[n]||(rows[n]={n:n,q:0,t:0});r.q+=c.q;r.t+=line;days[d.d]=1;wks[wkKey(d.d)]=1;mons[d.d.slice(0,7)]=1})})})});
  var tp=s.tp||"menu",fee=+s.fee||0,laba=0;
  if(tp==="menu")laba=mg;else if(tp==="harian")laba=fee*Object.keys(days).length;else if(tp==="mingguan")laba=fee*Object.keys(wks).length;else if(tp==="bulanan")laba=fee*Object.keys(mons).length;else laba=Math.round(om*fee/100);
  return {ex:ex,q:q,om:om,laba:laba,owed:om-laba,nd:Object.keys(days).length,rows:Object.keys(rows).map(function(k){return rows[k]}).sort(function(a,b){return b.t-a.t})}}
function pkey(w,rg){return w.id+"|"+rg.a+"|"+rg.b}
function tagihanV(){
  var rg=perRange(),h='<div class="card"><b>🧾 Tagihan Mitra</b><div class="row" style="margin:8px 0;flex-wrap:wrap">'+[["minggu","Minggu ini"],["bulan","Bulan ini"],["lalu","Bulan lalu"],["semua","Semua"]].map(function(x){return '<button class="btn '+(PER===x[0]?'':'o')+'" data-mtper="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div><label style="display:flex;gap:8px;align-items:center;font-size:13.5px;margin-bottom:6px"><input type="checkbox" data-mtpo="1" style="width:auto;margin:0"'+(PAIDONLY?' checked':'')+'> Hitung hanya pesanan berstatus Lunas</label><small style="display:block;margin-bottom:6px">Pesanan yang dihapus admin atau dibatalkan pelanggan sebelum lunas otomatis tidak masuk tagihan.</small>';
  if(!ORD)h+='<small>Data pesanan pelanggan hanya terbaca saat admin tersambung online.</small>';
  else if(!PUB.length)h+='<small>Belum ada warung.</small>';
  else{var tl=0,tb=0;PUB.forEach(function(w){var c=calc(w,rg),pd=PAID[pkey(w,rg)];tl+=c.laba;tb+=c.owed;
    h+='<div class="card" style="margin:8px 0"><div class="row" style="justify-content:space-between"><b>'+E(w.em||"🏪")+' '+E(w.nm)+'</b>'+(c.q?(pd?'<span class="bd p">✅ Lunas</span>':'<span class="bd c">Belum dibayar</span>'):'')+'</div>'+
    (c.q?'<small>'+c.q+' porsi · '+c.nd+' hari antar · omzet '+R(c.om)+(c.ex?' · '+c.ex+' pesanan dihapus/dibatalkan tidak dihitung':'')+'</small><div style="margin:6px 0;font-size:14px">Bayar ke warung: <b>'+R(c.owed)+'</b><br>Laba Sakti Box: <b style="color:var(--gd)">'+R(c.laba)+'</b></div>'+
      '<details><summary>Rincian menu</summary>'+c.rows.map(function(r){return '<div class="row" style="justify-content:space-between;font-size:13px"><span>'+r.q+'× '+E(r.n)+'</span><span>'+R(r.t)+'</span></div>'}).join("")+'</details>'+
      '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="btn o" data-mtpd="'+E(pkey(w,rg))+'">'+(pd?'↩️ Batalkan lunas':'✅ Tandai lunas')+'</button><button class="btn o" data-mtwa="'+E(w.id)+'">💬 Kirim rincian ke WA</button></div>':'<small>Belum ada pesanan pada periode ini.'+(c.ex?' ('+c.ex+' pesanan dihapus/dibatalkan tidak dihitung)':'')+'</small>')+'</div>'});
    h+='<div class="row" style="justify-content:space-between;margin-top:6px"><b>Total bayar ke warung</b><b>'+R(tb)+'</b></div><div class="row" style="justify-content:space-between"><b>Total laba Sakti Box</b><b style="color:var(--gd)">'+R(tl)+'</b></div>'}
  return h+'</div>'}

/* ---------- Form (draf, tidak hilang saat halaman menyegarkan diri) ---------- */
var DR=null,SAVING=false;
function K(n){return n?String(Math.round(n/100)/10).replace(".",","):""}
function pK(v){var n=parseFloat(String(v||"").replace(",","."));return isNaN(n)||n<0?0:Math.round(n*1000)}
function normW(w){var c=(w.cs&&w.cs.length)?w.cs:[{c:"Menu",it:w.it||[]}];return c.map(function(x){return {c:x.c||"Menu",it:(x.it||[]).map(function(i){return Object.assign({},i)})}})}
function allIt(w){var o=[];normW(w).forEach(function(c){c.it.forEach(function(i){o.push(i)})});return o}
function newDraft(w){
  var s=w?(SEC[w.id]||{}):{},hd=s.hd||{},cs=w?normW(w):[{c:"Makanan",it:[]}];
  cs.forEach(function(c){c.it.forEach(function(i){i.hd=hd[i.n]!=null?hd[i.n]:(i.hd||0);i.tg=(i.tg||[]).slice()})});
  return {id:w?w.id:uid(),isNew:!w,cat:0,io:"",cs:cs,h:{nm:w?w.nm:"",em:w?(w.em||"🏪"):"🏪",on:w?(w.on!==0):true,mode:w&&w.mode||"h1",ob:w&&w.ob||"06:00",ot:w&&w.ot||"15:00",hari:(w&&w.hari||[1,2,3,4,5,6]).slice(),min:w&&w.min||0,nb:w&&w.nb||"",pr:!!(w&&w.pr),pt:w&&w.pt||"",cl:w&&w.cl||"",lb:w&&w.lb||"",ok:(w&&w.ok!=null)?w.ok:"",wa:s.wa||"",ad:s.ad||"",tp:s.tp||"menu",fee:s.fee||0}}}
function lgKey(id){return ("logo¦"+id).toLowerCase()}
var WCP=[["","Hijau","#15803d,#84cc16"],["or","Oranye","#ea580c,#fbbf24"],["md","Merah","#b91c1c,#fb7185"],["bl","Biru","#1d4ed8,#38bdf8"],["up","Ungu","#7e22ce,#e879f9"],["ck","Cokelat","#78350f,#d97706"],["ht","Hitam","#111827,#6b7280"]];
function cvKey(id){return ("sampul¦"+id).toLowerCase()}
function cvImg(id){var u=SB.imgs&&SB.imgs[cvKey(id)];return u?'<img src="'+u+'" alt="Sampul" style="width:100%;aspect-ratio:4/1;object-fit:cover;border-radius:12px">':''}
function cvPack(f,cb){var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var W=800,H=200,r=W/H,sw=im.width,sh=im.height,cw=sw,ch=sw/r;if(ch>sh){ch=sh;cw=sh*r}var c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,H);x.drawImage(im,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,W,H);var o=c.toDataURL("image/jpeg",.72);if(o.length>150000)o=c.toDataURL("image/jpeg",.55);cb(o.length>190000?null:o)};im.onerror=function(){cb(null)};im.src=rd.result};rd.readAsDataURL(f)}
function lgImg(id,sz){var u=SB.imgs&&SB.imgs[lgKey(id)];return u?'<img src="'+u+'" alt="Logo" style="width:'+sz+'px;height:'+sz+'px;object-fit:cover;border-radius:14px">':''}
function logoPack(f,cb){var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var S=Math.min(im.width,im.height),c=document.createElement("canvas");c.width=c.height=240;var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,240,240);x.drawImage(im,(im.width-S)/2,(im.height-S)/2,S,S,0,0,240,240);var o=c.toDataURL("image/jpeg",.8);if(o.length>70000)o=c.toDataURL("image/jpeg",.6);cb(o.length>90000?null:o)};im.onerror=function(){cb(null)};im.src=rd.result};rd.readAsDataURL(f)}
function imgKey(it){return (DR.id+"¦"+it.n).toLowerCase()}
function imgSecX(it){var k=imgKey(it),u=SB.imgs&&SB.imgs[k];return '<label class="f">Gambar produk</label><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'+(u?'<img src="'+u+'" alt="Gambar produk" style="width:84px;height:84px;object-fit:cover;border-radius:12px">':'<div style="width:84px;height:84px;border-radius:12px;background:var(--gl);display:grid;place-items:center;font-size:30px">🖼️</div>')+'<div style="display:flex;flex-direction:column;gap:6px"><label class="btn o" style="cursor:pointer;text-align:center">📷 '+(u?'Ganti':'Unggah')+' gambar<input type="file" accept="image/*" data-ximf="1" style="display:none"></label>'+(u?'<button class="btn o" data-ximd="1">Hapus gambar</button>':'')+'</div></div><small>Foto otomatis dikecilkan. Tampil di kartu menu pelanggan.</small>'}
function infoX(it){var TG=window.MTG||[["best","🔥 Terlaris"],["new","🆕 Baru"],["rec","⭐ Rekomendasi"],["hot","🌶️ Pedas"]];
  return '<div class="card" style="border-color:var(--g)"><b>📝 Info: '+E(it.n||"menu")+'</b>'+(it.n?imgSecX(it):'<small>Isi nama menu dulu untuk mengunggah gambar.</small>')+
  '<label class="f">Label di menu</label><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px">'+TG.map(function(x){return '<button class="chip'+((it.tg||[]).indexOf(x[0])>=0?" on":"")+'" data-xmt="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'+
  '<div style="display:flex;gap:10px;margin-top:8px"><div style="flex:1"><label class="f">👥 Sajian untuk (orang)</label><input data-xf="sv" maxlength="8" value="'+E(it.sv||"")+'" placeholder="mis. 2 atau 3-4"></div><div style="flex:1"><label class="f">🔥 Waktu masak (menit)</label><input data-xf="wm" maxlength="3" value="'+E(it.wm||"")+'" placeholder="mis. 15" inputmode="numeric"></div></div>'+
  '<label class="f">📦 Stok per hari (porsi, kosong = tanpa batas)</label><input data-xf="st" maxlength="4" inputmode="numeric" value="'+E(it.st||"")+'" placeholder="mis. 20"><small>Pelanggan melihat "Sisa …" dan menu otomatis Habis saat kuota hari itu penuh. Stok dihitung dari pesanan masuk, jadi akurat selama halaman admin (Rekap/Admin) terbuka.</small>'+
  '<label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:14px;font-weight:700"><input type="checkbox" data-xf="sp" style="width:auto;margin:0"'+(it.sp?" checked":"")+'> ✨ Spesial hari ini (tampil paling atas di halaman warung)</label>'+
  '<label class="f">Deskripsi singkat (tampil di daftar menu)</label><input data-xf="d" maxlength="90" value="'+E(it.d||"")+'" placeholder="mis. ayam geprek + nasi + sambal">'+
  '<label class="f">Komposisi / bahan (satu per baris atau pisah koma)</label><textarea data-xf="k" rows="4" placeholder="ayam, tepung, cabai, nasi…">'+E(it.k||"")+'</textarea>'+
  '<label class="f">Resep / keterangan (satu langkah per baris)</label><textarea data-xf="r" rows="5">'+E(it.r||"")+'</textarea>'+
  '<label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:14px"><input type="checkbox" data-xf="rp" style="width:auto;margin:0"'+(it.rp?" checked":"")+'> Tampilkan resep ke pelanggan (komposisi selalu tampil)</label>'+
  '<div class="row" style="margin-top:10px"><button class="btn o" data-xio="'+DR.io+'">Tutup</button></div></div>'}
function itemX(ci,ii){var it=DR.cs[ci].it[ii],id=ci+"|"+ii,has=it.d||it.k||it.r||it.sv||it.wm||it.st||(it.tg||[]).length||(SB.imgs&&it.n&&SB.imgs[imgKey(it)]);
  return '<div class="xit"><div class="xr"><input data-xmn="'+id+'" value="'+E(it.n)+'" placeholder="Nama menu"><button class="x" data-xdi="'+id+'" aria-label="Hapus menu">✕</button></div>'+
  '<div class="xr"><input data-xmp="'+id+'" value="'+K(it.hj)+'" placeholder="Jual (rb)" inputmode="decimal" aria-label="Harga jual dalam ribuan"><input data-xmb="'+id+'" value="'+K(it.hd)+'" placeholder="Dasar (rb)" inputmode="decimal" aria-label="Harga dasar dalam ribuan"><button class="so'+(it.out?" on":"")+'" data-xso="'+id+'" aria-label="Tandai habis">'+(it.out?"🚫":"✅")+'</button><button class="so" data-xio="'+id+'" aria-label="Info menu">'+(has?"📘":"📝")+'</button></div></div>'+(DR.io===id?infoX(it):"")}
function formV(){
  var h=DR.h,hari=h.hari,cs=DR.cs,c=cs[DR.cat];
  var o='<div class="card" id="mtf"><b>'+(DR.isNew?'➕ Warung baru':'✏️ Ubah warung')+'</b>'+
  '<label class="f">Nama warung</label><input data-xh="nm" value="'+E(h.nm)+'" placeholder="mis. Warung Bu Siti">'+
  '<div class="row" style="margin-top:4px;align-items:flex-end"><div style="flex:0 0 78px"><label class="f">Emoji</label><input data-xh="em" value="'+E(h.em)+'" maxlength="4"></div><div style="flex:1"><label class="f">No. WhatsApp warung</label><input data-xh="wa" inputmode="tel" value="'+E(h.wa)+'" placeholder="08xxxxxxxxxx"></div></div>'+
  '<label class="f">Logo warung</label><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'+(lgImg(DR.id,72)||'<div style="width:72px;height:72px;border-radius:14px;background:var(--gl);display:grid;place-items:center;font-size:30px">'+E(h.em||'🏪')+'</div>')+'<div style="display:flex;flex-direction:column;gap:6px"><label class="btn o" style="cursor:pointer;text-align:center">📷 '+(lgImg(DR.id,1)?'Ganti':'Unggah')+' logo<input type="file" accept="image/*" data-xlgf="1" style="display:none"></label>'+(lgImg(DR.id,1)?'<button class="btn o" data-xlgd="1">Hapus logo</button>':'')+'</div></div><small>Dipotong persegi otomatis. Tampil di kartu warung pelanggan.</small>'+
  '<label class="f">Foto sampul / spanduk warung</label>'+(cvImg(DR.id)?'<div style="margin-bottom:6px">'+cvImg(DR.id)+'</div>':'')+'<div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn o" style="cursor:pointer;text-align:center">🖼️ '+(cvImg(DR.id)?'Ganti':'Unggah')+' sampul<input type="file" accept="image/*" data-xcvf="1" style="display:none"></label>'+(cvImg(DR.id)?'<button class="btn o" data-xcvd="1">Hapus sampul</button>':'')+'</div><small>Foto lebar (misalnya bagian depan warung atau hidangan). Rasio 4:1 (contoh 1200 × 300 piksel), dipotong otomatis dari tengah, tampil di atas kartu dan halaman warung.</small>'+
  '<label class="f">Warna tema (dipakai bila belum ada foto sampul)</label><div style="display:flex;gap:8px;flex-wrap:wrap">'+WCP.map(function(c){var g=c[2].split(",");return '<button type="button" data-xcl="'+c[0]+'" aria-label="'+c[1]+'" style="width:44px;height:44px;border-radius:12px;border:3px solid '+((h.cl||"")===c[0]?'var(--k,#111)':'transparent')+';background:linear-gradient(135deg,'+g[0]+','+g[1]+');cursor:pointer"></button>'}).join("")+'</div>'+
  '<label class="f">Alamat warung (untuk kurir)</label><input data-xh="ad" value="'+E(h.ad)+'">'+
  '<label class="tg"><input type="checkbox" data-xh="on"'+(h.on?' checked':'')+' style="width:auto;margin:0 8px 0 0"> Aktif (tampil di aplikasi pelanggan)</label>'+
  '<label class="f">Label di pojok kartu warung</label><select data-xh="lb"><option value=""'+(!h.lb?' selected':'')+'>Tanpa label</option><option value="tr"'+(h.lb==="tr"?' selected':'')+'>🔥 Terlaris</option><option value="br"'+(h.lb==="br"?' selected':'')+'>🆕 Baru</option><option value="pa"'+(h.lb==="pa"?' selected':'')+'>⭐ Pilihan admin</option><option value="cp"'+(h.lb==="cp"?' selected':'')+'>⚡ Cepat</option></select>'+
  '<label class="tg"><input type="checkbox" data-xh="pr"'+(h.pr?' checked':'')+' style="width:auto;margin:0 8px 0 0"> ⭐ Promosikan di halaman utama pelanggan</label>'+
  '<label class="f">Kalimat promosi (opsional, tampil di halaman utama)</label><input data-xh="pt" maxlength="50" value="'+E(h.pt)+'" placeholder="mis. Opor ayam favorit, hanya hari ini!">'+
  '<b style="display:block;margin-top:12px">🕒 Jadwal pesan</b>'+
  '<label class="f">Mode</label><select data-xh="mode">'+Object.keys(MODN).map(function(k){return '<option value="'+k+'"'+(h.mode===k?' selected':'')+'>'+MODN[k]+'</option>'}).join("")+'</select>'+
  '<div class="row" style="margin-top:4px"><div style="flex:1"><label class="f">Jam buka pesanan</label><input data-xh="ob" type="time" value="'+E(h.ob)+'"></div><div style="flex:1"><label class="f">Batas jam pesan</label><input data-xh="ot" type="time" value="'+E(h.ot)+'"></div></div>'+
  '<small>H-1: batas jam berlaku di hari sebelum antar. Hari yang sama: batas jam berlaku di hari antar itu sendiri.</small>'+
  '<div class="row" style="margin-top:8px;flex-wrap:wrap"><small style="width:100%">Hari warung melayani</small>'+[1,2,3,4,5,6,0].map(function(d){return '<label style="margin-right:10px;display:inline-flex;align-items:center"><input type="checkbox" data-xhd="'+d+'" style="width:auto;margin:0 4px 0 0"'+(hari.indexOf(d)>=0?' checked':'')+'> '+HRN[d]+'</label>'}).join("")+'</div>'+
  '<label class="f">Minimal pesanan (ribuan Rp, 0 = bebas)</label><input data-xh="min" inputmode="decimal" value="'+K(h.min)+'">'+
  '<label class="f">Ongkos kirim warung ini (Rp) — kosongkan = default '+R(OKD)+'; isi 0 = gratis</label><input data-xh="ok" inputmode="numeric" value="'+E(h.ok)+'" placeholder="'+OKD+'">'+
  '<label class="f">Catatan untuk pelanggan (opsional)</label><input data-xh="nb" value="'+E(h.nb)+'" placeholder="mis. Bisa request tidak pedas">'+
  '<b style="display:block;margin-top:12px">💰 Kontrak keuntungan</b>'+
  '<div class="row" style="margin-top:4px"><div style="flex:2"><label class="f">Jenis kontrak</label><select data-xh="tp">'+Object.keys(TPN).map(function(k){return '<option value="'+k+'"'+(h.tp===k?' selected':'')+'>'+TPN[k]+'</option>'}).join("")+'</select></div><div style="flex:1"><label class="f">Biaya (Rp) / persen</label><input data-xh="fee" inputmode="numeric" value="'+(h.fee||0)+'"></div></div>'+
  '<small>Per menu: laba = harga jual − harga dasar. Per hari/minggu/bulan: Sakti Box menerima biaya tetap per periode yang ada pesanan. Persen: isi 10 untuk 10%.</small></div>'+
  '<div class="card"><b>🍽️ Menu warung</b><br><small>Harga dalam ribuan rupiah: 15 = Rp15.000, 17,5 = Rp17.500. <b>Jual</b> = harga ke pelanggan, <b>Dasar</b> = harga dari warung (tidak terlihat pelanggan). Ketuk ✅ untuk menandai 🚫 habis, 📝 untuk gambar, label, komposisi, resep.</small></div>'+
  '<div class="chips">'+cs.map(function(x,i){return '<button class="chip'+(i===DR.cat?" on":"")+'" data-xc="'+i+'">'+E(x.c)+' <small style="color:inherit;opacity:.7">'+x.it.length+'</small></button>'}).join("")+'<button class="chip" data-xaddc="1">➕ Kategori</button></div>';
  if(c){o+='<div class="card"><label class="f" style="margin-top:0">Nama kategori</label><input data-xcn="1" value="'+E(c.c)+'"><div class="row" style="flex-wrap:wrap;margin-top:6px"><button class="btn o" data-xcm="-1"'+(DR.cat?"":" disabled")+'>← Geser</button><button class="btn o" data-xcm="1"'+(DR.cat<cs.length-1?"":" disabled")+'>Geser →</button><button class="btn r" data-xdelc="1">🗑️ Hapus kategori</button></div></div>';
    c.it.forEach(function(x,ii){o+=itemX(DR.cat,ii)});
    o+='<button class="btn o" style="width:100%" data-xaddi="1">➕ Tambah menu di '+E(c.c)+'</button>'}
  o+='<div class="save"><span id="xsv">'+(SAVING?'Menyimpan…':'Belum disimpan.')+'</span>'+(DR.isNew?'':'<button class="btn r" data-mtdel="'+E(DR.id)+'">🗑️</button>')+'<button class="btn o" data-mtcancel="1">Batal</button><button class="btn" data-mtsave="1"'+(SAVING?' disabled':'')+'>💾 Simpan</button></div>';
  return o}
function validate(){
  var h=DR.h;if(!h.nm.trim())return "Nama warung wajib diisi";if(!h.hari.length)return "Pilih minimal satu hari layanan";
  for(var i=0;i<DR.cs.length;i++){var c=DR.cs[i];if(!c.c.trim())return "Ada kategori tanpa nama";var seen={};
    for(var j=0;j<c.it.length;j++){var it=c.it[j],n=it.n.trim();if(!n)return "Ada menu tanpa nama di kategori "+c.c;if(/[¦|;]/.test(n))return "Nama menu tidak boleh berisi ¦ | ;  ("+n+")";if(seen[n.toLowerCase()])return "Nama menu kembar: "+n;seen[n.toLowerCase()]=1;if(!(it.hj>0))return "Harga jual "+n+" belum diisi"}}
  return ""}
function commit(){
  var h=DR.h,pubIt=function(i){var o={n:i.n.trim(),hj:i.hj};if(i.out)o.out=1;if(i.sp)o.sp=1;if(i.d&&i.d.trim())o.d=i.d.trim();if(i.k&&i.k.trim())o.k=i.k.trim();if(i.r&&i.r.trim())o.r=i.r.trim();if(i.rp)o.rp=1;if(String(i.sv||"").trim())o.sv=String(i.sv).trim();var st=+String(i.st||"").replace(/\D/g,"");if(st>0)o.st=st;var wm=+String(i.wm||"").replace(/\D/g,"");if(wm)o.wm=wm;if(i.tg&&i.tg.length)o.tg=i.tg.slice();return o};
  var hd={};DR.cs.forEach(function(c){c.it.forEach(function(i){if(i.hd>0)hd[i.n.trim()]=i.hd})});
  var w={id:DR.id,nm:h.nm.trim(),em:(h.em||"").trim()||"🏪",on:h.on?1:0,mode:h.mode,ob:h.ob||"",ot:h.ot||"",hari:h.hari.slice().sort(),min:h.min||0,nb:(h.nb||"").trim(),pr:h.pr?1:0,pt:(h.pt||"").trim().slice(0,50),cl:/^[a-z]{2}$/.test(h.cl||"")?h.cl:undefined,lb:/^[a-z]{2}$/.test(h.lb||"")?h.lb:undefined,ok:(String(h.ok==null?"":h.ok).replace(/\D/g,"")===""?undefined:+String(h.ok).replace(/\D/g,"")),cs:DR.cs.map(function(c){return {c:c.c.trim(),it:c.it.map(pubIt)}})};
  var found=false;PUB=PUB.map(function(x){if(x.id===w.id){found=true;return w}return x});if(!found)PUB.push(w);if(DR.fromAp)AP[DR.fromAp]={s:"ok",t:Date.now()};
  SEC[w.id]={wa:String(h.wa||"").replace(/[^\d+]/g,""),ad:(h.ad||"").trim(),tp:h.tp,fee:+h.fee||0,hd:hd};
  return save()}
function save(){
  var pub=PUB.map(function(w){return {id:w.id,nm:w.nm,em:w.em||"🏪",on:w.on?1:0,mode:w.mode||"h1",ob:w.ob||"",ot:w.ot||"",hari:w.hari||[1,2,3,4,5,6],min:w.min||0,nb:w.nb||"",pr:w.pr?1:0,pt:w.pt||"",ok:w.ok,cs:normW(w)}});
  var sec={};PUB.forEach(function(w){var s=SEC[w.id]||{};sec[w.id]={wa:s.wa||"",ad:s.ad||"",tp:s.tp||"menu",fee:s.fee||0,hd:s.hd||{}}});
  SEC=sec;
  var run;try{run=Promise.all([SB.setDoc("config/mitra",{w:JSON.parse(JSON.stringify(pub)),only:ONLY?1:0,ok:OKD}),SB.setDoc("admin/mitra",{w:JSON.parse(JSON.stringify(sec)),paid:JSON.parse(JSON.stringify(PAID||{})),ap:JSON.parse(JSON.stringify(AP||{}))})]).then(function(){return ""})}catch(e){return Promise.resolve(String(e&&(e.message||e.code)||e))}
  var tm=new Promise(function(r){setTimeout(function(){r("")},9000)});
  return Promise.race([run,tm]).catch(function(e){return String(e&&(e.message||e.code)||e)})}
function savePaid(){return SB.setDoc("admin/mitra",{w:SEC,paid:PAID,ap:AP}).then(function(){SB.toast("✅ Tersimpan")},function(e){SB.toast("Gagal: "+String(e&&e.message||e))})}

function waNum(v){v=String(v||"").replace(/\D/g,"");if(v.charAt(0)==="0")v="62"+v.slice(1);return v}
function apList(){var L=[];Object.keys(ORD||{}).forEach(function(u){var j=ORD[u]&&ORD[u].mj;if(j&&j.id&&j.w)L.push(Object.assign({uid:u},j))});L.sort(function(a,b){return (b.t||0)-(a.t||0)});return L}
window.mitraPending=function(){return apList().filter(function(j){return !AP[j.id]}).length};
function apV(){var all=apList(),P=all.filter(function(j){return !AP[j.id]}),D=all.length-P.length;
  var h='<div class="card"'+(P.length?' style="border-color:var(--g)"':'')+'><b>🤝 Pendaftar mitra'+(P.length?' ('+P.length+' baru)':'')+'</b><br><small>Calon mitra mendaftar dari halaman pelanggan. Setujui untuk membuat warung otomatis dari data yang mereka isi.'+(D?' · '+D+' sudah diproses.':'')+'</small>';
  if(!P.length)h+='<div style="margin-top:8px;font-size:13.5px;color:var(--m)">Belum ada pendaftar baru.</div>';
  P.forEach(function(j){var n=waNum(j.wa),mn=(j.mn||[]);
    h+='<div style="border-top:1px solid var(--l);margin-top:10px;padding-top:10px"><b>'+E(j.w)+'</b> <small>· '+E(j.o||"-")+'</small><br><small>📞 '+E(j.wa)+' · 📍 '+E(j.ad||"-")+(j.ar?'<br>🛵 Area antar: '+E(j.ar):'')+(j.jn?'<br>🍽️ '+E(j.jn):'')+(j.kp?' · kapasitas '+E(j.kp)+'/hari':'')+'<br>📋 '+mn.length+' menu: '+mn.slice(0,4).map(function(x){return E(x.n)+(x.hj?' '+R(x.hj):'')}).join(", ")+(mn.length>4?' …':'')+'<br>🕒 '+(j.t?new Date(j.t).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"")+'</small>'+
    '<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><a class="btn o" style="text-decoration:none" target="_blank" href="https://wa.me/'+n+'?text='+encodeURIComponent("Halo "+(j.o||"")+", terima kasih sudah mendaftar jadi mitra Sakti Box dengan warung "+j.w+". Kami ingin berdiskusi lebih lanjut.")+'">💬 WhatsApp</a><button class="btn" data-mtap="'+E(j.uid+"|"+j.id)+'">✅ Setujui</button><button class="btn o" style="color:var(--rd)" data-mtno="'+E(j.id)+'">✖ Tolak</button></div></div>'});
  return h+'</div>'}
window.mitraV=function(){
  var h='<div class="card"><b>🏪 Warung Mitra</b><br><small>Warung yang bekerja sama tampil di tab Matang pelanggan. Pesanan dikirim ke warung lewat WhatsApp dari halaman Rekap, diantar kurir Sakti Box. Pembayaran hanya tunai/transfer (tanpa SaktiPay).</small>'+
  (DR?'':'<label class="f" style="margin-top:10px">🛵 Ongkos kirim default warung mitra (Rp)</label><input data-mtok="1" inputmode="numeric" value="'+OKD+'" placeholder="5000"><small>Berlaku untuk semua warung. Tiap warung bisa punya ongkir sendiri di formulirnya (isi 0 = gratis). Ongkir milik Sakti Box, bukan tagihan warung.</small><label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:14px"><input type="checkbox" data-mtonly="1" style="width:auto;margin:0"'+(ONLY?" checked":"")+'> Tab Matang pelanggan hanya menampilkan warung mitra</label><div class="row" style="margin-top:8px"><button class="btn" data-mtnew="1">➕ Tambah warung</button></div>')+'</div>';
  if(DR)return h+formV();
  h+=apV();
  PUB.forEach(function(w){var s=SEC[w.id]||{},n=allIt(w).length;
    h+='<div class="card'+(w.on===0?' dn':'')+'"><div class="row" style="justify-content:space-between"><b>'+(lgImg(w.id,28)?lgImg(w.id,28)+' ':E(w.em||"🏪")+' ')+E(w.nm)+'</b><span class="bd '+(w.on===0?'c':'p')+'">'+(w.on===0?'Nonaktif':'Aktif')+'</span></div>'+(w.pr?'<small style="color:var(--gd);font-weight:700">⭐ Dipromosikan di halaman utama'+(w.pt?' · “'+E(w.pt)+'”':'')+'</small><br>':'')+
    '<small>'+n+' menu · '+E(MODN[w.mode||"h1"])+' · batas '+E(w.ot||"-")+' · '+(w.hari||[]).map(function(d){return HRN[d]}).join(", ")+'<br>Kontrak: '+E(TPN[s.tp||"menu"])+((s.tp&&s.tp!=="menu")?' ('+(s.tp==="persen"?(s.fee||0)+'%':R(s.fee))+')':'')+(s.wa?' · WA '+E(s.wa):' · <b style="color:var(--rd)">WA belum diisi</b>')+'</small>'+
    '<div class="row" style="margin-top:8px;gap:8px"><button class="btn o" data-mted="'+E(w.id)+'">✏️ Ubah</button><button class="btn o" data-mtpr="'+E(w.id)+'">'+(w.pr?'⭐ Lepas promosi':'☆ Promosikan')+'</button></div></div>'});
  if(!PUB.length)h+='<div class="card"><small>Belum ada warung. Tekan "Tambah warung" untuk mulai.</small></div>';
  return h+tagihanV()};

var V=document.getElementById("v");
function rd(){redraw(true)}
V.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;var d=b.dataset;
  if(d.mtnew!==undefined){SAVING=false;DR=newDraft(null);rd();return}
  if(d.mtno){if(!confirm("Tolak pendaftar ini?"))return;AP[d.mtno]={s:"no",t:Date.now()};rd();savePaid();return}
  if(d.mtap){var z9=d.mtap.split("|"),jj=apList().filter(function(x){return x.id===z9[1]})[0];if(!jj)return;SAVING=false;DR=newDraft(null);DR.h.nm=jj.w;DR.h.wa=waNum(jj.wa);DR.h.ad=jj.ad||"";DR.h.on=false;DR.h.nb=jj.ar?("Area antar: "+jj.ar):"";DR.fromAp=jj.id;DR.cs=[{c:"Menu",it:(jj.mn||[]).map(function(x){return {n:x.n,hj:x.hj||0,hd:0,tg:[]}})}];if(!DR.cs[0].it.length)DR.cs[0].it.push({n:"",hj:0,hd:0,tg:[]});rd();SB.toast("Lengkapi harga dasar, kontrak, dan jadwal, lalu Simpan. Warung dibuat nonaktif dulu.");return}
  if(d.mtpr){var wp=PUB.filter(function(x){return x.id===d.mtpr})[0];if(wp){wp.pr=wp.pr?0:1;rd();save().then(function(er){SB.toast(er?'Gagal: '+er:(wp.pr?'⭐ Warung dipromosikan di halaman utama':'Promosi dilepas'))})}return}
  if(d.mted){var w=wById(d.mted);if(w){SAVING=false;DR=newDraft(w);rd()}return}
  if(d.mtcancel!==undefined){DR=null;rd();return}
  if(d.mtper){PER=d.mtper;rd();return}
  if(d.mtsave!==undefined&&DR){
    var er=validate();if(er){SB.toast("⚠️ "+er,5000);return}
    if(SAVING){SB.toast("Masih menyimpan, tunggu sebentar…");return}SAVING=true;b.disabled=true;var sv=document.getElementById("xsv");if(sv)sv.textContent="Menyimpan…";
    var cp;try{cp=commit()}catch(ex){cp=Promise.resolve(String(ex&&ex.message||ex))}cp.then(function(msg){SAVING=false;if(msg){SB.toast("Gagal menyimpan: "+msg+(SB.admin||SB.mode==="local"?"":" — belum tersambung sebagai admin"),7000);b.disabled=false;if(sv)sv.textContent="Gagal menyimpan, coba lagi.";return}
      SB.toast("✅ Warung tersimpan");try{if(SB.db)SB.db.doc("config/mitra").get().then(function(x){var d=x.exists&&x.data()||{},n=0;(d.w||[]).forEach(function(w){((w.cs||[]).forEach(function(c){n+=(c.it||[]).length}))});SB.toast("🔎 Di server: "+(d.w||[]).length+" warung, "+n+" menu"+(x.exists?"":" (DOKUMEN TIDAK ADA)"),6000)},function(e){SB.toast("⚠️ Tidak bisa membaca balik dari server: "+String(e&&(e.code||e.message)||e),8000)})}catch(x){}try{SB.log("Warung mitra disimpan: "+DR.h.nm)}catch(x){}DR=null;rd()});return}
  if(d.mtdel){if(!window.confirm("Hapus warung ini"))return;PUB=PUB.filter(function(x){return x.id!==d.mtdel});delete SEC[d.mtdel];save().then(function(m){if(m)SB.toast("Gagal: "+m);DR=null;rd()});return}
  if(d.mtpd){if(PAID[d.mtpd])delete PAID[d.mtpd];else PAID[d.mtpd]=Date.now();savePaid().then(rd);return}
  if(d.mtwa){var w2=wById(d.mtwa);if(!w2)return;var rg=perRange(),c=calc(w2,rg),s=SEC[w2.id]||{};
    var m="*Rincian kerja sama Sakti Box × "+w2.nm+"*\nPeriode: "+rg.n+"\n\n"+c.rows.map(function(r){return r.q+"× "+r.n+" – "+R(r.t)}).join("\n")+"\n\nOmzet: "+R(c.om)+"\nDibayarkan ke warung: *"+R(c.owed)+"*";
    var no=String(s.wa||"").replace(/\D/g,"").replace(/^0/,"62");window.open("https://wa.me/"+no+"?text="+encodeURIComponent(m),"_blank");return}
  if(!DR)return;
  var cc=DR.cs[DR.cat];
  if(d.xc!==undefined){DR.cat=+d.xc;DR.io="";rd()}
  else if(d.xaddc!==undefined){DR.cs.push({c:"Kategori baru",it:[]});DR.cat=DR.cs.length-1;DR.io="";rd()}
  else if(d.xcm){var j=DR.cat+ +d.xcm;if(j>=0&&j<DR.cs.length){var t=DR.cs[DR.cat];DR.cs[DR.cat]=DR.cs[j];DR.cs[j]=t;DR.cat=j;rd()}}
  else if(d.xdelc!==undefined){if(DR.cs.length<2){SB.toast("Minimal harus ada satu kategori");return}if(cc.it.length&&!window.confirm("Hapus kategori "+cc.c+" beserta menunya"))return;DR.cs.splice(DR.cat,1);DR.cat=Math.max(0,DR.cat-1);DR.io="";rd()}
  else if(d.xaddi!==undefined&&cc){cc.it.push({n:"",hj:0,hd:0,tg:[]});DR.io="";rd();var ins=V.querySelectorAll("[data-xmn]");if(ins.length)ins[ins.length-1].focus()}
  else if(d.xdi){var z=d.xdi.split("|");if(!window.confirm("Hapus menu ini"))return;DR.cs[z[0]].it.splice(z[1],1);DR.io="";rd()}
  else if(d.xso){var z2=d.xso.split("|"),it=DR.cs[z2[0]].it[z2[1]];it.out=!it.out;rd()}
  else if(d.xio!==undefined){DR.io=(DR.io===d.xio?"":d.xio);rd()}
  else if(d.xmt&&DR.io){var z3=DR.io.split("|"),i3=DR.cs[z3[0]].it[z3[1]],ix=i3.tg.indexOf(d.xmt);if(ix>=0)i3.tg.splice(ix,1);else i3.tg.push(d.xmt);rd()}
  else if(d.xcl!==undefined){DR.h.cl=d.xcl;rd()}
  else if(d.xcvd!==undefined){var ck=cvKey(DR.id);SB.delImg(ck).then(function(){delete SB.imgs[ck];SB.toast("Sampul dihapus");rd()},function(er){SB.toast("Gagal: "+(er&&er.message||er))})}
  else if(d.xlgd!==undefined){var lk=lgKey(DR.id);SB.delImg(lk).then(function(){delete SB.imgs[lk];SB.toast("Logo dihapus");rd()},function(er){SB.toast("Gagal: "+(er&&er.message||er))})}
  else if(d.ximd!==undefined&&DR.io){var z4=DR.io.split("|"),kk=imgKey(DR.cs[z4[0]].it[z4[1]]);SB.delImg(kk).then(function(){delete SB.imgs[kk];SB.toast("Gambar dihapus");rd()},function(er2){SB.toast("Gagal: "+(er2&&er2.message||er2))})}
});
V.addEventListener("input",function(e){var t=e.target,d=t.dataset;if(!DR||!d)return;
  if(d.xh){var f=d.xh;DR.h[f]=t.type==="checkbox"?t.checked:(f==="min"?pK(t.value):f==="fee"?(parseInt(String(t.value).replace(/\D/g,""),10)||0):t.value)}
  else if(d.xhd!==undefined){var n=+d.xhd,i=DR.h.hari.indexOf(n);if(t.checked&&i<0)DR.h.hari.push(n);if(!t.checked&&i>=0)DR.h.hari.splice(i,1)}
  else if(d.xcn!==undefined){DR.cs[DR.cat].c=t.value;var ch=V.querySelector(".chip.on");if(ch)ch.firstChild.nodeValue=t.value+" "}
  else if(d.xmn){var z=d.xmn.split("|");DR.cs[z[0]].it[z[1]].n=t.value}
  else if(d.xmp){var z1=d.xmp.split("|");DR.cs[z1[0]].it[z1[1]].hj=pK(t.value)}
  else if(d.xmb){var z2=d.xmb.split("|");DR.cs[z2[0]].it[z2[1]].hd=pK(t.value)}
  else if(d.xf&&DR.io){var z3=DR.io.split("|"),it=DR.cs[z3[0]].it[z3[1]];it[d.xf]=(d.xf==="rp"||d.xf==="sp")?t.checked:t.value}});
V.addEventListener("change",function(e){var t=e.target,d=t.dataset;if(d&&d.mtpo!==undefined){PAIDONLY=t.checked;rd();return}if(d&&d.mtok!==undefined){OKD=Math.max(0,parseInt(String(t.value).replace(/\D/g,""),10)||0);t.value=OKD;save().then(function(m){SB.toast(m?"Gagal: "+m:"✅ Ongkir default "+R(OKD))});return}if(d&&d.mtonly!==undefined){ONLY=t.checked;save().then(function(m){SB.toast(m?"Gagal: "+m:(ONLY?"✅ Matang hanya tampilkan warung mitra":"✅ Matang menampilkan menu sendiri + warung"))});return}if(!DR||!d)return;
  if(d.xh==="on"||d.xh==="mode"||d.xh==="tp"||d.xh==="ob"||d.xh==="ot"){var f=d.xh;DR.h[f]=f==="on"?t.checked:t.value}
  if(d.xcvf!==undefined&&t.files&&t.files[0]){var ck=cvKey(DR.id);SB.toast("Memproses sampul…");cvPack(t.files[0],function(u){if(!u){SB.toast("Gambar tidak bisa dibaca atau terlalu besar");return}SB.setImg(ck,u).then(function(){SB.imgs=SB.imgs||{};SB.imgs[ck]=u;SB.toast("✅ Sampul tersimpan");rd()},function(er){SB.toast("Gagal menyimpan sampul: "+(er&&er.message||er))})});return}
  if(d.xlgf!==undefined&&t.files&&t.files[0]){var lk=lgKey(DR.id);SB.toast("Memproses logo…");logoPack(t.files[0],function(u){if(!u){SB.toast("Logo tidak bisa dibaca atau terlalu besar");return}SB.setImg(lk,u).then(function(){SB.imgs=SB.imgs||{};SB.imgs[lk]=u;SB.toast("✅ Logo tersimpan");rd()},function(er){SB.toast("Gagal menyimpan logo: "+(er&&er.message||er))})});return}
  if(d.ximf!==undefined&&DR.io&&t.files&&t.files[0]){var z=DR.io.split("|"),it=DR.cs[z[0]].it[z[1]];if(!it.n.trim()){SB.toast("Isi nama menu dulu");return}var kk=imgKey(it);SB.toast("Memproses gambar…");
    window.imgPack(t.files[0],function(u){if(!u){SB.toast("Gambar tidak bisa dibaca atau terlalu besar");return}SB.setImg(kk,u).then(function(){SB.imgs=SB.imgs||{};SB.imgs[kk]=u;SB.toast("✅ Gambar tersimpan");rd()},function(er){SB.toast("Gagal menyimpan gambar: "+(er&&er.message||er))})})}});
SB.watchDoc("config/mitra",function(d){if(DR)return;ONLY=!(d&&d.only===0);OKD=(d&&d.ok!=null&&d.ok!=="")?+d.ok:5000;PUB=JSON.parse(JSON.stringify((d&&d.w)||[])).map(function(w){return Object.assign({},w,{cs:normW(w)})});redraw()});
SB.watchDoc("admin/mitra",function(d){if(DR)return;SEC=JSON.parse(JSON.stringify((d&&d.w)||{}));PAID=JSON.parse(JSON.stringify((d&&d.paid)||{}));AP=JSON.parse(JSON.stringify((d&&d.ap)||{}));redraw()});
window.mitraDirty=function(){return !!DR};
window.__mt={t:function(o,st,pub,sec,po){ORD=o;STM=st;PUB=pub;SEC=sec;PAIDONLY=!!po;var rg={a:"0000-00-00",b:"9999-99-99"};return calc(PUB[0],rg)}};
SB.watchOrders(function(m){ORD=m;redraw()});
SB.onReady(function(){if(!SB.db||!SB.admin)return;try{SB.db.collection("status").onSnapshot(function(sn){var m={};sn.docs.forEach(function(x){m[x.id]=x.data()});STM=m;redraw()},function(e){})}catch(e){}});
SB.watchImgs(function(){redraw()});
})();
