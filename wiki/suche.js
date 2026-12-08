(function(){var q=document.getElementById('q'),h=document.getElementById('hits'),d=null,R=window.WIKI_ROOT;
function load(cb){if(d)return cb();fetch(R+'suche.json').then(function(r){return r.json()}).then(function(j){return j.gesperrt?wikiDecrypt(j.gesperrt).then(JSON.parse):j}).then(function(j){d=j;cb()})}
q.addEventListener('input',function(){var v=q.value.trim().toLowerCase();if(v.length<2){h.hidden=true;return}
load(function(){var w=v.split(/\s+/),r=d.filter(function(p){return w.every(function(x){return p.t.indexOf(x)>=0})}).slice(0,15);
h.innerHTML=r.length?r.map(function(p){return '<a href="'+R+p.u+'">'+p.n+'<small>'+p.k+'</small></a>'}).join(''):'<p>Nichts gefunden.</p>';h.hidden=false})});
document.addEventListener('click',function(e){if(e.target!==q&&!h.contains(e.target))h.hidden=true})})();