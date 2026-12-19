// Invitation — ouverture de l'enveloppe, rideaux, compte à rebours, musique,
// déroulé et formulaire de réponse. Aucune dépendance. Les textes sont dans config.js.
(function () {
  'use strict';
  var C = window.INVITATION || {};
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), scroller = $('scroller'), env = $('envelope');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var timers = [];
  var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  var get = function (path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, C); };
  var R = C.rsvp || {};

  // ── Textes : chaque élément data-t="chemin" reçoit le texte de config.js ──
  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
    var v = get(el.getAttribute('data-t'));
    if (v != null) el.textContent = v;
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-ph]'), function (el) {
    var v = get(el.getAttribute('data-ph'));
    if (v != null) el.placeholder = v;
  });
  document.title = (C.prenoms || 'Invitation') + ' · ' + (C.dateAffichee || '');
  $('m1').textContent = (C.sceau && C.sceau.lettre1) || '';
  $('m2').textContent = (C.sceau && C.sceau.lettre2) || '';
  $('seal').setAttribute('aria-label', 'Ouvrir l’enveloppe');

  // Liens Google Maps et Google Agenda
  var D = C.details || {}, A = D.agenda || {};
  var gdate = function (iso) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
  $('map-link').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(D.rechercheCarte || D.lieu || '');
  if (A.debut && A.fin) {
    $('cal-link').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(A.titre || '') +
      '&dates=' + gdate(A.debut) + '/' + gdate(A.fin) + '&location=' + encodeURIComponent(A.lieu || '');
  }

  // Déroulé de la journée
  var prog = $('programme');
  function renderProgramme() {
    var box = $('programme');
    if (!box) return;
    box.innerHTML = '';
    ((C.programme && C.programme.etapes) || []).forEach(function (e) {
      var row = document.createElement('div'); row.className = 'prog-row';
      var t = document.createElement('span'); t.className = 'caps prog-time'; t.textContent = e[0];
      var n = document.createElement('span'); n.className = 'prog-name'; n.textContent = e[1];
      row.appendChild(t); row.appendChild(n); box.appendChild(row);
    });
  }

  renderProgramme();
  document.addEventListener('unique-invite-preview-update', renderProgramme);

  // ── Mise à l'échelle de la scène 390 × 844 ──
  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 390, window.innerHeight / 844)); }
  window.addEventListener('resize', fit); fit();

  // ── Ouverture : rabat → carte → agrandissement → rideaux ──
  function setStage(s) {
    ['is-flap', 'is-card', 'is-zoom', 'is-open'].forEach(function (c) { stage.classList.remove(c); });
    if (s !== 'env') stage.classList.add('is-' + s);
    env.classList.toggle('closed', s === 'env');
    $('sound').hidden = s === 'env' || !C.musique;
    if (s === 'open') markSeen();
  }
  setStage('env');
  $('seal').addEventListener('click', function () {
    if (!env.classList.contains('closed')) return;
    startMusic();
    if (reduce) { setStage('open'); return; }
    setStage('flap');
    later(780, function () { setStage('card'); });
    later(2000, function () { setStage('zoom'); });
    later(2950, function () { setStage('open'); });
  });
  $('replay').addEventListener('click', function () {
    timers.forEach(clearTimeout); timers = [];
    scroller.scrollTop = 0;
    Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) { el.classList.remove('seen'); });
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
  var CD = C.compteARebours || {}, WEDDING = new Date(C.dateMariage || '').getTime();
  function tick() {
    var left = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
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
    master.gain.linearRampToValueAtTime(C.volume == null ? 0.45 : C.volume, ac.currentTime + 3);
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
      var bar = Math.floor(beat / 6), s = beat % 6, ch = CHORDS[bar % 4];
      if (s === 0) {
        tone(ch[0] - 12, nextT, 2.4, 0.09, [[1, 1, 1], [2, 0.15, 0.6]]);
        if (Math.floor(bar / 8) % 2 === 1) tone(MELODY[bar % 8], nextT, 2.2, 0.055, [[1, 1, 1], [2.76, 0.18, 0.4]]);
      } else {
        tone(ch[[0, 1, 2, 3, 2, 1][s]] + 12, nextT, 1.5, 0.06, BOX);
      }
      nextT += STEP; beat++;
    }
  }
  function updateSound() {
    var on = !!ac && !muted;
    [$('sound'), $('gramophone')].forEach(function (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? C.boutonSonCouper : C.boutonSonMettre);
    });
    $('gram-hint').textContent = on ? (C.gramophone || {}).couper : (C.gramophone || {}).mettre;
  }
  function toggleSound() {
    if (!ac) { muted = false; startMusic(); return; }
    if (ac.state === 'suspended') ac.resume();
    muted = !muted;
    var g = master.gain, now = ac.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(muted ? 0 : (C.volume == null ? 0.45 : C.volume), now + 0.6);
    updateSound();
  }
  $('sound').addEventListener('click', toggleSound);
  $('gramophone').addEventListener('click', toggleSound);
  document.addEventListener('visibilitychange', function () {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else if (!muted) ac.resume();
  });
  updateSound();

  // ── Formulaire de réponse ──
  var form = $('rsvp'), comps = [], nextId = 0;
  function renderComps() {
    var box = $('companions'); box.innerHTML = '';
    var nA = 0, nC = 0;
    comps.forEach(function (c) {
      var label = c.kind === 'adult' ? R.adulte + ' ' + (++nA) : R.enfant + ' ' + (++nC);
      var card = document.createElement('div'); card.className = 'comp';
      var head = document.createElement('div'); head.className = 'comp-head';
      var title = document.createElement('span'); title.className = 'caps comp-title'; title.textContent = label;
      var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'comp-remove'; rm.textContent = '×';
      rm.setAttribute('aria-label', (R.retirer || 'Retirer') + ' ' + label);
      rm.addEventListener('click', function () { comps = comps.filter(function (x) { return x !== c; }); renderComps(); });
      head.appendChild(title); head.appendChild(rm); card.appendChild(head);
      [['name', R.accompagnantNom], ['allergy', R.accompagnantAllergies]].forEach(function (pair) {
        var id = 'c' + c.id + '-' + pair[0];
        var l = document.createElement('label'); l.htmlFor = id; l.textContent = pair[1];
        var i = document.createElement('input'); i.id = id; i.className = 'field'; i.type = 'text'; i.value = c[pair[0]];
        i.addEventListener('input', function () { c[pair[0]] = i.value; });
        card.appendChild(l); card.appendChild(i);
      });
      box.appendChild(card);
    });
  }
  var addAdult = $('add-adult'), addChild = $('add-child');
  if (addAdult) addAdult.addEventListener('click', function () { comps.push({ id: ++nextId, kind: 'adult', name: '', allergy: '' }); renderComps(); });
  if (addChild) addChild.addEventListener('click', function () { comps.push({ id: ++nextId, kind: 'child', name: '', allergy: '' }); renderComps(); });
  Array.prototype.forEach.call(form.querySelectorAll('input[name="presence"]'), function (r) {
    r.addEventListener('change', function () { $('yes-fields').hidden = form.presence.value === 'non'; $('f-err').hidden = true; });
  });
  function showErr(msg) { $('f-err').textContent = msg; $('f-err').hidden = false; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var att = form.presence.value, name = $('f-name').value.trim(), tel = $('f-tel').value.trim();
    if (!att) return showErr(R.erreurPresence);
    if (!name) return showErr(R.erreurNom);
    if (att === 'oui' && !tel) return showErr(R.erreurTelephone);
    $('f-err').hidden = true;
    var yes = att === 'oui', guests = yes ? 1 + comps.length : 0;
    var data = {
      nom: name, presence: att, telephone: tel,
      allergies: yes ? $('f-diet').value : '',
      accompagnants: yes ? comps.map(function (c) { return (c.kind === 'adult' ? R.adulte : R.enfant) + ' : ' + c.name + (c.allergy ? ' (' + c.allergy + ')' : ''); }).join(' ; ') : '',
      personnes: guests, transport: yes && $('f-transport').checked ? 'oui' : 'non',
      hebergement: yes ? $('f-hotel').value : '', message: $('f-msg').value
    };
    var done = function () {
      var first = name.split(/\s+/)[0];
      $('thanks-title').textContent = R.merci + ', ' + first + (yes ? ' !' : '');
      $('thanks-text').textContent = yes
        ? R.merciOui.replace('{n}', guests + ' ' + (guests > 1 ? R.personnes : R.personne))
        : R.merciNon;
      form.hidden = true; $('thanks').hidden = false;
    };
    var slug = new URLSearchParams(window.location.search).get('slug') || '';
    if (!slug) return done();
    var payload = { full_name: data.nom, email: '', phone: data.telephone, address_line: data.hebergement || '', postal_code: '', city: '', country: 'Maroc', status: data.presence === 'oui' ? 'confirmed' : 'declined', party_size: data.presence === 'oui' ? data.personnes : 1, message: data.message };
    payload.response_token = window.uniqueInviteRsvpToken(slug, payload.full_name, payload.email, payload.phone);
    var btn = form.querySelector('button[type="submit"]'), lbl = $('send-label');
    btn.disabled = true; lbl.textContent = R.envoiEnCours;
    var body = new FormData();
    Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
    Promise.resolve({ ok: true })
      .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
      .catch(function () { showErr(R.erreurEnvoi); })
      .then(function () { btn.disabled = false; lbl.textContent = R.envoyer; });
  });
  $('edit').addEventListener('click', function () { form.hidden = false; $('thanks').hidden = true; });
})();
