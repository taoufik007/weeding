(function () {
  'use strict';

  var config = null;
  var configUrl = new URL('config.json', document.baseURI);
  var urlParams = new URLSearchParams(location.search);

  function jsonObject(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  }

  function formatDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}/.test(value || '')) return value || '';
    var date = new Date(value + 'T12:00:00Z');
    if (isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  }

  function getStoredModelValue(wedding, field) {
    var settings = jsonObject(wedding.model_settings);
    var models = jsonObject(settings.models);
    var modelValues = jsonObject(models[config.modelId]);
    if (Object.prototype.hasOwnProperty.call(modelValues, field.key)) return modelValues[field.key];

    for (var i = 0; i < (field.legacyModelKeys || []).length; i++) {
      var legacyKey = field.legacyModelKeys[i];
      if (Object.prototype.hasOwnProperty.call(settings, legacyKey)) return settings[legacyKey];
    }
    if (field.domKey && settings.custom_texts && Object.prototype.hasOwnProperty.call(settings.custom_texts, field.domKey)) {
      return settings.custom_texts[field.domKey];
    }
    return Object.prototype.hasOwnProperty.call(field, 'default') ? field.default : undefined;
  }

  function setupEditable(configData, wedding) {
    var settings = jsonObject(wedding.model_settings);
    var elements = jsonObject(settings.elements);
    var editable = document.querySelectorAll('[data-t],[data-bind],.slot[data-photo]');

    Array.prototype.forEach.call(editable, function (element) {
      var rawKey = element.getAttribute('data-t') || element.getAttribute('data-bind') || '';
      if (!rawKey && element.getAttribute('data-photo')) rawKey = 'photo:' + element.getAttribute('data-photo');
      if (!rawKey) return;

      var key = rawKey;
      if (key === 'c.rsvpBy') return;
      var listField = (configData.fields || []).find(function (field) {
        if (field.type !== 'list') return false;
        var prefix = field.legacyDomPrefix || field.domKey;
        return new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.(\\d+)\\.').test(rawKey);
      });
      if (listField) {
        var listPrefix = listField.legacyDomPrefix || listField.domKey;
        var listMatch = new RegExp('^' + listPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.(\\d+)\\.(\\d+)$').exec(rawKey);
        var modelValues = jsonObject(jsonObject(settings.models)[configData.modelId]);
        var listRows = Array.isArray(modelValues[listField.key]) ? modelValues[listField.key] : [];
        if (listMatch) {
          var listIndex = Number(listMatch[1]);
          var column = Number(listMatch[2]);
          var listRow = listRows[listIndex];
          if (listRow?.id) key = listPrefix + '.' + listRow.id + '.' + column;
        }
      }
      var photo = (configData.photos || []).find(function (item) {
        return 'photo:' + item.oldKey === rawKey || 'photo:' + item.key === rawKey;
      });
      if (photo) key = 'photo:' + photo.key;

      var field = (configData.fields || []).find(function (item) { return item.domKey === key || item.domKey === rawKey; });
      if (field?.direction) element.setAttribute('dir', field.direction);
      if (field?.language) element.setAttribute('lang', field.language);
      var style = elements[key] || elements[rawKey] || {};
      element.dataset.inviteKey = key;
      element.style.cursor = 'pointer';
      element.style.outline = 'none';
      if (style.size) element.style.fontSize = style.size + 'px';
      if (style.color) element.style.color = style.color;
      if (style.align) element.style.textAlign = style.align;

      var fonts = {};
      (configData.allowedFonts || []).forEach(function (font) { fonts[font.id] = font.family; });
      if (style.font && fonts[style.font]) element.style.fontFamily = fonts[style.font];

      var x = Number(style.x || 0), y = Number(style.y || 0);
      element.style.transform = (x || y) ? 'translate(' + x + 'px,' + y + 'px)' : '';

      element.onpointerdown = function (event) {
        if (new URLSearchParams(location.search).get('mode') !== 'preview') return;
        event.preventDefault();
        event.stopPropagation();
        window.parent.postMessage({
          type: 'unique-invite-select',
          selection: { key: key, text: element.textContent.trim() }
        }, '*');
      };
      element.onmouseenter = function () {
        if (new URLSearchParams(location.search).get('mode') === 'preview') {
          element.style.outline = '1px dashed rgba(153,87,58,.75)';
          element.style.outlineOffset = '4px';
        }
      };
      element.onmouseleave = function () { element.style.outline = 'none'; };
    });
  }

  function setNested(root, path, value) {
    var parts = String(path || '').split('.').filter(Boolean);
    if (!parts.length) return;
    var target = root;
    for (var i = 0; i < parts.length - 1; i++) {
      target[parts[i]] = jsonObject(target[parts[i]]);
      target = target[parts[i]];
    }
    target[parts[parts.length - 1]] = value;
  }

  function applyConfiguredList(wedding, field, listValue, customTexts) {
    if (!Array.isArray(listValue)) return;
    var prefix = field.legacyDomPrefix || field.domKey;
    var rowFields = field.rowFields || [];
    var runtimeList = listValue.map(function (row) {
      return rowFields.map(function (rowField) { return row[rowField.key] || ''; });
    });
    setNested(window.INVITATION || (window.INVITATION = {}), field.runtimeKey || field.domKey, runtimeList);

    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (element) {
      var key = element.getAttribute('data-t') || '';
      var match = new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.(\\d+)\\.(\\d+)$').exec(key);
      if (!match) return;
      var index = Number(match[1]);
      var column = Number(match[2]);
      var row = listValue[index];
      if (!row) { element.textContent = ''; return; }
      var rowField = rowFields[column];
      if (!rowField) return;
      var stableKey = prefix + '.' + row.id + '.' + column;
      if (Object.prototype.hasOwnProperty.call(customTexts, stableKey)) {
        element.textContent = customTexts[stableKey];
      }
      if (Object.prototype.hasOwnProperty.call(customTexts, key)) {
        element.textContent = customTexts[key];
      }
      element.setAttribute('data-t', stableKey);
      element.dataset.inviteKey = stableKey;
      element.textContent = row[rowField.key] || '';
    });
  }

  function applyConfiguredSchedule(wedding, field, customTexts) {
    var rows = Array.isArray(wedding.schedule) && wedding.schedule.length
      ? wedding.schedule
      : (Array.isArray(field.default) ? field.default : []);
    setNested(window.INVITATION || (window.INVITATION = {}), field.runtimeKey || field.domKey, rows.map(function (row) {
      var mapped = field.rowFields || [];
      return mapped.map(function (rowField) { return row[rowField.key] || ''; });
    }));

    var prefix = field.legacyDomPrefix || field.domKey;
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (element) {
      var rawKey = element.getAttribute('data-t') || '';
      var match = new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.(\\d+)\\.(\\d+)$').exec(rawKey);
      if (!match) return;
      var index = Number(match[1]), column = Number(match[2]);
      var row = rows[index];
      if (!row) return;
      var rowField = (field.rowFields || [])[column];
      if (!rowField) return;
      var stableKey = prefix + '.' + row.id + '.' + column;
      element.setAttribute('data-t', stableKey);
      element.dataset.inviteKey = stableKey;
      var custom = customTexts[stableKey] !== undefined ? customTexts[stableKey] : customTexts[rawKey];
      element.textContent = custom !== undefined ? custom : (row[rowField.key] || '');
    });
  }

  function applyWedding(wedding) {
    if (!config || !wedding) return;
    if (urlParams.get('slug')) {
      document.documentElement.classList.remove('waiting-for-wedding');
      var stage = document.getElementById('stage');
      if (stage) stage.classList.add('ready-for-wedding');
    }
    var settings = jsonObject(wedding.model_settings);
    var customTexts = Object.assign({}, jsonObject(settings.custom_texts));

    (config.fields || []).forEach(function (field) {
      var value;
      if (field.storage === 'wedding') {
        if (field.type === 'schedule') {
          applyConfiguredSchedule(wedding, field, customTexts);
        } else {
          if (field.type === 'date' && field.key === 'wedding_date') value = formatDate(wedding.wedding_date);
          else value = wedding[field.key];
          if ((value === undefined || value === null || value === '') && Object.prototype.hasOwnProperty.call(field, 'default')) value = field.default;
        }
      } else {
        value = getStoredModelValue(wedding, field);
      }

      if (field.type === 'list') {
        var listValue = Array.isArray(value) ? value : [];
        applyConfiguredList(wedding, field, listValue, customTexts);
      } else if (value !== undefined && field.domKey) {
        customTexts[field.domKey] = String(value);
        if (field.runtimeKey) setNested(window.INVITATION || (window.INVITATION = {}), field.runtimeKey, value);
      }
    });

    if (config.modelId === 'classique') {
      var weddingDate = String(wedding.wedding_date || '').trim();
      var ceremonyTime = String(wedding.ceremony_time || '15:30').trim().toLowerCase().replace(/\s/g, '').replace(/h/, ':');
      if (/^\d{1,2}:\d{2}$/.test(ceremonyTime)) {
        var timeParts = ceremonyTime.split(':');
        ceremonyTime = String(timeParts[0]).padStart(2, '0') + ':' + timeParts[1];
      } else {
        ceremonyTime = '15:30';
      }
      var countdownDate = /^\d{4}-\d{2}-\d{2}$/.test(weddingDate)
        ? weddingDate + 'T' + ceremonyTime + ':00+02:00'
        : '';
      setNested(window.INVITATION || (window.INVITATION = {}), 'dateMariage', countdownDate);
    }

    if (config.modelId === 'invitation-rideau-perles') {
      var modelValues = jsonObject(jsonObject(settings.models)[config.modelId]);
      var welcomeText = Object.prototype.hasOwnProperty.call(modelValues, 'welcome_message')
        ? String(modelValues.welcome_message || '')
        : 'Entourés de ceux que nous aimons, nous célébrerons notre union et serions heureux de vous compter parmi nous.';
      customTexts['welcome.message'] = welcomeText;
      var welcomeElement = document.querySelector('[data-t="welcome.message"]');
      if (welcomeElement) welcomeElement.textContent = welcomeText;
    }

    window.__UNIQUE_INVITE_CUSTOM_TEXTS = customTexts;

    var computed = {
      partnerOne: wedding.partner_one || '',
      partnerTwo: wedding.partner_two || '',
      names: [wedding.partner_one, wedding.partner_two].filter(Boolean).join(' & '),
      dateCaps: formatDate(wedding.wedding_date),
      hours: wedding.ceremony_time || '',
      venue: wedding.venue_name || '',
      cityLine: wedding.venue_city || '',
      address: wedding.venue_address || '',
      rsvpBy: formatDate(wedding.rsvp_deadline),
    };

    document.querySelectorAll('[data-bind]').forEach(function (element) {
      var key = element.getAttribute('data-bind');
      var aliases = {
        'c.partnerOne': computed.partnerOne,
        'c.partnerTwo': computed.partnerTwo,
        'c.names': computed.names,
        'c.dateCaps': computed.dateCaps,
        'c.hours': computed.hours,
        'c.venue': computed.venue,
        'c.cityLine': computed.cityLine,
        'c.address': computed.address,
        'c.rsvpBy': computed.rsvpBy,
      };
      if (Object.prototype.hasOwnProperty.call(aliases, key)) element.textContent = aliases[key];
    });

    document.querySelectorAll('[data-t],[data-bind]').forEach(function (element) {
      var key = element.getAttribute('data-t') || element.getAttribute('data-bind');
      if (key !== 'c.rsvpBy' && Object.prototype.hasOwnProperty.call(customTexts, key)) element.textContent = customTexts[key];
    });

    var photos = jsonObject(settings.photos);
    document.querySelectorAll('.slot[data-photo]').forEach(function (slot) {
      var oldKey = slot.getAttribute('data-photo');
      var photo = (config.photos || []).find(function (item) { return item.oldKey === oldKey || item.key === oldKey; });
      var key = photo ? photo.key : oldKey;
      var oldImage = slot.querySelector('img[data-live-photo]');
      if (oldImage) oldImage.remove();
      var photoData = photos[key] || photos[oldKey] || (photo && photo.oldKey ? photos[photo.oldKey] : '') || photos.venue_photo || photos['photo-lieu.jpg'];
      var photoTarget = slot.querySelector('img[data-photo-target]');
      if (photoTarget) {
        photoTarget.src = photoData || photoTarget.getAttribute('data-default-src') || '';
      } else if (photoData) {
        var image = new Image();
        image.className = 'photo';
        image.dataset.livePhoto = 'true';
        image.alt = 'Photo du faire-part';
        image.src = photoData;
        slot.appendChild(image);
      }
    });

    if (config.modelId === 'invitation-rideau-perles') {
      var scheduleRows = Array.isArray(wedding.schedule) ? wedding.schedule.slice(0, 40) : [];
      var container = document.getElementById('programme-list');
      if (!container) {
        var daySection = document.querySelector('section[data-sec="day"]');
        if (daySection) {
          container = document.createElement('div');
          container.id = 'programme-list';
          container.style.cssText = 'margin-top:26px;width:100%';
          daySection.appendChild(container);
        }
      }
      if (container) {
        container.innerHTML = '';
        scheduleRows.forEach(function (row) {
          var rowElement = document.createElement('div');
          rowElement.setAttribute('data-generated-programme-row', 'true');
          rowElement.style.cssText = 'display:grid;grid-template-columns:96px minmax(0,1fr);column-gap:14px;padding:18px 4px;border-top:1px solid #e3dfd3;text-align:left';

          var timeElement = document.createElement('div');
          timeElement.style.cssText = 'font-family:Cormorant Garamond,serif;font-weight:500;text-transform:uppercase;letter-spacing:.18em;font-size:13px;line-height:22px;color:#a3a393';
          timeElement.dataset.inviteKey = 'programme.' + row.id + '.0';
          timeElement.setAttribute('data-t', 'programme.' + row.id + '.0');
          timeElement.textContent = row.time || '';

          var content = document.createElement('div');
          var titleElement = document.createElement('div');
          titleElement.style.cssText = 'font-family:Cormorant Garamond,serif;font-weight:500;font-variant:small-caps;letter-spacing:.04em;font-size:21px;line-height:24px;color:#4f5538';
          titleElement.dataset.inviteKey = 'programme.' + row.id + '.1';
          titleElement.setAttribute('data-t', 'programme.' + row.id + '.1');
          titleElement.textContent = row.title || '';

          var descriptionElement = document.createElement('div');
          descriptionElement.style.cssText = 'margin-top:4px;font-family:Cormorant Garamond,serif;font-weight:500;font-size:16px;line-height:21px;color:#7f8170';
          descriptionElement.dataset.inviteKey = 'programme.' + row.id + '.2';
          descriptionElement.setAttribute('data-t', 'programme.' + row.id + '.2');
          descriptionElement.textContent = row.description || '';

          content.appendChild(titleElement);
          content.appendChild(descriptionElement);
          rowElement.appendChild(timeElement);
          rowElement.appendChild(content);
          container.appendChild(rowElement);
        });
        var daySection = document.querySelector('section[data-sec="day"]');
        if (daySection) daySection.hidden = scheduleRows.length === 0;
      }
    }

    setupEditable(config, wedding);
    if (window.MOTEUR && typeof window.MOTEUR.refresh === 'function') window.MOTEUR.refresh();
    document.dispatchEvent(new CustomEvent('unique-invite-preview-update', { detail: wedding }));
  }

  window.UNIQUE_INVITE_BRIDGE = { apply: applyWedding };

  fetch(configUrl, { credentials: 'same-origin' })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (value) {
      config = value;
      window.UNIQUE_INVITE_MODEL_CONFIG = config;
      if (config.modelId === 'invitation-rideau-perles' && !urlParams.get('slug')) {
        var initialSchedule = null;
        if (urlParams.get('schedule')) {
          try { initialSchedule = JSON.parse(urlParams.get('schedule')); } catch (error) {}
        } else if (urlParams.get('mode') === 'public') {
          var scheduleField = (config.fields || []).find(function (field) { return field.type === 'schedule'; });
          initialSchedule = scheduleField && scheduleField.default;
        }
        if (Array.isArray(initialSchedule)) applyWedding({ schedule: initialSchedule, model_settings: {} });
      }
      window.parent.postMessage({ type: 'unique-invite-ready', modelId: config.modelId }, '*');
      window.addEventListener('message', function (event) {
        if (!event.data || event.data.type !== 'unique-invite-live-update') return;
        applyWedding(event.data.wedding);
      });
    })
    .catch(function () { config = null; });
})();
