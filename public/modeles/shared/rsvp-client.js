(function () {
  'use strict';

  var slug = new URLSearchParams(location.search).get('slug') || '';
  var lookupCache = {};
  var inFlightLookup = '';

  function identityHash(value) {
    var hash = 2166136261;
    for (var index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function responseToken(slug, name, email, phone) {
    var identity = [name, email, phone].map(function (value) {
      return String(value || '').trim().toLowerCase();
    }).join('|');
    var key = 'unique-invite:rsvp:' + slug + ':' + identityHash(identity);
    try {
      var token = localStorage.getItem(key);
      if (!token) {
        token = crypto.randomUUID();
        localStorage.setItem(key, token);
      }
      return token;
    } catch (error) {
      return crypto.randomUUID();
    }
  }

  function setEnabled(enabled, wedding) {
    document.body.classList.toggle('rsvp-enabled', Boolean(enabled));
    var hasDeadline = Boolean(wedding?.rsvp_deadline);
    document.querySelectorAll('[data-rsvp-deadline]').forEach(function (element) {
      element.hidden = !hasDeadline;
    });
    if (enabled) return;

    document.querySelectorAll('p').forEach(function (element) {
      if (/merci de (?:nous )?répondre avant|merci de confirmer votre présence avant/i.test(element.textContent || '')) {
        var target = element.closest('p') || element;
        if (!target.closest('section[data-sec="rsvp"], section.rsvp, .rsvp-sec, section:has(form#rsvp), section:has(form.rsvp)')) {
          target.classList.add('rsvp-copy');
        }
      }
    });
  }

  function field(form, selectors) {
    for (var i = 0; i < selectors.length; i += 1) {
      var element = form.querySelector(selectors[i]);
      if (element) return element;
    }
    return null;
  }

  function ensureStandardFields(form) {
    if (!form || form.dataset.uniqueInviteStandardized) return;
    form.dataset.uniqueInviteStandardized = '1';

    var submit = form.querySelector('[type="submit"]');

    var addressField = field(form, ['[autocomplete="street-address"]', '#pr-address', '#rs-address', '[name="address_line"]']);
    if (addressField) {
      var addressGroup = addressField.closest('label, div');
      if (addressGroup && addressGroup !== form) addressGroup.remove();
      else addressField.remove();
    }

    var specifications = [
      ['phone', 'tel', 'Numéro de téléphone', 'tel'],
      ['email', 'email', 'Adresse mail', 'email'],
      ['postal_code', 'text', 'Code postal', 'postal-code'],
      ['city', 'text', 'Ville', 'address-level2'],
      ['country', 'text', 'Pays', 'country-name']
    ];

    specifications.forEach(function (spec) {
      var key = spec[0];
      var existing = field(form, ['[autocomplete="' + spec[3] + '"]', '[name="' + key + '"]', '#' + (key === 'postal_code' ? 'pr-postal' : key === 'city' ? 'pr-city' : key === 'country' ? 'pr-country' : 'rs-' + key)]);
      if (existing) {
        if (existing.tagName === 'INPUT') {
          existing.setAttribute('name', key);
          existing.setAttribute('autocomplete', spec[3]);
        }
        return;
      }
      var group = document.createElement('label');
      group.className = 'unique-rsvp-field';
      group.dataset.rsvpField = key;
      var prefix = key === 'phone' ? '<select class="rfield pf unique-rsvp-phone-code" name="phone_code" aria-label="Indicatif téléphonique"><option value="+212">+212</option><option value="+33">+33</option><option value="+1">+1</option><option value="+34">+34</option><option value="+32">+32</option><option value="+41">+41</option><option value="+971">+971</option><option value="+966">+966</option></select>' : '';
      group.innerHTML = '<span>' + spec[2] + '</span><span class="unique-rsvp-input-wrap">' + prefix + '<input class="rfield pf" type="' + spec[1] + '" autocomplete="' + spec[3] + '" name="' + key + '" required placeholder="' + (key === 'phone' ? '6 12 34 56 78' : key === 'email' ? 'nom@example.com' : key === 'city' ? 'Ville' : key === 'postal_code' ? 'Code postal' : key === 'country' ? 'Maroc' : '') + '"></span>';
      var message = field(form, ['textarea']);
      if (message) form.insertBefore(group, message.parentElement || message);
      else if (submit) form.insertBefore(group, submit.parentElement === form ? submit : submit);
      else form.appendChild(group);
    });

    var nameField = field(form, ['[autocomplete="name"]', '#rs-name', '#pr-name', '[name="full_name"]']);
    if (nameField) nameField.required = true;
    var phoneField = field(form, ['[autocomplete="tel"]', '#rs-phone', '#pr-phone', '[name="phone"]']);
    if (phoneField) phoneField.required = true;
    var emailField = field(form, ['[autocomplete="email"]', 'input[type="email"]', '#rs-email', '#pr-email', '[name="email"]']);
    if (emailField) emailField.required = true;
    var postalField = field(form, ['[autocomplete="postal-code"]', '#rs-postal', '#pr-postal', '[name="postal_code"]']);
    if (postalField) postalField.required = true;
    var cityField = field(form, ['[autocomplete="address-level2"]', '#rs-city', '#pr-city', '[name="city"]']);
    if (cityField) cityField.required = true;
    var countryField = field(form, ['[autocomplete="country-name"]', '#rs-country', '#pr-country', '[name="country"]']);
    if (countryField) countryField.required = true;
    var phoneGroup = phoneField?.closest('label, div');
    var emailGroup = emailField?.closest('label, div');

    if (postalField && cityField) {
      var locationRow = document.createElement('div');
      locationRow.className = 'unique-rsvp-location-row';
      var postalGroup = postalField.closest('label, div');
      var cityGroup = cityField.closest('label, div');
      if (postalGroup && cityGroup && postalGroup.parentElement === form && cityGroup.parentElement === form) {
        form.insertBefore(locationRow, postalGroup);
        locationRow.appendChild(postalGroup);
        locationRow.appendChild(cityGroup);
      }
    }

    if (phoneField && !field(form, ['[name="phone_code"]', '#rsvp-phone-code', '#pr-phone-code'])) {
      var phoneCodeSelect = document.createElement('select');
      phoneCodeSelect.name = 'phone_code';
      phoneCodeSelect.className = 'unique-rsvp-phone-code';
      phoneCodeSelect.setAttribute('aria-label', 'Indicatif téléphonique');
      ['+212', '+33', '+1', '+34', '+32', '+41', '+971', '+966'].forEach(function (code) {
        phoneCodeSelect.add(new Option(code, code));
      });
      var phoneWrap = phoneField.parentElement;
      if (phoneWrap) {
        if (!phoneWrap.classList.contains('unique-rsvp-input-wrap')) {
          var wrap = document.createElement('span');
          wrap.className = 'unique-rsvp-input-wrap';
          phoneWrap.insertBefore(wrap, phoneField);
          wrap.appendChild(phoneCodeSelect);
          wrap.appendChild(phoneField);
        }
      }
    }

    var partyField = field(form, ['#rsvp-count', '#f-count', '[name="personnes"]', '[name="party_size"]', 'select[data-rsvp-party]']);
    var hasPartyCounter = !!form.querySelector('[aria-live="polite"]')
      && !!form.querySelector('button[aria-label*="personne de plus"], button[aria-label*="personne de moins"]');
    if (!partyField && !hasPartyCounter) {
      var partyGroup = document.createElement('div');
      partyGroup.className = 'unique-rsvp-field';
      partyGroup.innerHTML = '<span>Nombre de personnes</span><select class="rfield pf" name="party_size" data-rsvp-party>' + [1,2,3,4,5,6].map(function (count) { return '<option value="' + count + '">' + count + ' ' + (count === 1 ? 'personne' : 'personnes') + '</option>'; }).join('') + '</select>';
      var messageBeforeParty = field(form, ['textarea']);
      if (messageBeforeParty) form.insertBefore(partyGroup, messageBeforeParty.parentElement || messageBeforeParty);
      else if (submit) form.insertBefore(partyGroup, submit.parentElement === form ? submit : submit);
      else form.appendChild(partyGroup);
    }

    if (phoneGroup && phoneField && emailGroup && emailField && !form.querySelector('#pr-phone-row') && !form.querySelector('#f-tel')) {
      var contactRow = document.createElement('div');
      contactRow.className = 'unique-rsvp-contact-row';
      if (phoneGroup.parentElement === form && emailGroup.parentElement === form) {
        form.insertBefore(contactRow, phoneGroup);
        contactRow.appendChild(phoneGroup);
        contactRow.appendChild(emailGroup);
      }
    }
  }

  function normalizeRsvpOrder(form) {
    return;
    var submit = form.querySelector('[type="submit"]');
    var presence = form.querySelector('fieldset') || form.querySelector('[id="vr-att"]')?.parentElement || form.querySelector('[name="presence"]')?.closest('div');
    var nameField = field(form, ['[autocomplete="name"]', '#rsvp-name', '#rs-name', '#pr-name', '#f-name', '[name="full_name"]']);
    var phoneField = field(form, ['[autocomplete="tel"]', '#rsvp-phone', '#rs-phone', '#pr-phone', '#f-tel', '[name="phone"]']);
    var emailField = field(form, ['[autocomplete="email"]', 'input[type="email"]', '#rsvp-email', '#rs-email', '#pr-email', '#f-email', '[name="email"]']);
    var postalField = field(form, ['[autocomplete="postal-code"]', '#rsvp-postal', '#rs-postal', '#pr-postal', '[name="postal_code"]']);
    var cityField = field(form, ['[autocomplete="address-level2"]', '#rsvp-city', '#rs-city', '#pr-city', '[name="city"]']);
    var countryField = field(form, ['[autocomplete="country-name"]', '#rsvp-country', '#rs-country', '#pr-country', '#f-country', '[name="country"]']);
    var partyField = field(form, ['#rsvp-count', '#f-count', '[name="personnes"]', '[name="party_size"]', '[data-rsvp-party]']);
    var messageField = field(form, ['textarea']);
    var phoneRow = form.querySelector('#f-tel')?.closest('.row') || phoneField?.closest('label, div');
    if (phoneRow) phoneRow.classList.add('elisa-phone-row');
    var emailRow = form.querySelector('#f-email')?.closest('.row') || emailField?.closest('label, div');
    var nameRow = form.querySelector('#f-name')?.closest('.row') || nameField?.closest('label, div');
    var nodes = [presence, nameRow, phoneRow, emailRow];
    if (postalField && cityField) nodes.push(postalField.closest('.unique-rsvp-location-row') || postalField.closest('label, div'));
    nodes.push(countryField?.closest('label, div'), partyField?.closest('label, div'), messageField?.closest('label, div'));
    nodes.forEach(function (node) {
      if (node && node !== form && submit && node !== submit) form.insertBefore(node, submit.parentElement === form ? submit : submit);
    });
  }

  function gather(form) {
    var name = field(form, ['[autocomplete="name"]', '#rsvp-name', '#rs-name', '#pr-name', '#f-name', '[name="full_name"]']);
    var email = field(form, ['[autocomplete="email"]', 'input[type="email"]', '#rsvp-email', '#rs-email', '#pr-email', '#f-email', '[name="email"]']);
    var phone = field(form, ['[autocomplete="tel"]', 'input[type="tel"]', '#rsvp-phone', '#rs-phone', '#pr-phone', '#f-tel', '[name="phone"]']);
    var phoneCode = field(form, ['[name="phone_code"]', '#rsvp-phone-code', '#pr-phone-code']);
    var address = field(form, ['[autocomplete="street-address"]', '#rs-address', '#pr-address', '[name="address_line"]']);
    var postal = field(form, ['[autocomplete="postal-code"]', '#rsvp-postal', '#rs-postal', '#pr-postal', '[name="postal_code"]']);
    var city = field(form, ['[autocomplete="address-level2"]', '#rsvp-city', '#rs-city', '#pr-city', '[name="city"]']);
    var country = field(form, ['[autocomplete="country-name"]', '#rsvp-country', '#rs-country', '#pr-country', '[name="country"]']);
    var message = field(form, ['textarea[data-change="setMsg"]', 'textarea[autocomplete="off"]', 'textarea']);
    var checked = form.querySelector('input[type="radio"]:checked');
    var pressed = !checked ? form.querySelector('[aria-pressed="true"]') : null;
    var decline = checked
      ? (checked.value === 'non' || checked.value === 'declined' || /non|regret|hélas|absent/i.test(checked.parentElement?.textContent || ''))
      : pressed ? (/non|absent|regret|hélas/i.test(pressed.textContent || '') || pressed.getAttribute('data-click') === 'pickNo') : false;
    var partyElement = form.querySelector('[aria-live="polite"]');
    var countSelect = field(form, ['#rsvp-count', '[name="personnes"]', '[name="party_size"]', '#f-count']);
    var partySize = partyElement ? parseInt(partyElement.textContent || '1', 10) : (countSelect ? parseInt(countSelect.value || '1', 10) : 1);
    return {
      full_name: name?.value || '', email: email?.value || '', phone: (function () {
        if (!phone?.value) return '';
        var rawDigits = String(phone.value).replace(/\D/g, '');
        var code = String(phoneCode?.value || '+212').replace(/\D/g, '');
        if (code && rawDigits.startsWith(code) && rawDigits.length > code.length + 7) rawDigits = rawDigits.slice(code.length);
        if (rawDigits.startsWith('0') && rawDigits.length >= 9) rawDigits = rawDigits.slice(1);
        return '+' + (code || '212') + ' ' + rawDigits;
      })(),
      address_line: address?.value || '', postal_code: postal?.value || '', city: city?.value || '',
      country: country?.value || 'Maroc', status: decline ? 'declined' : 'confirmed',
      party_size: decline ? 1 : (isNaN(partySize) ? 1 : partySize), message: message?.value || ''
    };
  }

  function fill(form, guest) {
    form.dataset.ignoreLookup = '1';
    var mapping = {
      full_name: ['[autocomplete="name"]', '#rsvp-name', '#rs-name', '#pr-name', '#f-name', '[name="full_name"]'],
      email: ['[autocomplete="email"]', 'input[type="email"]', '#rsvp-email', '#rs-email', '#pr-email', '#f-email', '[name="email"]'],
      phone: ['[autocomplete="tel"]', 'input[type="tel"]', '#rsvp-phone', '#rs-phone', '#pr-phone', '#f-tel', '[name="phone"]'],
      address_line: ['[autocomplete="street-address"]', '#rs-address', '#pr-address', '[name="address_line"]'],
      postal_code: ['[autocomplete="postal-code"]', '#rsvp-postal', '#rs-postal', '#pr-postal', '[name="postal_code"]'],
      city: ['[autocomplete="address-level2"]', '#rsvp-city', '#rs-city', '#pr-city', '[name="city"]'],
      country: ['[autocomplete="country-name"]', '#rsvp-country', '#rs-country', '#pr-country', '[name="country"]'],
      party_size: ['#rsvp-count', '[name="personnes"]', '[name="party_size"]', '#f-count'],
      message: ['textarea[data-change="setMsg"]', 'textarea']
    };
    Object.keys(mapping).forEach(function (key) {
      if (!guest[key]) return;
      var element = field(form, mapping[key]);
      if (key === 'party_size') {
        if (element && guest[key]) {
          element.value = String(guest[key]);
          element.dispatchEvent(new Event('input', { bubbles: true }));
          element.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }
      if (key === 'phone') {
        var phoneText = String(guest.phone || '').trim();
        var phoneMatch = /^\+(\d{1,4})\s*(.*)$/.exec(phoneText);
        if (phoneMatch) {
          var codeSelect = field(form, ['[name="phone_code"]', '#pr-phone-code']);
          if (codeSelect) {
            for (var optionIndex = 0; optionIndex < codeSelect.options.length; optionIndex += 1) {
              if (codeSelect.options[optionIndex].value === '+' + phoneMatch[1]) codeSelect.selectedIndex = optionIndex;
            }
          }
          if (element) element.value = phoneMatch[2];
        } else if (element) {
          element.value = phoneText;
        }
        if (element) {
          element.dispatchEvent(new Event('input', { bubbles: true }));
          element.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }
      if (element) {
        element.value = guest[key];
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    if (guest.status === 'declined') {
      var no = Array.prototype.find.call(form.querySelectorAll('input[type="radio"]'), function (radio) {
        return radio.value === 'non' || radio.value === 'declined' || /non|regret|hélas/i.test(radio.parentElement?.textContent || '');
      });
      if (no) no.click();
    } else if (guest.status === 'confirmed') {
      var yes = Array.prototype.find.call(form.querySelectorAll('input[type="radio"]'), function (radio) {
        return radio.value === 'oui' || radio.value === 'confirmed' || /oui|joie/i.test(radio.parentElement?.textContent || '');
      });
      if (yes) yes.click();
    }
    setTimeout(function () { form.dataset.ignoreLookup = '0'; }, 500);

    if (guest.party_size) {
      var partyElement = form.querySelector('[aria-live="polite"]');
      if (partyElement) {
        var current = parseInt(partyElement.textContent || '1', 10);
        var target = Math.min(10, Math.max(1, Number(guest.party_size) || 1));
        var buttons = Array.prototype.filter.call(form.querySelectorAll('button'), function (button) {
          return /une personne de plus|une personne de moins/i.test(button.getAttribute('aria-label') || '');
        });
        for (var step = current; step < target; step += 1) {
          var plusButton = buttons.find(function (button) { return /plus/i.test(button.getAttribute('aria-label') || ''); });
          if (plusButton) plusButton.click();
        }
        for (var decrease = current; decrease > target; decrease -= 1) {
          var minusButton = buttons.find(function (button) { return /moins/i.test(button.getAttribute('aria-label') || ''); });
          if (minusButton) minusButton.click();
        }
      }
    }
  }

  function lookup(form) {
    if (!slug || form.dataset.ignoreLookup === '1') return;
    var data = gather(form);
    if (!data.full_name.trim() || data.full_name.trim().length < 3) return;
    var rawPhone = String(data.phone || '').replace(/\D/g, '');
    if (rawPhone.length < 8) return;
    var lookupKey = data.full_name.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ') + '|' + rawPhone.slice(-9);
    if (lookupCache[lookupKey] !== undefined) {
      if (lookupCache[lookupKey]) fill(form, lookupCache[lookupKey]);
      return;
    }
    if (inFlightLookup === lookupKey) return;
    inFlightLookup = lookupKey;
    var params = new URLSearchParams();
    params.set('full_name', data.full_name.trim());
    params.set('phone', data.phone.trim());
    fetch('/api/public/invitations/' + encodeURIComponent(slug) + '/rsvp/lookup?' + params.toString())
      .then(function (response) { return response.ok ? response.json() : { guest: null }; })
      .then(function (result) {
        lookupCache[lookupKey] = result && result.guest ? result.guest : null;
        if (result && result.guest) fill(form, result.guest);
      })
      .catch(function () { lookupCache[lookupKey] = null; })
      .finally(function () { if (inFlightLookup === lookupKey) inFlightLookup = ''; });
  }

  function submitResponse(form, event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!slug) return;
    var data = gather(form);
    if (!data.full_name.trim()) {
      var error = form.querySelector('[role="alert"]');
      if (error) error.textContent = 'Merci d’indiquer votre nom complet.';
      return;
    }
    if (!data.phone.trim()) {
      var phoneError = form.querySelector('[role="alert"]');
      if (phoneError) phoneError.textContent = 'Merci d’indiquer votre numéro de téléphone.';
      return;
    }
    if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      var emailError = form.querySelector('[role="alert"]');
      if (emailError) emailError.textContent = 'Merci d’indiquer une adresse e-mail valide.';
      return;
    }
    if (!data.postal_code.trim()) {
      var postalError = form.querySelector('[role="alert"]');
      if (postalError) postalError.textContent = 'Merci d’indiquer votre code postal.';
      return;
    }
    if (!data.city.trim()) {
      var cityError = form.querySelector('[role="alert"]');
      if (cityError) cityError.textContent = 'Merci d’indiquer votre ville.';
      return;
    }
    if (!data.country.trim()) {
      var countryError = form.querySelector('[role="alert"]');
      if (countryError) countryError.textContent = 'Merci d’indiquer votre pays.';
      return;
    }
    if (!form.querySelector('input[type="radio"]:checked') && !form.querySelector('[aria-pressed="true"]')) {
      var attendanceError = form.querySelector('[role="alert"]');
      if (attendanceError) attendanceError.textContent = 'Merci d’indiquer si vous serez présent(e).';
      return;
    }
    var submit = form.querySelector('[type="submit"]');
    if (submit) submit.disabled = true;
    fetch('/api/public/invitations/' + encodeURIComponent(slug) + '/rsvp', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({}, data, { response_token: responseToken(slug, data) }))
    }).then(function (response) { return response.json().then(function (body) { if (!response.ok) throw new Error(body.error || 'Envoi impossible'); return body; }); })
      .then(function () {
        var sent = form.querySelector('[data-rsvp-thank-you]') || form;
        sent.innerHTML = '<div class="unique-rsvp-thanks"><strong>Merci.</strong><p>Votre réponse a bien été transmise aux mariés.</p></div>';
      }).catch(function (error) {
        var alert = form.querySelector('[role="alert"]');
        if (alert) alert.textContent = error.message;
        if (submit) submit.disabled = false;
      });
  }

  function initializeRsvp() {
    document.querySelectorAll('form[data-submit="submit"], form#rsvp, form#form, form.rsvp').forEach(function (form) {
      ensureStandardFields(form);
      normalizeRsvpOrder(form);
      var timer;
      var scheduleLookup = function () {
        if (form.dataset.ignoreLookup === '1') return;
        clearTimeout(timer);
        timer = setTimeout(function () { lookup(form); }, 350);
      };
      form.querySelectorAll('input, textarea, select').forEach(function (input) {
        if (input.matches('#rsvp-name, #rsvp-phone, [autocomplete="name"], [autocomplete="tel"]')) {
          input.addEventListener('input', scheduleLookup);
          input.addEventListener('blur', scheduleLookup);
        }
      });
      form.addEventListener('submit', function (event) { submitResponse(form, event); }, true);
    });
  }

  window.uniqueInviteRsvpToken = responseToken;
  window.addEventListener('message', function (event) {
    if (event.data?.type === 'unique-invite-live-update' && typeof event.data.wedding?.rsvp_enabled === 'boolean') {
      setEnabled(event.data.wedding.rsvp_enabled, event.data.wedding);
    }
  });

  initializeRsvp();
  window.addEventListener('DOMContentLoaded', initializeRsvp);
  setTimeout(initializeRsvp, 250);
  setTimeout(initializeRsvp, 800);

  var params = new URLSearchParams(location.search);
  var previewSetting = params.get('rsvp_enabled');
  if (previewSetting === '0') {
    setEnabled(false, {});
  } else if (previewSetting === '1' || (params.get('mode') === 'preview' && previewSetting === null)) {
    setEnabled(true, {});
  } else if (params.get('slug')) {
    fetch('/api/public/invitations/' + encodeURIComponent(params.get('slug')))
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (result) {
        if (typeof result?.wedding?.rsvp_enabled === 'boolean') setEnabled(result.wedding.rsvp_enabled, result.wedding);
        else setEnabled(false, {});
      })
      .catch(function () { setEnabled(false, {}); });
  } else {
    setEnabled(false, {});
  }
})();