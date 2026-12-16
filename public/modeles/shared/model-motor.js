(function () {
  'use strict';
  var C = window.INVITATION || {};
  var comp = null, vals = {}, pending = false, started = false, extra = {};

  window.DCLogic = function () {
    this.props = { music: C.musique !== false, volume: C.volume == null ? 0.4 : C.volume, editPhoto: false };
    this.state = {};
  };
  window.DCLogic.prototype.opt = function (name, fallback) {
    if (C[name] !== undefined && C[name] !== null) return C[name];
    if (C.cadeau && C.cadeau[name] !== undefined) return C.cadeau[name];
    if (C.transport && C.transport[name] !== undefined) return C.transport[name];
    if (C.dressCode && C.dressCode[name] !== undefined) return C.dressCode[name];
    if (this.props[name] !== undefined && this.props[name] !== null) return this.props[name];
    return fallback;
  };

  window.DCLogic.prototype.setState = function (value) {
    Object.assign(this.state, value);
    if (!pending) { pending = true; Promise.resolve().then(render); }
  };

  function flatten(value, prefix, output) {
    Object.keys(value).forEach(function (key) {
      var item = value[key], fullKey = prefix ? prefix + '.' + key : key;
      if (item && typeof item === 'object' && !(item instanceof Element)) flatten(item, fullKey, output);
      else output[fullKey] = item;
    });
    return output;
  }

  function all(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  function applyCustomTexts() {
    var customTexts = window.__UNIQUE_INVITE_CUSTOM_TEXTS || {};
    all('[data-t],[data-bind],[data-invite-key]').forEach(function (element) {
      var key = element.getAttribute('data-t') || element.getAttribute('data-bind') || element.dataset.inviteKey || '';
      if (Object.prototype.hasOwnProperty.call(customTexts, key)) element.textContent = customTexts[key];
    });
  }

  function render() {
    pending = false;
    if (!comp) return;
    vals = comp.renderVals();
    var flat = flatten(vals, '', {}), stage = document.getElementById('stage');
    Object.keys(extra).forEach(function (key) { flat[key] = extra[key]; });
    Object.keys(flat).forEach(function (key) {
      var value = flat[key];
      if (typeof value === 'function') return;
      if (stage) stage.style.setProperty('--' + key.replace(/\./g, '-'), String(value));
    });
    all('[data-bind]').forEach(function (element) {
      var value = flat[element.getAttribute('data-bind')];
      element.textContent = value == null ? '' : value;
    });
    all('[data-if]').forEach(function (element) {
      element.hidden = !flat[element.getAttribute('data-if')];
    });
    all('*').forEach(function (element) {
      for (var i = 0; i < element.attributes.length; i++) {
        var attribute = element.attributes[i];
        if (attribute.name.indexOf('data-attr-') !== 0) continue;
        var name = attribute.name.slice(10), value = flat[attribute.value];
        if (name === 'checked') element.checked = !!value;
        else if (name === 'value') {
          if (document.activeElement !== element && element.value !== (value || '')) element.value = value || '';
        } else if (value != null) element.setAttribute(name, String(value));
      }
    });
    applyCustomTexts();
    if (!started) wire();
  }

  function call(name) {
    return function (event) {
      var action = vals[name];
      if (typeof action === 'function') action(event);
    };
  }

  function wire() {
    started = true;
    all('[data-click]').forEach(function (element) { element.addEventListener('click', call(element.getAttribute('data-click'))); });
    all('[data-submit]').forEach(function (element) { element.addEventListener('submit', call(element.getAttribute('data-submit'))); });
    all('[data-scroll]').forEach(function (element) { element.addEventListener('scroll', call(element.getAttribute('data-scroll')), { passive: true }); });
    all('[data-change]').forEach(function (element) {
      var eventName = element.type === 'radio' || element.type === 'checkbox' ? 'change' : 'input';
      element.addEventListener(eventName, call(element.getAttribute('data-change')));
    });
    all('[data-ref]').forEach(function (element) {
      var action = vals[element.getAttribute('data-ref')];
      if (typeof action === 'function') action(element);
    });
  }

  window.MOTEUR = {
    start: function (Klass, values) { extra = values || {}; comp = new Klass(); render(); return comp; },
    refresh: render,
  };
})();
