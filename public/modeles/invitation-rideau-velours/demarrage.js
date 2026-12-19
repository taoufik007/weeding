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

  var photoSlot = document.querySelector('.slot[data-photo="photo-maries.jpg"]');
  if (photoSlot && !photoSlot.querySelector('img.photo')) {
    var defaultPhoto = new Image();
    defaultPhoto.className = 'photo';
    defaultPhoto.alt = 'Photo des mariés';
    defaultPhoto.src = '/img/maries.webp';
    photoSlot.appendChild(defaultPhoto);
  }

  function toParisDateTime(dateValue, timeValue) {
    var dateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateValue || ''));
    var timeMatch = /^(\d{1,2})\s*(?:h|:)\s*(\d{2})(?::\d{2})?$/i.exec(String(timeValue || '15:30').trim());
    if (!dateMatch || !timeMatch) return '';

    var year = Number(dateMatch[1]), month = Number(dateMatch[2]), day = Number(dateMatch[3]);
    var hour = Number(timeMatch[1]), minute = Number(timeMatch[2]);
    if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) return '';
    var calendarDate = new Date(Date.UTC(year, month - 1, day));
    if (calendarDate.getUTCFullYear() !== year || calendarDate.getUTCMonth() !== month - 1 || calendarDate.getUTCDate() !== day) return '';

    var target = Date.UTC(year, month - 1, day, hour, minute);
    var instant = target;
    var formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });

    for (var attempt = 0; attempt < 3; attempt++) {
      var parts = {};
      formatter.formatToParts(new Date(instant)).forEach(function (part) { parts[part.type] = part.value; });
      var localAsUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
      var corrected = instant + target - localAsUtc;
      if (corrected === instant) break;
      instant = corrected;
    }
    return new Date(instant).toISOString();
  }

  window.addEventListener('message', function (event) {
    if (event.data?.type !== 'unique-invite-live-update') return;
    var wedding = event.data.wedding || {};
    var dateTime = toParisDateTime(wedding.wedding_date, wedding.ceremony_time);
    K.dateMariage = dateTime;
    if (window.MOTEUR && typeof window.MOTEUR.refresh === 'function') window.MOTEUR.refresh();
  });

  // Mise à l'échelle de la scène 390 × 844
  var stage = document.getElementById('stage');
  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 390, window.innerHeight / 844)); }
  window.addEventListener('resize', fit); fit();

  var comp = window.MOTEUR.start(window.Component, {});

  var slug = new URLSearchParams(window.location.search).get('slug') || '';
  if (slug) {
    var submit = comp.submit.bind(comp);
    comp.submit = function (e) { submit(e); };
  }
})();
