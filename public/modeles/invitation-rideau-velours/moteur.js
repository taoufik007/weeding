// Petit moteur d'affichage : la logique (invitation.js) calcule des valeurs,
// ce fichier les applique à la page. À ne pas modifier.
//   data-bind="x"        -> texte de l'élément
//   data-if="x"          -> élément affiché seulement si x est vrai
//   data-attr-NOM="x"    -> attribut NOM (value, checked, aria-label, href…)
//   style « var(--x) »   -> valeurs d'animation (opacité, position…)
//   data-click / data-change / data-submit / data-scroll / data-ref -> actions
(function () {
  'use strict';
  var C = window.INVITATION || {};
  var comp = null, vals = {}, pending = false, started = false, extra = {};

  window.DCLogic = function () {
    this.props = { music: C.musique !== false, volume: C.volume == null ? 0.4 : C.volume, iban: (C.cadeau || {}).iban || '', holder: (C.cadeau || {}).titulaire || '' };
    this.state = {};
  };
  window.DCLogic.prototype.setState = function (o) {
    Object.assign(this.state, o);
    if (!pending) { pending = true; Promise.resolve().then(render); }
  };

  function flatten(o, p, out) {
    Object.keys(o).forEach(function (k) {
      var v = o[k], key = p ? p + '.' + k : k;
      if (v && typeof v === 'object' && !(v instanceof Element)) flatten(v, key, out);
      else out[key] = v;
    });
    return out;
  }
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  function render() {
    pending = false;
    if (!comp) return;
    vals = comp.renderVals();
    var flat = flatten(vals, '', {}), stage = document.getElementById('stage');
    Object.keys(extra).forEach(function (k) { flat[k] = extra[k]; });
    Object.keys(flat).forEach(function (k) {
      var v = flat[k];
      if (typeof v === 'function') return;
      stage.style.setProperty('--' + k.replace(/\./g, '-'), String(v));
    });
    all('[data-bind]').forEach(function (el) { var v = flat[el.getAttribute('data-bind')]; el.textContent = v == null ? '' : v; });
    all('[data-t],[data-bind],[data-invite-key]').forEach(function (el) {
      var customTexts = window.__UNIQUE_INVITE_CUSTOM_TEXTS || {};
      var key = el.getAttribute('data-t') || el.getAttribute('data-bind') || el.dataset.inviteKey || '';
      if (Object.prototype.hasOwnProperty.call(customTexts, key)) el.textContent = customTexts[key];
    });
    all('[data-if]').forEach(function (el) { el.hidden = !flat[el.getAttribute('data-if')]; });
    all('*').forEach(function (el) {
      for (var i = 0; i < el.attributes.length; i++) {
        var a = el.attributes[i];
        if (a.name.indexOf('data-attr-') !== 0) continue;
        var name = a.name.slice(10), v = flat[a.value];
        if (name === 'checked') el.checked = !!v;
        else if (name === 'value') { if (document.activeElement !== el && el.value !== (v || '')) el.value = v || ''; }
        else if (v != null) el.setAttribute(name, String(v));
      }
    });
    if (!started) wire();
  }

  function call(name) { return function (e) { var f = vals[name]; if (typeof f === 'function') f(e); }; }
  function wire() {
    started = true;
    all('[data-click]').forEach(function (el) { el.addEventListener('click', call(el.getAttribute('data-click'))); });
    all('[data-submit]').forEach(function (el) { el.addEventListener('submit', call(el.getAttribute('data-submit'))); });
    all('[data-scroll]').forEach(function (el) { el.addEventListener('scroll', call(el.getAttribute('data-scroll')), { passive: true }); });
    all('[data-change]').forEach(function (el) {
      var ev = el.type === 'radio' || el.type === 'checkbox' ? 'change' : 'input';
      el.addEventListener(ev, call(el.getAttribute('data-change')));
    });
    all('[data-ref]').forEach(function (el) { var f = vals[el.getAttribute('data-ref')]; if (typeof f === 'function') f(el); });
  }

  window.MOTEUR = {
    start: function (Klass, values) { extra = values || {}; comp = new Klass(); render(); return comp; },
    refresh: function () { render(); }
  };
})();
