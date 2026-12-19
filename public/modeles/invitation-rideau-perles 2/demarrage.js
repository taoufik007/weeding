// Démarrage : remplit les textes depuis config.js, ajoute les photos,
// met la page à l'échelle de l'écran et lance l'invitation.
(function () {
  'use strict';
  var C = window.INVITATION || {};
  var get = function (path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, C); };
  var K = C.couple || {};
  C.prenoms = (K.n1 || '') + ' & ' + (K.n2 || '');

  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
    var v = get(el.getAttribute('data-t'));
    if (v != null) el.textContent = v;
  });
  document.title = C.prenoms + ' · ' + (K.date || K.dateCaps || '');

  // Photos : images/photo-lieu.jpg et images/photo-maries.jpg (facultatives)
  Array.prototype.forEach.call(document.querySelectorAll('.slot[data-photo]'), function (slot) {
    var img = new Image();
    img.className = 'photo'; img.alt = '';
    img.onload = function () { slot.appendChild(img); };
    img.src = 'images/' + slot.getAttribute('data-photo');
  });

  // Mise à l'échelle de la scène 390 × 844
  var stage = document.getElementById('stage');
  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 390, window.innerHeight / 844)); }
  window.addEventListener('resize', fit); fit();

  var comp = window.MOTEUR.start(window.Component, {});

  var slug = C.rsvpSlug || new URLSearchParams(window.location.search).get('slug') || '';
  if (slug) {
    var submit = comp.submit.bind(comp);
    comp.submit = function (e) { submit(e); };
  }
})();
