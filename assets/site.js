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
  function homeUrl() { var l = document.documentElement.lang; return l === 'de' ? '/' : '/' + l + '/'; }

  var auth = get();
  if (auth && (!auth.token || expired(auth.token))) { clear(); auth = null; }
  function showState() {
    document.querySelectorAll('[data-auth="in"]').forEach(function (e) { e.hidden = !auth; });
    document.querySelectorAll('[data-auth="out"]').forEach(function (e) { e.hidden = !!auth; });
  }
  showState();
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
  }
  function guard() { if (page === 'area' && !auth) location.replace(T.login); }

  /* Mein Bereich */
  if (page === 'area') { guard(); fillUser(); }

  /* Anmelden: Passwort -> Code per E-Mail */
  var lf = document.getElementById('login-form');
  if (lf) {
    if (auth) { location.replace(T.area); return; }
    var step = 1, mfaId = '', otpId = '', email = '';
    var btn = lf.querySelector('[data-submit]');
    var showStep = function (n) {
      step = n;
      lf.querySelectorAll('[data-step]').forEach(function (e) { e.hidden = e.getAttribute('data-step') !== String(n); });
      btn.textContent = n === 1 ? T.btn_next : T.btn_login;
      if (n === 2) { var c = lf.querySelector('#code'); c.value = ''; c.focus(); }
    };
    var finish = function (d) { auth = { token: d.token, record: d.record }; set(auth); location.href = T.area; };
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

  /* E-Mail bestätigen */
  if (page === 'verify') {
    var tok = new URLSearchParams(location.search).get('token') || '';
    var txt = document.querySelector('[data-verify-text]'), lnk = document.querySelector('[data-verify-link]');
    var done = function (ok) { txt.textContent = ok ? T.verify_ok : T.verify_fail; lnk.hidden = false; };
    if (!tok) done(false); else api('confirm-verification', { token: tok }).then(function (r) { done(r.ok); });
  }
})();
