(function(){
var S='velmoria-wiki-2026',I=200000,LS='velmoria_wiki_key';
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function imp(raw){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])}
function derive(pw){return crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']).then(function(k){
 return crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(S),iterations:I,hash:'SHA-256'},k,256)})}
function key(){
 var m=location.hash.match(/zugang=([^&]+)/);
 if(m){var pw=decodeURIComponent(m[1]);history.replaceState(null,'',location.pathname+location.search);
  return derive(pw).then(function(bits){var raw=new Uint8Array(bits);var s='';for(var i=0;i<raw.length;i++)s+=String.fromCharCode(raw[i]);
   try{localStorage.setItem(LS,btoa(s))}catch(e){}return imp(raw)})}
 var st=null;try{st=localStorage.getItem(LS)}catch(e){}
 return st?imp(b64(st)):Promise.reject('kein Schluessel')}
window.wikiDecrypt=function(data){return key().then(function(k){var a=b64(data);
 return crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12)},k,a.slice(12))}).then(function(p){return new TextDecoder().decode(p)})};
})();
