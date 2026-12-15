// Logique de l’invitation : rideau de velours, médaillons à gratter, confettis,
// musique, compte à rebours et réponse. Les textes et la date se règlent dans config.js.
// ── Invitation au rideau de velours ──────────────────────────────────
// 1. Un rideau de velours rouge ferme l'écran. Il frémit sous le doigt ; en le
//    touchant, les deux pans s'écartent et se nouent sur les côtés avec une
//    embrasse dorée. L'invitation apparaît.
// 2. Révélation : trois médaillons dorés à gratter (jour, mois, année). Quand
//    les trois sont grattés, une pluie de confettis bordeaux et la suite s'ouvre.
// 3. Compte à rebours, lieu (dessin de la villa), menu dans un cadre ruban,
//    dress code, cadeaux, transport, photo dans un cadre ciselé, réponse, merci.
// Réglages : dans config.js (musique, volume, IBAN).

// Infos du couple : dans config.js
var COUPLE = (window.INVITATION || {}).couple || {};
COUPLE.when = COUPLE.dateMariage ? new Date(COUPLE.dateMariage).getTime() : null;   // compte à rebours et agenda
var H = 844;
var SECS = ['hero', 'reveal', 'cd', 'menu', 'dress', 'gift', 'trans', 'photo', 'rsvp', 'end'];
var ADDRESS = [COUPLE.venue, COUPLE.address, COUPLE.city].filter(function (x) { return x && x.charAt(0) !== '['; }).join(', ');
var CHORDS = [[62, 66, 69, 73], [59, 62, 66, 69], [55, 59, 62, 66], [57, 61, 64, 67]];
var MELODY = [78, 81, 79, 76, 74, 78, 76, 73];
var STEP_T = 0.34;
// Rideau : 13 plis par pan, embrasse à 62 % de la hauteur
var NF = 10, YP = 520, ROW = 4;
var FOLDW = [1.3, 0.8, 1.1, 1.6, 0.9, 1.2, 0.7, 1.4, 1.0, 1.2];   // largeurs relatives des plis
var FOLDD = [2, 1, 2, 0, 1, 2, 1, 0, 2, 1];                       // profondeur : 0 doux, 2 profond
// Médaillons à gratter : trois disques de rayon 42 sur une toile de 390 × 120
var MED_R = 42, MED_X = [80, 195, 310], MED_Y = 60, MED_W = 390, MED_HH = 120;
var CONF = ['#5e1218', '#7a1c22', '#9b3b44', '#b9878b', '#d8b9a0'];

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function gdate(t) { return new Date(t).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; }
function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function impulse(ac, sec) {
  var len = Math.floor(ac.sampleRate * sec), buf = ac.createBuffer(2, len, ac.sampleRate);
  for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  return buf;
}

class Component extends DCLogic {
  st() { return this.state || {}; }
  opt(n, d) { var v = this.props[n]; return v === undefined || v === null ? d : v; }
  step() { var s = this.st().step; return s === undefined ? -1 : s; }   // -1 rideau fermé, 0 il s'ouvre, 4 ouvert

  attachScroller(el) {
    this.scroller = el;
    var self = this;
    if (el && !this.clock) { this.setState({ now: Date.now() }); this.clock = setInterval(function () { self.setState({ now: Date.now() }); }, 1000); }
  }
  componentWillUnmount() {
    if (this.clock) clearInterval(this.clock);
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.cRaf) cancelAnimationFrame(this.cRaf);
    if (this.sched) clearInterval(this.sched);
    (this.timers || []).forEach(clearTimeout);
    if (this.ac) { try { this.ac.close(); } catch (e) {} }
  }
  later(ms, fn) { this.timers = this.timers || []; this.timers.push(setTimeout(fn, ms)); }

  openCurtain() {
    if (this.step() !== -1) return;
    var self = this;
    this.startMusic();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.openT = performance.now() - (reduce ? 10000 : 0);
    this.loop();
    this.setState({ step: 0 });
    this.later(reduce ? 50 : 1900, function () { self.setState({ step: 4 }); self.markSeen(); });
  }
  replay() {
    (this.timers || []).forEach(clearTimeout); this.timers = [];
    if (this.scroller) this.scroller.scrollTop = 0;
    this.openT = null; this.done = [false, false, false];
    this.paintMedals();
    this.setState({ step: -1, seen: {}, revealed: false, medals: [false, false, false] });
    this.loop();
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

  // ── Rideau de velours (toile) ──
  attachCurtain(el) {
    if (el === this.cv) return;
    this.cv = el;
    if (!el) return;
    var d = this.cd = Math.min(window.devicePixelRatio || 1, 2.5), self = this;
    el.width = Math.round(390 * d); el.height = Math.round(H * d);
    this.cx = el.getContext('2d');
    if (!this.tile) this.makeVelvet();
    if (!this.folds) {   // largeurs de plis un peu irrégulières (graine fixe)
      this.folds = [];
      var acc = [0], s = 0;
      for (var k = 0; k < NF; k++) { s += FOLDW[k]; acc.push(s); }
      for (var j = 0; j <= NF; j++) this.folds.push(acc[j] / s);
    }
    this.poke = { x: -999, y: -999, a: 0 };
    var pos = function (e) { var r = el.getBoundingClientRect(), z = 390 / (r.width || 390); return [(e.clientX - r.left) * z, (e.clientY - r.top) * z]; };
    el.addEventListener('pointermove', function (e) { var p = pos(e); self.poke.x = p[0]; self.poke.y = p[1]; self.poke.a = 1; self.loop(); });
    el.addEventListener('pointerdown', function (e) { var p = pos(e); self.poke.x = p[0]; self.poke.y = p[1]; self.poke.a = 1.6; self.loop(); });
    el.addEventListener('pointerleave', function () { self.poke.a = 0; });
    this.loop();
  }
  makeVelvet() {
    // trois bandes de pli (douce, moyenne, profonde) : ombre – velours – reflet – velours – ombre
    var deep = [['#4a0a10', '#6a0f17', '#951c24', '#b22a31', '#a6232b', '#7c141c', '#57090f', '#4a0a10'],
                ['#360509', '#5c0c13', '#8e1a22', '#b02b32', '#9c1f27', '#6a0f17', '#40060b', '#360509'],
                ['#220205', '#4d080f', '#86161e', '#b5313a', '#931c24', '#560a11', '#2c0306', '#220205']];
    var at = [0, 0.14, 0.36, 0.52, 0.64, 0.8, 0.93, 1];
    this.tiles = deep.map(function (cols) {
      var t = document.createElement('canvas'); t.width = 128; t.height = 1;
      var c = t.getContext('2d'), g = c.createLinearGradient(0, 0, 128, 0);
      cols.forEach(function (col, i) { g.addColorStop(at[i], col); });
      c.fillStyle = g; c.fillRect(0, 0, 128, 1);
      return t;
    });
    this.tile = this.tiles[1];
    var mk = function (rev) {
      var t = document.createElement('canvas'); t.width = 32; t.height = 1;
      var c = t.getContext('2d'), g = c.createLinearGradient(rev ? 32 : 0, 0, rev ? 0 : 32, 0);
      g.addColorStop(0, 'rgba(40, 4, 8, 0.38)'); g.addColorStop(0.4, 'rgba(40, 4, 8, 0.14)'); g.addColorStop(1, 'rgba(40, 4, 8, 0)');
      c.fillStyle = g; c.fillRect(0, 0, 32, 1); return t;
    };
    this.shL = mk(false); this.shR = mk(true);
    // grain du velours
    var n = document.createElement('canvas'); n.width = n.height = 128;
    var nc = n.getContext('2d'), im = nc.createImageData(128, 128);
    for (var i = 0; i < im.data.length; i += 4) { var v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    nc.putImageData(im, 0, 0);
    this.grain = n;
  }
  gather(y) {   // largeur d'un pan noué, selon la hauteur
    if (y < YP) { var u = 1 - y / YP; return 40 + 76 * Math.pow(u, 1.4); }
    var v = (y - YP) / (H - YP); return 40 + 66 * Math.pow(v, 0.8);
  }
  edge(k, y, ts, now) {   // abscisse du bord de pli k (pan gauche), en coordonnées du rideau
    var f = this.folds[k], inner = k > 0 && k < NF, yn = y / H;
    var closed = f * 197 + (k === NF ? 4 : 0) + (inner ? Math.sin(yn * 3.6 + k * 1.7) * 2.4 : 0);
    var sway = inner ? Math.sin(now / 1400 + k * 0.9) * 2.2 * yn : 0;
    if (ts === null) {   // fermé : le velours respire et cède sous le doigt
      var pk = this.pkc, push = 0;
      if (pk && pk.a > 0.01 && inner) {
        var dx = closed - pk.x, dy = y - pk.y, dd = dx * dx + dy * dy * 0.25;
        push = pk.a * 16 * Math.exp(-dd / 3600) * (dx < 0 ? -1 : 1);
      }
      return closed + sway + push;
    }
    // ouverture : le haut part d'abord (tiré par la tringle), le bas traîne et balance
    var dl = 0.3 * (1 - f) + 0.6 * Math.pow(yn, 1.4), t = ts - dl, u = clamp(t / 2.2), e = ease(u);
    var mv = this.gather(y) * f - closed;
    var swing = t > 0 ? 0.1 * (0.2 + yn) * Math.sin(t * 4.2) * Math.exp(-t * 1.05) * Math.min(1, t * 1.5) : 0;
    var ripple = inner ? 7 * Math.sin(y / 46 - t * 8 + k) * 4 * e * (1 - e) * (0.3 + yn) : 0;
    return closed + mv * (e + swing) + ripple + sway * (1 - e);
  }
  drawCurtain(now) {
    var c = this.cx, d = this.cd;
    if (!c) return;
    var ts = this.openT ? (now - this.openT) / 1000 : null, p = ts === null ? 0 : clamp(ts / 3.2);
    // rideau plus grand que l'écran ; à l'ouverture la « caméra » recule doucement
    var S = 1.2 - 0.13 * ease(clamp((ts || 0) / 3.4)), oy = H * 0.42;
    var pk = this.poke;
    this.pkc = pk ? { x: 195 + (pk.x - 195) / S, y: oy + (pk.y - oy) / S, a: pk.a } : null;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
    c.setTransform(d * S, 0, 0, d * S, d * 195 * (1 - S), d * oy * (1 - S));
    var shA = clamp((ts || 0) / 0.8);
    var rows = Math.ceil(H / ROW), lines = [];
    for (var k = 0; k <= NF; k++) { var Lk = lines[k] = []; for (var r = 0; r <= rows; r++) Lk.push(this.edge(k, r * ROW, ts, now)); }
    var LE = lines[NF];
    if (shA > 0) {   // ombre portée des deux pans sur le fond
      c.save(); c.globalAlpha = shA; c.fillStyle = '#3a060b';
      c.shadowColor = 'rgba(40, 4, 8, 0.45)'; c.shadowBlur = 16 * S * d;
      for (var sd = 0; sd < 2; sd++) {
        c.shadowOffsetX = (sd ? -6 : 6) * S * d;
        c.beginPath(); c.moveTo(sd ? 390 : 0, 0);
        for (var q0 = 0; q0 <= rows; q0++) c.lineTo(sd ? 390 - LE[q0] : LE[q0], q0 * ROW);
        c.lineTo(sd ? 390 : 0, rows * ROW); c.closePath(); c.fill();
      }
      c.restore();
    }
    for (var r2 = 0; r2 < rows; r2++) {
      var y = r2 * ROW;
      for (var j = 0; j < NF; j++) {
        var x0 = lines[j][r2], x1 = lines[j + 1][r2], w = x1 - x0 + 0.7;
        var tl = this.tiles[FOLDD[j]], tr = this.tiles[FOLDD[(j + 4) % NF]];
        c.drawImage(tl, 0, 0, 128, 1, x0, y, w, ROW + 0.6);                  // pan gauche
        c.drawImage(tr, 0, 0, 128, 1, 390 - x1 - 0.7, y, w, ROW + 0.6);      // pan droit (miroir)
      }
    }
    // fils de lumière sur les crêtes des plis
    c.lineWidth = 0.6; c.strokeStyle = 'rgba(255, 220, 205, 0.13)';
    for (var m = 1; m < NF; m++) {
      var A = lines[m], B = lines[m + 1];
      for (var side = 0; side < 2; side++) {
        c.beginPath();
        for (var q = 0; q < A.length; q++) {
          var xx = A[q] + (B[q] - A[q]) * 0.56; if (side) xx = 390 - xx;
          if (q) c.lineTo(xx, q * ROW); else c.moveTo(xx, 0);
        }
        c.stroke();
      }
    }
    // lumière de scène et grain, seulement sur le tissu
    c.save(); c.globalCompositeOperation = 'source-atop';
    var lg = c.createRadialGradient(195, 300, 40, 195, 380, 560);
    lg.addColorStop(0, 'rgba(255, 120, 110, 0.16)'); lg.addColorStop(0.55, 'rgba(0, 0, 0, 0)'); lg.addColorStop(1, 'rgba(15, 0, 2, 0.45)');
    c.fillStyle = lg; c.fillRect(0, 0, 390, H);
    if (this.grain) { c.globalAlpha = 0.05; c.fillStyle = this.gpat || (this.gpat = c.createPattern(this.grain, 'repeat')); c.fillRect(0, 0, 390, H); }
    c.restore();
    // ombre en haut (tringle) et au centre quand c'est fermé
    var g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, 'rgba(20, 0, 3, 0.55)'); g.addColorStop(1, 'rgba(20, 0, 3, 0)');
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, 390, 90);
    var gg = c.createLinearGradient(0, H - 70, 0, H); gg.addColorStop(0, 'rgba(20, 0, 3, 0)'); gg.addColorStop(1, 'rgba(20, 0, 3, 0.35)');
    c.globalAlpha = 1 - ease(p); c.fillStyle = gg; c.fillRect(0, H - 70, 390, 70); c.restore();
    // embrasses dorées
    var ta = clamp(((ts || 0) - 2.0) / 0.9);
    if (ta > 0) { var tx = lines[NF][Math.round(YP / ROW)]; this.tieback(c, tx + 2, YP, 1, ta); this.tieback(c, 390 - tx - 2, YP, -1, ta); }
    return ts !== null && ts > 6 ? 1 : 0;
  }
  tieback(c, x, y, s, a) {
    c.save(); c.globalAlpha = a; c.translate(x, y);
    var g = c.createLinearGradient(-30 * s, -6, 6 * s, 6);
    g.addColorStop(0, '#8a6424'); g.addColorStop(0.5, '#f1d48a'); g.addColorStop(1, '#a07a30');
    c.strokeStyle = g; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-34 * s, -4); c.quadraticCurveTo(-14 * s, 8, 4 * s, -2); c.stroke();
    c.lineWidth = 1; c.strokeStyle = 'rgba(255, 240, 200, 0.7)';
    c.beginPath(); c.moveTo(-30 * s, -5); c.quadraticCurveTo(-14 * s, 6, 2 * s, -3); c.stroke();
    c.fillStyle = g; c.beginPath(); c.arc(6 * s, 2, 4.5, 0, 6.283); c.fill();   // nœud
    c.beginPath(); c.moveTo(3 * s, 5); c.lineTo(9 * s, 5); c.lineTo(11 * s, 26); c.lineTo(1 * s, 26); c.closePath(); c.fill();   // pompon
    c.strokeStyle = 'rgba(110, 76, 24, 0.6)'; c.lineWidth = 0.6;
    for (var i = 0; i < 5; i++) { c.beginPath(); c.moveTo((3 + i * 1.5) * s, 9); c.lineTo((2 + i * 2) * s, 26); c.stroke(); }
    c.restore();
  }
  loop() {
    if (this.cRaf || !this.cx) return;
    var self = this;
    var tick = function (now) {
      self.cRaf = null;
      var p = self.drawCurtain(now);
      if (self.poke) self.poke.a *= 0.94;
      var closed = !self.openT;
      // fermé : on continue (le velours ondule) ; ouvert : on s'arrête une fois noué
      if ((closed && !document.hidden) || (!closed && p < 1)) self.cRaf = requestAnimationFrame(tick);
    };
    this.cRaf = requestAnimationFrame(tick);
  }

  // ── Médaillons dorés à gratter ──
  attachMedals(el) {
    if (el === this.mc) return;
    this.mc = el;
    if (!el) return;
    var d = this.md = Math.min(window.devicePixelRatio || 1, 3), self = this;
    el.width = Math.round(MED_W * d); el.height = Math.round(MED_HH * d);
    this.mx = el.getContext('2d');
    this.done = (this.st().medals || [false, false, false]).slice();
    this.paintMedals();
    var pos = function (e) { var r = el.getBoundingClientRect(), z = MED_W / (r.width || MED_W); return [(e.clientX - r.left) * z, (e.clientY - r.top) * z]; };
    el.addEventListener('pointerdown', function (e) {
      if (self.st().revealed) return;
      self.drag = pos(e);
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      self.scratchAt(self.drag, self.drag); e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) { if (!self.drag) return; var p = pos(e); self.scratchAt(self.drag, p); self.drag = p; e.preventDefault(); });
    var up = function () { if (!self.drag) return; self.drag = null; self.checkMedals(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  paintMedals() {
    var c = this.mx, d = this.md;
    if (!c) return;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, MED_W, MED_HH);
    var done = this.done || [];
    for (var i = 0; i < 3; i++) {
      if (done[i]) continue;
      var x = MED_X[i], y = MED_Y, R = MED_R;
      c.save();
      c.shadowColor = 'rgba(120, 80, 30, 0.25)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
      c.fillStyle = '#d9b46a'; c.beginPath(); c.arc(x, y, R, 0, 6.283); c.fill();
      c.restore();
      c.save(); c.beginPath(); c.arc(x, y, R, 0, 6.283); c.clip();
      for (var a = 0; a < 120; a++) {   // or brossé : rayons fins
        var t0 = a / 120 * 6.2832, t1 = (a + 1.2) / 120 * 6.2832, l = 0.5 + 0.5 * Math.cos(t0 * 2 + 0.6);
        var cr = Math.round(196 + 52 * l), cg = Math.round(156 + 62 * l), cb = Math.round(80 + 70 * l);
        c.fillStyle = 'rgb(' + cr + ',' + cg + ',' + cb + ')';
        c.beginPath(); c.moveTo(x, y); c.arc(x, y, R + 1, t0, t1); c.closePath(); c.fill();
      }
      var hg = c.createRadialGradient(x - 12, y - 14, 2, x, y, R);
      hg.addColorStop(0, 'rgba(255, 250, 226, 0.55)'); hg.addColorStop(0.6, 'rgba(255, 240, 200, 0.08)'); hg.addColorStop(1, 'rgba(120, 80, 20, 0.25)');
      c.fillStyle = hg; c.fillRect(x - R, y - R, 2 * R, 2 * R);
      c.restore();
      c.strokeStyle = 'rgba(255, 255, 255, 0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, R - 1.5, 0, 6.283); c.stroke();
    }
  }
  scratchAt(a, b) {
    var c = this.mx;
    if (!c) return;
    c.save(); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 24;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + 0.01, b[1]); c.stroke(); c.restore();
    this.strokes = (this.strokes || 0) + 1;
    if (!this.st().scratching) this.setState({ scratching: true });
    if (this.strokes % 8 === 0) this.checkMedals();
  }
  checkMedals() {
    if (!this.mx || this.st().revealed) return;
    var w = this.mc.width, h = this.mc.height, k = w / MED_W, data;
    try { data = this.mx.getImageData(0, 0, w, h).data; } catch (e) { return; }
    var changed = false, done = this.done;
    for (var i = 0; i < 3; i++) {
      if (done[i]) continue;
      var clear = 0, n = 0;
      for (var y = -MED_R + 4; y < MED_R; y += 6) for (var x = -MED_R + 4; x < MED_R; x += 6) {
        if (x * x + y * y > (MED_R - 4) * (MED_R - 4)) continue;
        n++;
        if (data[(Math.round((MED_Y + y) * k) * w + Math.round((MED_X[i] + x) * k)) * 4 + 3] < 40) clear++;
      }
      if (n && clear / n > 0.5) { done[i] = true; changed = true; this.fadeMedal(i); }
    }
    if (changed) {
      this.setState({ medals: done.slice() });
      if (done[0] && done[1] && done[2]) this.revealDate();
    }
  }
  fadeMedal(i) {
    var self = this, n = 0, c = this.mx;
    var f = function () {
      c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.2;
      c.beginPath(); c.arc(MED_X[i], MED_Y, MED_R + 6, 0, 6.283); c.fill(); c.restore();
      if (++n < 18) requestAnimationFrame(f);
      else { c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(MED_X[i], MED_Y, MED_R + 8, 0, 6.283); c.fill(); c.restore(); }
    };
    requestAnimationFrame(f);
    this.chime(i);
  }
  revealAll() {
    if (this.st().revealed) return;
    this.done = [true, true, true];
    for (var i = 0; i < 3; i++) this.fadeMedal(i);
    this.setState({ medals: [true, true, true] });
    this.revealDate();
  }
  revealDate() {
    var self = this;
    this.setState({ revealed: true });
    this.confetti(160);
    this.later(200, function () { self.markSeen(); });
  }

  // ── Confettis bordeaux ──
  attachFx(el) {
    if (el === this.pc) return;
    this.pc = el;
    if (!el) return;
    this.pd = Math.min(window.devicePixelRatio || 1, 3);
    el.width = Math.round(390 * this.pd); el.height = Math.round(H * this.pd);
    this.px = el.getContext('2d');
    this.bits = [];
  }
  confetti(n) {
    if (!this.px) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    for (var i = 0; i < n; i++) {
      var round = Math.random() < 0.3;
      this.bits.push({ x: Math.random() * 390, y: -20 - Math.random() * 360, vx: (Math.random() - 0.5) * 60, vy: 120 + Math.random() * 160,
        w: round ? 5 : 4 + Math.random() * 6, h: round ? 5 : 8 + Math.random() * 10, round: round, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8,
        fl: Math.random() * 6.28, vf: 4 + Math.random() * 6, col: CONF[Math.floor(Math.random() * CONF.length)], life: 0, max: 4 + Math.random() * 2 });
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
      self.bits = self.bits.filter(function (p) {
        p.life += dt;
        p.vx += Math.sin(p.life * 3 + p.fl) * 30 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.fl += p.vf * dt;
        if (p.y > H + 30 || p.life > p.max) return false;
        var al = p.life > p.max - 0.6 ? (p.max - p.life) / 0.6 : 1;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.fl));
        c.globalAlpha = al; c.fillStyle = p.col;
        if (p.round) { c.beginPath(); c.arc(0, 0, p.w / 2, 0, 6.283); c.fill(); } else c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        c.restore();
        return true;
      });
      self.raf = self.bits.length ? requestAnimationFrame(tick) : null;
      if (!self.raf) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, self.pc.width, self.pc.height); }
    };
    this.raf = requestAnimationFrame(tick);
  }

  // ── Musique : boîte à musique (Web Audio) ──
  startMusic() {
    if (this.ac || !this.opt('music', true)) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ac = this.ac = new AC();
    this.master = ac.createGain(); this.master.gain.value = 0;
    var rev = ac.createConvolver(); rev.buffer = impulse(ac, 3);
    var wet = ac.createGain(); wet.gain.value = 0.5;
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
  chime(i) {
    if (!this.ac || this.st().muted) return;
    var t = this.ac.currentTime + 0.02, base = [81, 85, 88][i];
    this.tone(base, t, 1.4, 0.07, [[1, 1, 1], [2.76, 0.2, 0.4], [5.4, 0.06, 0.2]]);
    this.tone(base + 7, t + 0.09, 1.2, 0.05, [[1, 1, 1], [2.76, 0.2, 0.4]]);
  }
  toggleSound() {
    if (!this.ac) { this.startMusic(); return; }
    if (this.ac.state === 'suspended') this.ac.resume();
    var muted = !this.st().muted, g = this.master.gain, now = this.ac.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(muted ? 0 : this.opt('volume', 0.4), now + 0.6);
    this.setState({ muted: muted });
  }

  copyIban() {
    var txt = this.ibanTxt || '', self = this;
    var done = function (ok) { self.setState({ copyMsg: ok ? 'Coordonnées copiées.' : 'Copie impossible : sélectionnez le texte.' }); self.later(3000, function () { self.setState({ copyMsg: '' }); }); };
    try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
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
        setFx: function (el) { self.attachFx(el); },
        setCurtain: function (el) { self.attachCurtain(el); },
        setMedals: function (el) { self.attachMedals(el); },
        onScroll: function () { self.markSeen(); },
        openCurtain: function () { self.openCurtain(); },
        revealAll: function () { self.revealAll(); },
        replay: function () { self.replay(); },
        toggleSound: function () { self.toggleSound(); },
        copyIban: function () { self.copyIban(); },
        submit: function (e) { self.submit(e); },
        editAnswer: function () { self.setState({ rSent: false }); },
        setName: v('rName'), setMail: v('rMail'), setMsg: v('rMsg'),
        pickYes: function () { self.setState({ rAtt: 'oui', rErr: '' }); },
        pickNo: function () { self.setState({ rAtt: 'non', rErr: '' }); }
      };
    }
    var F = this._f, st = this.st(), step = this.step(), closed = step === -1, open = step >= 4;
    var seenRaw = st.seen || {}, seen = {}, seenY = {};
    SECS.forEach(function (k) { var s = !!seenRaw[k]; seen[k] = s ? 1 : 0; seenY[k] = s ? 0 : 24; });
    COUPLE.when = COUPLE.dateMariage ? new Date(COUPLE.dateMariage).getTime() : null;
    ADDRESS = [COUPLE.venue, COUPLE.address, COUPLE.city].filter(function (x) { return x && x.charAt(0) !== '['; }).join(', ');
    var hasDate = typeof COUPLE.when === 'number' && !isNaN(COUPLE.when);
    var left = hasDate ? Math.max(0, Math.floor((COUPLE.when - (st.now || Date.now())) / 1000)) : 0;
    var dd = Math.floor(left / 86400), hh = Math.floor(left % 86400 / 3600), mm = Math.floor(left % 3600 / 60), ss = left % 60;
    var yes = st.rAtt === 'oui', no = st.rAtt === 'non';
    var first = (st.rName || '').trim().split(/\s+/)[0] || '';
    var soundOn = !!this.ac && !st.muted, revealed = !!st.revealed, med = st.medals || [false, false, false];
    var iban = this.opt('iban', '') || '[IBAN]', holder = this.opt('holder', '') || COUPLE.n1 + ' & ' + COUPLE.n2;
    this.ibanTxt = 'Titulaire : ' + holder + '\nIBAN : ' + iban + '\nRéférence : Mariage ' + COUPLE.n1 + ' & ' + COUPLE.n2;
    var dash = hasDate ? null : '–';
    return {
      setScroller: F.setScroller, setFx: F.setFx, setCurtain: F.setCurtain, setMedals: F.setMedals, onScroll: F.onScroll,
      openCurtain: F.openCurtain, revealAll: F.revealAll, replay: F.replay, toggleSound: F.toggleSound, copyIban: F.copyIban,
      submit: F.submit, editAnswer: F.editAnswer, setName: F.setName, setMail: F.setMail, setMsg: F.setMsg, pickYes: F.pickYes, pickNo: F.pickNo,
      scrollY: open ? 'auto' : 'hidden',
      closed: closed, curPE: closed ? 'auto' : 'none', hintO: closed ? 1 : 0,
      heroO: closed ? 0 : 1, heroY: closed ? 14 : 0,
      seen: seen, seenY: seenY,
      // révélation
      medPE: revealed ? 'none' : 'auto', medHintO: revealed || st.scratching ? 0 : 1,
      m0O: med[0] ? 1 : 0.0, m1O: med[1] ? 1 : 0.0, m2O: med[2] ? 1 : 0.0,
      revealed: revealed, notRevealed: !revealed, marriedO: revealed ? 1 : 0, marriedY: revealed ? 0 : 10,
      gateO: !revealed && (st.scratching || seenRaw.reveal) ? 1 : 0,
      // compte à rebours
      cdD: dash || '' + dd, cdH: dash || pad(hh), cdM: dash || pad(mm), cdS: dash || pad(ss),
      cdLabel: hasDate ? 'Il reste ' + dd + ' jours, ' + hh + ' heures et ' + mm + ' minutes avant le mariage' : 'Compte à rebours : date à venir',
      c: { n1: COUPLE.n1, n2: COUPLE.n2, partnerOne: COUPLE.n1, partnerTwo: COUPLE.n2, names: COUPLE.n1 + ' & ' + COUPLE.n2, day: COUPLE.day, month: COUPLE.month, year: COUPLE.year,
           dateLong: COUPLE.dateLong, dateCaps: COUPLE.dateLong, hours: COUPLE.hours, venue: COUPLE.venue, address: COUPLE.address, city: COUPLE.city, cityLine: COUPLE.city, rsvpBy: COUPLE.rsvpBy },
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ADDRESS || COUPLE.venue),
      gcalUrl: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Mariage de ' + COUPLE.n1 + ' & ' + COUPLE.n2) +
        (hasDate ? '&dates=' + gdate(COUPLE.when) + '/' + gdate(COUPLE.when + 8 * 3600000) : '') + '&location=' + encodeURIComponent(ADDRESS),
      holder: holder, iban: iban, copyMsg: st.copyMsg || '',
      soundOn: soundOn, soundOff: !soundOn, soundLabel: soundOn ? 'Couper la musique' : 'Mettre la musique',
      showSound: !!this.opt('music', true),
      formOpen: !st.rSent, rSent: !!st.rSent,
      attYes: yes, attNo: no, yesB: yes ? '#7a1c22' : '#e6d8d4', noB: no ? '#7a1c22' : '#e6d8d4',
      yesBg: yes ? '#f6e9e7' : '#fffdfa', noBg: no ? '#f6e9e7' : '#fffdfa',
      rName: st.rName || '', rMail: st.rMail || '', rMsg: st.rMsg || '',
      hasErr: !!st.rErr, rErr: st.rErr || '',
      thanksTitle: 'Merci' + (first ? ', ' + first : '') + ' !',
      thanksText: yes ? 'Votre réponse est bien notée. Nous avons hâte de célébrer avec vous.' : no ? 'Vous nous manquerez. Merci d’avoir pris le temps de répondre.' : ''
    };
  }
}


window.Component = Component;

window.addEventListener('message', function (event) {
  if (!event.data || event.data.type !== 'unique-invite-live-update') return;
  var wedding = event.data.wedding || {};
  COUPLE.n1 = wedding.partner_one || '';
  COUPLE.n2 = wedding.partner_two || '';
  COUPLE.venue = wedding.venue_name || '';
  COUPLE.address = wedding.venue_address || '';
  COUPLE.city = wedding.venue_city || '';
  COUPLE.hours = wedding.ceremony_time || '';
  if (wedding.wedding_date) {
    var day = new Date(wedding.wedding_date + 'T12:00:00Z');
    if (!isNaN(day.getTime())) {
      COUPLE.day = String(day.getUTCDate());
      COUPLE.month = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' }).format(day).replace(/./, function (value) { return value.toUpperCase(); });
      COUPLE.year = String(day.getUTCFullYear());
      COUPLE.dateLong = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(day);
      COUPLE.dateMariage = wedding.wedding_date + 'T' + (wedding.ceremony_time || '15:30').replace(/h/, ':') + ':00+01:00';
    }
  } else {
    COUPLE.day = ''; COUPLE.month = ''; COUPLE.year = ''; COUPLE.dateLong = ''; COUPLE.dateMariage = '';
  }
  COUPLE.rsvpBy = wedding.rsvp_deadline ? new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(wedding.rsvp_deadline + 'T12:00:00Z')) : '';
  ADDRESS = [COUPLE.venue, COUPLE.address, COUPLE.city].filter(function (value) { return value; }).join(', ');
  if (window.MOTEUR && typeof window.MOTEUR.refresh === 'function') window.MOTEUR.refresh();
});
