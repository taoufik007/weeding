// Logique de l’invitation (ouverture, pétales, musique, compte à rebours, réponse, photo à gratter).
// Les textes et la date se règlent dans config.js.
// ── Invitation au sceau de cire et à l'arche ─────────────────────────
// 1. Enveloppe fermée par un sceau de cire. Au toucher : les veines d'or
//    s'illuminent, le sceau se fend en deux, une lumière jaillit, puis
//    l'invitation apparaît sur l'arche aux rideaux et lanternes.
// 2. Cartes : verset et familles, compte à rebours, programme, lieu,
//    tenue, réponse, photo des mariés à gratter (en arche).
// Réglages (onglet Tweaks) : music, volume, editPhoto (pour déposer la photo).

// Infos du couple : l'objet reste partagé avec le bridge pour les mises à jour live
var COUPLE = (window.INVITATION || {}).couple || {};
var H = 844;
var SECS = ['arch', 'cd', 'day', 'lieu', 'info', 'rsvp', 'photo', 'end'];
function addressForLinks() {
  return [COUPLE.venue, COUPLE.address, COUPLE.city].filter(function (v) { return !!v; }).join(', ');
}
var CHORDS = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]];
var MELODY = [76, 79, 77, 74, 72, 76, 74, 71];
var STEP_T = 0.32;
// Polaroid à gratter : taille de la photo et image de la rose au centre
var PW = 242, PH = 300;
var ROSE_SRC = 'images/medaillon-sceau.webp';

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function gdate(t) { return new Date(t).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; }
function impulse(ac, sec) {
  var len = Math.floor(ac.sampleRate * sec), buf = ac.createBuffer(2, len, ac.sampleRate);
  for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  return buf;
}

class Component extends DCLogic {
  st() { return this.state || {}; }
  opt(n, d) { var v = this.props[n]; return v === undefined || v === null ? d : v; }
  step() { var s = this.st().step; return s === undefined ? -1 : s; }   // -1 photo 1, 0 tremble, 1 craque (photo 2), 2 se fend, 3 lumière, 4 ouverte

  attachScroller(el) {
    this.scroller = el;
    var self = this;
    if (el && !this.clock) { this.setState({ now: Date.now() }); this.clock = setInterval(function () { self.setState({ now: Date.now() }); }, 1000); }
  }
  componentWillUnmount() {
    if (this.clock) clearInterval(this.clock);
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.sched) clearInterval(this.sched);
    (this.timers || []).forEach(clearTimeout);
    if (this.ac) { try { this.ac.close(); } catch (e) {} }
  }
  later(ms, fn) { this.timers = this.timers || []; this.timers.push(setTimeout(fn, ms)); }

  openEnvelope() {
    if (this.step() !== -1) return;
    var self = this;
    this.startMusic();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { this.setState({ step: 4 }); this.later(50, function () { self.markSeen(); }); return; }
    this.setState({ step: 0 });                                                          // photo 1 : le sceau tremble
    this.later(450, function () { self.setState({ step: 1 }); self.sparkle(193, 469, 70, 1.2); });   // il craque : photo 2
    this.later(1900, function () { self.setState({ step: 2 }); self.sparkle(193, 469, 120, 1.6); }); // les moitiés s'écartent
    this.later(3500, function () { self.setState({ step: 3 }); self.burst(193, 469, 70); });         // lumière
    this.later(4500, function () { self.setState({ step: 4 }); self.markSeen(); self.rain(10); self.sparkle(195, 300, 50, 3); });
  }
  replay() {
    (this.timers || []).forEach(clearTimeout); this.timers = [];
    if (this.scroller) this.scroller.scrollTop = 0;
    this.setState({ step: -1, seen: {} });
  }
  markSeen() {
    var el = this.scroller;
    if (!el || this.step() < 4) return;
    var seen = Object.assign({}, this.st().seen || {}), changed = false, list = el.querySelectorAll('[data-sec]');
    for (var i = 0; i < list.length; i++) {
      var k = list[i].getAttribute('data-sec');
      if (!seen[k] && list[i].offsetTop - el.scrollTop < H * 0.86) { seen[k] = 1; changed = true; }
    }
    if (changed) this.setState({ seen: seen });
  }

  // ── Pétales blancs (canvas) ──
  attachPetals(el) {
    if (el === this.pc) return;
    this.pc = el;
    if (!el) return;
    this.pd = Math.min(window.devicePixelRatio || 1, 3);
    el.width = Math.round(390 * this.pd); el.height = Math.round(844 * this.pd);
    this.px = el.getContext('2d');
    this.petals = [];
  }
  sparkle(x, y, n, sec) {
    if (!this.px) return;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, r = Math.random() * 90;
      this.petals.push({ spark: true, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.9, vx: (Math.random() - 0.5) * 24, vy: -18 - Math.random() * 40,
        life: -Math.random() * sec, max: 1.2 + Math.random() * 1.6, s: 1 + Math.random() * 2.4, ph: Math.random() * 6.28, rot: 0, vr: 0, fl: 0, vf: 0 });
    }
    this.run();
  }
  addPetal(p) {
    if (!this.px) return;
    p.rot = Math.random() * 6.28; p.vr = (Math.random() - 0.5) * 4; p.fl = Math.random() * 6.28; p.vf = 2 + Math.random() * 4;
    p.s = 6 + Math.random() * 9; p.life = 0; p.tone = Math.random();
    this.petals.push(p);
  }
  burst(x, y, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 420;
      this.addPetal({ x: x + (Math.random() - 0.5) * 120, y: y + (Math.random() - 0.5) * 60, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 - 120, max: 2.6 + Math.random() * 2.2 });
    }
    this.run();
  }
  rain(n) {
    for (var i = 0; i < n; i++) {
      this.addPetal({ x: Math.random() * 390, y: -20 - Math.random() * 500, vx: (Math.random() - 0.5) * 30, vy: 40 + Math.random() * 40, max: 9 + Math.random() * 4 });
    }
    this.run();
  }
  run() {
    if (!this.px || this.raf) return;
    var self = this, last = performance.now();
    var tick = function (now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var c = self.px, d = self.pd;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, self.pc.width, self.pc.height);
      c.setTransform(d, 0, 0, d, 0, 0);
      self.petals = self.petals.filter(function (p) {
        p.life += dt;
        if (p.spark) {
          if (p.life < 0) return true;
          p.x += p.vx * dt; p.y += p.vy * dt;
          var ts = p.life / p.max; if (ts >= 1) return false;
          c.save(); c.globalCompositeOperation = 'lighter';
          c.globalAlpha = Math.max(0, Math.sin(Math.PI * ts) * (0.6 + 0.4 * Math.sin(p.ph + p.life * 10)));
          var gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 3);
          gr.addColorStop(0, 'rgba(255, 244, 205, 1)'); gr.addColorStop(1, 'rgba(255, 214, 140, 0)');
          c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, p.s * 3, 0, 6.2832); c.fill(); c.restore();
          return true;
        }
        var drag = Math.pow(0.25, dt);
        p.vx *= drag; p.vy = p.vy * drag + 90 * dt;
        p.vx += Math.sin(p.life * 2 + p.fl) * 18 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.fl += p.vf * dt;
        var t = p.life / p.max;
        if (t >= 1 || p.y > 880) return false;
        var al = Math.min(1, p.life * 4) * (t > 0.75 ? (1 - t) / 0.25 : 1);
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(Math.cos(p.fl) * 0.85 + 0.15 * (Math.cos(p.fl) < 0 ? -1 : 1), 1);
        c.globalAlpha = al;
        var s = p.s, g = c.createLinearGradient(0, -s, 0, s);
        g.addColorStop(0, '#fffaf6'); g.addColorStop(1, p.tone < 0.5 ? '#f1ddd6' : '#f5e8dc');
        c.fillStyle = g; c.shadowColor = 'rgba(110, 84, 40, 0.16)'; c.shadowBlur = 4; c.shadowOffsetY = 2;
        c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.8, -s * 0.85, 0, -s * 0.62);
        c.bezierCurveTo(s * 0.8, -s * 0.85, s * 0.95, s * 0.35, 0, s); c.fill();
        c.restore();
        return true;
      });
      self.raf = self.petals.length ? requestAnimationFrame(tick) : null;
      if (!self.raf) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, self.pc.width, self.pc.height); }
    };
    this.raf = requestAnimationFrame(tick);
  }

  // ── Musique : boîte à musique douce (Web Audio) ──
  startMusic() {
    if (this.ac || !this.opt('music', true)) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ac = this.ac = new AC();
    this.master = ac.createGain(); this.master.gain.value = 0;
    var rev = ac.createConvolver(); rev.buffer = impulse(ac, 3);
    var wet = ac.createGain(); wet.gain.value = 0.55;
    var dry = ac.createGain(); dry.gain.value = 0.7;
    this.bus = ac.createGain();
    this.bus.connect(dry); this.bus.connect(rev); rev.connect(wet);
    dry.connect(this.master); wet.connect(this.master); this.master.connect(ac.destination);
    this.master.gain.linearRampToValueAtTime(this.opt('volume', 0.4), ac.currentTime + 3);
    this.nextT = ac.currentTime + 0.2; this.beat = 0;
    var self = this;
    this.sched = setInterval(function () { self.schedule(); }, 100);
    this.schedule();
    this.setState({ muted: false });
  }
  tone(m, t, dur, vol, partials) {
    var ac = this.ac, fr = 440 * Math.pow(2, (m - 69) / 12), bus = this.bus;
    partials.forEach(function (pt) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = fr * pt[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * pt[1], t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * pt[2]);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.1);
    });
  }
  schedule() {
    var ac = this.ac, BOX = [[1, 1, 1], [2, 0.2, 0.5], [3.01, 0.05, 0.3]];
    while (this.nextT < ac.currentTime + 0.45) {
      var b = this.beat, bar = Math.floor(b / 4), s = b % 4, ch = CHORDS[bar % 4], t = this.nextT;
      if (s === 0) {
        this.tone(ch[0] - 12, t, 2.6, 0.08, [[1, 1, 1], [2, 0.15, 0.6]]);
        if (Math.floor(bar / 4) % 2 === 1) this.tone(MELODY[bar % 8], t, 2.4, 0.05, [[1, 1, 1], [2.76, 0.16, 0.4]]);
      }
      this.tone(ch[[1, 2, 3, 2][s]] + 12, t, 1.6, 0.05, BOX);
      this.nextT += STEP_T; this.beat++;
    }
  }
  toggleSound() {
    if (!this.ac) { this.startMusic(); return; }
    if (this.ac.state === 'suspended') this.ac.resume();
    var muted = !this.st().muted, g = this.master.gain, now = this.ac.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(muted ? 0 : this.opt('volume', 0.4), now + 0.6);
    this.setState({ muted: muted });
  }


  // ── Polaroid à gratter ──
  attachScratch(el) {
    if (el === this.sc) return;
    this.sc = el;
    if (!el) return;
    var d = Math.min(window.devicePixelRatio || 1, 3), self = this;
    el.width = Math.round(PW * d); el.height = Math.round(PH * d);
    this.scx = el.getContext('2d'); this.scx.setTransform(d, 0, 0, d, 0, 0);
    this.paintCover();
    this.rimg = new Image();
    this.rimg.onload = function () { self.paintCover(); };
    this.rimg.src = ROSE_SRC;
    try { document.fonts.ready.then(function () { self.paintCover(); }); } catch (x) {}
    var pos = function (e) { return [e.offsetX * PW / (el.offsetWidth || PW), e.offsetY * PH / (el.offsetHeight || PH)]; };
    el.addEventListener('pointerdown', function (e) {
      if (self.st().scratched || self.opt('editPhoto', false)) return;
      self.drag = pos(e); self.scratched = true;
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      self.scratchAt(self.drag, self.drag); e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) { if (!self.drag) return; var p = pos(e); self.scratchAt(self.drag, p); self.drag = p; });
    var up = function () { if (!self.drag) return; self.drag = null; self.checkScratch(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  paintCover() {
    var c = this.scx;
    if (!c || this.scratched) return;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, PW, PH);
    var g = c.createLinearGradient(0, 0, PW, PH);
    g.addColorStop(0, '#f6ecd8'); g.addColorStop(0.5, '#ead9b8'); g.addColorStop(1, '#f3e6cc');
    c.fillStyle = g; c.fillRect(0, 0, PW, PH);
    var sh = c.createLinearGradient(0, 0, PW, PH * 0.6);
    sh.addColorStop(0.35, 'rgba(255, 255, 255, 0)'); sh.addColorStop(0.5, 'rgba(255, 252, 240, 0.55)'); sh.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
    c.fillStyle = sh; c.fillRect(0, 0, PW, PH);
    for (var i = 0; i < 60; i++) {   // paillettes fixes (graine stable)
      var x = (i * 97.3) % PW, y = (i * 53.7 + (i % 7) * 31) % PH, r = 0.6 + (i % 5) * 0.35;
      c.fillStyle = 'rgba(255, 246, 214, ' + (0.35 + (i % 4) * 0.15) + ')';
      c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
    }
    var arch = function (m) {   // cadre en arche, comme la photo
      var r = PW / 2 - m;
      c.beginPath(); c.moveTo(m, PH - m); c.lineTo(m, r + m); c.arc(PW / 2, r + m, r, Math.PI, 0); c.lineTo(PW - m, PH - m); c.closePath(); c.stroke();
    };
    c.lineWidth = 1; c.strokeStyle = 'rgba(176, 148, 96, 0.7)'; arch(10.5);
    c.strokeStyle = 'rgba(176, 148, 96, 0.35)'; arch(14.5);
    if (this.rimg && this.rimg.complete && this.rimg.naturalWidth) {
      c.save(); c.beginPath(); c.arc(PW / 2, 130, 44, 0, 6.2832); c.clip();
      c.drawImage(this.rimg, PW / 2 - 44, 86, 88, 88); c.restore();
      c.strokeStyle = 'rgba(176, 148, 96, 0.8)'; c.beginPath(); c.arc(PW / 2, 130, 48, 0, 6.2832); c.stroke();
    }
    c.fillStyle = '#6a5a3c'; c.textAlign = 'center';
    c.font = 'italic 500 24px "Cormorant Garamond", serif'; c.fillText('Grattez ici', PW / 2, 210);
    c.font = '500 9px "Jost", sans-serif';
    c.fillText('P O U R   D É C O U V R I R   L E S   M A R I É S', PW / 2, 232);
    this.coverEdit = !!this.opt('editPhoto', false);
    if (this.coverEdit || this.st().scratched) c.clearRect(0, 0, PW, PH);
  }
  scratchAt(a, b) {
    var c = this.scx;
    if (!c) return;
    c.save(); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 42;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + 0.01, b[1]); c.stroke(); c.restore();
    this.strokes = (this.strokes || 0) + 1;
    if (this.strokes % 10 === 0) this.checkScratch();
  }
  checkScratch() {
    if (this.st().scratched || !this.sc || !this.scratched) return;
    var w = this.sc.width, h = this.sc.height, k = w / PW, clear = 0, n = 0, data;
    // Page ouverte en local (double-clic) : le navigateur interdit de lire le dessin ;
    // on dévoile alors la photo après un bon nombre de coups de doigt.
    try { data = this.scx.getImageData(0, 0, w, h).data; } catch (err) { if ((this.strokes || 0) >= 40) this.revealPhoto(); return; }
    for (var y = 6; y < PH; y += 8) for (var x = 6; x < PW; x += 8) {
      n++; if (data[(Math.round(y * k) * w + Math.round(x * k)) * 4 + 3] < 40) clear++;
    }
    if (n && clear / n > 0.5) this.revealPhoto();
  }
  revealPhoto() {
    if (this.st().scratched) return;
    this.scratched = true;
    this.setState({ scratched: true });
    var self = this, i = 0;
    var fade = function () {
      if (!self.scx) return;
      self.scx.save(); self.scx.globalCompositeOperation = 'destination-out'; self.scx.globalAlpha = 0.16; self.scx.fillRect(0, 0, PW, PH); self.scx.restore();
      if (++i < 24) requestAnimationFrame(fade); else self.scx.clearRect(0, 0, PW, PH);
    };
    requestAnimationFrame(fade);
    if (this.sc && this.pc) {
      var r = this.sc.getBoundingClientRect(), R = this.pc.getBoundingClientRect(), z = 390 / (R.width || 390);
      this.sparkle((r.left + r.width / 2 - R.left) * z, (r.top + r.height / 2 - R.top) * z, 60, 0.8);
    }
  }

  copyAddress() {
    var ADDRESS_NOW = addressForLinks();
    var self = this, done = function (ok) { self.setState({ copyMsg: ok ? 'Adresse copiée.' : ADDRESS_NOW }); self.later(3000, function () { self.setState({ copyMsg: '' }); }); };
    try { navigator.clipboard.writeText(ADDRESS_NOW).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  }

  submit(e) {
    if (e && e.preventDefault) e.preventDefault();
    var s = this.st();
    if (!(s.rName || '').trim()) { this.setState({ rErr: 'Merci d’indiquer votre nom.' }); return; }
    if (!s.rAtt) { this.setState({ rErr: 'Merci de nous dire si vous serez présent(e).' }); return; }
    this.setState({ rErr: '', rSent: true });
  }

  renderVals() {
    var self = this;
    if (!this._f) {
      var v = function (k) { return function (e) { var o = {}; o[k] = e.target.value; o.rErr = ''; self.setState(o); }; };
      this._f = {
        setScroller: function (el) { self.attachScroller(el); },
        setPetals: function (el) { self.attachPetals(el); },
        onScroll: function () { self.markSeen(); },
        openEnvelope: function () { self.openEnvelope(); },
        replay: function () { self.replay(); },
        toggleSound: function () { self.toggleSound(); },
        copyAddr: function () { self.copyAddress(); },
        setScratch: function (el) { self.attachScratch(el); },
        revealPhoto: function () { self.revealPhoto(); },
        submit: function (e) { self.submit(e); },
        editAnswer: function () { self.setState({ rSent: false }); },
        setName: v('rName'), setMsg: v('rMsg'),
        pickYes: function () { self.setState({ rAtt: 'oui', rErr: '' }); },
        pickNo: function () { self.setState({ rAtt: 'non', rErr: '' }); },
        plus: function () { self.setState({ people: Math.min(10, (self.st().people || 1) + 1) }); },
        minus: function () { self.setState({ people: Math.max(1, (self.st().people || 1) - 1) }); }
      };
    }
    var F = this._f, st = this.st(), step = this.step(), closed = step === -1, open = step >= 4;
    var seenRaw = st.seen || {}, seen = {}, seenY = {}, seenR = {};
    SECS.forEach(function (k) { var s = !!seenRaw[k]; seen[k] = s ? 1 : 0; seenY[k] = s ? 0 : 26; seenR[k] = s ? 0 : 14; });
    COUPLE.when = COUPLE.dateMariage ? new Date(COUPLE.dateMariage).getTime() : null;
    var ADDRESS_NOW = addressForLinks();
    var hasDate = typeof COUPLE.when === 'number' && !isNaN(COUPLE.when);
    var left = hasDate ? Math.max(0, Math.floor((COUPLE.when - (st.now || Date.now())) / 1000)) : 0;
    var dd = Math.floor(left / 86400), hh = Math.floor(left % 86400 / 3600), mm = Math.floor(left % 3600 / 60), ss = left % 60;
    var yes = st.rAtt === 'oui', no = st.rAtt === 'non', people = st.people || 1;
    var first = (st.rName || '').trim().split(/\s+/)[0] || '';
    var soundOn = !!this.ac && !st.muted;
    var editPhoto = !!this.opt('editPhoto', false);
    if (this.scx && this.coverEdit !== editPhoto && !st.scratched) { this.scratched = false; setTimeout(function () { self.paintCover(); }, 0); }
    return {
      setScroller: F.setScroller, setPetals: F.setPetals, onScroll: F.onScroll, openEnvelope: F.openEnvelope, replay: F.replay,
      toggleSound: F.toggleSound, copyAddr: F.copyAddr, setScratch: F.setScratch, revealPhoto: F.revealPhoto, submit: F.submit, editAnswer: F.editAnswer, setName: F.setName, setMsg: F.setMsg,
      pickYes: F.pickYes, pickNo: F.pickNo, plus: F.plus, minus: F.minus,
      scrollY: open ? 'auto' : 'hidden',
      // ouverture : photo 1 -> le sceau craque (photo 2) -> il se fend -> lumière
      envPE: closed ? 'auto' : 'none', envO: open ? 0 : 1, hintO: closed ? 1 : 0,
      closedO: closed ? 1 : 0, shakeA: step === 0 ? 'shake 420ms ease-in-out' : 'none',
      photo1O: step >= 1 ? 0 : 1, envS: step >= 2 ? 1.12 : 1,
      halvesO: step >= 2 ? 0 : 1, hDelay: step >= 2 ? 500 : 0,
      lX: step >= 2 ? -70 : 0, lY: step >= 2 ? 60 : 0, lR: step >= 2 ? -18 : 0,
      rX: step >= 2 ? 76 : 0, rY: step >= 2 ? 72 : 0, rR: step >= 2 ? 16 : 0,
      lightO: step === 1 ? 0.7 : step >= 2 ? 1 : 0, lightS: step >= 3 ? 3.2 : step >= 2 ? 1.6 : step === 1 ? 0.9 : 0.4, lightMs: step === 1 ? 250 : 1200,
      bloomO: step === 3 ? 1 : 0,
      // couverture
      heroO: open ? 1 : 0, heroB: open ? 0 : 10, heroY: open ? 0 : 12,
      seen: seen, seenY: seenY, seenR: seenR,
      cd: hasDate ? [{ v: '' + dd, l: 'jours' }, { v: pad(hh), l: 'heures' }, { v: pad(mm), l: 'min' }, { v: pad(ss), l: 'sec' }] : [{ v: '–', l: 'jours' }, { v: '–', l: 'heures' }, { v: '–', l: 'min' }, { v: '–', l: 'sec' }],
      cdLabel: hasDate ? 'Il reste ' + dd + ' jours, ' + hh + ' heures et ' + mm + ' minutes avant le mariage' : 'Compte à rebours : date à venir',
      c: { n1: COUPLE.n1, n2: COUPLE.n2, partnerOne: COUPLE.n1, partnerTwo: COUPLE.n2, names: COUPLE.n1 + ' & ' + COUPLE.n2, ar: COUPLE.ar, day: COUPLE.day, date: COUPLE.date, dateCaps: COUPLE.date, time: COUPLE.time, hours: COUPLE.time,
           city: COUPLE.city, cityLine: COUPLE.city, venue: COUPLE.venue, address: COUPLE.address, rsvpBy: COUPLE.rsvpBy },
      hasAr: !!COUPLE.ar,
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ADDRESS_NOW),
      wazeUrl: 'https://waze.com/ul?q=' + encodeURIComponent(ADDRESS_NOW),
      gcalUrl: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Mariage de ' + COUPLE.n1 + ' & ' + COUPLE.n2) +
        (hasDate ? '&dates=' + gdate(COUPLE.when) + '/' + gdate(COUPLE.when + 6 * 3600000) : '') + '&location=' + encodeURIComponent(ADDRESS_NOW),
      copyMsg: st.copyMsg || '',
      scratchPE: editPhoto || st.scratched ? 'none' : 'auto',
      scratchHint: st.scratched ? 'Avec tout notre amour' : 'Grattez l’arche du bout du doigt',
      showRevealBtn: !st.scratched && !editPhoto,
      soundOn: soundOn, soundOff: !soundOn, soundLabel: soundOn ? 'Couper la musique' : 'Mettre la musique',
      showSound: !closed && !!this.opt('music', true),
      formOpen: !st.rSent, rSent: !!st.rSent,
      attYes: yes, attNo: no, showYes: !no, yesB: yes ? '#6d1f2b' : '#ddd0b4', noB: no ? '#6d1f2b' : '#ddd0b4',
      people: '' + people, minusO: people > 1 ? 1 : 0.35,
      rName: st.rName || '', rMsg: st.rMsg || '',
      hasErr: !!st.rErr, rErr: st.rErr || '',
      thanksTitle: 'Votre réponse a bien été enregistrée. Merci' + (first ? ', ' + first : '') + ' !',
      thanksText: yes ? 'Nous avons hâte de célébrer avec vous (' + people + (people > 1 ? ' personnes' : ' personne') + ').' : 'Vous nous manquerez. Merci d’avoir pris le temps de répondre.'
    };
  }
}

window.Component = Component;
