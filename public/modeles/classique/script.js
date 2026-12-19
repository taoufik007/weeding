// Invitation — enveloppe de tulle, couverture en dentelle, compte à rebours, musique,
// journée et formulaire de réponse. Aucune dépendance. Les textes sont dans config.js.
(function () {
  'use strict';
  var C = window.INVITATION || {};
  var R = C.rsvp || {};
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), scroller = $('scroller');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var timers = [];
  var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  var get = function (path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, C); };
  var fill = function (tpl, n) { return String(tpl || '').replace('{n}', n); };

  var WEDDING = new Date(C.dateMariage || '').getTime();
  var CD = C.compteARebours || {};

  // ── Applique les textes fournis par le bridge uniquement ──
  function applyTexts() {
    C = window.INVITATION || {};
    R = C.rsvp || {};

    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      var v = get(el.getAttribute('data-t'));
      if (v != null) el.textContent = v;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ph]'), function (el) {
      var v = get(el.getAttribute('data-ph'));
      if (v != null) el.placeholder = v;
    });

    document.title = (C.prenom1 || '') + ' & ' + (C.prenom2 || '') + ' · ' + (C.dateLongue || '');
    if ($('m1')) $('m1').textContent = String(C.prenom1 || '').charAt(0);
    if ($('m2')) $('m2').textContent = String(C.prenom2 || '').charAt(0);

    // Liens Google Maps et Google Agenda
    var L = C.lieuSection || {}, A = L.agenda || {};
    var gdate = function (iso) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    if ($('map-link')) $('map-link').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(L.rechercheCarte || C.lieu || '');
    var cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(A.titre || '');
    if (A.debut && A.fin) cal += '&dates=' + gdate(A.debut) + '/' + gdate(A.fin);
    if ($('cal-link')) $('cal-link').href = cal + '&location=' + encodeURIComponent(A.lieu || '');

    // Direction RTL si demandée
    document.documentElement.dir = window.INVITATION && window.INVITATION.__rtl ? 'rtl' : 'ltr';
  }

  // ── Construit la timeline de la journée ──
  function buildTimeline() {
    var tl = $('timeline');
    if (!tl) return;
    tl.innerHTML = '';
    var HEART = '<svg aria-hidden="true" width="12" height="11" viewBox="0 0 24 22"><path d="M12 21C5 15 1 11 1 6.5A5.5 5.5 0 0 1 12 4a5.5 5.5 0 0 1 11 2.5C23 11 19 15 12 21z" fill="#511f2c"/></svg>';
    var customTexts = window.__UNIQUE_INVITE_CUSTOM_TEXTS || {};
    ((C.journee && C.journee.etapes) || []).forEach(function (e, i) {
      var row = document.createElement('div');
      row.className = 'tl-row rv'; row.style.setProperty('--d', (150 + i * 120) + 'ms');
      var img = document.createElement('img'); img.alt = ''; img.src = 'images/icone' + Math.min(i + 1, 5) + '.jpg';
      var stablePrefix = 'journee.etapes.' + i + '.';
      var t = document.createElement('div'); t.className = 'tl-time'; t.textContent = customTexts[stablePrefix + '0'] !== undefined ? customTexts[stablePrefix + '0'] : (e[0] || '');
      var h = document.createElement('div'); h.className = 'tl-heart'; h.innerHTML = HEART;
      var box = document.createElement('div');
      var n = document.createElement('div'); n.className = 'tl-name'; n.textContent = customTexts[stablePrefix + '1'] !== undefined ? customTexts[stablePrefix + '1'] : (e[1] || '');
      var d = document.createElement('div'); d.className = 'tl-desc'; d.textContent = customTexts[stablePrefix + '2'] !== undefined ? customTexts[stablePrefix + '2'] : (e[2] || '');
      box.appendChild(n); box.appendChild(d);
      row.appendChild(img); row.appendChild(t); row.appendChild(h); row.appendChild(box);
      tl.appendChild(row);
    });
  }

  // ── Mise à l'échelle de la scène 390 × 844 ──
  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 390, window.innerHeight / 844)); }
  window.addEventListener('resize', fit); fit();

  // ── Ouverture de l'enveloppe ──
  function setStage(s) {
    stage.classList.remove('is-opening', 'is-open');
    if (s !== 'env') stage.classList.add('is-' + s);
    $('sound').hidden = s === 'env' || !C.musique;
    if (s === 'open') markSeen();
  }
  setStage('env');

  $('seal').addEventListener('click', function () {
    if (stage.classList.contains('is-opening') || stage.classList.contains('is-open')) return;
    startMusic();
    if (reduce) { setStage('open'); return; }
    setStage('opening');
    later(1900, function () { setStage('open'); });
  });

  $('replay').addEventListener('click', function () {
    timers.forEach(clearTimeout); timers = [];
    scroller.scrollTop = 0;
    Array.prototype.forEach.call(document.querySelectorAll('[data-sec]'), function (el) { el.classList.remove('seen'); });
    setStage('env');
  });

  // ── Apparition des sections au défilement ──
  function markSeen() {
    if (!stage.classList.contains('is-open')) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-sec]'), function (el) {
      if (el.offsetTop - scroller.scrollTop < 844 * 0.88) el.classList.add('seen');
    });
  }
  scroller.addEventListener('scroll', markSeen, { passive: true });

  // ── Compte à rebours ──
  function tick() {
    CD = (window.INVITATION && window.INVITATION.compteARebours) || {};
    WEDDING = new Date((window.INVITATION && window.INVITATION.dateMariage) || '').getTime();
    var left = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000)) || 0;
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
    $('cd-d').textContent = d; $('cd-dl').textContent = d > 1 ? CD.jours : CD.jour;
    $('cd-h').textContent = pad(h); $('cd-m').textContent = pad(m); $('cd-s').textContent = pad(s);
    $('countdown').setAttribute('aria-label', d + ' ' + CD.jours + ', ' + h + ' ' + CD.heures + ', ' + m + ' ' + CD.minutes);
    $('countdown').hidden = left <= 0; $('cd-done').hidden = left > 0;
  }
  tick(); setInterval(tick, 1000);

  // ── Musique : valse en boîte à musique, jouée par le navigateur ──
  var CHORDS = [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]];
  var MELODY = [83, 79, 76, 78, 83, 86, 84, 81], STEP = 0.3;
  var ac = null, master, bus, nextT = 0, beat = 0, muted = false;
  var VOL = C.volume == null ? 0.45 : C.volume;

  function impulse(sec) {
    var len = Math.floor(ac.sampleRate * sec), buf = ac.createBuffer(2, len, ac.sampleRate);
    for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    return buf;
  }

  function startMusic() {
    if (ac || !C.musique) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0;
    var rev = ac.createConvolver(); rev.buffer = impulse(2.6);
    var wet = ac.createGain(); wet.gain.value = 0.5;
    var dry = ac.createGain(); dry.gain.value = 0.75;
    bus = ac.createGain();
    bus.connect(dry); bus.connect(rev); rev.connect(wet); dry.connect(master); wet.connect(master); master.connect(ac.destination);
    master.gain.linearRampToValueAtTime(VOL, ac.currentTime + 3);
    nextT = ac.currentTime + 0.2; beat = 0;
    setInterval(schedule, 100); schedule();
    updateSound();
  }

  function tone(m, t, dur, vol, partials) {
    var fr = 440 * Math.pow(2, (m - 69) / 12);
    partials.forEach(function (pt) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = fr * pt[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * pt[1], t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * pt[2]);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.1);
    });
  }

  function schedule() {
    var BOX = [[1, 1, 1], [2, 0.22, 0.5], [3.01, 0.06, 0.3]];
    while (nextT < ac.currentTime + 0.45) {
      var bar = Math.floor(beat / 6), s = beat % 6, ch = CHORDS[bar % 4], t = nextT;
      if (s === 0) {
        tone(ch[0] - 12, t, 2.4, 0.09, [[1, 1, 1], [2, 0.15, 0.6]]);
        if (Math.floor(bar / 8) % 2 === 1) tone(MELODY[bar % 8], t, 2.2, 0.055, [[1, 1, 1], [2.76, 0.18, 0.4]]);
      } else {
        tone(ch[[0, 1, 2, 3, 2, 1][s]] + 12, t, 1.5, 0.06, BOX);
      }
      nextT += STEP; beat++;
    }
  }

  function updateSound() {
    var on = !!ac && !muted;
    if ($('ic-on')) $('ic-on').style.display = on ? '' : 'none';
    if ($('ic-off')) $('ic-off').style.display = on ? 'none' : '';
    if ($('sound')) {
      $('sound').setAttribute('aria-label', on ? (C.boutonSonCouper || '') : (C.boutonSonMettre || ''));
      $('sound').setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  $('sound').addEventListener('click', function () {
    if (!ac) { startMusic(); return; }
    if (ac.state === 'suspended') ac.resume();
    muted = !muted;
    var g = master.gain, now = ac.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(muted ? 0 : VOL, now + 0.6);
    updateSound();
  });
  updateSound();

  // ── Formulaire de réponse ──
  var form = $('form'), kids = 0, diet = {};
  function radio(name) { var r = form.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }
  function guests() {
    var list = [['g1', (R.invite || 'Invité') + ' 1']];
    if (radio('plus') === 'oui') list.push(['g2', (R.invite || 'Invité') + ' 2']);
    for (var i = 1; i <= kids; i++) list.push(['k' + i, (R.enfant || 'Enfant') + ' ' + i]);
    return list;
  }
  function renderDiets() {
    var box = $('diets');
    if (!box) return;
    box.innerHTML = '';
    guests().forEach(function (g) {
      var wrap = document.createElement('div'); wrap.className = 'field';
      var lab = document.createElement('label'); lab.className = 'lbl-small'; lab.htmlFor = 'd-' + g[0]; lab.textContent = g[1];
      var inp = document.createElement('input'); inp.className = 'lfield'; inp.type = 'text'; inp.id = 'd-' + g[0];
      inp.placeholder = R.regimeExemple || ''; inp.value = diet[g[0]] || '';
      inp.addEventListener('input', function () { diet[g[0]] = inp.value; });
      wrap.appendChild(lab); wrap.appendChild(inp); box.appendChild(wrap);
    });
  }
  function renderKids() {
    var kidsLabel = $('kids-label'), kidMinus = $('kid-minus');
    if (kidsLabel) kidsLabel.textContent = kids === 0 ? R.aucunEnfant : kids === 1 ? R.unEnfant : fill(R.nEnfants, kids);
    if (kidMinus) kidMinus.disabled = kids === 0;
  }
  var kidPlus = $('kid-plus'), kidMinus = $('kid-minus');
  if (kidPlus) kidPlus.addEventListener('click', function () { kids = Math.min(8, kids + 1); renderKids(); });
  if (kidMinus) kidMinus.addEventListener('click', function () { kids = Math.max(0, kids - 1); renderKids(); });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'att') $('yes-part').hidden = e.target.value === 'non';
    if (e.target.name === 'plus') renderDiets();
    $('err').hidden = true;
  });
  renderKids();

  function showError(msg) { $('err').textContent = msg; $('err').hidden = false; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('f-name').value.trim(), att = radio('att');
    if (!name) { showError(R.erreurNom); $('f-name').focus(); return; }
    if (!att) { showError(R.erreurPresence); return; }
    var yes = att === 'oui', list = yes ? guests() : [];
    var count = yes ? list.length : 0;
    var data = {
      nom: name, presence: yes ? 'oui' : 'non', accompagne: yes ? radio('plus') : '', enfants: yes ? kids : 0,
      personnes: count,
      regimes: list.map(function (g) { return g[1] + ' : ' + (diet[g[0]] || '—'); }).join(' | '),
      message: $('f-msg').value.trim()
    };
    var done = function () {
      var first = name.split(/\s+/)[0];
      $('thanks-title').textContent = (R.merci || 'Merci') + ', ' + first + (yes ? ' !' : '');
      $('thanks-text').textContent = yes ? fill(R.merciOui, count + ' ' + (count > 1 ? R.personnes : R.personne)) : R.merciNon;
      form.hidden = true; $('thanks').hidden = false;
    };
    var slug = new URLSearchParams(window.location.search).get('slug') || '';
    if (!slug) { done(); return; }
    var payload = { full_name: data.nom, email: '', phone: '', address_line: '', postal_code: '', city: '', country: 'Maroc', status: data.presence === 'oui' ? 'confirmed' : 'declined', party_size: data.presence === 'oui' ? data.personnes : 1, message: data.message };
    payload.response_token = window.uniqueInviteRsvpToken(slug, payload.full_name, payload.email, payload.phone);
    var btn = $('send'); btn.disabled = true; btn.textContent = R.envoiEnCours || '…';
    Promise.resolve({ ok: true })
      .then(function (r) { if (!r.ok) throw new Error('envoi'); done(); })
      .catch(function () { showError(R.erreurEnvoi); })
      .then(function () { btn.disabled = false; btn.textContent = R.envoyer || ''; });
  });
  $('edit').addEventListener('click', function () { $('thanks').hidden = true; form.hidden = false; });

  // ── Re-rendu complet après changement de langue (appelé par le showcase) ──
  window.renderInvitation = function () {
    applyTexts();
    buildTimeline();
    tick();
    renderKids();
    if (!$('thanks').hidden) {
      var name = $('f-name').value.trim();
      var yes = radio('att') === 'oui';
      var count = yes ? guests().length : 0;
      var first = name.split(/\s+/)[0];
      $('thanks-title').textContent = (R.merci || 'Merci') + ', ' + first + (yes ? ' !' : '');
      $('thanks-text').textContent = yes
        ? fill(R.merciOui, count + ' ' + (count > 1 ? R.personnes : R.personne))
        : R.merciNon;
    }
    updateSound();
  };

  // ── Rendu initial depuis les valeurs du modèle ──
  applyTexts();
  buildTimeline();
  tick();

  // Le bridge partagé reste maître pendant les mises à jour de l'aperçu.
  document.addEventListener('unique-invite-preview-update', function () {
    C = window.INVITATION || {};
    R = C.rsvp || {};
    applyTexts();
    buildTimeline();
    tick();
    updateSound();
  });
})();