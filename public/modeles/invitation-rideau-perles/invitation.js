// Logique de l’invitation (ouverture, pétales, musique, compte à rebours, réponse, photo à gratter).
// Les textes et la date se règlent dans config.js.
// ── Invitation au rideau de perles ────────────────────────────────────
// 1. Un rideau de perles ferme l'écran. On peut jouer avec du bout du doigt :
//    les fils s'écartent, se balancent et retombent. Le bouton « Ouvrir le
//    rideau » les range sur les côtés ; les prénoms apparaissent.
// 2. Compte à rebours, détails (photo du lieu dans le cadre), programme,
//    transport (la voiture arrive), cadeau, dress code, réponse (l'enveloppe
//    s'ouvre sur le formulaire), fin sur les roses.
// Réglages (onglet Tweaks) : music, volume.

// Infos du couple : dans config.js
var COUPLE = Object.assign({}, (window.INVITATION || {}).couple || {});
COUPLE.when = COUPLE.dateMariage ? new Date(COUPLE.dateMariage).getTime() : null;   // compte à rebours et agenda
var H = 844;
var SECS = ['cd', 'details', 'day', 'trans', 'gift', 'dress', 'rsvp', 'end'];
var ADDRESS = [COUPLE.venue, COUPLE.address, COUPLE.city].filter(function (x) { return x; }).join(', ');
var CHORDS = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]];
var MELODY = [76, 79, 77, 74, 72, 76, 74, 71];
var STEP_T = 0.32;
// Polaroid à gratter : taille de la photo et image de la rose au centre
var PW = 242, PH = 300;
var ROSE_SRC = '';
// Rideau de perles interactif : 64 fils de 28 segments ; les perles sont dessinées
// (perles nacrées, tubes dorés, cristaux, petites rocailles) dans les couleurs de la photo.
var NS = 64, SEG = 28, SL = 32, TEXSEG = 14, STRW = 8, NTYPES = 18;
// Caméra du jardin secret (scène de 1500 × 844 px) : du coucher de soleil vers l'arche
var CAM_END = 478;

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
  step() { var s = this.st().step; return s === undefined ? -1 : s; }   // -1 rideau fermé, 0 il s'ouvre, 4 ouverte

  attachScroller(el) {
    this.scroller = el;
    var self = this;
    if (el && !this.clock) { this.setState({ now: Date.now() }); this.clock = setInterval(function () { self.setState({ now: Date.now() }); }, 1000); }
  }
  componentWillUnmount() {
    if (this.clock) clearInterval(this.clock);
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.cRaf) cancelAnimationFrame(this.cRaf);
    if (this.fx) { try { this.fx.close(); } catch (e) {} }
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
    if (reduce) { this.gather = 1; this.gatherT = performance.now() - 5000; this.kick(); this.setState({ step: 4 }); this.later(50, function () { self.markSeen(); }); return; }
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(function () {}); } catch (e) {}
    this.setState({ step: 0 });                                            // le rideau s'ouvre
    this.openCurtain();
    this.later(2000, function () { self.setState({ step: 4 }); self.markSeen(); });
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


  // ── Rideau de perles : simulation des fils (Verlet) ──
  attachCurtain(el) {
    if (el === this.cv) return;
    if (!el) return;                       // détaché un instant : on garde l'état du rideau
    var self = this, again = el === this.cvEl;
    this.cv = el;
    if (again) { this.kick(); return; }
    this.cvEl = el;
    this.cd2 = Math.min(window.devicePixelRatio || 1, 2);
    el.width = Math.round(390 * this.cd2); el.height = Math.round(844 * this.cd2);
    this.cx = el.getContext('2d');
    this.tex = this.makeBeadAtlas();
    this.swags = this.makeSwags();
    if (!this.str) this.resetCurtain(); else this.kick();
    var pos = function (e) { return [e.offsetX * 390 / (el.offsetWidth || 390), e.offsetY * 844 / (el.offsetHeight || 844)]; };
    el.addEventListener('pointerdown', function (e) {
      var p = pos(e); self.ptr = { x: p[0], y: p[1], vx: 0, vy: 0, t: performance.now() };
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      self.fxInit(); self.kick(); e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (!self.ptr) return;
      var p = pos(e), now = performance.now(), dt = Math.max(8, now - self.ptr.t);
      self.ptr.vx = (p[0] - self.ptr.x) * 16 / dt; self.ptr.vy = (p[1] - self.ptr.y) * 16 / dt;
      self.ptr.x = p[0]; self.ptr.y = p[1]; self.ptr.t = now; self.kick();
    });
    var up = function () { self.ptr = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
  }
  resetCurtain() {
    this.str = [];
    for (var i = 0; i < NS; i++) {
      var ax = 3 + i * (384 / (NS - 1)), nodes = [];
      for (var j = 0; j <= SEG; j++) nodes.push({ x: ax, y: -6 + j * SL, px: ax, py: -6 + j * SL });
      this.str.push({ ax: ax, home: ax, nodes: nodes, tex: (i * 7 + (i % 3) * 5) % NTYPES, ph: Math.random() * 6.28 });
    }
    this.gather = 0; this.gatherT = null; this.quiet = 0;
    this.kick();
  }
  openCurtain() {
    this.gatherT = performance.now(); this.kick();
  }
  kick() {
    this.quiet = 0;
    if (this.cRaf || !this.cv || !this.cx) return;
    var self = this, t0 = performance.now();
    var loop = function (now) {
      self.stepCurtain();
      self.drawCurtain();
      self.cRaf = (self.quiet < 200) ? requestAnimationFrame(loop) : null;
    };
    this.cRaf = requestAnimationFrame(loop);
  }
  stepCurtain() {
    var now = performance.now();
    var G = 0.32, DAMP = 0.982, P = this.ptr, R = 30, hit = 0;
    if (this.gatherT) {
      var k = Math.min(1, (now - this.gatherT) / 1900);
      this.gather = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    }
    var open = this.gather > 0, energy = 0;
    for (var i = 0; i < NS; i++) {
      var s = this.str[i], left = i < NS / 2;
      var tx = left ? 2 + i * 0.62 : 388 - (NS - 1 - i) * 0.62;
      s.ax = s.home + (tx - s.home) * this.gather;
      var n = s.nodes, wind = 0.00025 * Math.sin(now / 1100 + s.ph) * (open ? 0.3 : 1);
      n[0].x = s.ax; n[0].y = -6;
      for (var j = 1; j <= SEG; j++) {
        var q = n[j], vx = (q.x - q.px) * DAMP, vy = (q.y - q.py) * DAMP;
        q.px = q.x; q.py = q.y;
        q.x += vx + wind * j; q.y += vy + G;
        if (open) q.x += (s.ax - q.x) * 0.004 * this.gather;     // les fils rangés restent près du bord
        energy += Math.abs(vx) + Math.abs(vy);
      }
      if (P) {
        for (var j2 = 1; j2 <= SEG; j2++) {
          var q2 = n[j2], dx = q2.x - P.x, dy = q2.y - P.y, d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            var d = Math.sqrt(d2) || 0.01, push = (R - d) / d;
            q2.x += dx * push * 0.9; q2.y += dy * push * 0.35;
            q2.px -= P.vx * 0.35; q2.py -= P.vy * 0.12;
            hit++;
          }
        }
      }
      for (var it = 0; it < 3; it++) {
        for (var j3 = 1; j3 <= SEG; j3++) {
          var a = n[j3 - 1], b = n[j3], ddx = b.x - a.x, ddy = b.y - a.y, dist = Math.sqrt(ddx * ddx + ddy * ddy) || 0.001;
          var diff = (dist - SL) / dist;
          if (j3 === 1) { b.x -= ddx * diff; b.y -= ddy * diff; }
          else { a.x += ddx * diff * 0.5; a.y += ddy * diff * 0.5; b.x -= ddx * diff * 0.5; b.y -= ddy * diff * 0.5; }
        }
      }
    }
    if (P && hit && Math.abs(P.vx) + Math.abs(P.vy) > 2.2) this.tinkle(hit);
    // repos : on arrête la boucle quand tout est calme (après l'ouverture ou sans toucher)
    // rideau fermé : il bouge toujours un peu ; ouvert et calme : on arrête la boucle
    var calm = open && this.gather >= 1 && !P && energy < NS * 0.6;
    this.quiet = calm ? this.quiet + 1 : 0;
  }
  drawCurtain() {
    var c = this.cx, d = this.cd2, tex = this.tex;
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
    var shade = 1 - this.gather;
    if (shade > 0) { c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = 'rgba(88, 74, 52, ' + (0.24 * shade) + ')'; c.fillRect(0, 0, 390, 844); }
    if (tex) {
      var cw = STRW * d, sh = SL * d;
      for (var i = 0; i < NS; i++) {
        var s = this.str[i], n = s.nodes, sx = s.tex * cw;
        for (var j = 0; j < SEG; j++) {
          var a = n[j], b = n[j + 1], dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
          if (a.y > 860 && b.y > 860) break;
          c.setTransform(d * dy / len, -d * dx / len, d * dx / len, d * dy / len, d * a.x, d * a.y);
          c.drawImage(tex, sx, (j % TEXSEG) * sh, cw, sh, -STRW / 2, 0, STRW, len + 0.4);
        }
      }
    }
    if (this.swags) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.swags, 0, 0); }
  }
  makeSwags() {
    // deux drapés de perles en haut, comme sur la photo
    var d = this.cd2, cv = document.createElement('canvas');
    cv.width = Math.round(390 * d); cv.height = Math.round(320 * d);
    var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    var cols = ['#efe5cf', '#d8c39a', '#e7dfd0', '#c9b083', '#f4ecdc', '#d9d2c3'];
    var bead = function (x, y, r, col) {
      var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, '#fffdf6'); g.addColorStop(0.45, col); g.addColorStop(1, 'rgba(110, 92, 60, 0.95)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
    };
    [[-6, 196], [194, 396]].forEach(function (sw, si) {
      for (var g = 22; g >= 0; g--) {
        var sag = 34 + g * 7.2, x0 = sw[0] + g * 1.2, x1 = sw[1] - g * 1.2, cx = (x0 + x1) / 2, cy = sag * 2 - 4;
        var steps = Math.ceil((x1 - x0 + sag * 1.6) / 3.6);
        for (var k = 0; k <= steps; k++) {
          var t = k / steps, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * -4 + 2 * (1 - t) * t * cy + t * t * -4;
          bead(x, y, g % 3 === 0 ? 2.3 : 1.8, cols[(g + k + si) % cols.length]);
        }
      }
    });
    [0, 195, 390].forEach(function (x) { for (var k = 0; k < 26; k++) bead(x + (Math.random() - 0.5) * 22, Math.random() * 14, 2.4, cols[k % cols.length]); });
    return cv;
  }
  fxInit() {
    if (this.fx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this.fx = new AC(); this.fxG = this.fx.createGain(); this.fxG.gain.value = 0.5; this.fxG.connect(this.fx.destination); } catch (e) { this.fx = null; }
  }
  tinkle(n) {
    var ac = this.fx, now = performance.now();
    if (!ac || now - (this.lastTk || 0) < 55) return;
    this.lastTk = now;
    var t = ac.currentTime, count = Math.min(3, 1 + (n > 20 ? 2 : n > 8 ? 1 : 0));
    for (var i = 0; i < count; i++) {
      var o = ac.createOscillator(), g = ac.createGain(), f = 2400 + Math.random() * 2600, st = t + i * 0.018 + Math.random() * 0.02;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, st); g.gain.linearRampToValueAtTime(0.025, st + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.12);
      o.connect(g); g.connect(this.fxG); o.start(st); o.stop(st + 0.15);
    }
  }


  makeBeadAtlas() {
    // Une bande verticale par type de fil : perles dessinées nettes, raccord invisible en boucle.
    var d = this.cd2, W = STRW, HT = TEXSEG * SL, cv = document.createElement('canvas');
    cv.width = Math.round(NTYPES * W * d); cv.height = Math.round(HT * d);
    var c = cv.getContext('2d');
    var PAL = { ivory: ['#fbf6ea', '#ece2cc', '#b9a47c'], champ: ['#fbf1d8', '#dcc59a', '#9c8152'], gold: ['#fff1c4', '#caa565', '#7d6233'],
                antique: ['#f3dfb1', '#a98a55', '#5f4a28'], silver: ['#ffffff', '#d4d0c6', '#8c887d'], pewter: ['#efede6', '#aaa598', '#6a675e'] };
    var rnd = (function () { var x = 12345; return function () { x = (x * 16807) % 2147483647; return x / 2147483647; }; })();
    var KINDS = [
      [['pearl', 'ivory'], ['seed', 'gold']], [['bugle', 'champ'], ['seed', 'silver']], [['pearl', 'champ'], ['pearl', 'ivory'], ['seed', 'antique']],
      [['crystal', 'silver'], ['seed', 'gold'], ['bugle', 'gold']], [['bugle', 'ivory'], ['bugle', 'champ']], [['pearl', 'ivory']],
      [['seed', 'gold'], ['seed', 'champ'], ['pearl', 'ivory']], [['bugle', 'pewter'], ['seed', 'silver'], ['crystal', 'silver']], [['pearl', 'champ'], ['bugle', 'gold']]
    ];
    var sizes = { pearl: function () { return 5.4 + rnd() * 0.8; }, seed: function () { return 2.9; }, bugle: function () { return 7.5 + rnd() * 2; }, crystal: function () { return 5.2; } };
    function bead(kind, col, cx, cy, hgt) {
      var p = PAL[col];
      if (kind === 'pearl' || kind === 'seed') {
        var r = hgt / 2;
        var g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.42, r * 0.08, cx, cy, r);
        g.addColorStop(0, p[0]); g.addColorStop(0.5, p[1]); g.addColorStop(1, p[2]);
        c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.fill();
        c.fillStyle = 'rgba(255, 255, 255, 0.85)'; c.beginPath(); c.arc(cx - r * 0.33, cy - r * 0.38, Math.max(0.35, r * 0.22) , 0, 6.2832); c.fill();
      } else if (kind === 'bugle') {
        var w = 3.2, x0 = cx - w / 2, y0 = cy - hgt / 2;
        var lg = c.createLinearGradient(x0, 0, x0 + w, 0);
        lg.addColorStop(0, p[2]); lg.addColorStop(0.32, p[0]); lg.addColorStop(0.55, p[1]); lg.addColorStop(1, p[2]);
        c.fillStyle = lg; c.beginPath();
        if (c.roundRect) c.roundRect(x0, y0, w, hgt, 1.2); else c.rect(x0, y0, w, hgt);
        c.fill();
      } else {
        var r2 = hgt / 2;
        c.beginPath(); c.moveTo(cx, cy - r2); c.lineTo(cx + r2 * 0.8, cy); c.lineTo(cx, cy + r2); c.lineTo(cx - r2 * 0.8, cy); c.closePath();
        var cg = c.createLinearGradient(cx - r2, cy - r2, cx + r2, cy + r2);
        cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.45, p[1]); cg.addColorStop(0.55, '#ffffff'); cg.addColorStop(1, p[2]);
        c.fillStyle = cg; c.fill();
        c.strokeStyle = 'rgba(255, 255, 255, 0.9)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(cx - r2 * 0.4, cy); c.lineTo(cx, cy - r2 * 0.5); c.stroke();
      }
    }
    for (var t = 0; t < NTYPES; t++) {
      var pat = KINDS[t % KINDS.length], list = [], y = 0, k = 0;
      while (y < HT) { var it = pat[k % pat.length], h = sizes[it[0]](); list.push([it[0], it[1], h]); y += h + 0.5; k++; }
      var scale = HT / y, ox = (t + 0.5) * W;
      c.setTransform(d, 0, 0, d, 0, 0);
      c.save(); c.beginPath(); c.rect(t * W, 0, W, HT); c.clip();
      c.strokeStyle = 'rgba(150, 130, 92, 0.55)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(ox, 0); c.lineTo(ox, HT); c.stroke();
      var yy = 0;
      for (var q = 0; q < list.length; q++) {
        var hh = list[q][2], cyy = (yy + hh / 2) * scale;
        for (var w2 = -1; w2 <= 1; w2++) bead(list[q][0], list[q][1], ox, cyy + w2 * HT, hh);
        yy += hh + 0.5;
      }
      c.restore();
    }
    return cv;
  }

  // ── Jardin secret : parallaxe au doigt et à l'inclinaison du téléphone ──
  attachScene(el) {
    if (!el || el === this.scene) return;
    this.scene = el;
    var self = this, sec = el.parentElement, tx = 0, ty = 0;
    var set = function (x, y) { el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)); };
    sec.addEventListener('pointermove', function (e) {
      if (self.step() < 0) return;
      var r = sec.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    });
    window.addEventListener('deviceorientation', function (e) {
      if (self.step() < 0 || e.gamma == null) return;
      set(Math.max(-1, Math.min(1, e.gamma / 25)), Math.max(-1, Math.min(1, (e.beta - 45) / 25)));
    });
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
    var self = this, done = function (ok) { self.setState({ copyMsg: ok ? 'Adresse copiée.' : ADDRESS }); self.later(3000, function () { self.setState({ copyMsg: '' }); }); };
    try { navigator.clipboard.writeText(ADDRESS).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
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
        openRsvp: function () { self.setState({ rsvpOpen: true }); },
        setCurtain: function (el) { self.attachCurtain(el); },
        setScene: function (el) { self.attachScene(el); },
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
    var hasDate = typeof COUPLE.when === 'number';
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
      // ouverture : le rideau de perles se range sur les côtés
      closed: closed, curPE: closed ? 'auto' : 'none', hintO: closed ? 1 : 0, setCurtain: F.setCurtain, setScene: F.setScene,
      camFar: closed ? 0 : -CAM_END * 0.88, camMid: closed ? 0 : -CAM_END, camNear: closed ? -20 : -CAM_END * 1.05 - 20, camZoom: closed ? 1 : 1.06,
      openRsvp: F.openRsvp,
      carX: seenRaw.trans ? 0 : 260,
      envH: st.rsvpOpen ? 0 : 330, envImgO: st.rsvpOpen ? 0 : 1, envImgY: st.rsvpOpen ? -24 : 0, envImgS: st.rsvpOpen ? 0.92 : 1,
      showForm: !!st.rsvpOpen, formO: st.rsvpOpen ? 1 : 0, formY: st.rsvpOpen ? 0 : 14,
      // couverture
      heroO: closed ? 0 : 1, heroB: closed ? 10 : 0, heroY: closed ? 12 : 0,
      seen: seen, seenY: seenY, seenR: seenR,
      cd: hasDate ? [{ v: '' + dd, l: 'jours' }, { v: pad(hh), l: 'heures' }, { v: pad(mm), l: 'min' }, { v: pad(ss), l: 'sec' }] : [{ v: '–', l: 'jours' }, { v: '–', l: 'heures' }, { v: '–', l: 'min' }, { v: '–', l: 'sec' }],
      cdLabel: hasDate ? 'Il reste ' + dd + ' jours, ' + hh + ' heures et ' + mm + ' minutes avant le mariage' : 'Compte à rebours : date à venir',
      cdDays: hasDate ? '' + dd : '–', cdDaysLabel: dd === 1 ? 'jour avant le grand jour' : 'jours avant le grand jour',
      cdRest: hasDate ? hh + ' h · ' + pad(mm) + ' min · ' + pad(ss) + ' s' : 'La date arrive bientôt',
      c: { names: COUPLE.n1 + ' & ' + COUPLE.n2, dateCaps: COUPLE.dateCaps, venue: COUPLE.venue, cityLine: COUPLE.city,
           hours: COUPLE.hours, rsvpBy: COUPLE.rsvpBy },
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ADDRESS),
      wazeUrl: 'https://waze.com/ul?q=' + encodeURIComponent(ADDRESS),
      gcalUrl: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Mariage de ' + COUPLE.n1 + ' & ' + COUPLE.n2) +
        (hasDate ? '&dates=' + gdate(COUPLE.when) + '/' + gdate(COUPLE.when + 6 * 3600000) : '') + '&location=' + encodeURIComponent(ADDRESS),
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

window.addEventListener("message", function (event) {
  if (!event.data || event.data.type !== "unique-invite-live-update") return;
  var wedding = event.data.wedding || {};
  COUPLE.n1 = wedding.partner_one || "";
  COUPLE.n2 = wedding.partner_two || "";
  COUPLE.venue = wedding.venue_name || "";
  COUPLE.address = wedding.venue_address || "";
  COUPLE.city = wedding.venue_city || "";
  COUPLE.hours = wedding.ceremony_time || "";
  COUPLE.rsvpBy = wedding.rsvp_deadline || "";
  ADDRESS = [COUPLE.venue, COUPLE.address, COUPLE.city].filter(function (value) { return value; }).join(", ");

  if (wedding.wedding_date) {
    var day = new Date(wedding.wedding_date + "T12:00:00Z");
    if (!Number.isNaN(day.getTime())) {
      COUPLE.dateCaps = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(day);
      var hour = /^([0-1]?\d|2[0-3])h?([0-5]\d)?/.exec(wedding.ceremony_time || "");
      var hourText = hour ? ((hour[1].length === 1 ? "0" : "") + hour[1] + ":" + (hour[2] || "00") + ":00+01:00") : "15:30:00+01:00";
      COUPLE.when = new Date(wedding.wedding_date + "T" + hourText).getTime();
    }
  } else {
    COUPLE.dateCaps = "";
    COUPLE.when = null;
  }

  if (window.MOTEUR) window.MOTEUR.refresh();
});
