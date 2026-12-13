// Invitation Sarah & Yanis — ouverture, pétales, musique, compte à rebours,
// photo à gratter et formulaire de réponse. Aucune dépendance.
(function () {
  'use strict';
  var CFG = window.INVITATION || {};
  var W = 390, H = 844, SEAL = [195, 422];
  var WEDDING = new Date(CFG.mariage || '2027-06-26T15:30:00+02:00').getTime();
  var PETAL_COLORS = [[251, 246, 239], [246, 236, 226], [243, 226, 214], [242, 217, 211], [236, 222, 204]];
  // Canon de Pachelbel (domaine public) : arpèges, basse et ligne mélodique
  var CHORDS = [[62, 66, 69, 74], [61, 64, 69, 73], [62, 66, 71, 74], [61, 66, 69, 73], [62, 67, 71, 74], [62, 66, 69, 74], [59, 62, 67, 71], [61, 64, 69, 76]];
  var BASS = [50, 45, 47, 42, 43, 38, 43, 45];
  var MELODY = [78, 76, 74, 73, 71, 69, 71, 73];
  var ARP = [0, 1, 2, 3, 2, 1, 2, 3];
  var EIGHTH = 0.33;
  var SW = 300, SH = 390;

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), scroller = $('scroller');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var state = 'envelope';
  var timers = [];
  var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };

  // Réglages appliqués à la page
  document.documentElement.style.setProperty('--gold', CFG.or || '#b8955a');
  Array.prototype.forEach.call(document.querySelectorAll('.rsvp-date'), function (el) { el.textContent = CFG.dateReponse || ''; });

  // ── Mise à l'échelle de la scène 390 × 844 pour remplir l'écran ──
  function fit() {
    var k = Math.min(window.innerWidth / W, window.innerHeight / H);
    stage.style.setProperty('--k', k);
  }
  window.addEventListener('resize', fit);
  fit();

  function setStage(s) {
    state = s;
    stage.classList.toggle('is-opening', s === 'opening');
    stage.classList.toggle('is-open', s === 'open');
    $('sound').hidden = s === 'envelope' || !CFG.musique;
  }

  // ── Pétales, éclats d'or et scintillements ──
  var fx = $('fx'), ctx = fx.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 3);
  fx.width = W * dpr; fx.height = H * dpr;
  var petals = [], flecks = [], sparks = [], t = 0, spawn = 0, sparkFrom = 3.2, raf = null;
  function gold() {
    var m = /^#?([0-9a-f]{6})$/i.exec(CFG.or || ''), n = m ? parseInt(m[1], 16) : 0xb8955a;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function newPetal(x, y, burst) {
    var c = PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0];
    var p = { s: rnd(5, 10), rot: rnd(0, 6.28), vr: rnd(-0.04, 0.04), flip: rnd(0, 6.28), vf: rnd(0.03, 0.08),
      sway: rnd(0, 6.28), sw: rnd(0.015, 0.035), amp: rnd(0.3, 0.9), c: c, a: 0, burst: !!burst };
    if (burst) {
      var ang = rnd(-Math.PI, Math.PI), sp = rnd(1.5, 5.5);
      p.x = x + rnd(-20, 20); p.y = y + rnd(-30, 30); p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp - 1.2;
    } else {
      p.x = rnd(-10, W + 10); p.y = rnd(-40, -12); p.vx = rnd(-0.2, 0.2); p.vy = rnd(0.5, 1);
    }
    return p;
  }
  function burst(x, y, n) { if (reduce) return; for (var i = 0; i < n; i++) petals.push(newPetal(x, y, true)); loop(); }
  function loop() {
    if (raf) return;
    var last = null;
    var tick = function (now) {
      raf = requestAnimationFrame(tick);
      var k = last === null ? 1 : Math.min((now - last) / 1000, 0.05) * 60;
      last = now;
      step(k); draw();
    };
    raf = requestAnimationFrame(tick);
  }
  function step(k) {
    t += k / 60; spawn += k / 60;
    var target = state === 'open' && !reduce ? (CFG.petales == null ? 24 : CFG.petales) : 0;
    var calm = petals.filter(function (p) { return !p.burst; }).length;
    if (calm < target && spawn > 0.35) { spawn = 0; petals.push(newPetal(0, 0, false)); }
    petals.forEach(function (p) {
      p.a = Math.min(1, p.a + 0.04 * k);
      p.vx *= Math.pow(0.975, k); p.vy = p.vy * Math.pow(0.975, k) + 0.035 * k;
      var term = 0.55 + p.s * 0.05;
      if (p.vy > term) p.vy = term;
      p.sway += p.sw * k; p.rot += p.vr * k; p.flip += p.vf * k;
      p.x += (p.vx + Math.sin(p.sway) * p.amp) * k; p.y += p.vy * k;
    });
    petals = petals.filter(function (p) { return p.y < H + 30 && p.x > -40 && p.x < W + 40; });
    flecks.forEach(function (f) {
      f.vx *= Math.pow(0.95, k); f.vy = f.vy * Math.pow(0.95, k) + 0.06 * k;
      f.x += f.vx * k; f.y += f.vy * k; f.life -= k / 60;
    });
    flecks = flecks.filter(function (f) { return f.life > 0; });
    if (state === 'open' && scroller.scrollTop < 200 && t > sparkFrom && sparks.length < 5 && Math.random() < 0.05 * k) {
      sparks.push({ x: rnd(100, 290), y: rnd(250, 380), r: rnd(3, 6.5), life: 0, dur: rnd(0.9, 1.6) });
    }
    sparks.forEach(function (s) { s.life += k / 60; });
    sparks = sparks.filter(function (s) { return s.life < s.dur; });
  }
  function draw() {
    var g = gold(), top = scroller.scrollTop;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, fx.width, fx.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flecks.forEach(function (f) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 0.6));
      ctx.fillStyle = 'rgb(' + (g[0] + 25) + ',' + (g[1] + 25) + ',' + (g[2] + 20) + ')';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    });
    petals.forEach(function (p) {
      var s = p.s, fx2 = Math.cos(p.flip), sh = fx2 < 0 ? 0.93 : 1;
      ctx.save();
      ctx.globalAlpha = p.a * 0.95;
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(0.35 + 0.65 * Math.abs(fx2), 1);
      ctx.fillStyle = 'rgb(' + ((p.c[0] * sh) | 0) + ',' + ((p.c[1] * sh) | 0) + ',' + ((p.c[2] * sh) | 0) + ')';
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.55, s * 0.7, s * 0.75, 0, s);
      ctx.bezierCurveTo(-s * 0.7, s * 0.75, -s * 0.95, -s * 0.55, 0, -s);
      ctx.fill();
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(170,140,110,0.35)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.55); ctx.quadraticCurveTo(-s * 0.35, 0, -s * 0.1, s * 0.5); ctx.stroke();
      ctx.restore();
    });
    sparks.forEach(function (sp) {
      var a = Math.sin(Math.PI * sp.life / sp.dur), r = sp.r * (0.6 + 0.4 * a);
      ctx.save();
      ctx.globalAlpha = a * 0.9; ctx.translate(sp.x, sp.y - top);
      ctx.fillStyle = 'rgb(' + Math.min(255, g[0] + 50) + ',' + Math.min(255, g[1] + 50) + ',' + Math.min(255, g[2] + 45) + ')';
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r); ctx.fill();
      ctx.restore();
    });
    ctx.globalAlpha = 1;
  }

  // ── Musique : boîte à musique jouée en direct (Web Audio) ──
  var ac = null, master = null, bus = null, sched = null, nextT = 0, beat = 0, muted = false;
  function impulse(sec) {
    var len = Math.floor(ac.sampleRate * sec), buf = ac.createBuffer(2, len, ac.sampleRate);
    for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    return buf;
  }
  function startMusic() {
    if (ac || !CFG.musique) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0;
    var rev = ac.createConvolver(); rev.buffer = impulse(2.8);
    var wet = ac.createGain(); wet.gain.value = 0.5;
    var dry = ac.createGain(); dry.gain.value = 0.75;
    bus = ac.createGain();
    bus.connect(dry); bus.connect(rev); rev.connect(wet); dry.connect(master); wet.connect(master); master.connect(ac.destination);
    master.gain.linearRampToValueAtTime(CFG.volume == null ? 0.5 : CFG.volume, ac.currentTime + 3);
    nextT = ac.currentTime + 0.25; beat = 0;
    sched = setInterval(schedule, 100); schedule();
    updateSound();
  }
  function tone(m, at, dur, vol, partials) {
    var f = 440 * Math.pow(2, (m - 69) / 12);
    partials.forEach(function (pt) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f * pt[0];
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * pt[1], at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur * pt[2]);
      o.connect(g); g.connect(bus); o.start(at); o.stop(at + dur + 0.1);
    });
  }
  function schedule() {
    while (nextT < ac.currentTime + 0.45) {
      var ch = Math.floor(beat / 8) % 8, s = beat % 8;
      tone(CHORDS[ch][ARP[s]] + 12, nextT, 1.6, 0.07, [[1, 1, 1], [2, 0.22, 0.5], [3.01, 0.06, 0.3]]);
      if (s === 0) {
        tone(BASS[ch], nextT, 2.8, 0.09, [[1, 1, 1], [2, 0.15, 0.6]]);
        if (Math.floor(beat / 64) % 2 === 1) tone(MELODY[ch], nextT, 2.6, 0.06, [[1, 1, 1], [2.76, 0.18, 0.4], [5.4, 0.05, 0.2]]);
      }
      nextT += EIGHTH; beat++;
    }
  }
  function updateSound() {
    var on = !!ac && !muted, b = $('sound');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Couper la musique' : 'Mettre la musique');
  }
  $('sound').addEventListener('click', function () {
    if (!ac) { muted = false; startMusic(); return; }
    if (ac.state === 'suspended') ac.resume();
    muted = !muted;
    var g = master.gain, now = ac.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(muted ? 0 : (CFG.volume == null ? 0.5 : CFG.volume), now + 0.6);
    updateSound();
  });
  // la musique se met en pause quand l'onglet est caché
  document.addEventListener('visibilitychange', function () {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else if (!muted) ac.resume();
  });

  // ── Ouverture de l'enveloppe ──
  $('seal').addEventListener('click', function () {
    if (state !== 'envelope') return;
    timers.forEach(clearTimeout); timers = [];
    startMusic();
    if (ac && ac.state === 'suspended') ac.resume();
    if (reduce) { setStage('open'); return; }
    setStage('opening');
    $('glow').classList.add('on');
    petals = []; sparks = []; flecks = []; t = 0; sparkFrom = 3.2;
    for (var i = 0; i < 26; i++) {
      var ang = rnd(-Math.PI, Math.PI), sp = rnd(1, 4);
      flecks.push({ x: SEAL[0] + rnd(-6, 6), y: SEAL[1] + rnd(-30, 30), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1, r: rnd(0.6, 1.6), life: rnd(0.6, 1.3) });
    }
    loop();
    later(450, function () { burst(SEAL[0], SEAL[1], 34); });
    later(900, function () { setStage('open'); });
    later(2300, function () { $('glow').classList.remove('on'); });
  });
  $('replay').addEventListener('click', function () {
    timers.forEach(clearTimeout); timers = [];
    petals = []; sparks = []; flecks = [];
    scroller.scrollTop = 0;
    $('glow').classList.remove('on');
    setStage('envelope');
  });

  // ── Compte à rebours ──
  function tickClock() {
    var left = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
    $('cd-d').textContent = d; $('cd-dl').textContent = d > 1 ? 'jours' : 'jour';
    $('cd-h').textContent = pad(h); $('cd-m').textContent = pad(m); $('cd-s').textContent = pad(s);
    $('countdown').setAttribute('aria-label', 'Il reste ' + d + ' jours, ' + h + ' heures et ' + m + ' minutes avant le mariage');
    $('countdown').hidden = left <= 0; $('cd-done').hidden = left > 0;
  }
  tickClock(); setInterval(tickClock, 1000);

  // ── Photo à gratter ──
  var sc = $('scratch'), sx = sc.getContext('2d'), scratched = false, drag = null, strokes = 0;
  sc.width = SW * dpr; sc.height = SH * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0);
  $('couple').addEventListener('error', function () { this.hidden = true; $('couple-empty').hidden = false; });
  function paintFoil() {
    sx.globalCompositeOperation = 'source-over';
    var g = sx.createLinearGradient(0, 0, SW, SH);
    g.addColorStop(0, '#efe3cf'); g.addColorStop(0.35, '#e2cfa9'); g.addColorStop(0.55, '#f6eedf'); g.addColorStop(0.75, '#d9c094'); g.addColorStop(1, '#eadbbf');
    sx.fillStyle = g; sx.fillRect(0, 0, SW, SH);
    for (var i = 0; i < 260; i++) {
      sx.globalAlpha = rnd(0.15, 0.5); sx.fillStyle = Math.random() < 0.5 ? '#fffaf0' : '#c6a873';
      sx.beginPath(); sx.arc(rnd(0, SW), rnd(0, SH), rnd(0.4, 1.3), 0, 6.283); sx.fill();
    }
    sx.globalAlpha = 1; sx.strokeStyle = 'rgba(140,105,60,0.45)'; sx.lineWidth = 1;
    sx.beginPath(); sx.arc(SW / 2, 170, 52, 0, 6.283); sx.stroke();
    sx.beginPath(); sx.arc(SW / 2, 170, 46, 0, 6.283); sx.stroke();
    sx.fillStyle = '#6b4e34'; sx.textAlign = 'center'; sx.textBaseline = 'middle';
    sx.font = 'italic 600 34px "Cormorant Garamond", serif'; sx.fillText('S & Y', SW / 2, 171);
    sx.font = 'italic 500 22px "Cormorant Garamond", serif'; sx.fillText('Grattez pour découvrir', SW / 2, 262);
    sx.font = '400 11px Lato, sans-serif'; sx.fillText('UN SOUVENIR DES MARIÉS', SW / 2, 292);
  }
  paintFoil();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!scratched && strokes === 0) paintFoil(); });
  function pos(e) { var r = sc.getBoundingClientRect(); return [(e.clientX - r.left) * SW / r.width, (e.clientY - r.top) * SH / r.height]; }
  function scratchAt(a, b) {
    sx.globalCompositeOperation = 'destination-out';
    sx.lineCap = 'round'; sx.lineJoin = 'round'; sx.lineWidth = 46;
    sx.beginPath(); sx.moveTo(a[0], a[1]); sx.lineTo(b[0] + 0.01, b[1]); sx.stroke();
    sx.globalCompositeOperation = 'source-over';
    strokes++;
    if (strokes % 12 === 0) checkScratch();
  }
  function checkScratch() {
    if (scratched) return;
    var w = sc.width, h = sc.height, data = sx.getImageData(0, 0, w, h).data, clear = 0, n = 0;
    for (var y = 0; y < h; y += 12) for (var x = 0; x < w; x += 12) { n++; if (data[(y * w + x) * 4 + 3] < 40) clear++; }
    if (clear / n > 0.5) revealPhoto();
  }
  function revealPhoto() {
    if (scratched) return;
    scratched = true;
    sc.classList.add('done'); $('reveal-btn').hidden = true;
    var r = sc.getBoundingClientRect(), R = fx.getBoundingClientRect(), k = W / R.width;
    burst((r.left + r.width / 2 - R.left) * k, (r.top + r.height * 0.45 - R.top) * k, 26);
  }
  sc.addEventListener('pointerdown', function (e) { if (scratched) return; drag = pos(e); try { sc.setPointerCapture(e.pointerId); } catch (x) {} scratchAt(drag, drag); e.preventDefault(); });
  sc.addEventListener('pointermove', function (e) { if (!drag) return; var p = pos(e); scratchAt(drag, p); drag = p; });
  var up = function () { if (!drag) return; drag = null; checkScratch(); };
  sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', up);
  $('reveal-btn').addEventListener('click', revealPhoto);

  // ── Formulaire de réponse ──
  var form = $('rsvp');
  Array.prototype.forEach.call(form.querySelectorAll('input[name="presence"]'), function (r) {
    r.addEventListener('change', function () { $('yes-fields').hidden = r.value !== 'oui' || !r.checked; $('rsvp-err').hidden = true; });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('rsvp-name').value.trim(), att = form.querySelector('input[name="presence"]:checked');
    var err = !name ? 'Merci d’indiquer votre nom et prénom.' : !att ? 'Merci de nous dire si vous serez présent(e).' : '';
    if (err) { $('rsvp-err').textContent = err; $('rsvp-err').hidden = false; return; }
    $('rsvp-err').hidden = true;
    var yes = att.value === 'oui', count = $('rsvp-count').value;
    var data = { nom: name, presence: att.value, personnes: yes ? count : '0', regime: yes ? $('rsvp-diet').value : '', message: $('rsvp-msg').value };
    var done = function () {
      var first = name.split(/\s+/)[0];
      $('thanks-title').textContent = yes ? 'Merci, ' + first + ' !' : 'Merci, ' + first;
      $('thanks-text').textContent = yes
        ? 'Nous avons hâte de célébrer ce jour avec vous (' + count + (count === '1' ? ' personne' : ' personnes') + ').'
        : 'Vous nous manquerez. Merci d’avoir pris le temps de répondre.';
      form.hidden = true; $('thanks').hidden = false;
      if (yes) burst(W / 2, H * 0.55, 30);
    };
    if (!CFG.adresseReponses) { done(); return; }
    var btn = form.querySelector('.submit');
    btn.disabled = true; btn.textContent = 'Envoi…';
    var body = new FormData();
    Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
    fetch(CFG.adresseReponses, { method: 'POST', body: body, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
      .catch(function () {
        $('rsvp-err').textContent = 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.';
        $('rsvp-err').hidden = false;
      })
      .then(function () { btn.disabled = false; btn.textContent = 'Envoyer ma réponse'; });
  });
  $('edit-answer').addEventListener('click', function () { form.hidden = false; $('thanks').hidden = true; });
})();
