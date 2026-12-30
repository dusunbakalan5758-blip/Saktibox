/* Sakti Box – modul sinkron bersama (dipakai semua halaman).
   Pelanggan hanya memakai saktibox.html. Halaman lain khusus owner/admin.
   Jika database tidak tersedia, semua halaman tetap jalan lokal seperti sebelumnya. */
(function(){
"use strict";
var SB=window.SB={canWrite:null,mode:"pending",db:null,uid:null,admin:false,orders:{},ready:null};
var CID=Math.random().toString(36).slice(2,8);
/* ---------- cabang: penanda, pelingkupan kunci lokal & dokumen ---------- */
var CUST=!!window.SB_CUSTOMER,BR="",BRV=/^[a-z0-9-]{1,20}$/,RAWG=Storage.prototype.getItem,RAWR=Storage.prototype.removeItem;
try{if(!CUST){var b0=RAWG.call(window.localStorage,"sb_adm_br");if(b0&&BRV.test(b0))BR=b0}}catch(e){}
SB.br=BR;SB.brs=[];SB.brName="";
var SCOPED={};["sb_orders_v1","sb_hist_v1","sb_done_v1","sb_cost_v1","sb_resep_v1","sb_route_v1","sb_bdone_v1","sb_bhide_v1","sb_bhist_v1","sb_bover_v1","sb_bprice_v1","sb_manual_v1","sb_jual_v1","sb_menucat_v1","sb_imp_v1","sb_exp_v1","sb_emp_v1","sb_att_v1","sb_adj_v1","sb_payroll_v1","sb_abset_v1","sbn_load","sbn_list","sbn_sig","sb_promos_cache","sb_cost_demo","sb_stfap","sb_lastbackup"].forEach(function(k){SCOPED[k]=1});
function scopeKey(k){if(!BR||CUST||typeof k!=="string")return k;var base=k.replace(/^(sbts:|sbbak:)/,"");return SCOPED[base]?k+"__"+BR:k}
SB.scopeKey=scopeKey;
Storage.prototype.getItem=function(k){return RAWG.call(this,this===window.localStorage?scopeKey(k):k)};
Storage.prototype.removeItem=function(k){return RAWR.call(this,this===window.localStorage?scopeKey(k):k)};
var GLOBADM={saktipay_v2:1,mitraacc:1,mitrareq:1,bahancfg:1};
function admBase(id){return String(id).split("~")[0]}
function admMap(id){var p=String(id).split("~");if(!BR||GLOBADM[p[0]])return String(id);p[0]=p[0]+"__"+BR;return p.join("~")}
function admBack(id){var p=String(id).split("~"),b=p[0];if(GLOBADM[b])return String(id);var i=b.indexOf("__");if(BR){if(i<0||b.slice(i+2)!==BR)return null;p[0]=b.slice(0,i)}else if(i>=0)return null;return p.join("~")}
function cfgMap(id){return(!BR||id==="branches")?id:id+"__"+BR}
function mapPath(path){var p=String(path).split("/");if(p.length===2){if(p[0]==="config")p[1]=cfgMap(p[1]);else if(p[0]==="admin")p[1]=admMap(p[1])}return p.join("/")}
function wrapSnap(s){var docs=[];s.docs.forEach(function(d){var id=admBack(d.id);if(id==null)return;docs.push({id:id,exists:true,data:function(){return d.data()},ref:d.ref})});return{docs:docs,size:docs.length,empty:!docs.length,forEach:function(f){docs.forEach(f)}}}
function wrapDb(db){
  if(!db)return db;var w={};
  Object.keys(db).forEach(function(k){w[k]=typeof db[k]==="function"?db[k].bind(db):db[k]});
  function mBlock(m){if(!SB.mitra)return false;var p=m.split("/");if(p[0]==="wallet")return true;if(p[0]!=="config"&&p[0]!=="admin")return false;var b=String(p[1]).split("~")[0];if(b==="branches"||GLOBADM[b])return true;return b.slice(-(BR.length+2))!=="__"+BR}
  w.doc=function(path){var m=mapPath(path),r=db.doc(m);if(!/^(config|admin|wallet)\//.test(m))return r;
    return new Proxy(r,{get:function(t,k){var v=t[k];if(typeof v!=="function")return v;if((k==="set"||k==="update"||k==="delete")&&mBlock(m))return function(){try{SB.toast("Mitra hanya boleh mengubah data cabangnya")}catch(e){}return Promise.reject(new Error("Akses mitra dibatasi ke cabangnya"))};return v.bind(t)}})};
  w.collection=function(name){
    var c=db.collection(name);if(name!=="admin")return c;
    return{doc:function(id){return c.doc(admMap(id))},
      onSnapshot:function(cb,eb){return c.onSnapshot(function(s){cb(wrapSnap(s))},eb)},
      get:function(){return c.get().then(wrapSnap)}}};
  return w}
var ORIG=Storage.prototype.setItem;
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsRaw(k,v){try{ORIG.call(localStorage,scopeKey(k),v)}catch(e){}}
function ts(k){return +lsGet("sbts:"+k)||0}
function setTs(k,t){lsRaw("sbts:"+k,String(t))}
function log(e){try{console.warn("[SB]",e&&e.message||e)}catch(x){}}
function ymd(x){return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2)}
SB.ymd=ymd;

/* ---------- pengganti alert/confirm (diblokir di viewer artifact) ---------- */
var TT=null;
SB.toast=function(m,ms){
  var e=document.getElementById("sbtoast");
  if(!e){e=document.createElement("div");e.id="sbtoast";e.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom,0px));max-width:min(92vw,420px);background:#111;color:#fff;padding:12px 18px;border-radius:16px;font:600 14px/1.45 system-ui,sans-serif;z-index:100000;text-align:center;white-space:pre-line;box-shadow:0 8px 24px rgba(0,0,0,.3);transition:opacity .2s;opacity:0;pointer-events:none";(document.body||document.documentElement).appendChild(e)}
  clearTimeout(TT);if(!m){e.style.opacity="0";return}
  e.textContent=m;e.style.opacity="1";TT=setTimeout(function(){e.style.opacity="0"},ms||4500)};
if(window.claude){
  var armed={};
  window.alert=function(m){SB.toast(String(m),5000)};
  window.confirm=function(m){var k=String(m),n=Date.now();
    if(armed[k]&&n-armed[k]<7000){delete armed[k];SB.toast("");return true}
    armed[k]=n;SB.toast("⚠️ "+k+"\n\nTekan tombol yang sama sekali lagi untuk melanjutkan.",7000);return false};
}
/* ---------- inisialisasi ---------- */
var resolveReady;

/* ---------- daftar cabang (config/branches, global) ---------- */
function brSet(id){try{ORIG.call(window.localStorage,CUST?"sb_cab":"sb_adm_br",id||"")}catch(e){}}
SB.setBranch=function(id){id=id||"";if(id&&!BRV.test(id))return;brSet(id);try{location.reload()}catch(e){}};
SB.saveBranches=function(list){if(SB.mitra)return Promise.reject(new Error("hanya pusat"));if(!SB.db||!SB.admin)return Promise.reject(new Error("tidak tersambung"));
  var clean=(list||[]).filter(function(b){return b&&BRV.test(b.id)&&b.n}).map(function(b){return{id:b.id,n:String(b.n).slice(0,40)}});
  return SB.db.doc("config/branches").set({list:clean,t:Date.now()}).then(function(){SB.brs=clean})};
function brName(id){if(!id)return SB.pusatName||"Pusat";var r=SB.brs.filter(function(b){return b.id===id})[0];return r?r.n:id}
function brChip(){
  if(SB.blocked)brBlock();
  if(!SB.brs.length||document.getElementById("sbcab"))return;
  var b=document.body;if(!b)return;
  var d=document.createElement("div");d.id="sbcab";
  var opts=[{id:"",n:brName("")}].concat(SB.brs);
  d.style.cssText="font:600 12px system-ui,sans-serif;padding:6px 10px;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;"+(BR?"background:#fef3c7;color:#92400e":"background:#e8f7ee;color:#0f7a37");
  if(SB.mitra){d.style.cssText="font:600 12px system-ui,sans-serif;padding:6px 10px;text-align:center;background:#e8f7ee;color:#0f7a37";d.textContent="Mitra · "+brName(SB.mitra);b.insertBefore(d,b.firstChild);return}
  d.innerHTML=(CUST?"📍 Cabang: ":(BR?"⚠️ Anda sedang melihat cabang: ":"Cabang: "))+'<select id="sbcabsel" style="font:inherit;padding:4px 6px;border-radius:8px;border:1px solid #d1d5db;max-width:60%">'+opts.map(function(o){return '<option value="'+o.id+'"'+(o.id===BR?" selected":"")+'>'+String(o.n).replace(/[&<>"]/g,"")+'</option>'}).join("")+'</select>';
  b.insertBefore(d,b.firstChild);
  d.querySelector("select").onchange=function(){SB.setBranch(this.value)}}
function brBlock(){if(document.getElementById("sbblk")||!document.body)return;
  var o=document.createElement("div");o.id="sbblk";o.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#f6f8f6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;font-family:system-ui,sans-serif;text-align:center";
  var idt=String(SB.uid||"?").slice(-6);
  o.innerHTML='<div style="font-size:20px;font-weight:700;color:#111">Akun belum terdaftar</div><div style="font-size:14px;color:#4b5563;max-width:340px;line-height:1.5">Akun Anda belum disetujui sebagai mitra cabang. Isi nama Anda lalu kirim permintaan ke pusat. ID akun: <b>'+idt+'</b></div><input id="sbbn" maxlength="40" placeholder="Nama Anda" style="width:100%;max-width:340px;padding:12px;border-radius:10px;border:1px solid #d1d5db;font:16px system-ui"><button id="sbbs" style="width:100%;max-width:340px;padding:14px;border-radius:12px;border:0;background:#16a34a;color:#fff;font:700 16px system-ui;cursor:pointer">Kirim permintaan</button><div id="sbbm" style="font-size:13px;color:#0f7a37;min-height:18px"></div>';
  document.body.appendChild(o);
  if(SB.fb){var lo=document.createElement("button");lo.textContent="Ganti akun Google";lo.style.cssText="border:0;background:none;color:#0f7a37;font:600 14px system-ui;padding:8px";lo.onclick=function(){SB.logout()};o.appendChild(lo)}
  o.querySelector("#sbbs").onclick=function(){var nm=(o.querySelector("#sbbn").value||"").trim();if(!nm){o.querySelector("#sbbm").textContent="Isi nama dulu";return}
    var ref=SB.db.doc("admin/mitrareq");if(SB.fb){var rq={};rq[SB.uid]={n:nm,t:Date.now()};ref.set({r:rq,t:Date.now()},{merge:true}).then(function(){o.querySelector("#sbbm").textContent="Permintaan terkirim. Minta pusat menyetujui, lalu muat ulang halaman."},function(e){o.querySelector("#sbbm").style.color="#b91c1c";o.querySelector("#sbbm").textContent="Gagal mengirim: "+((e&&e.message)||e)});return}ref.get().then(function(sn){var r=sn.exists?((sn.data()||{}).r||{}):{};r[SB.uid]={n:nm,t:Date.now()};return ref.set({r:r,t:Date.now()})}).then(function(){o.querySelector("#sbbm").textContent="Permintaan terkirim. Minta pusat menyetujui, lalu muat ulang halaman."},function(e){o.querySelector("#sbbm").style.color="#b91c1c";o.querySelector("#sbbm").textContent="Gagal mengirim: "+((e&&e.message)||e)})}}
function brPick(){return new Promise(function(res){
  var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;z-index:99999;background:#f6f8f6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;font-family:system-ui,sans-serif";
  o.innerHTML='<div style="font-size:20px;font-weight:700;color:#111">Pilih cabang</div><div style="font-size:14px;color:#6b7280;margin-bottom:6px">Pesanan akan dikirim dari cabang yang Anda pilih</div>';
  [{id:"",n:brName("")}].concat(SB.brs).forEach(function(b){var x=document.createElement("button");x.textContent=b.n;x.style.cssText="width:100%;max-width:340px;padding:14px;border-radius:12px;border:1px solid #16a34a;background:#fff;color:#0f7a37;font:700 16px system-ui;cursor:pointer";x.onclick=function(){brSet(b.id);o.remove();res(b.id)};o.appendChild(x)});
  (document.body||document.documentElement).appendChild(o)})}
async function brInit(db){
  var raw=db.doc("config/branches");
  try{var s=await raw.get();if(s.exists){var d=s.data()||{};SB.brs=(d.list||[]).filter(function(b){return b&&BRV.test(b.id)});SB.pusatName=d.pn||""}}catch(e){log(e)}
  if(CUST){
    var q=null;try{var m=/[?&#]cab=([a-z0-9-]{1,20})/.exec(String(location.search)+String(location.hash));if(m)q=m[1]}catch(e){}
    var st=null;try{st=RAWG.call(window.localStorage,"sb_cab")}catch(e){}
    var pick=q||st||null,ok=function(x){return x===""||SB.brs.some(function(b){return b.id===x})};
    if(SB.brs.length){
      if(pick===null||!ok(pick)){pick=await brPick()}else brSet(pick);
    }else pick="";
    BR=pick||"";SB.br=BR;
  }else if(BR&&!SB.brs.some(function(b){return b.id===BR})){/* cabang sudah dihapus: tetap, agar data tidak bercampur */}
}
SB.ready=new Promise(function(r){resolveReady=r});
/* ---------- Firebase (dipakai di situs sendiri, mis. Vercel; aktif bila window.SB_FB ada) ---------- */
function encA(v){if(Array.isArray(v))return v.map(function(x){return Array.isArray(x)?{_na:encA(x)}:encA(x)});if(v&&typeof v==="object"&&Object.getPrototypeOf(v)===Object.prototype){var o={};for(var k in v)o[k]=encA(v[k]);return o}return v}
function decA(v){if(Array.isArray(v))return v.map(decA);if(v&&typeof v==="object"&&Object.getPrototypeOf(v)===Object.prototype){var ks=Object.keys(v);if(ks.length===1&&ks[0]==="_na"&&Array.isArray(v._na))return decA(v._na);var o={};ks.forEach(function(k){o[k]=decA(v[k])});return o}return v}
function sW(s){return{id:s.id,exists:s.exists,ref:s.ref,data:function(){return decA(s.data())}}}
function qsW(q){var docs=q.docs.map(sW);return{docs:docs,size:docs.length,empty:!docs.length,forEach:function(f){docs.forEach(f)}}}
function dW(r){return{id:r.id,path:r.path,get:function(){return r.get().then(sW)},
  onSnapshot:function(cb,eb){return r.onSnapshot(function(s){cb(sW(s))},eb)},
  set:function(d,o){return r.set(encA(d),o)},update:function(d){return r.update(encA(d))},delete:function(){return r.delete()}}}
function qW(q){return{where:function(){return qW(q.where.apply(q,arguments))},orderBy:function(){return qW(q.orderBy.apply(q,arguments))},limit:function(n){return qW(q.limit(n))},
  get:function(){return q.get().then(qsW)},onSnapshot:function(cb,eb){return q.onSnapshot(function(s){cb(qsW(s))},eb)},doc:function(id){return dW(q.doc(id))}}}
function fsShim(fs){return{doc:function(p){return dW(fs.doc(p))},collection:function(n){return qW(fs.collection(n))}}}
function fbLoad(){return new Promise(function(res,rej){
  if(window.firebase&&firebase.firestore&&firebase.auth){res();return}
  var V="10.14.1",L=["app","auth","firestore"].map(function(n){return"https://www.gstatic.com/firebasejs/"+V+"/firebase-"+n+"-compat.js"}),i=0;
  (function nx(){if(i>=L.length){res();return}var sc=document.createElement("script");sc.src=L[i++];sc.onload=nx;sc.onerror=function(){rej(new Error("Gagal memuat Firebase"))};document.head.appendChild(sc)})()})}
async function fbProvider(){
  var C=window.SB_FB;SB.fb=true;await fbLoad();
  var fb=window.firebase;if(!fb.apps.length)fb.initializeApp(C.cfg);
  var auth=fb.auth(),fs=fb.firestore();try{fs.settings({ignoreUndefinedProperties:true,merge:true})}catch(e){}
  try{await auth.getRedirectResult()}catch(e){if(e&&e.code==="auth/credential-already-in-use"&&e.credential){try{await auth.signInWithCredential(e.credential)}catch(x){log(x)}}else log(e)}
  var u=await new Promise(function(res){var off=auth.onAuthStateChanged(function(x){off();res(x)})});
  if(CUST&&!u){try{u=(await auth.signInAnonymously()).user}catch(e){log(e)}}
  SB.auth=auth;SB.user=u||null;
  SB.login=function(){var pr=new fb.auth.GoogleAuthProvider();pr.setCustomParameters({prompt:"select_account"});
    return auth.signInWithPopup(pr).then(function(){location.reload()},function(e){if(e&&/popup/.test(e.code||""))return auth.signInWithRedirect(pr);throw e})};
  SB.custLogin=function(){var cu=auth.currentUser,pr=new fb.auth.GoogleAuthProvider();pr.setCustomParameters({prompt:"select_account"});
    var done=function(){location.reload()};
    if(cu&&cu.isAnonymous)return cu.linkWithPopup(pr).then(done,function(e){
      if(e&&e.code==="auth/credential-already-in-use"&&e.credential)return auth.signInWithCredential(e.credential).then(done);
      if(e&&/popup/.test(e.code||""))return cu.linkWithRedirect(pr);throw e});
    return SB.login()};
  SB.logout=function(){return auth.signOut().then(function(){location.reload()})};
  var email=u&&!u.isAnonymous&&u.email?String(u.email).toLowerCase():"";
  var owner=!!(email&&u.emailVerified&&email===String(C.owner||"").toLowerCase());
  if(!u||(u.isAnonymous&&!CUST))return{db:null,us:null};
  return{db:fsShim(fs),us:{id:async function(){return u.uid},isOwner:async function(){return owner},canEdit:async function(){return owner||(!u.isAnonymous&&!CUST)},can:async function(){return true}}}}
(async function(){
  if(!window.claude&&window.SB_FB){
    try{var pv=await fbProvider(),db=pv.db,us=pv.us;
      SB.db=db?wrapDb(db):null;SB.raw=db;
      if(db){try{await brInit(db)}catch(e){log(e)}}
      if(us){SB.uid=await us.id();SB.owner=await us.isOwner();SB.admin=!!(await us.canEdit())}
      if(db&&!CUST&&SB.admin&&!SB.owner){
        try{var ms=await db.doc("admin/mitraacc").get(),reg=ms.exists?(((ms.data()||{}).m||{})[SB.uid]):null;
          if(reg&&BRV.test(reg.br||"")){SB.mitra=reg.br;
            if(reg.br!==BR){var tr=0;try{tr=+sessionStorage.getItem("sb_mr")||0;sessionStorage.setItem("sb_mr",String(tr+1))}catch(e){tr=9}
              if(tr<2){brSet(reg.br);location.reload();return}}
          }else{SB.blocked=true;SB.admin=false}}catch(e){log(e);SB.blocked=true;SB.admin=false}}
      if(db&&(SB.brs.length||BR||SB.blocked)){if(document.body)brChip();else document.addEventListener("DOMContentLoaded",brChip)}
      SB.canWrite=db?true:null;SB.mode=db?"cloud":"offline";
    }catch(e){SB.mode="offline";log(e)}
    resolveReady(SB);return}
  if(!window.claude||!claude.use){SB.mode="local";SB.admin=true;resolveReady(SB);return}
  try{
    var db=await claude.use("db"),us=await claude.use("user");
    SB.db=db?wrapDb(db):null;
    if(!db&&BR){}
    if(db){try{await brInit(db)}catch(e){log(e)}}
    if(us){try{SB.uid=await us.id()}catch(e){}try{SB.owner=!!(await us.isOwner())}catch(e){}try{SB.admin=!!(await us.canEdit())||!!SB.owner}catch(e){}}
    if(db&&!CUST&&SB.admin&&!SB.owner&&SB.brs.length){
      try{var ms=await db.doc("admin/mitraacc").get(),reg=ms.exists?(((ms.data()||{}).m||{})[SB.uid]):null;
        if(reg&&BRV.test(reg.br||"")){SB.mitra=reg.br;
          if(reg.br!==BR){var tr=0;try{tr=+sessionStorage.getItem("sb_mr")||0;sessionStorage.setItem("sb_mr",String(tr+1))}catch(e){tr=9}
            if(tr<2){brSet(reg.br);location.reload();return}}
        }else{SB.blocked=true;SB.admin=false}}catch(e){log(e)}}
    if(db&&(SB.brs.length||BR)){if(document.body)brChip();else document.addEventListener("DOMContentLoaded",brChip)}
    try{SB.canWrite=await us.can("data.write")}catch(e){}
    SB.mode=db?"cloud":"offline";
  }catch(e){SB.mode="offline";log(e)}
  resolveReady(SB);
})();
SB.onReady=function(f){SB.ready.then(function(){try{f(SB)}catch(e){log(e)}})};

/* ---------- gerbang & navigasi admin ---------- */
var CSS="#sbgate{position:fixed;inset:0;z-index:99999;background:#0d1210;color:#f3f4f6;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:28px;text-align:center;font:16px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}#sbgate h1{font-size:22px;margin:0}#sbgate p{margin:0;color:#9ca3af;max-width:340px}#sbgate a{background:#16a34a;color:#fff;text-decoration:none;font-weight:700;border-radius:14px;padding:13px 26px}"+
".sbnav{position:sticky;top:0;z-index:50;display:flex;gap:6px;align-items:center;overflow-x:auto;background:#052e16;padding:8px 10px;margin:-16px -16px 14px;font:600 13px system-ui,sans-serif;scrollbar-width:none}.sbnav::-webkit-scrollbar{display:none}.sbnav a{flex:none;color:#bbf7d0;text-decoration:none;padding:7px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.2)}.sbnav a.on{background:#16a34a;color:#fff;border-color:#16a34a}.sbnav span{flex:none;color:#86efac;font-size:11.5px;margin-left:auto;padding-left:8px;white-space:nowrap}.sbnav.fl{margin:0 0 6px}@media print{.sbnav{display:none!important}}";
function addCss(){var s=document.createElement("style");s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
SB.guard=function(active,flush){
  SB._flush=!!flush;
  if(SB.mode==="local"&&!window.claude){}
  addCss();
  var g=document.createElement("div");g.id="sbgate";
  g.innerHTML="<h1>🔒 Sakti Box</h1><p>Memeriksa akses…</p>";
  function put(){if(document.body)document.body.appendChild(g);else document.addEventListener("DOMContentLoaded",function(){document.body.appendChild(g)})}
  put();
  var tm=setTimeout(function(){if(SB.mode==="pending"&&window.claude)g.innerHTML="<h1>🔒 Khusus owner</h1><p>Tidak bisa memeriksa akses. Buka halaman ini dari akun owner yang sedang login.</p><a href='saktibox.html'>Ke halaman pesan</a>"},12000);
  SB.onReady(function(){
    clearTimeout(tm);
    if(SB.admin){g.remove();SB.nav(active);return}
    if(SB.fb&&!SB.blocked){g.innerHTML="<h1>🔒 Masuk admin</h1><p>Masuk dengan akun Google pengelola Sakti Box.</p><a href='#' id='sbgl'>Masuk dengan Google</a><p id='sbge' style='color:#fca5a5'></p><a href='saktibox.html' style='background:none;color:#9ca3af;font-weight:500'>🥬 Ke halaman pesan</a>";
      var gl=g.querySelector("#sbgl");gl.onclick=function(ev){ev.preventDefault();SB.login().catch(function(e){g.querySelector("#sbge").textContent="Gagal masuk: "+((e&&e.message)||e)})};return}
    if(SB.blocked)return;
    g.innerHTML="<h1>🔒 Khusus owner / admin</h1><p>Halaman ini hanya untuk pengelola Sakti Box. Pelanggan cukup memakai halaman pesan.</p><a href='saktibox.html'>🥬 Ke halaman pesan</a>";
  });
};
SB.nav=function(active){
  var L=[["admin.html","🏠 Admin","admin"],["rekap.html","🧾 Rekap","rekap"],["saktipay.html","💳 SaktiPay","pay"],["promo.html","🎁 Promo","promo"],["kurir.html","🛵 Kurir","kurir"],["saktibox.html","🥬 Pelanggan","box"]];
  var n=document.createElement("div");n.className="sbnav"+(SB._flush?" fl":"");
  n.innerHTML=L.map(function(x){return "<a href='"+x[0]+"' class='"+(x[2]===active?"on":"")+"'>"+x[1]+"</a>"}).join("")+"<button id='sbbell' aria-label='Notifikasi'>🔔<i id='sbbadge' style='display:none;font-style:normal'></i></button><span id='sbst'></span>"+(SB.fb&&SB.user?"<a href='#' id='sbout' style='margin-left:6px'>Keluar</a>":"");
  function put(){var b=document.body;b.insertBefore(n,b.firstChild);var lo=n.querySelector("#sbout");if(lo)lo.onclick=function(e){e.preventDefault();SB.logout()};SB.status(SB.mode==="cloud"?"☁️ tersinkron":SB.mode==="local"?"💾 lokal":"⚠️ offline");nInit();nRefresh()}
  if(document.body)put();else document.addEventListener("DOMContentLoaded",put);
};
try{SB.MLB=localStorage.getItem("sb_mlb")||"Matang"}catch(e){SB.MLB="Matang"}
SB.status=function(t){var e=document.getElementById("sbst");if(e)e.textContent=t};

/* ---------- notifikasi admin (lonceng 🔔) ---------- */
var NK="sbn_list",NSG="sbn_sig",nBadge=null;
function nRp(n){return "Rp"+Math.round(n).toLocaleString("id-ID")}
function nGet(){try{return JSON.parse(localStorage.getItem(NK)||"[]")}catch(e){return[]}}
function nSet(l){try{lsRaw(NK,JSON.stringify(l.slice(0,100)))}catch(e){}}
function nYmd(x){return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2)}
function nToday(d){var n=new Date(),w=new Date(n.getTime()+(n.getTimezoneOffset()+420)*60000);w.setDate(w.getDate()+(d||0));return nYmd(w)}
SB.notify=function(ty,txt,link){
  var l=nGet();l.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:Date.now(),ty:ty,txt:txt,link:link||"",r:0});nSet(l);
  nRefresh();
  try{SB.toast("🔔 "+txt,4000)}catch(e){}
  try{if(document.hidden&&window.Notification&&Notification.permission==="granted")new Notification("Sakti Box",{body:txt})}catch(e){}
};
function ordSig(h){var act=(h.days||[]).filter(function(d){return !d.x}),t=0;act.forEach(function(d){var it=d.it||h.items||{};for(var k in it)t+=it[k].q*it[k].p});return {n:act.length,t:Math.round(t*1000),s:act.length+"|"+Math.round(t*1000)+"|"+(h.pay||"")+"|"+act.map(function(d){return d.d}).join(",")}}
function nProcess(m){
  var sg;try{sg=JSON.parse(localStorage.getItem(NSG)||"null")}catch(e){sg=null}
  var first=!sg;sg=sg||{};var lim=Date.now()-48*36e5;
  var dn;try{dn=JSON.parse(localStorage.getItem("sbn_done")||"{}")}catch(e){dn={}}if(Object.keys(dn).length>400)dn={};
  Object.keys(m).forEach(function(uid){((m[uid]||{}).h||[]).forEach(function(h){
    var o=ordSig(h),old=sg[h.id],nm=h.nm||"Pelanggan",dk=h.id+"|"+o.s;
    if(old!==undefined&&old!==o.s&&dn[dk]){sg[h.id]=o.s;return}
    if(old!==undefined&&old!==o.s)dn[dk]=1;
    if(old===undefined){
      if(o.n&&(!first||(h.t||0)>lim))SB.notify("order","🆕 Pesanan baru dari "+nm+" · "+nRp(o.t)+" · "+o.n+" hari antar · "+(h.pay||"Cash")+(h.note&&!/^Promo |^Jadwal menu/.test(h.note)?" · Catatan: "+h.note:""),"rekap.html");
    }else if(old!==o.s){
      if(!o.n){var cd=(h.days||[]).map(function(d){return d.d.slice(8)+"/"+d.d.slice(5,7)}).join(", "),ct=0;(h.days||[]).forEach(function(d){var it=d.it||h.items||{};for(var k in it)ct+=it[k].q*it[k].p});SB.notify("cancel","❌ "+nm+" membatalkan pesanan antar "+cd+" · "+nRp(ct*1000),"rekap.html")}
      else SB.notify("edit","✏️ "+nm+" mengubah pesanan · sekarang "+nRp(o.t)+" · "+o.n+" hari antar","rekap.html");
    }
    sg[h.id]=o.s})});
  try{lsRaw(NSG,JSON.stringify(sg));lsRaw("sbn_done",JSON.stringify(dn))}catch(e){}
}
var nSet2={closed:false};
function nDyn(){
  var out=[],pd={},sp={cs:[],min:25000};
  try{sp=JSON.parse(localStorage.getItem("saktipay_v2")||"{}");pd=sp.paid||{}}catch(e){}
  var t0=nToday(0),pend=0,map=SB.orders||{};
  Object.keys(map).forEach(function(u){((map[u]||{}).h||[]).forEach(function(h){if(h.pay==="SaktiPay"&&!pd[h.id]&&(h.days||[]).some(function(d){return !d.x&&d.d>=nToday(-3)}))pend++})});
  try{(JSON.parse(localStorage.getItem("sb_orders_v1")||"[]")||[]).forEach(function(o){if(o&&!o.src&&!o.ref&&!o.batal&&/saktipay/i.test(o.bayar||"")&&o.total>0&&!pd[o.id])pend++})}catch(e){}
  if(pend)out.push({txt:"💳 "+pend+" pesanan SaktiPay menunggu konfirmasi",link:"saktipay.html"});
  var low=(sp.cs||[]).filter(function(c){return c.bal<(sp.min||25000)}).length;
  if(low)out.push({txt:"⚠️ "+low+" member SaktiPay saldonya menipis",link:"saktipay.html"});
  (SB.promos||[]).forEach(function(p){if(p.st==="off"||!p.v)return;if(p.v===t0)out.push({txt:"🎁 Promo \""+p.n+"\" berakhir hari ini",link:"admin.html#promo"});else if(p.v===nToday(1))out.push({txt:"🎁 Promo \""+p.n+"\" berakhir besok",link:"admin.html#promo"})});
  if(nSet2.closed)out.push({txt:"🔒 Order sedang ditutup sementara (Pengaturan)",link:"admin.html#set"});
  return out}
function nRefresh(){
  var d=nDyn(),u=nGet().filter(function(x){return !x.r}).length,c=d.length+u;
  var b=document.getElementById("sbbadge");if(b){b.textContent=c>99?"99+":String(c);b.style.display=c?"":"none"}
  nBadge=c;
  try{document.title=document.title.replace(/^\(\d+\)\s*/,"");if(c)document.title="("+c+") "+document.title}catch(e){}
  var p=document.getElementById("sbnp");if(p&&p.style.display!=="none")nPanel()}
function nAgo(t){var s=(Date.now()-t)/1000;return s<60?"baru saja":s<3600?Math.floor(s/60)+" mnt lalu":s<86400?Math.floor(s/3600)+" jam lalu":Math.floor(s/86400)+" hari lalu"}
function nEsc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function nPanel(){
  var p=document.getElementById("sbnp");if(!p){p=document.createElement("div");p.id="sbnp";document.body.appendChild(p)}
  var d=nDyn(),l=nGet();p.style.display="block";
  p.innerHTML='<div class="nh"><b>🔔 Notifikasi</b><span><button data-n="read">Tandai dibaca</button><button data-n="clear">Hapus riwayat</button><button data-n="x">✕</button></span></div>'+
    (d.length?'<div class="ns">Perlu perhatian</div>'+d.map(function(x){return '<a class="ni" href="'+x.link+'"><span>'+nEsc(x.txt)+'</span></a>'}).join(""):"")+
    '<div class="ns">Riwayat</div>'+(l.length?l.slice(0,50).map(function(x){return '<a class="ni'+(x.r?"":" un")+'" href="'+(x.link||"#")+'"><span>'+nEsc(x.txt)+'</span><small>'+nAgo(x.t)+'</small></a>'}).join(""):'<div class="ni"><span style="opacity:.6">Belum ada notifikasi. Pesanan baru, perubahan, dan pembatalan dari pelanggan akan muncul di sini.</span></div>')+
    '<div class="nf">Notifikasi muncul selama halaman ini terbuka. <button data-n="perm">Aktifkan notifikasi browser</button></div>'}
function nClick(e){
  var b=e.target.closest&&e.target.closest("[data-n]");
  if(b){var a=b.dataset.n;
    if(a==="x"){document.getElementById("sbnp").style.display="none";var l=nGet();l.forEach(function(x){x.r=1});nSet(l);nRefresh()}
    else if(a==="read"){var l2=nGet();l2.forEach(function(x){x.r=1});nSet(l2);nRefresh();nPanel()}
    else if(a==="clear"){nSet([]);nRefresh();nPanel()}
    else if(a==="perm"){try{Notification.requestPermission().then(function(r){SB.toast(r==="granted"?"Notifikasi browser aktif":"Izin notifikasi tidak diberikan")})}catch(x){SB.toast("Browser ini tidak mendukung notifikasi")}}
    return}
  if(e.target.closest&&e.target.closest("#sbbell")){var p=document.getElementById("sbnp");if(p&&p.style.display!=="none"){p.style.display="none"}else nPanel()}
}

/* kuota harian: jumlah pack per tanggal antar, ditulis admin ke config/load agar pelanggan bisa melihat kuota */
var nLT=null;
function nLoad(m){
  if(!SB.db||!SB.admin)return;
  var t0=nToday(-1),days={},mdays={};
  Object.keys(m).forEach(function(u){((m[u]||{}).h||[]).forEach(function(h){(h.days||[]).forEach(function(d){
    if(d.x||d.d<t0||h.k==="w"||h.rd)return;var it=d.it||h.items||{},n=0;for(var k in it)if(it[k].p>0)n+=it[k].q;var tg=h.k==="m"?mdays:days;tg[d.d]=(tg[d.d]||0)+n})})});
  var sig=JSON.stringify([days,mdays]),last=null;try{last=localStorage.getItem("sbn_load")}catch(e){}
  if(sig===last)return;
  clearTimeout(nLT);nLT=setTimeout(function(){
    SB.db.doc("config/load").set({days:days,mdays:mdays,t:Date.now()}).then(function(){try{lsRaw("sbn_load",sig)}catch(e){}},log)},1500);
}

/* Titip belanja: baca "Tomat 1 kg", "2 ikat bayam", "sabun 3 pcs" -> {n,q,u}. Satuan dikenali, sisanya dianggap nama. */
(function(){
  var A={kg:"kg",kilo:"kg",kilogram:"kg",g:"g",gr:"g",gram:"g",ons:"ons",l:"l",lt:"l",ltr:"l",liter:"l",ml:"ml",pcs:"pcs",pc:"pcs",biji:"pcs",buah:"pcs",bh:"pcs",butir:"butir",ikat:"ikat",bungkus:"bungkus",bks:"bungkus",unting:"unting",sachet:"sachet",saset:"sachet",botol:"botol",kaleng:"kaleng",pak:"pak",pack:"pak",dus:"dus",kotak:"kotak",lembar:"lembar",sisir:"sisir",papan:"papan",karung:"karung",kantong:"kantong",plastik:"plastik",potong:"potong",ekor:"ekor",renteng:"renteng",siung:"siung",batang:"batang",tangkai:"tangkai",lusin:"lusin",rim:"rim",gelas:"gelas",bonggol:"bonggol",tandan:"tandan",porsi:"porsi",pasang:"pasang",roll:"roll",rol:"roll",box:"box",jerigen:"jerigen",galon:"galon",bal:"bal",slop:"slop",bungkuss:"bungkus"};
  var BASE={kg:["g",1000],g:["g",1],ons:["g",100],l:["ml",1000],ml:["ml",1]};
  var UR=Object.keys(A).sort(function(a,b){return b.length-a.length}).join("|");
  var Q="(?:\\d+\\s*\\/\\s*\\d+|\\d{1,3}(?:\\.\\d{3})+(?![\\d,])|\\d+(?:[.,]\\d+)?|½|¼|¾)";
  var reA=new RegExp("^("+Q+")\\s*("+UR+")?\\.?\\s+(.+)$","i"),reB=new RegExp("^(.+?)[\\s:=x×-]*("+Q+")\\s*("+UR+")?\\.?\\s*$","i"),reC=new RegExp("^("+Q+")\\s*("+UR+")\\.?\\s*(.+)$","i");
  function num(t){t=String(t).replace(/\s+/g,"");if(t==="½")return .5;if(t==="¼")return .25;if(t==="¾")return .75;if(t.indexOf("/")>0){var z=t.split("/");return (+z[0])/(+z[1]||1)}if(/^\d{1,3}(\.\d{3})+$/.test(t))return parseFloat(t.replace(/\./g,""));return parseFloat(t.replace(",","."))||0}
  SB.tbSplit=function(text){var s=String(text||""),out=[],cur="",d=0,i,c;for(i=0;i<s.length;i++){c=s.charAt(i);if(c==="("||c==="[")d++;else if(c===")"||c==="]")d=Math.max(0,d-1);
      var dec=c===","&&/\d/.test(s.charAt(i-1)||"")&&/\d/.test(s.charAt(i+1)||"");
      if(d===0&&(c==="\n"||c===";"||(c===","&&!dec))){out.push(cur);cur=""}else cur+=c}
    out.push(cur);return out.map(function(x){return x.replace(/^\s*(?:[-\u2022*]|\d+[.)])\s+/,"").trim()}).filter(Boolean)};
  SB.tbParse=function(raw){
    var t0=String(raw||"").replace(/\s+/g," ").trim(),note="",alt="",m0;
    if((m0=t0.match(/\[\s*(?:bila|jika|kalau)\s+habis\s*:\s*([^\]]*)\]/i))){var a=m0[1].toLowerCase();alt=/ganti/.test(a)?"ganti":/lewat|skip|tidak/.test(a)?"lewati":/tanya/.test(a)?"tanya":"";t0=t0.replace(m0[0],"").trim()}
    if((m0=t0.match(/\(([^()]*)\)\s*$/))){note=m0[1].trim();t0=t0.replace(m0[0],"").trim()}
    var t=t0,r={raw:String(raw||"").trim(),n:t,q:1,u:"",has:false,bq:1,bu:"",note:note,alt:alt},m;
    if(!t)return r;
    if((m=t.match(reC))&&A[m[2].toLowerCase()]){r.q=num(m[1]);r.u=A[m[2].toLowerCase()];r.n=m[3].trim();r.has=true}
    else if((m=t.match(reB))&&m[1].trim()&&!/^\d+$/.test(m[1].trim())){r.n=m[1].trim().replace(/[\s,:;=-]+$/,"");r.q=num(m[2]);r.u=m[3]?A[m[3].toLowerCase()]:"";r.has=true}
    else if((m=t.match(reA))&&m[3]&&!m[2]){r.q=num(m[1]);r.n=m[3].trim();r.has=true}
    if(!(r.q>0)){r.q=1;r.has=false}
    var b=BASE[r.u];r.bq=b?r.q*b[1]:r.q;r.bu=b?b[0]:r.u;
    return r};
  SB.tbFmt=function(q,u){var f=function(x){return (Math.round(x*100)/100).toLocaleString("id-ID",{maximumFractionDigits:2})};if(u==="g"&&q>=1000){q/=1000;u="kg"}else if(u==="ml"&&q>=1000){q/=1000;u="l"}return f(q)+(u?" "+u:"")};
  SB.tbLine=function(raw){var p=SB.tbParse(raw),o=p.has?p.n+" — "+SB.tbFmt(p.q,p.u):p.n;if(p.note)o+=" · 📝 "+p.note;if(p.alt==="ganti")o+=" · bila habis: ganti yang sejenis";else if(p.alt==="lewati")o+=" · bila habis: lewati saja";return o};
})();
SB.ALLKEYS=['saktipay_v2','sb_orders_v1','sb_hist_v1','sb_done_v1','sb_cost_v1','sb_resep_v1','sb_route_v1','sb_bdone_v1','sb_bhide_v1','sb_bhist_v1','sb_bover_v1','sb_bprice_v1','sb_manual_v1','sb_jual_v1','sb_menucat_v1','sb_imp_v1','sb_exp_v1','sb_emp_v1','sb_att_v1','sb_adj_v1','sb_payroll_v1','sb_abset_v1'];
/* Verifikasi kode member SaktiPay otomatis di semua halaman admin (tidak perlu membuka SaktiPay) */
function d8(n){n=String(n||"").replace(/\D/g,"");return n.slice(-8)}
SB.pubWalletsAuto=function(map){
  if(!(SB.db&&SB.admin))return;map=map||SB.orders||{};
  var D;try{D=JSON.parse(localStorage.getItem("saktipay_v2")||"{}")}catch(e){return}
  var cs=D.cs||[],tx=D.tx||[];if(!cs.length&&!Object.keys(map).length)return;
  function walObj(c){var L=tx.filter(function(t){return t.cid===c.id&&!t.v}).sort(function(a,b){return b.t-a.t}).slice(0,8).map(function(t){return {t:t.t,ty:t.type==="topup"?"t":t.type==="koreksi"?"k":"b",a:t.amt,bo:t.bonus||0,af:t.after}});return {ok:1,code:c.code,name:c.name,bal:c.bal,min:D.min,tr:D.tiers,tq:c.tq||null,tx:L}}
  var done={};
  cs.forEach(function(c){if(c.uid){done[c.uid]=1;SB.setWallet(c.uid,walObj(c))}});
  Object.keys(map).forEach(function(uid){if(done[uid])return;var u=map[uid],sp=u&&u.sp;if(!sp||!sp.code)return;
    var code=String(sp.code).toUpperCase().trim(),ex=cs.filter(function(x){return String(x.code).toUpperCase()===code})[0];
    if(!ex){SB.setWallet(uid,{ok:0,err:"Kode member tidak ditemukan"});return}
    if(!d8(ex.ph)){SB.setWallet(uid,{ok:0,err:"Nomor WA member belum tercatat, hubungi admin"});return}
    if(d8(ex.ph)!==d8(sp.ph)){SB.setWallet(uid,{ok:0,err:"Nomor WA tidak cocok dengan data member"});return}
    SB.setWallet(uid,walObj(ex))})};
function nInit(){
  if(nInit.done)return;nInit.done=true;
  var st=document.createElement("style");st.textContent="#sbbell{position:relative;flex:none;border:0;background:#14532d;color:#fff;border-radius:99px;padding:6px 11px;font:inherit;cursor:pointer}#sbbadge{position:absolute;top:-5px;right:-4px;background:#dc2626;color:#fff;border-radius:99px;font:700 11px system-ui;padding:1px 6px;min-width:18px;text-align:center}#sbnp{display:none;position:fixed;z-index:99998;top:52px;right:8px;left:8px;max-width:440px;margin-left:auto;max-height:70vh;overflow:auto;background:#fff;color:#111;border:1px solid #d1d5db;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.35);font:14px/1.4 system-ui}#sbnp .nh{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;position:sticky;top:0;background:#fff;border-bottom:1px solid #e5e7eb}#sbnp button{border:0;background:#e8f7ee;color:#0f7a37;border-radius:8px;padding:5px 9px;margin-left:4px;font:inherit;font-size:12px;cursor:pointer}#sbnp .ns{padding:10px 14px 4px;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#6b7280}#sbnp .ni{display:flex;justify-content:space-between;gap:10px;padding:10px 14px;border-top:1px solid #f3f4f6;color:inherit;text-decoration:none}#sbnp .ni.un{background:#ecfdf5;font-weight:600}#sbnp .ni small{flex:none;color:#6b7280;font-weight:400}#sbnp .nf{padding:10px 14px;font-size:12px;color:#6b7280}@media(prefers-color-scheme:dark){#sbnp{background:#17201b;color:#f3f4f6;border-color:#2a352e}#sbnp .nh{background:#17201b;border-color:#2a352e}#sbnp .ni{border-color:#222d26}#sbnp .ni.un{background:#10321d}#sbnp button{background:#10321d;color:#86efac}}";
  document.head.appendChild(st);
  document.addEventListener("click",nClick);
  SB.watchOrders(function(m){nProcess(m);nLoad(m);nRefresh();try{SB.pubWalletsAuto(m)}catch(e){log(e)}});
  SB.watchPromos(function(){nRefresh()});
  SB.watchDoc("config/settings",function(c){nSet2.closed=!!(c&&c.closed);try{var l=((c&&c.mt&&c.mt.lb)||"").trim()||"Matang";if(l!==SB.MLB){SB.MLB=l;localStorage.setItem("sb_mlb",l);if(SB.onMlb)SB.onMlb()}}catch(e){}nRefresh()});
  window.addEventListener("storage",function(e){if(e.key===NK||e.key==="saktipay_v2"||e.key==="sb_orders_v1")nRefresh();if(e.key==="saktipay_v2")try{SB.pubWalletsAuto()}catch(x){log(x)}});
  setInterval(nRefresh,60000);
}

/* ---------- cermin localStorage → db (data admin) ---------- */
var resolveMirror;SB.mirrorReady=new Promise(function(r){resolveMirror=r;setTimeout(r,5000)});
var KEYS={},INIT={},PT={},LAST={},CHAIN={},applying=false,sub=null;
Storage.prototype.setItem=function(k,v){
  var old=null,tr=this===window.localStorage&&KEYS[k];
  if(tr){try{old=this.getItem(k)}catch(e){}}
  ORIG.call(this,this===window.localStorage?scopeKey(k):k,v);
  if(tr&&old!==String(v))mark(k);
};
function mark(k){setTs(k,Date.now());clearTimeout(PT[k]);PT[k]=setTimeout(function(){push(k)},1200)}
function push(k){
  if(!SB.db||!SB.admin)return;
  CHAIN[k]=(CHAIN[k]||Promise.resolve()).then(async function(){
    var v=lsGet(k);if(v==null)return;
    var t=ts(k);if(!t){t=Date.now();setTs(k,t)}
    var parts=[];for(var i=0;i<v.length;i+=60000)parts.push(v.slice(i,i+60000));if(!parts.length)parts=[""];
    var col=SB.db.collection("admin");
    if(parts.length>1)for(i=0;i<parts.length;i++)await col.doc(k+"~"+i).set({p:parts[i]});
    await col.doc(k).set({t:t,by:CID,n:parts.length,v:parts.length===1?parts[0]:null});
    LAST[k]=t;SB.status("☁️ tersinkron "+new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}));
  }).catch(function(e){log(e);SB.status("⚠️ gagal sinkron")});
}
function onAdmin(snap){
  var docs={},changed=false;
  snap.docs.forEach(function(d){docs[d.id]=d.data()});
  Object.keys(KEYS).forEach(function(k){
    var m=docs[k];
    if(!m){if(!INIT[k]&&lsGet(k)!=null)push(k);INIT[k]=1;return}
    var rv;
    if(m.n>1){var a=[];for(var i=0;i<m.n;i++){var c=docs[k+"~"+i];if(!c)return;a.push(c.p)}rv=a.join("")}else rv=m.v;
    var lt=ts(k);
    if(m.by===CID){INIT[k]=1;return}
    if(m.t>lt){
      var cur=lsGet(k);
      if(rv!==cur){if(lt===0&&cur!=null&&cur!=="")lsRaw("sbbak:"+k,cur);lsRaw(k,rv);changed=true}
      setTs(k,m.t);
    }else if(m.t<lt&&!INIT[k])push(k);
    INIT[k]=1;
  });
  if(changed)remoteApplied();else resolveMirror();
}
function remoteApplied(){
  if(typeof SB.onRemote==="function"){try{SB.onRemote();return}catch(e){log(e)}}
  var tries=0;
  (function w(){
    var a=document.activeElement,typing=a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA")&&a.type!=="checkbox"&&a.type!=="radio";
    if(typing&&tries++<20){setTimeout(w,3000);return}
    location.reload();
  })();
}
SB.track=function(keys){
  keys.forEach(function(k){KEYS[k]=1});
  SB.onReady(function(){
    if(!SB.db||!SB.admin){resolveMirror();return}
    if(sub)return;
    try{sub=SB.db.collection("admin").onSnapshot(onAdmin,function(e){log(e);SB.status("⚠️ sinkron berhenti")})}catch(e){log(e)}
  });
};

/* ---------- pelanggan: publikasi pesanan & baca status/wallet/promo ---------- */
var lastPub="",pubChain=Promise.resolve();
SB.pubOrders=function(doc){
  if(!SB.db||!SB.uid)return;
  doc.u=SB.uid;doc.upd=Date.now();
  var sig=JSON.stringify(Object.assign({},doc,{upd:0}));
  if(sig===lastPub)return;
  pubChain=pubChain.then(function(){lastPub=sig;return SB.db.doc("orders/"+SB.uid).set(doc).then(function(){SB.pubInfo="terkirim "+new Date().toLocaleTimeString("id-ID")})}).catch(function(e){lastPub="";SB.pubInfo="GAGAL kirim: "+String(e&&(e.code||e.message)||e);log(e)});
};
SB.pubState=function(){return pubChain.then(function(){return lastPub!==""})};
SB.watchStatus=function(cb){
  if(!SB.db||!SB.uid)return;
  try{SB.db.collection("status").where("u","==",SB.uid).onSnapshot(function(s){var m={};s.docs.forEach(function(d){m[d.id]=d.data()});cb(m)},log)}catch(e){log(e)}
};
SB.watchWallet=function(cb){
  if(!SB.db||!SB.uid)return;
  try{SB.db.doc("wallet/"+SB.uid).onSnapshot(function(s){cb(s.exists?s.data():null)},log)}catch(e){log(e)}
};
/* ---------- promo: satu dokumen config/promos {items:[...]} ---------- */
var PCB=[],PDOC="config/promos",PCACHE="sb_promos_cache",pStarted=false,pList=null;
SB.promoErr="";SB.promoOk=false;SB.promos=[];
function pCacheGet(){try{return JSON.parse(localStorage.getItem(PCACHE)||"null")}catch(e){return null}}
function pEmit(L,fromCloud){
  SB.promos=L;pList=L;if(fromCloud){SB.promoOk=true;SB.promoErr="";try{lsRaw(PCACHE,JSON.stringify(L))}catch(e){}}
  PCB.forEach(function(f){try{f(L)}catch(e){log(e)}});
}
function pFail(e){SB.promoErr=String((e&&(e.code||e.message))||e||"galat");log(e);PCB.forEach(function(f){try{f(SB.promos)}catch(x){log(x)}})}
function pItems(s){var d=s&&s.exists?s.data():null;return d&&Array.isArray(d.items)?d.items.slice():[]}
function pStart(){
  if(pStarted)return;pStarted=true;
  var c=pCacheGet();if(c&&c.length){SB.promos=c;pList=c}
  SB.onReady(function(){
    if(!SB.db){SB.promoErr="tidak tersambung ke database";PCB.forEach(function(f){f(SB.promos)});return}
    var ref=SB.db.doc(PDOC);
    function load(){ref.get().then(function(s){pEmit(pItems(s),true)},pFail)}
    load();setInterval(load,30000);
    try{ref.onSnapshot(function(s){pEmit(pItems(s),true)},pFail)}catch(e){pFail(e)}
    if(SB.admin)migrateOld();
  });
}
/* promo lama (satu dokumen per promo di koleksi promos) dipindah sekali ke dokumen baru */
function migrateOld(){
  try{SB.db.collection("promos").get().then(function(s){
    if(!s.docs.length)return;
    return SB.db.doc(PDOC).get().then(function(cur){
      var have={},items=pItems(cur).slice();items.forEach(function(x){have[x.id]=1});var add=0;
      s.docs.forEach(function(d){if(have[d.id])return;var x=Object.assign({},d.data()||{});x.id=d.id;items.push(x);add++});
      if(!add&&cur.exists)return;
      return SB.db.doc(PDOC).set({items:items,t:Date.now()}).then(function(){
        return Promise.all(s.docs.map(function(d){return SB.db.doc("promos/"+d.id).delete().catch(function(){})}))})
    })}).catch(log)}catch(e){log(e)}
}
SB.watchPromos=function(cb){PCB.push(cb);if(pList)try{cb(pList)}catch(e){log(e)}pStart()};
function pWrite(fn){
  if(!SB.db||!SB.admin)return Promise.reject(new Error("tidak tersambung"));
  var ref=SB.db.doc(PDOC);
  return ref.get().then(function(s){var items=fn(pItems(s).slice());return ref.set({items:items,t:Date.now()}).then(function(){pEmit(items,true)})});
}
SB.publishPromo=function(id,obj){
  return pWrite(function(items){
    var x=Object.assign({t:Date.now()},obj,{id:id}),k=items.findIndex(function(a){return a.id===id});
    if(k>=0)items[k]=x;else items.push(x);return items});
};
SB.deletePromo=function(id){return pWrite(function(items){return items.filter(function(a){return a.id!==id})})};
SB.probe="";
SB.onReady(function(){
  if(!SB.db||!SB.admin)return;
  ["promos","orders"].forEach(function(c){
    try{SB.db.collection(c).get().then(function(s){SB.probe+=" · koleksi "+c+"="+s.docs.length},function(e){SB.probe+=" · koleksi "+c+" galat="+((e&&(e.code||e.message))||e)})}catch(e){SB.probe+=" · koleksi "+c+" error="+e.message}
  });
});
SB.diag=function(){return SB.diag0()+SB.probe};
SB.diag0=function(){return "mode="+SB.mode+" · uid="+(SB.uid?String(SB.uid).slice(0,8)+"…":"-")+" · admin="+!!SB.admin+" · tulis="+SB.canWrite+" · promo="+(SB.promoOk?SB.promos.length+" ok":"belum")+(SB.promoErr?" · galat="+SB.promoErr:"")};

/* ---------- admin: pesanan masuk, status, wallet, promo ---------- */
var ordCbs=[],ordSub=null;
function tqNotify(m){if(SB.mitra)return;var D={},seen={},n=[];try{D=JSON.parse(localStorage.getItem("saktipay_v2")||"{}")}catch(e){}try{seen=JSON.parse(localStorage.getItem("sb_tqseen")||"{}")}catch(e){}
  var pd=D.paid||{};Object.keys(m).forEach(function(u){var q=m[u]&&m[u].tq;if(!q||!q.id||pd["tq_"+q.id]||seen[q.id])return;seen[q.id]=1;n.push((m[u].nm||"Pelanggan")+" · Rp"+Math.round(+q.a||0).toLocaleString("id-ID")+" · "+(q.m||""))});
  if(!n.length)return;try{localStorage.setItem("sb_tqseen",JSON.stringify(seen))}catch(e){}
  SB.toast("➕ Permintaan top-up SaktiPay: "+n[0]+(n.length>1?" (+"+(n.length-1)+" lagi)":"")+(q0(m)?" — bukti transfer terlampir":"")+". Buka SaktiPay untuk konfirmasi.",9000);
  try{if(window.Notification&&Notification.permission==="granted")new Notification("Top-up SaktiPay",{body:n[0]})}catch(e){}}
function q0(m){return Object.keys(m).some(function(u){return m[u]&&m[u].tq&&m[u].tq.pf})}
SB.watchOrders=function(cb){
  ordCbs.push(cb);
  SB.onReady(function(){
    if(!SB.db||!SB.admin||ordSub)return;
    try{ordSub=SB.db.collection("orders").onSnapshot(function(s){
      var m={},mAll={};s.docs.forEach(function(d){var x=d.data()||{},h=x.h;mAll[d.id]=x;if(Array.isArray(h)){var f=h.filter(function(o){return((o&&o.br)||"")===BR});if(h.length&&!f.length)return;x=Object.assign({},x,{h:f})}m[d.id]=x});var best={};Object.keys(m).forEach(function(u){var up=(m[u]||{}).upd||0;((m[u]||{}).h||[]).forEach(function(o){if(!o||!o.id)return;var b=best[o.id];if(!b||up>b.up)best[o.id]={up:up,u:u}})});
      Object.keys(m).forEach(function(u){var x=m[u];if(x&&Array.isArray(x.h)){var f=x.h.filter(function(o){return !o||!o.id||(best[o.id]&&best[o.id].u===u)});if(f.length!==x.h.length)m[u]=Object.assign({},x,{h:f})}});
      SB.orders=m;SB.ordersAll=mAll;SB.ordInfo=s.docs.length+" akun pelanggan, update "+new Date().toLocaleTimeString("id-ID");
      try{tqNotify(m)}catch(e){}
      ordCbs.forEach(function(f){try{f(m)}catch(e){log(e)}});
    },function(e){SB.ordInfo="GAGAL baca: "+String(e&&(e.code||e.message)||e);log(e)})}catch(e){log(e)}
  });
};
var stChain=Promise.resolve();
SB.setStatus=function(oid,d,uid,patch){
  if(!SB.db||!SB.admin)return;
  var id=oid+"_"+d,ref=SB.db.doc("status/"+id);
  stChain=stChain.then(async function(){
    var cur=await ref.get(),o=cur.exists?cur.data():{u:uid,o:oid,d:d};
    var n=Object.assign({},o,patch,{t:Date.now()});
    if(JSON.stringify(Object.assign({},o,{t:0}))===JSON.stringify(Object.assign({},n,{t:0})))return;
    await ref.set(n);
  }).catch(log);
};
SB.cleanStatus=function(beforeYmd){
  if(!SB.db||!SB.admin)return;
  SB.db.collection("status").where("d","<",beforeYmd).limit(200).get().then(function(s){s.docs.forEach(function(d){SB.db.doc("status/"+d.id).delete().catch(log)})}).catch(log);
};
var walSig={};
SB.setWallet=function(uid,obj){
  if(!SB.db||!SB.admin)return;
  var sig=JSON.stringify(obj);if(walSig[uid]===sig)return;walSig[uid]=sig;
  SB.db.doc("wallet/"+uid).set(Object.assign({upd:Date.now()},obj)).catch(function(e){delete walSig[uid];log(e)});
};
function lk(p){return "sbdoc:"+p}
function lread(p){try{var v=localStorage.getItem(lk(p));return v?JSON.parse(v):null}catch(e){return null}}
/* ---------- gambar produk: koleksi mimg/{hash}, satu dokumen per menu ---------- */
SB.imgs={};var imgCbs=[],imgSub=false;
function ihash(k){var h=2166136261,i;k=String(k).toLowerCase();for(i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619)}return "i"+(h>>>0).toString(36)+k.length}
SB.watchImgs=function(cb){imgCbs.push(cb);try{var c=localStorage.getItem("sb_imgs_cache");if(c&&!imgSub){SB.imgs=JSON.parse(c);cb(SB.imgs)}}catch(e){}
  SB.onReady(function(){if(!SB.db||imgSub)return;imgSub=true;
    try{SB.db.collection("mimg").onSnapshot(function(s){var m={};s.docs.forEach(function(d){var x=d.data();if(x&&x.n&&x.u)m[x.n]=x.u});SB.imgs=m;
      try{localStorage.setItem("sb_imgs_cache",JSON.stringify(m))}catch(e){}imgCbs.forEach(function(f){try{f(m)}catch(e){log(e)}})},function(e){log(e)})}catch(e){log(e)}})};
SB.setImg=function(k,u){if(!SB.db||!SB.admin)return Promise.reject(new Error("butuh mode cloud"));return SB.db.doc("mimg/"+ihash(k)).set({n:String(k).toLowerCase(),u:u,t:Date.now()})};
SB.delImg=function(k){if(!SB.db||!SB.admin)return Promise.reject(new Error("butuh mode cloud"));return SB.db.doc("mimg/"+ihash(k)).delete()};
/* ---------- file offline: salinan data terbaru yang ikut tertanam saat diunduh dari Admin ---------- */
(function(){var S=window.SB_SNAP;if(!S||window.claude)return;
  try{for(var p in S.docs||{})localStorage.setItem(lk(p),JSON.stringify(S.docs[p]));
    if(S.imgs)localStorage.setItem("sb_imgs_cache",JSON.stringify(S.imgs));
    var pr=S.docs&&S.docs["config/promos"];if(pr&&pr.items)localStorage.setItem("sb_promos_cache",JSON.stringify(pr.items))}catch(e){}
  SB.snapT=S.t;
  document.addEventListener("DOMContentLoaded",function(){try{var d=document.createElement("div"),dy=Math.floor((Date.now()-S.t)/864e5),w=dy>=3,tg=new Date(S.t).toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});d.style.cssText="text-align:center;font-size:"+(w?"13":"12")+"px;line-height:1.45;padding:"+(w?"10px 14px":"6px 14px")+";background:"+(w?"#fef3c7":"#f3f4f6")+";color:"+(w?"#92400e":"#555")+";font-weight:"+(w?"600":"500");d.textContent=w?"⚠️ Menu & harga di file ini per "+tg+" ("+dy+" hari lalu) dan bisa sudah berubah. Minta file terbaru ke Sakti Box ya.":"📦 File offline · menu & harga per "+tg;if(w)document.body.insertBefore(d,document.body.firstChild)}catch(e){}})
})();
SB.makeOffline=function(o){o=o||{};var IM=o.img||"small";
  if(!SB.db)return Promise.reject(new Error("Butuh mode cloud (tersambung ke database)"));
  var paths=["config/settings","config/menu","config/minfo","config/mitra","config/mstok","config/stock","config/vouchers","config/load","config/promos"],docs={};
  var tx=function(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("Gagal memuat "+u);return r.text()})};
  return Promise.all([
    Promise.all(paths.map(function(p){return SB.db.doc(p).get().then(function(x){if(x.exists)docs[p]=x.data()}).catch(function(){})})),
    IM==="none"?Promise.resolve({}):SB.db.collection("mimg").get().then(function(q){var m={},ks=[];q.docs.forEach(function(d){var x=d.data();if(x&&x.n&&x.u)ks.push([x.n,x.u])});
      var sh=function(u){return new Promise(function(res){if(typeof u!=="string"||u.indexOf("data:image")!==0){res(u);return}var im=new Image();im.onload=function(){try{var w=im.width,h=im.height,s=Math.min(1,240/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));c.getContext("2d").drawImage(im,0,0,c.width,c.height);var j=c.toDataURL("image/jpeg",.6);res(j.length<u.length?j:u)}catch(e){res(u)}};im.onerror=function(){res(u)};im.src=u})};
      return Promise.all(ks.map(function(k){return sh(k[1]).then(function(u){m[k[0]]=u})})).then(function(){return m})}).catch(function(){return {}}),
    tx("saktibox.html"),tx("sb-sync.js"),tx("sb-menu.js")
  ]).then(function(r){
    var snap=JSON.stringify({t:Date.now(),docs:JSON.parse(JSON.stringify(docs)),imgs:r[1]}).replace(/</g,"\\u003c"),html=r[2],
        inl=function(t){return "<script>"+t.replace(/<\/script/gi,"<\\/script")+"</script>"};
    var m1='<script src="sb-sync.js"></script>',m2='<script src="sb-menu.js"></script>';
    if(html.indexOf(m1)<0||html.indexOf(m2)<0)throw new Error("Struktur halaman berubah, hubungi pengembang");
    html=html.replace(m1,function(){return "<script>window.SB_SNAP="+snap+";</script>\n"+inl(r[3])}).replace(m2,function(){return inl(r[4])});
    return {blob:new Blob([html],{type:"text/html"}),n:Object.keys(docs).length,im:Object.keys(r[1]).length}})
};
SB.watchRdSold=function(cb){SB.onReady(function(){if(!SB.db)return;try{SB.db.collection("rdsold").onSnapshot(function(s){var m={},per={};s.docs.forEach(function(d){var S0=(d.data()||{}).s||{},S={};for(var k0 in S0){var ix=k0.indexOf("__");if(BR){if(ix>0&&k0.slice(ix+2)===BR)S[k0.slice(0,ix)]=S0[k0]}else if(ix<0)S[k0]=S0[k0]}per[d.id]=S;for(var dt in S){m[dt]=m[dt]||{};for(var k in S[dt])m[dt][k]=(m[dt][k]||0)+(+S[dt][k]||0)}});cb(m,per)},log)}catch(e){log(e)}})};
SB.setRdSold=function(S){if(!SB.db||!SB.uid)return Promise.resolve();var S2={};for(var dk in S)S2[BR?dk+"__"+BR:dk]=S[dk];var ref=SB.db.doc("rdsold/"+SB.uid);
  if(!SB.brs.length&&!BR)return ref.set({s:S2,t:Date.now()}).catch(log);
  return ref.get().then(function(cur){var o=cur.exists?((cur.data()||{}).s||{}):{},keep={};
    for(var k in o){var ix=k.indexOf("__"),mine=BR?(ix>0&&k.slice(ix+2)===BR):ix<0;if(!mine)keep[k]=o[k]}
    return ref.set({s:Object.assign(keep,S2),t:Date.now()})}).catch(log)};
SB.watchStatusAll=function(cb){SB.onReady(function(){if(!SB.db||!SB.admin)return;try{SB.db.collection("status").onSnapshot(function(s){var m={};s.docs.forEach(function(d){m[d.id]=d.data()});cb(m)},log)}catch(e){log(e)}})};
SB.watchDoc=function(path,cb){
  SB.onReady(function(){
    if(!SB.db){
      cb(lread(path));
      window.addEventListener("storage",function(e){if(e.key===lk(path))cb(lread(path))});
      return}
    try{SB.db.doc(path).onSnapshot(function(s){cb(s.exists?s.data():null)},log)}catch(e){log(e)}
  });
};
SB.setDoc=function(path,obj){
  if(!SB.db){
    if(SB.mode!=="local")return Promise.reject(new Error("tidak tersambung"));
    try{localStorage.setItem(lk(path),JSON.stringify(Object.assign({t:Date.now()},obj)));return Promise.resolve()}catch(e){return Promise.reject(e)}}
  if(!SB.admin)return Promise.reject(new Error("tidak tersambung"));
  if(BR&&/^staff\//.test(path)&&obj&&obj.br==null)obj=Object.assign({br:BR},obj);
  return SB.db.doc(path).set(Object.assign({t:Date.now()},obj));
};
SB.delDoc=function(path){
  if(!SB.db){if(SB.mode!=="local")return Promise.reject(new Error("tidak tersambung"));try{localStorage.removeItem(lk(path))}catch(e){}return Promise.resolve()}
  if(!SB.admin)return Promise.reject(new Error("tidak tersambung"));return SB.db.doc(path).delete()};

/* ---------- log aktivitas admin ---------- */
var logQ=Promise.resolve();
function readLog(){
  if(!SB.db){var v=lread("admin/actlog");return Promise.resolve((v&&v.l)||[])}
  return SB.db.doc("admin/actlog").get().then(function(s){return s.exists?((s.data()||{}).l||[]):[]}).catch(function(){return []})}
SB.log=function(a){
  if(!SB.admin&&SB.mode!=="local")return;
  var e={t:Date.now(),u:SB.uid?String(SB.uid).slice(-4):"",o:SB.owner?1:0,a:String(a).slice(0,160)};
  logQ=logQ.then(readLog).then(function(L){var n=[e].concat(L.slice()).slice(0,200);return SB.setDoc("admin/actlog",{l:n})}).catch(log)};
SB.watchLog=function(cb){SB.watchDoc("admin/actlog",function(d){cb((d&&d.l)||[])})};

/* ---------- simpan file (unduhan) ---------- */
SB.saveFile=function(name,blob){
  function anchor(){var u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);return Promise.resolve("ok")}
  if(window.claude&&claude.use){
    return claude.use("downloads").then(function(d){
      if(!d)return Promise.reject(new Error("Unduhan tidak tersedia di tampilan ini. Buka halaman ini langsung dari tautan artifact."));
      return d.save({filename:name,data:blob}).then(function(){return "ok"},function(e){if(e&&e.code==="declined")return "declined";return Promise.reject(new Error((e&&e.message)||"Gagal menyimpan file"))})})}
  return anchor()};
SB.watchAllPromos=SB.watchPromos;
/* ---------- stok harian warung mitra: dihitung dari pesanan, diterbitkan ke config/mstok (hanya admin) ---------- */
var MST={m:null,o:null,st:null,last:"",tm:0};
function stokPub(){
  if(!SB.admin||!SB.db||!MST.o||!MST.m)return;
  var q={};((MST.m.w)||[]).forEach(function(w){(w.cs||[]).forEach(function(c){(c.it||[]).forEach(function(i){if(i.st>0)q[w.id+"|"+i.n]=1})})});
  var by={},t0=new Date(Date.now()+7*36e5-864e5*2).toISOString().slice(0,10);
  Object.keys(MST.o).forEach(function(u){((MST.o[u]||{}).h||[]).forEach(function(h){
    if(h.k!=="w"||!h.w)return;
    (h.days||[]).forEach(function(d){if(d.x||d.d<t0)return;var sv=MST.st&&MST.st[h.id+"_"+d.d];if(sv&&sv.del)return;
      var it=d.it||h.items||{};Object.keys(it).forEach(function(n){var c=it[n],k=h.w.id+"|"+n;if(!c||!(c.q>0)||!q[k])return;var key=d.d+"|"+k;by[key]=(by[key]||0)+c.q})})})});
  var js=JSON.stringify(by);if(js===MST.last)return;MST.last=js;
  clearTimeout(MST.tm);MST.tm=setTimeout(function(){SB.setDoc("config/mstok",{s:by}).catch(log)},1500)}
SB._stokT=function(o,st,m){MST.o=o;MST.st=st;MST.m=m;MST.last="";stokPub()};
SB.onReady(function(){
  if(!SB.db||!SB.admin)return;
  try{SB.db.doc("config/mitra").onSnapshot(function(s){MST.m=s.exists?s.data():{w:[]};stokPub()},log)}catch(e){log(e)}
  try{SB.db.collection("status").onSnapshot(function(s){var m={};s.docs.forEach(function(d){m[d.id]=d.data()});MST.st=m;stokPub()},log)}catch(e){log(e)}
  SB.watchOrders(function(m){MST.o=m;stokPub()});
});
})();
