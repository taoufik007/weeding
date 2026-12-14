// Démarrage : remplit les textes depuis config.js, ajoute la photo,
// met la page à l'échelle de l'écran et lance l'invitation.
(function () {
  'use strict';
  var C = window.INVITATION || {};
  var get = function (path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, C); };
  var K = C.couple || {};

  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
    var v = get(el.getAttribute('data-t'));
    if (v != null) el.textContent = v;
  });
  document.title = 'Mariage de ' + (K.n1 || '') + ' & ' + (K.n2 || '');

  // Photo des mariés : images/photo-maries.jpg (facultative)
  Array.prototype.forEach.call(document.querySelectorAll('.slot[data-photo]'), function (slot) {
    var img = new Image();
    img.className = 'photo'; img.alt = 'Les mariés';
    img.onload = function () { slot.appendChild(img); };
    img.src = 'images/' + slot.getAttribute('data-photo');
  });

  // Mise à l'échelle de la scène 390 × 844
  var stage = document.getElementById('stage');
  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 390, window.innerHeight / 844)); }
  window.addEventListener('resize', fit); fit();

  var comp = window.MOTEUR.start(window.Component, {});

  // Envoi des réponses (facultatif) : adresse dans config.js -> rsvp.adresseReponses
  var url = C.rsvp && C.rsvp.adresseReponses;
  if (url) {
    var submit = comp.submit.bind(comp);
    comp.submit = function (e) {
      submit(e);
      var s = comp.state;
      if (!s.rSent) return;
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ nom: s.rName || '', email: s.rMail || '', presence: s.rAtt || '', message: s.rMsg || '' }) })
        .catch(function () { comp.setState({ rSent: false, rErr: 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.' }); });
    };
  }
})();
