// Démarrage : remplit les textes depuis config.js, ajoute les photos,
// met la page à l'échelle de l'écran et lance l'invitation.
(function () {
  'use strict';
  var C = window.INVITATION || {};
  var PHONE_CODES = ["+93 Afghanistan","+27 Afrique du Sud","+355 Albanie","+213 Algérie","+49 Allemagne","+376 Andorre","+244 Angola","+1264 Anguilla","+1268 Antigua-et-Barbuda","+54 Argentine","+374 Arménie","+297 Aruba","+61 Australie","+43 Autriche","+994 Azerbaïdjan","+1242 Bahamas","+973 Bahreïn","+880 Bangladesh","+1246 Barbade","+32 Belgique","+501 Belize","+229 Bénin","+1441 Bermudes","+975 Bhoutan","+375 Biélorussie","+591 Bolivie","+387 Bosnie-Herzégovine","+267 Botswana","+55 Brésil","+673 Brunei","+359 Bulgarie","+226 Burkina Faso","+257 Burundi","+855 Cambodge","+237 Cameroun","+1 Canada","+238 Cap-Vert","+56 Chili","+86 Chine","+357 Chypre","+57 Colombie","+269 Comores","+242 Congo","+243 RD Congo","+506 Costa Rica","+225 Côte d'Ivoire","+385 Croatie","+53 Cuba","+599 Curaçao","+45 Danemark","+253 Djibouti","+1809 République dominicaine","+20 Égypte","+971 Émirats arabes unis","+593 Équateur","+34 Espagne","+372 Estonie","+1 États-Unis","+251 Éthiopie","+679 Fidji","+358 Finlande","+33 France","+241 Gabon","+220 Gambie","+995 Géorgie","+233 Ghana","+350 Gibraltar","+30 Grèce","+502 Guatemala","+224 Guinée","+245 Guinée-Bissau","+592 Guyana","+509 Haïti","+504 Honduras","+852 Hong Kong","+36 Hongrie","+91 Inde","+62 Indonésie","+353 Irlande","+354 Islande","+972 Israël","+39 Italie","+1876 Jamaïque","+81 Japon","+962 Jordanie","+7 Kazakhstan","+254 Kenya","+996 Kirghizistan","+965 Koweït","+266 Lesotho","+371 Lettonie","+961 Liban","+231 Liberia","+218 Libye","+423 Liechtenstein","+370 Lituanie","+352 Luxembourg","+853 Macao","+389 Macédoine du Nord","+261 Madagascar","+60 Malaisie","+265 Malawi","+960 Maldives","+223 Mali","+356 Malte","+212 Maroc","+596 Martinique","+230 Maurice","+222 Mauritanie","+52 Mexique","+691 Micronésie","+373 Moldavie","+377 Monaco","+976 Mongolie","+382 Monténégro","+1664 Montserrat","+258 Mozambique","+95 Myanmar","+264 Namibie","+977 Népal","+505 Nicaragua","+227 Niger","+234 Nigeria","+47 Norvège","+687 Nouvelle-Calédonie","+64 Nouvelle-Zélande","+968 Oman","+256 Ouganda","+998 Ouzbékistan","+92 Pakistan","+507 Panama","+675 Papouasie-Nouvelle-Guinée","+595 Paraguay","+31 Pays-Bas","+51 Pérou","+63 Philippines","+48 Pologne","+689 Polynésie française","+351 Portugal","+974 Qatar","+40 Roumanie","+44 Royaume-Uni","+7 Russie","+250 Rwanda","+685 Samoa","+221 Sénégal","+381 Serbie","+248 Seychelles","+232 Sierra Leone","+65 Singapour","+421 Slovaquie","+386 Slovénie","+252 Somalie","+249 Soudan","+211 Soudan du Sud","+94 Sri Lanka","+46 Suède","+41 Suisse","+597 Suriname","+963 Syrie","+992 Tadjikistan","+886 Taïwan","+255 Tanzanie","+235 Tchad","+420 Tchéquie","+216 Tunisie","+993 Turkménistan","+90 Turquie","+688 Tuvalu","+380 Ukraine","+598 Uruguay","+678 Vanuatu","+379 Vatican","+58 Venezuela","+84 Vietnam","+967 Yémen","+260 Zambie","+263 Zimbabwe"];
  var phoneCodeSelect = document.getElementById('pr-phone-code');
  if (phoneCodeSelect) {
    phoneCodeSelect.innerHTML = '';
    PHONE_CODES.forEach(function (item) {
      var split = item.indexOf(' ');
      var option = document.createElement('option');
      option.value = item.slice(0, split);
      option.textContent = item;
      phoneCodeSelect.appendChild(option);
    });
  }
  var get = function (path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, C); };
  var K = C.couple || {};
  C.prenoms = (K.n1 || '') + ' & ' + (K.n2 || '');

  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
    var v = get(el.getAttribute('data-t'));
    if (v != null) el.textContent = v;
  });
  document.title = C.prenoms + ' · ' + (K.date || K.dateCaps || '');

  // Les cadres photo restent vides jusqu'à l'ajout d'une image par le client.

  // Mise à l'échelle de la scène 390 × 844
  var stage = document.getElementById('stage');
  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 390, window.innerHeight / 844)); }
  window.addEventListener('resize', fit); fit();

  var comp = window.MOTEUR.start(window.Component, {});
  var previewMode = new URLSearchParams(window.location.search).get('mode') === 'preview';
  if (previewMode) {
    if (typeof comp.gather === 'undefined') comp.gather = 1;
    comp.gather = 1;
    comp.gatherT = null;
    comp.setState({
      step: 4,
      seen: { cd: 1, details: 1, day: 1, trans: 1, gift: 1, dress: 1, rsvp: 1, end: 1 }
    });
  }

  var slug = C.rsvpSlug || new URLSearchParams(window.location.search).get('slug') || '';
  if (slug) {
    var lookupTimer = null;
    var lookupTimerStart = function () {
      window.clearTimeout(lookupTimer);
      lookupTimer = window.setTimeout(function () {
        var nameInput = document.getElementById('pr-name');
        var emailInput = document.getElementById('pr-email');
        var fullName = nameInput ? nameInput.value.trim() : '';
        var email = emailInput ? emailInput.value.trim() : '';
        if (fullName.length < 2 || email.length < 3) return;
        fetch('/api/public/invitations/' + encodeURIComponent(slug) + '/rsvp/lookup?full_name=' + encodeURIComponent(fullName) + '&email=' + encodeURIComponent(email), {
          headers: { 'Accept': 'application/json' }
        }).then(function (response) { return response.ok ? response.json() : null; })
          .then(function (result) {
            var guest = result && result.guest;
            if (!guest) return;
            var fill = function (id, value) {
              var input = document.getElementById(id);
              if (input && !String(input.value || '').trim() && value != null) input.value = String(value);
            };
            fill('pr-name', guest.full_name);
            fill('pr-email', guest.email);
            fill('pr-phone', guest.phone);
            fill('pr-address', guest.address_line);
            fill('pr-postal', guest.postal_code);
            fill('pr-city', guest.city);
            fill('pr-country', guest.country);
            var msg = document.getElementById('pr-msg');
            if (msg && !String(msg.value || '').trim()) msg.value = guest.message || '';
          }).catch(function (error) { console.warn("Recherche invité impossible", error); });
      }, 350);
    };

    window.setTimeout(function () {
      var nameInput = document.getElementById('pr-name');
      var emailInput = document.getElementById('pr-email');
      if (nameInput) nameInput.addEventListener('input', lookupTimerStart);
      if (emailInput) emailInput.addEventListener('input', lookupTimerStart);
    }, 100);

    var submit = comp.submit.bind(comp);
    comp.submit = function (e) {
      submit(e);
      var s = comp.state;
      if (!s.rSent) return;
      var value = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
      fetch('/api/public/invitations/' + encodeURIComponent(slug) + '/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          full_name: s.rName || value('pr-name'),
          email: value('pr-email'),
          phone: ((value('pr-phone-code') || '+212') + ' ' + value('pr-phone')).trim(),
          address_line: value('pr-address'),
          postal_code: value('pr-postal'),
          city: value('pr-city'),
          country: value('pr-country') || 'Maroc',
          status: s.rAtt === 'oui' ? 'confirmed' : 'declined',
          party_size: s.rAtt === 'oui' ? (s.people || 1) : 1,
          message: s.rMsg || ''
        })
      }).then(function (response) { if (!response.ok) throw new Error('Enregistrement impossible'); })
        .catch(function () { comp.setState({ rSent: false, rErr: 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.' }); });
    };
  }
})();
