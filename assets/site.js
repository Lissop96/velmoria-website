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

/* ---------- Velmoria Login (PocketBase) ---------- */
(function () {
  var API = 'https://swisslife.playit.plus';
  var KEY = 'velmoria-auth';
  var T = window.VM_T || {};
  function get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function set(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function expired(tok) {
    try { var p = JSON.parse(atob(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); return !p.exp || p.exp * 1000 < Date.now(); }
    catch (e) { return true; }
  }
  function api(path, body, token) {
    var h = { 'Content-Type': 'application/json' };
    if (token) h.Authorization = token;
    return fetch(API + '/api/collections/users/' + path, { method: 'POST', headers: h, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.text().then(function (t) { var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {} return { ok: r.ok, status: r.status, data: d }; }); })
      .catch(function () { return { ok: false, status: 0, data: null }; });
  }
  function nextUrl() { var n = ''; try { n = sessionStorage.getItem('velmoria-next') || ''; sessionStorage.removeItem('velmoria-next'); } catch (e) {} return n.charAt(0) === '/' && n.charAt(1) !== '/' ? n : ''; }
  function homeUrl() { var l = document.documentElement.lang; return l === 'de' ? '/' : '/' + l + '/'; }

  var auth = get();
  if (auth && (!auth.token || expired(auth.token))) { clear(); auth = null; }
  function showState() {
    document.querySelectorAll('[data-auth="in"]').forEach(function (e) { e.hidden = !auth; });
    document.querySelectorAll('[data-auth="out"]').forEach(function (e) { e.hidden = !!auth; });
  }
  showState();
  if (auth) fillUser();
  if (auth) {
    api('auth-refresh', {}, auth.token).then(function (r) {
      if (r.ok && r.data && r.data.token) { auth = { token: r.data.token, record: r.data.record }; set(auth); fillUser(); }
      else if (r.status === 401 || r.status === 403 || r.status === 404) { clear(); auth = null; showState(); guard(); }
    });
  }
  document.querySelectorAll('[data-logout]').forEach(function (b) {
    b.addEventListener('click', function () { clear(); location.href = homeUrl(); });
  });

  var page = (document.querySelector('main[data-page]') || {}).getAttribute ? document.querySelector('main[data-page]').getAttribute('data-page') : '';
  function msg(form, text, ok) {
    var m = form.querySelector('[data-msg]'); if (!m) return;
    m.textContent = text || ''; m.hidden = !text;
    m.style.background = ok ? '#E6F1E3' : '#F7E4DF'; m.style.color = ok ? '#1F4A1D' : '#6E1216';
  }
  function busy(btn, on, label) { btn.disabled = on; btn.style.opacity = on ? '.7' : '1'; btn.textContent = on ? T.working : label; }

  function fillUser() {
    if (!auth) return;
    var rec = auth.record || {};
    document.querySelectorAll('[data-user-mc]').forEach(function (e) { e.textContent = rec.minecraft_name || ''; });
    document.querySelectorAll('[data-user-email]').forEach(function (e) { e.textContent = rec.email || ''; });
    renderRank(rec);
  }
  function renderRank(rec) {
    var COL = { 'Knappe': ['#B87333', '#FFFDF7'], 'Ritter': ['#7D8B9C', '#FFFDF7'], 'Baron': ['#3E8A3A', '#FFFDF7'], 'Herzog': ['#9E1B1F', '#FFFDF7'], 'König': ['#E3A21A', '#2B1D05'] };
    var ku = rec.king_until ? new Date(String(rec.king_until).replace(' ', 'T')) : null;
    var king = ku && !isNaN(ku) && ku > new Date();
    var r = king ? 'König' : (COL[rec.rank] ? rec.rank : '');
    var c = COL[r] || ['#B8B2A0', '#3B3A4A'];
    var lang = document.documentElement.lang;
    document.querySelectorAll('[data-rank-badge]').forEach(function (b) {
      b.hidden = !r;
      if (!r) return;
      b.style.background = c[0]; b.style.color = c[1];
      b.querySelector('[data-rank-badge-text]').textContent = r.toUpperCase();
    });
    document.querySelectorAll('[data-rank-card]').forEach(function (card) {
      var bs = card.matches('[data-rc-border]') ? [card] : [];
      card.querySelectorAll('[data-rc-border]').forEach(function (b) { bs.push(b); });
      bs.forEach(function (b) { b.style.borderColor = c[0]; });
      var img = card.querySelector('[data-rc-head]');
      if (img && rec.minecraft_name) {
        img.onload = function () { img.hidden = false; };
        img.onerror = function () { img.hidden = true; };
        img.src = 'https://mc-heads.net/avatar/' + encodeURIComponent(rec.minecraft_name) + '/128';
      }
      var chip = card.querySelector('[data-rc-chip]');
      chip.textContent = r ? r.toUpperCase() : card.getAttribute('data-none');
      chip.style.background = r ? c[0] : '#EFE7D6'; chip.style.color = r ? c[1] : '#5C5A66';
      var sub = card.querySelector('[data-rc-sub]');
      sub.textContent = king ? card.getAttribute('data-until').replace('{d}', ku.toLocaleDateString({ de: 'de-CH', en: 'en-GB', it: 'it-CH', fr: 'fr-CH' }[lang] || 'de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' })) : (r ? card.getAttribute('data-perm') : '');
      var cta = card.querySelector('[data-rc-cta]');
      if (cta) {
        cta.href = card.getAttribute('data-shop');
        var NEXT = { 'Knappe': 'Ritter', 'Ritter': 'Baron', 'Baron': 'Herzog', 'Herzog': 'König' };
        cta.textContent = !r ? card.getAttribute('data-get') : card.getAttribute('data-upgrade').replace('{r}', NEXT[r] || '');
        cta.hidden = king;
      }
    });
  }
  function guard() { if (page === 'area' && !auth) location.replace(T.login); }

  /* Mein Bereich */
  if (page === 'area') { guard(); fillUser(); }

  /* Anmelden: Passwort -> Code per E-Mail */
  var lf = document.getElementById('login-form');
  if (lf) {
    if (auth) { location.replace(nextUrl() || T.area); return; }
    var step = 1, mfaId = '', otpId = '', email = '';
    var btn = lf.querySelector('[data-submit]');
    var showStep = function (n) {
      step = n;
      lf.querySelectorAll('[data-step]').forEach(function (e) { e.hidden = e.getAttribute('data-step') !== String(n); });
      btn.textContent = n === 1 ? T.btn_next : T.btn_login;
      if (n === 2) { var c = lf.querySelector('#code'); c.value = ''; c.focus(); }
    };
    var finish = function (d) { auth = { token: d.token, record: d.record }; set(auth); location.href = nextUrl() || T.area; };
    var sendCode = function () {
      return api('request-otp', { email: email }).then(function (r) {
        if (r.ok && r.data && r.data.otpId) { otpId = r.data.otpId; return true; }
        msg(lf, r.status === 0 ? T.err_offline : T.err_generic); return false;
      });
    };
    lf.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(lf, '');
      if (step === 1) {
        email = lf.querySelector('#email').value.trim();
        var pw = lf.querySelector('#password').value;
        if (!email || !pw) { msg(lf, T.err_login); return; }
        busy(btn, true, T.btn_next);
        api('auth-with-password', { identity: email, password: pw }).then(function (r) {
          if (r.ok && r.data && r.data.token) { finish(r.data); return; }
          if (r.status === 401 && r.data && r.data.mfaId) {
            mfaId = r.data.mfaId;
            return sendCode().then(function (ok) { busy(btn, false, T.btn_next); if (ok) showStep(2); });
          }
          busy(btn, false, T.btn_next);
          msg(lf, r.status === 0 ? T.err_offline : (r.status === 400 ? T.err_login : T.err_generic));
        });
      } else {
        var code = lf.querySelector('#code').value.replace(/\s/g, '');
        if (!code) { msg(lf, T.err_code); return; }
        busy(btn, true, T.btn_login);
        api('auth-with-otp?mfaId=' + encodeURIComponent(mfaId), { otpId: otpId, password: code, mfaId: mfaId }).then(function (r) {
          if (r.ok && r.data && r.data.token) { finish(r.data); return; }
          busy(btn, false, T.btn_login);
          msg(lf, r.status === 0 ? T.err_offline : T.err_code);
        });
      }
    });
    lf.querySelector('[data-back]').addEventListener('click', function () { msg(lf, ''); showStep(1); });
    lf.querySelector('[data-resend]').addEventListener('click', function () {
      sendCode().then(function (ok) { if (ok) msg(lf, T.resent, true); });
    });
  }

  /* Registrieren */
  var rf = document.getElementById('register-form');
  if (rf) {
    var rbtn = rf.querySelector('[data-submit]');
    rf.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(rf, '');
      var mc = rf.querySelector('#mcname').value.trim();
      var em = rf.querySelector('#email').value.trim();
      var p1 = rf.querySelector('#password').value, p2 = rf.querySelector('#password2').value;
      if (!/^[A-Za-z0-9_]{3,16}$/.test(mc)) { msg(rf, T.err_mc); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg(rf, T.err_email); return; }
      if (p1.length < 8) { msg(rf, T.err_pw); return; }
      if (p1 !== p2) { msg(rf, T.err_pw2); return; }
      if (!rf.querySelector('#accept').checked) { msg(rf, T.err_accept); return; }
      busy(rbtn, true, T.btn_reg);
      fetch(API + '/api/collections/users/records', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: em, password: p1, passwordConfirm: p2, minecraft_name: mc, emailVisibility: false }) })
        .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; }); })
        .catch(function () { return { ok: false, status: 0, data: null }; })
        .then(function (r) {
          if (r.ok) {
            api('request-verification', { email: em });
            rf.hidden = true;
            document.querySelectorAll('[data-reg-done]').forEach(function (e) { e.hidden = false; });
            document.querySelectorAll('[data-hide-done]').forEach(function (e) { e.hidden = true; });
            return;
          }
          busy(rbtn, false, T.btn_reg);
          var f = (r.data && r.data.data) || {};
          msg(rf, r.status === 0 ? T.err_offline : f.minecraft_name ? T.err_mc : f.email ? T.err_email : f.password ? T.err_pw : f.passwordConfirm ? T.err_pw2 : T.err_generic);
        });
    });
  }

  /* Passwort vergessen */
  var ff = document.getElementById('forgot-form');
  if (ff) {
    var fbtn = ff.querySelector('[data-submit]');
    ff.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(ff, '');
      var em = ff.querySelector('#email').value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg(ff, T.err_email); return; }
      busy(fbtn, true, T.btn_send);
      api('request-password-reset', { email: em }).then(function (r) {
        busy(fbtn, false, T.btn_send);
        if (r.status === 0) { msg(ff, T.err_offline); return; }
        msg(ff, T.forgot_done, true);
      });
    });
  }

  /* Neues Passwort setzen */
  var pf = document.getElementById('reset-form');
  if (pf) {
    var ptok = new URLSearchParams(location.search).get('token') || '';
    var pbtn = pf.querySelector('[data-submit]');
    if (!ptok) { msg(pf, T.reset_fail); pbtn.disabled = true; pbtn.style.opacity = '.5'; }
    pf.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(pf, '');
      var p1 = pf.querySelector('#password').value, p2 = pf.querySelector('#password2').value;
      if (p1.length < 8) { msg(pf, T.err_pw); return; }
      if (p1 !== p2) { msg(pf, T.err_pw2); return; }
      busy(pbtn, true, T.btn_save_pw);
      api('confirm-password-reset', { token: ptok, password: p1, passwordConfirm: p2 }).then(function (r) {
        busy(pbtn, false, T.btn_save_pw);
        if (r.ok) {
          clear(); auth = null; showState();
          msg(pf, T.reset_ok, true);
          pf.querySelectorAll('input, [data-submit]').forEach(function (e) { e.hidden = true; e.closest('div') && e.type !== 'submit' && (e.closest('div').hidden = true); });
          document.querySelectorAll('[data-reset-login]').forEach(function (e) { e.hidden = false; });
          return;
        }
        msg(pf, r.status === 0 ? T.err_offline : T.reset_fail);
      });
    });
  }

  /* Profil bearbeiten */
  function rec(method, body) {
    var h = { 'Content-Type': 'application/json', Authorization: auth.token };
    return fetch(API + '/api/collections/users/records/' + encodeURIComponent(auth.record.id), { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.text().then(function (t) { var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {} return { ok: r.ok, status: r.status, data: d }; }); })
      .catch(function () { return { ok: false, status: 0, data: null }; });
  }
  function fieldErr(r) { return (r.data && r.data.data) || {}; }
  var mcf = document.getElementById('mc-form');
  if (mcf && auth) {
    var mcIn = mcf.querySelector('#p-mcname'), mcb = mcf.querySelector('[data-submit]');
    mcIn.value = (auth.record && auth.record.minecraft_name) || '';
    mcf.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(mcf, '');
      var v = mcIn.value.trim();
      if (!/^[A-Za-z0-9_]{3,16}$/.test(v)) { msg(mcf, T.err_mc); return; }
      busy(mcb, true, T.save);
      rec('PATCH', { minecraft_name: v }).then(function (r) {
        busy(mcb, false, T.save);
        if (r.ok && r.data) { auth.record = r.data; set(auth); fillUser(); msg(mcf, T.mc_saved, true); return; }
        msg(mcf, r.status === 0 ? T.err_offline : fieldErr(r).minecraft_name ? T.err_mc : T.err_generic);
      });
    });
  }
  var emf = document.getElementById('email-form');
  if (emf && auth) {
    var emb = emf.querySelector('[data-submit]');
    emf.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(emf, '');
      var v = emf.querySelector('#p-email').value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || v === (auth.record || {}).email) { msg(emf, T.err_email); return; }
      busy(emb, true, T.send_link);
      api('request-email-change', { newEmail: v }, auth.token).then(function (r) {
        busy(emb, false, T.send_link);
        if (r.ok) { msg(emf, T.email_sent, true); emf.querySelector('#p-email').value = ''; return; }
        msg(emf, r.status === 0 ? T.err_offline : r.status === 400 ? T.err_email : T.err_generic);
      });
    });
  }
  var pwf = document.getElementById('pw-form');
  if (pwf && auth) {
    var pwb = pwf.querySelector('[data-submit]');
    pwf.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(pwf, '');
      var o = pwf.querySelector('#p-oldpw').value, p1 = pwf.querySelector('#p-pw').value, p2 = pwf.querySelector('#p-pw2').value;
      if (!o) { msg(pwf, T.err_old_pw); return; }
      if (p1.length < 8) { msg(pwf, T.err_pw); return; }
      if (p1 !== p2) { msg(pwf, T.err_pw2); return; }
      busy(pwb, true, T.save);
      rec('PATCH', { oldPassword: o, password: p1, passwordConfirm: p2 }).then(function (r) {
        if (r.ok) { msg(pwf, T.pw_changed, true); clear(); setTimeout(function () { location.href = T.login; }, 2500); return; }
        busy(pwb, false, T.save);
        var f = fieldErr(r);
        msg(pwf, r.status === 0 ? T.err_offline : f.oldPassword ? T.err_old_pw : f.password ? T.err_pw : f.passwordConfirm ? T.err_pw2 : T.err_generic);
      });
    });
  }
  var delf = document.getElementById('delete-form');
  if (delf && auth) {
    var delb = delf.querySelector('[data-submit]');
    delf.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(delf, '');
      var v = delf.querySelector('#p-confirm').value.trim();
      if (!v || v.toLowerCase() !== String((auth.record || {}).minecraft_name || '').toLowerCase()) { msg(delf, T.err_danger); return; }
      busy(delb, true, T.danger_btn);
      rec('DELETE').then(function (r) {
        if (r.ok) { clear(); msg(delf, T.deleted, true); setTimeout(function () { location.href = homeUrl(); }, 2000); return; }
        busy(delb, false, T.danger_btn);
        msg(delf, r.status === 0 ? T.err_offline : T.err_generic);
      });
    });
  }

  /* Neue E-Mail bestätigen */
  var ecf = document.getElementById('emailc-form');
  if (ecf) {
    var etok = new URLSearchParams(location.search).get('token') || '';
    var ecb = ecf.querySelector('[data-submit]');
    if (!etok) { msg(ecf, T.emailc_fail); ecb.disabled = true; ecb.style.opacity = '.5'; }
    ecf.addEventListener('submit', function (ev) {
      ev.preventDefault(); msg(ecf, '');
      var pw = ecf.querySelector('#password').value;
      if (!pw) { msg(ecf, T.emailc_fail); return; }
      busy(ecb, true, T.emailc_btn);
      api('confirm-email-change', { token: etok, password: pw }).then(function (r) {
        busy(ecb, false, T.emailc_btn);
        if (r.ok) {
          clear(); auth = null; showState();
          msg(ecf, T.emailc_ok, true);
          ecf.querySelectorAll('div, [data-submit], p:not([data-msg])').forEach(function (e) { e.hidden = true; });
          document.querySelectorAll('[data-emailc-login]').forEach(function (e) { e.hidden = false; });
          return;
        }
        msg(ecf, r.status === 0 ? T.err_offline : T.emailc_fail);
      });
    });
  }

  /* E-Mail bestätigen */
  if (page === 'verify') {
    var tok = new URLSearchParams(location.search).get('token') || '';
    var txt = document.querySelector('[data-verify-text]'), lnk = document.querySelector('[data-verify-link]');
    var done = function (ok) { txt.textContent = ok ? T.verify_ok : T.verify_fail; lnk.hidden = false; };
    if (!tok) done(false); else api('confirm-verification', { token: tok }).then(function (r) { done(r.ok); });
  }
})();

/* ---------- Velmoria Warenkorb (Tebex Headless) ---------- */
(function () {
  var TOKEN = '15hmn-0ff095e6dc700ae4ba62c459c970ee06e7c634c8';
  var HL = 'https://headless.tebex.io/api';
  var KEY = 'velmoria-cart';
  var CAT = { '7859644': ['Knappe', 8.5, null, '#B87333'], '7859645': ['Ritter', 17.9, null, '#7D8B9C'], '7859646': ['Baron', 28.8, null, '#3E8A3A'], '7859647': ['Herzog', 46.7, null, '#9E1B1F'], '7859651': ['König', 9.9, 'm1', '#E3A21A'], '7859653': ['König', 23.99, 'm3', '#E3A21A'], '7859654': ['König', 41.99, 'm6', '#E3A21A'], '7859655': ['König', 50.99, 'y1', '#E3A21A'] };
  function load() { try { var c = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(c) ? c.filter(function (id) { return CAT[id]; }) : []; } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} badge(); }
  function badge() {
    var n = load().length;
    document.querySelectorAll('[data-cart-count]').forEach(function (b) { b.textContent = n; b.hidden = !n; });
  }
  badge();
  var lang = document.documentElement.lang;
  var fmt = new Intl.NumberFormat({ de: 'de-DE', en: 'en-IE', it: 'it-IT', fr: 'fr-FR' }[lang] || 'de-DE', { style: 'currency', currency: 'EUR' });
  function isKing(id) { return CAT[id] && CAT[id][2]; }

  /* Shop: In den Warenkorb */
  var shop = document.getElementById('shop');
  if (shop && shop.hasAttribute('data-king-ids')) {
    var kings = shop.getAttribute('data-king-ids').split(',');
    var toast = document.createElement('div');
    toast.setAttribute('role', 'status');
    toast.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:50;background:#2B2659;color:#FFFDF7;padding:12px 16px 12px 20px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;gap:14px;align-items:center;font-weight:700;font-size:15px;max-width:calc(100vw - 32px);box-sizing:border-box';
    toast.style.fontFamily = getComputedStyle(shop).fontFamily;
    toast.hidden = true; document.body.appendChild(toast);
    var tmr;
    function show(text, link) {
      toast.innerHTML = '';
      var sp = document.createElement('span'); sp.textContent = text; toast.appendChild(sp);
      if (link) { var a = document.createElement('a'); a.style.fontFamily = 'inherit'; a.href = shop.getAttribute('data-cart-url'); a.textContent = shop.getAttribute('data-view'); a.style.cssText = 'background:#E3A21A;color:#2B1D05;padding:8px 14px;border-radius:10px;font-weight:800;white-space:nowrap'; toast.appendChild(a); }
      toast.hidden = false; clearTimeout(tmr); tmr = setTimeout(function () { toast.hidden = true; }, 4000);
    }
    function add(id) {
      id = String(id); var c = load();
      if (c.indexOf(id) >= 0) { show(shop.getAttribute('data-already'), true); return; }
      if (isKing(id)) c = c.filter(function (x) { return !isKing(x); });
      c.push(id); save(c); show(shop.getAttribute('data-added'), true);
    }
    document.querySelectorAll('[data-add]').forEach(function (b) { b.addEventListener('click', function () { add(b.getAttribute('data-add')); }); });
    document.querySelectorAll('[data-add-king]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sel = document.querySelector('[data-plan][aria-checked="true"]');
        add(kings[sel ? +sel.getAttribute('data-plan') : 0]);
      });
    });
  }

  /* Warenkorb-Seite */
  var form = document.getElementById('cart-form');
  if (!form) return;
  var T = window.VM_T || {};
  var list = document.querySelector('[data-cart-items]');
  function render() {
    var c = load(), total = 0;
    list.innerHTML = '';
    c.forEach(function (id) {
      var p = CAT[id]; total += p[1];
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:16px;padding:18px 0;border-bottom:1px solid #EFE3C8';
      var dot = document.createElement('span');
      dot.style.cssText = 'width:44px;height:44px;border-radius:50%;flex:none;display:grid;place-items:center;color:#FFFDF7;background:' + p[3];
      dot.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>';
      var info = document.createElement('div'); info.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:2px';
      var nm = document.createElement('span'); nm.style.cssText = 'font-family:Cinzel,serif;font-weight:900;font-size:20px;color:#2B2A3A'; nm.textContent = p[0];
      var sub = document.createElement('span'); sub.style.cssText = 'font-size:13px;color:#5C5A66;font-weight:700';
      sub.textContent = p[2] ? T.sub + ' · ' + T[p[2]] : T.once;
      info.appendChild(nm); info.appendChild(sub);
      var pr = document.createElement('span'); pr.style.cssText = 'font-weight:800;font-size:18px;white-space:nowrap'; pr.textContent = fmt.format(p[1]);
      var rm = document.createElement('button'); rm.type = 'button'; rm.textContent = T.remove;
      rm.style.cssText = 'border:0;background:none;color:#9E1B1F;font-family:inherit;font-weight:800;font-size:14px;cursor:pointer;min-height:44px;padding:0 4px';
      rm.addEventListener('click', function () { save(load().filter(function (x) { return x !== id; })); render(); if (window.VM_COUPON_RESET) window.VM_COUPON_RESET(true); });
      row.appendChild(dot); row.appendChild(info); row.appendChild(pr); row.appendChild(rm);
      list.appendChild(row);
    });
    var empty = !c.length;
    document.querySelector('[data-cart-empty]').hidden = !empty;
    form.hidden = empty;
    document.querySelector('[data-cart-total]').textContent = fmt.format(total);
    document.querySelector('[data-king-note]').hidden = !c.some(isKing);
  }
  render();

  var mc = form.querySelector('#mcname'), cc = form.querySelector('#creator-code');
  try {
    var au = JSON.parse(localStorage.getItem('velmoria-auth') || 'null');
    if (au && au.record && au.record.minecraft_name) mc.value = au.record.minecraft_name;
    cc.value = localStorage.getItem('velmoria-creator-code') || '';
  } catch (e) {}
  var m = form.querySelector('[data-msg]'), btn = form.querySelector('[data-submit]');
  function err(t) { m.textContent = t; m.hidden = !t; }
  function post(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; }); });
  }
  function why(r) { var d = r && r.data || {}; return d.detail || d.message || d.title || ''; }
  function addPkg(ident, id) {
    var body = { package_id: String(id), quantity: 1 };
    return post(HL + '/baskets/' + ident + '/packages', body).then(function (r) {
      if (r.ok || (r.status !== 404 && r.status !== 405)) return r;
      return post(HL + '/accounts/' + TOKEN + '/baskets/' + ident + '/packages', body);
    });
  }
  /* Rabattcode (Auftrag 77): Korb mit Paketen anlegen, Code über die Headless API anhängen, Preis mit Rabatt zeigen.
     Nur 1 Code pro Bestellung. Der private Tebex-Schlüssel kommt nie auf die Website. */
  var cpIn = form.querySelector('#coupon-code'), cpBtn = form.querySelector('[data-coupon-btn]'), cpMsg = form.querySelector('[data-coupon-msg]');
  var oldTot = document.querySelector('[data-cart-old]'), totEl = document.querySelector('[data-cart-total]');
  var cp = null;   // {code, ident, name, items, total, base}
  function cpSay(t, good) { if (!cpMsg) return; cpMsg.textContent = t || ''; cpMsg.hidden = !t; cpMsg.style.color = good ? '#27500A' : '#9E1B1F'; }
  function sameItems(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function newBasket(name, items) {
    var base = location.origin, basket;
    return post(HL + '/accounts/' + TOKEN + '/baskets', { username: name, complete_url: base + T.thanks, cancel_url: base + T.cart, complete_auto_redirect: true })
      .then(function (r) {
        if (!r.ok || !r.data.data) throw r;
        basket = r.data.data;
        return items.reduce(function (p, id) { return p.then(function () { return addPkg(basket.ident, id).then(function (x) { if (!x.ok) throw x; return x; }); }); }, Promise.resolve());
      })
      .then(function () { return basket; });
  }
  function cpReset(changed) {
    if (!cp) return;
    cp = null;
    if (cpIn) { cpIn.disabled = false; }
    if (cpBtn) cpBtn.textContent = T.coupon_apply;
    if (oldTot) oldTot.hidden = true;
    render();
    cpSay(changed ? T.coupon_changed : '');
  }
  window.VM_COUPON_RESET = cpReset;
  if (cpBtn) cpBtn.addEventListener('click', function () {
    if (cp) { cpReset(false); if (cpIn) { cpIn.value = ''; cpIn.focus(); } return; }
    var code = (cpIn.value || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!code) { cpIn.focus(); return; }
    var name = mc.value.trim(), items = load();
    if (!items.length) return;
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) { cpSay(T.coupon_need_mc); mc.focus(); return; }
    cpBtn.disabled = true; cpSay(T.working, true);
    newBasket(name, items)
      .then(function (b) {
        return post(HL + '/accounts/' + TOKEN + '/baskets/' + b.ident + '/coupons', { coupon_code: code }).then(function (r) {
          if (!r.ok) throw { coupon: true };
          return fetch(HL + '/accounts/' + TOKEN + '/baskets/' + b.ident).then(function (x) { return x.json(); });
        });
      })
      .then(function (d) {
        var b = d && d.data;
        if (!b || !b.coupons || b.coupons.length !== 1) throw { coupon: true };
        var base = items.reduce(function (a, id) { return a + CAT[id][1]; }, 0);
        cp = { code: code, ident: b.ident, name: mc.value.trim(), items: items.slice(), total: +b.total_price, base: base };
        cpIn.value = code; cpIn.disabled = true; cpBtn.textContent = T.coupon_remove;
        if (oldTot) { oldTot.textContent = fmt.format(base); oldTot.hidden = !(cp.total < base); }
        totEl.textContent = fmt.format(cp.total);
        cpSay(T.coupon_ok + (cp.total < base ? ' · ' + T.coupon_save + ' ' + fmt.format(base - cp.total) : ''), true);
      })
      .catch(function (r) { cpSay(r && r.coupon ? T.coupon_bad : T.err_checkout + (why(r) ? ' (' + why(r) + ')' : '')); })
      .then(function () { cpBtn.disabled = false; });
  });
  if (cpIn) cpIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); cpBtn.click(); } });
  mc.addEventListener('input', function () { if (cp && mc.value.trim() !== cp.name) cpReset(true); });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); err('');
    var name = mc.value.trim(), items = load();
    if (!items.length) return;
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) { err(T.err_mc); mc.focus(); return; }
    if (cp && (!sameItems(cp.items, items) || cp.name !== name)) { cpReset(true); return; }
    if (!cp && cpIn && cpIn.value.trim()) { cpBtn.click(); return; }   // Code eingetippt, aber nicht eingelöst → erst einlösen
    btn.disabled = true; btn.textContent = T.working;
    var base = location.origin, basket;
    (cp ? Promise.resolve({ ident: cp.ident }) : newBasket(name, items))
      .then(function (b) {
        basket = b;
        var code = cc.value.trim();
        if (!code) return null;
        try { localStorage.setItem('velmoria-creator-code', code); } catch (e) {}
        return post(HL + '/accounts/' + TOKEN + '/baskets/' + basket.ident + '/creator-codes', { creator_code: code }).catch(function () { return null; });
      })
      .then(function () { return fetch(HL + '/accounts/' + TOKEN + '/baskets/' + basket.ident).then(function (r) { return r.json(); }); })
      .then(function (d) {
        var b = (d && d.data) || basket;
        if (b.links && b.links.checkout) { location.href = b.links.checkout; return; }
        return fetch(HL + '/accounts/' + TOKEN + '/baskets/' + b.ident + '/auth?returnUrl=' + encodeURIComponent(base + T.cart + '?basket=' + b.ident))
          .then(function (r) { return r.json(); })
          .then(function (opts) { var o = Array.isArray(opts) ? opts[0] : (opts.data && opts.data[0]); if (o && o.url) location.href = o.url; else throw {}; });
      })
      .catch(function (r) {
        btn.disabled = false; btn.textContent = T.checkout;
        var w = why(r);
        err(T.err_checkout + (w ? ' (' + w + ')' : ''));
      });
  });

  /* Rückkehr nach Tebex-Login: direkt zur Kasse */
  var back = new URLSearchParams(location.search).get('basket');
  if (back) {
    fetch(HL + '/accounts/' + TOKEN + '/baskets/' + encodeURIComponent(back)).then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.data && d.data.links && d.data.links.checkout) location.href = d.data.links.checkout; })
      .catch(function () {});
  }
})();

/* Danke-Seite: Warenkorb leeren */
if (document.querySelector('[data-thanks]')) { try { localStorage.removeItem('velmoria-cart'); } catch (e) {} document.querySelectorAll('[data-cart-count]').forEach(function (b) { b.hidden = true; }); }

/* ---------- Velmoria Bewerbungen ---------- */
(function () {
  var API = 'https://swisslife.playit.plus';
  var T = window.VM_T || {};
  function auth() { try { return JSON.parse(localStorage.getItem('velmoria-auth') || 'null'); } catch (e) { return null; } }
  function call(method, path, body) {
    var a = auth(); var h = { 'Content-Type': 'application/json' };
    if (a && a.token) h.Authorization = a.token;
    return fetch(API + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.text().then(function (t) { var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {} return { ok: r.ok, status: r.status, data: d }; }); })
      .catch(function () { return { ok: false, status: 0, data: null }; });
  }

  /* Meine Bewerbungen (Mein Bereich) */
  var my = document.querySelector('[data-my-apps]');
  if (my && auth()) {
    var names = {}; try { names = JSON.parse(my.getAttribute('data-names')); } catch (e) {}
    var COL = { eingegangen: ['#EFE7D6', '#4A300A'], in_pruefung: ['#FBF1DC', '#8A5A12'], gespraech: ['#E6E3F5', '#3C3489'], angenommen: ['#E3F1DF', '#27500A'], abgelehnt: ['#F7E4DF', '#6E1216'] };
    call('GET', '/api/velmoria/bewerbungen').then(function (r) {
      var items = r.ok && r.data && r.data.items || [];
      if (!items.length) return;
      var list = my.querySelector('[data-my-apps-list]'); list.innerHTML = '';
      var loc = { de: 'de-CH', en: 'en-GB', it: 'it-CH', fr: 'fr-CH' }[document.documentElement.lang] || 'de-CH';
      items.forEach(function (it, i) {
        var row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:16px 0;' + (i ? 'border-top:1px solid #EFE3C8' : '');
        var n = document.createElement('span'); n.style.cssText = 'font-family:Cinzel,serif;font-weight:900;font-size:18px;flex:1;min-width:160px'; n.textContent = names[it.rolle] || it.rolle;
        var d = document.createElement('span'); d.style.cssText = 'font-size:14px;color:#5C5A66;font-weight:700';
        var dt = new Date(String(it.created).replace(' ', 'T')); d.textContent = isNaN(dt) ? '' : dt.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
        var s = document.createElement('span'); var c = COL[it.status] || COL.eingegangen;
        s.style.cssText = 'font-size:12px;font-weight:900;letter-spacing:.6px;padding:5px 12px;border-radius:999px;background:' + c[0] + ';color:' + c[1];
        s.textContent = T['st_' + it.status] || it.status;
        row.appendChild(n); row.appendChild(d); row.appendChild(s); list.appendChild(row);
      });
      my.hidden = false;
    });
  }

  /* Bewerbungsformular */
  var form = document.getElementById('apply-form');
  if (!form) return;
  var loginBox = document.querySelector('[data-apply-login]'), done = document.querySelector('[data-apply-done]');
  var sel = document.getElementById('apply-role'), btn = form.querySelector('[data-submit]'), m = form.querySelector('[data-msg]');
  function needLogin() {
    try { sessionStorage.setItem('velmoria-next', location.pathname + location.search); } catch (e) {}
    form.hidden = true; loginBox.hidden = false;
  }
  if (!auth()) { needLogin(); return; }
  form.hidden = false;
  var q = new URLSearchParams(location.search).get('rolle');
  if (q && sel.querySelector('option[value="' + q.replace(/[^a-z_]/g, '') + '"]')) sel.value = q;
  function cur() { return form.querySelector('fieldset[data-role="' + sel.value + '"]'); }
  function show() {
    form.querySelectorAll('fieldset[data-role]').forEach(function (f) { f.hidden = f.getAttribute('data-role') !== sel.value; });
    form.querySelector('[data-apply-rolename]').textContent = sel.options[sel.selectedIndex].text;
    try { history.replaceState(null, '', location.pathname + '?rolle=' + sel.value); } catch (e) {}
  }
  sel.addEventListener('change', show); show();

  function value(box) {
    var t = box.getAttribute('data-t');
    if (t === 'checks') return Array.prototype.map.call(box.querySelectorAll('input:checked'), function (i) { return i.value; });
    if (t === 'yesno') { var r = box.querySelector('input:checked'); return r ? r.value : ''; }
    if (t === 'confirm') return box.querySelector('input').checked;
    if (t === 'number') { var v = box.querySelector('input').value.trim(); return v === '' ? '' : Number(v); }
    return box.querySelector('input, textarea, select').value.trim();
  }
  function setErr(box, text) {
    var e = box.querySelector('[data-err]'); e.textContent = text || ''; e.hidden = !text;
    box.querySelectorAll('input:not([type=checkbox]):not([type=radio]), textarea, select').forEach(function (i) { i.style.borderColor = text ? '#9E1B1F' : '#E2C98E'; });
  }
  function check(box, v) {
    var t = box.getAttribute('data-t'), req = box.getAttribute('data-req') === '1';
    var min = box.getAttribute('data-min'), empty = v === '' || v === false || (Array.isArray(v) && !v.length);
    if (empty) return req ? 'required' : '';
    if (t === 'url' && !/^https?:\/\/\S+\.\S+/.test(v)) return 'url';
    if (t === 'number' && (typeof v !== 'number' || isNaN(v))) return 'number';
    if (t === 'number' && min !== '' && v < +min) return 'min';
    if (t === 'number' && box.getAttribute('data-max') !== '' && v > +box.getAttribute('data-max')) return 'number';
    if ((t === 'textarea' || t === 'text') && min !== '' && v.length < +min) return 'short';
    return '';
  }
  function errText(box, code) {
    var min = box.getAttribute('data-min');
    return { required: T.err_required, url: T.err_url, number: T.err_number, option: T.err_required,
             min: (T.err_min || '').replace('{n}', Number(min).toLocaleString()), short: (T.err_short || '').replace('{n}', min) }[code] || T.err_required;
  }
  form.addEventListener('input', function (ev) { var b = ev.target.closest('[data-f]'); if (b) setErr(b, ''); });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); m.hidden = true;
    var fs = cur(), answers = {}, first = null;
    fs.querySelectorAll('[data-f]').forEach(function (box) {
      var v = value(box), c = check(box, v);
      answers[box.getAttribute('data-f')] = v;
      setErr(box, c ? errText(box, c) : '');
      if (c && !first) first = box;
    });
    if (first) { m.textContent = T.err_fields; m.hidden = false; first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    var label = btn.textContent; btn.disabled = true; btn.style.opacity = '.7'; btn.textContent = T.working;
    call('POST', '/api/velmoria/bewerbung', { rolle: sel.value, sprache: document.documentElement.lang, antworten: answers }).then(function (r) {
      btn.disabled = false; btn.style.opacity = '1'; btn.textContent = label;
      if (r.ok) { form.hidden = true; done.hidden = false; window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (r.status === 401) { needLogin(); return; }
      var d = r.data || {};
      if (r.status === 400 && d.fehler) {
        var f1 = null;
        Object.keys(d.fehler).forEach(function (k) { var b = fs.querySelector('[data-f="' + k + '"]'); if (b) { setErr(b, errText(b, d.fehler[k])); if (!f1) f1 = b; } });
        m.textContent = T.err_fields; m.hidden = false; if (f1) f1.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
      }
      m.textContent = r.status === 429 ? (d.grund === 'limit' ? T.err_limit : T.err_recent) : r.status === 0 ? T.err_offline : T.err_generic;
      m.hidden = false;
    });
  });
})();
