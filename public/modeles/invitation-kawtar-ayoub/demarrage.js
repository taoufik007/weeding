// Démarrage : remplit les textes depuis config.js, ajoute les photos,
// calcule les liens, met la page à l'échelle de l'écran et lance l'invitation.
(function () {
  'use strict';
  var C = window.INVITATION || {};
  var get = function (path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, C); };
  C.prenoms = (C.prenom1 || '') + ' & ' + (C.prenom2 || '');

  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
    var v = get(el.getAttribute('data-t'));
    if (v != null) el.textContent = v;
  });
  document.title = C.prenoms + ' · ' + (C.date || '');

  // Photos : images/photo-lieu.jpg et images/photo-maries.jpg (facultatives)
  Array.prototype.forEach.call(document.querySelectorAll('.slot[data-photo]'), function (slot) {
    var img = new Image();
    img.className = 'photo'; img.alt = '';
    img.onload = function () { slot.appendChild(img); };
    img.src = 'images/' + slot.getAttribute('data-photo');
  });

  // Liens Google Maps, Waze et Google Agenda
  var q = encodeURIComponent(C.rechercheCarte || '');
  var gdate = function (iso) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
  var agenda = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(C.titreAgenda || C.prenoms);
  if (C.dateMariage && C.finMariage) agenda += '&dates=' + gdate(C.dateMariage) + '/' + gdate(C.finMariage);
  agenda += '&location=' + q;

  // Mise à l'échelle de la scène 390 × 844
  var stage = document.getElementById('stage');
  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 390, window.innerHeight / 844)); }
  window.addEventListener('resize', fit); fit();

  var comp = window.MOTEUR.start(window.Component, {
    lienCarte: 'https://www.google.com/maps/search/?api=1&query=' + q,
    lienWaze: 'https://waze.com/ul?q=' + q,
    lienAgenda: agenda
  });

  // Envoi des réponses (facultatif) : adresse dans config.js -> rsvp.adresseReponses
  var url = C.rsvp && C.rsvp.adresseReponses;
  if (url) {
    var submit = comp.submit.bind(comp);
    comp.submit = function (e) {
      submit(e);
      var s = comp.state;
      if (!s.rSent) return;
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ nom: s.rName || '', presence: s.rAtt || '', personnes: s.rAtt === 'oui' ? (s.people || 1) : 0, message: s.rMsg || '' }) })
        .catch(function () { comp.setState({ rSent: false, rErr: 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.' }); });
    };
  }
})();
