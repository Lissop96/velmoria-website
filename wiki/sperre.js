(function(){
var S='velmoria-wiki-2026',I=200000,LS='velmoria_wiki_key',LSS='velmoria_wiki_src',API='https://swisslife.playit.plus';
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function imp(raw){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])}
function derive(pw){return crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']).then(function(k){
 return crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(S),iterations:I,hash:'SHA-256'},k,256)})}
function key(){
 var m=location.hash.match(/zugang=([^&]+)/);
 if(m){var pw=decodeURIComponent(m[1]);history.replaceState(null,'',location.pathname+location.search);
  return derive(pw).then(function(bits){var raw=new Uint8Array(bits);var s='';for(var i=0;i<raw.length;i++)s+=String.fromCharCode(raw[i]);
   try{localStorage.setItem(LS,btoa(s));localStorage.setItem(LSS,'zugang')}catch(e){}return imp(raw)})}
 var st=null,src=null,tok=null;try{st=localStorage.getItem(LS);src=localStorage.getItem(LSS);var a=JSON.parse(localStorage.getItem('velmoria-auth')||'null');tok=a&&a.token?a.token:null;
  if(tok){var pl=JSON.parse(atob(tok.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(!pl.exp||pl.exp*1000<Date.now())tok=null}}catch(e){tok=null}
 // Auftrag 75: Schlüssel vom Login (PocketBase) gilt nur, solange man angemeldet ist; #zugang= (Vorschau-Link) bleibt
 if(st&&(src!=='login'||tok))return imp(b64(st));
 if(st){try{localStorage.removeItem(LS);localStorage.removeItem(LSS)}catch(e){}}
 if(!tok)return Promise.reject('kein Login');
 return fetch(API+'/api/velmoria/wiki-key',{headers:{Authorization:tok},cache:'no-store'}).then(function(r){return r.ok?r.json():Promise.reject('login '+r.status)})
  .then(function(j){try{localStorage.setItem(LS,j.key);localStorage.setItem(LSS,'login')}catch(e){}return imp(b64(j.key))})}
window.wikiDecrypt=function(data){return key().then(function(k){var a=b64(data);
 return crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12)},k,a.slice(12))}).then(function(p){var t=new TextDecoder().decode(p);return geladen().then(function(){aufraeumen(t);return t})})};
// erst nach dem Laden ausgeben: sonst ignoriert der Browser document.open() und das Wiki landet in der Sperrseite (helle Schrift auf hellem Grund)
function geladen(){return new Promise(function(r){if(document.readyState==='complete')setTimeout(r,0);else window.addEventListener('load',function(){setTimeout(r,0)})})}
})();

// Sperrseite vor der Ausgabe neutralisieren, damit ihr dunkler Stil nie auf das Wiki abfärbt
function aufraeumen(t){try{document.body.removeAttribute('style');var g=document.getElementById('in-arbeit');if(g)g.remove();
 var m=t.match(/<title>([^<]*)<\/title>/i);if(m){var d=document.createElement('textarea');d.innerHTML=m[1];document.title=d.value}}catch(e){}}
