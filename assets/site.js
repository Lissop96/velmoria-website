(function () {
  var pops = document.querySelectorAll('[data-pop]');
  function closeAll() {
    pops.forEach(function (p) { p.hidden = true; });
    document.querySelectorAll('[data-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  function open(name, btn) {
    closeAll();
    document.querySelectorAll('[data-pop="' + name + '"], [data-pop="backdrop"]').forEach(function (p) { p.hidden = false; });
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }
  document.querySelectorAll('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var name = b.getAttribute('data-toggle');
      var el = document.querySelector('[data-pop="' + name + '"]');
      if (el && !el.hidden) closeAll(); else open(name, b);
    });
  });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeAll); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  function flash(btn, label) {
    var target = btn.querySelector('[data-label]') || btn;
    var old = target.textContent;
    target.textContent = btn.getAttribute('data-done');
    setTimeout(function () { target.textContent = old; }, 1800);
  }
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { navigator.clipboard.writeText(b.getAttribute('data-copy')); } catch (e) {}
      flash(b);
    });
  });

  var plans = document.querySelectorAll('[data-plan]');
  plans.forEach(function (b) {
    b.addEventListener('click', function () {
      plans.forEach(function (o) {
        var on = o === b;
        o.setAttribute('aria-checked', on ? 'true' : 'false');
        o.style.background = on ? '#E3A21A' : '#FFFDF7';
        o.style.color = on ? '#2B1D05' : '#5A3A05';
        o.style.borderColor = on ? '#A8700F' : '#EBD3A0';
      });
      document.getElementById('king-price').textContent = b.getAttribute('data-price');
      document.getElementById('king-note').textContent = b.getAttribute('data-note');
    });
  });

  // Live-Serverstatus (Java; Bedrock kann später über data-bedrock ergänzt werden)
  var st = document.querySelector('[data-mc-status]');
  if (st && st.getAttribute('data-java')) {
    var dot = document.querySelector('[data-mc-dot]');
    var show = function (txt, on) { st.textContent = txt; if (dot) dot.style.background = on ? '#3E8A3A' : '#B3261E'; };
    var load = function () {
      fetch('https://api.mcsrvstat.us/3/' + encodeURIComponent(st.getAttribute('data-java')))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.online && d.players) {
            var ver = st.getAttribute('data-ver') || (d.version || '').replace(/§./g, '').trim();
            var tpl = ver ? st.getAttribute('data-on') : st.getAttribute('data-on-nover');
            show(tpl.replace('{on}', d.players.online).replace('{max}', d.players.max).replace('{ver}', ver), true);
          } else { show(st.getAttribute('data-off'), false); }
        })
        .catch(function () { show(st.getAttribute('data-off'), false); });
    };
    load();
    setInterval(load, 60000);
  }

  var code = document.getElementById('creator-code');
  if (code) {
    try { code.value = localStorage.getItem('velmoria-creator-code') || ''; } catch (e) {}
    document.querySelectorAll('[data-save-code]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!code.value.trim()) return;
        try { localStorage.setItem('velmoria-creator-code', code.value.trim()); } catch (e) {}
        flash(b);
      });
    });
  }
})();
