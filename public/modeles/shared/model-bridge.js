(function () {
  'use strict';

  var config = null;
  var configUrl = new URL('config.json', document.baseURI);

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

    document.querySelectorAll('[data-t]').forEach(function (element) {
      var key = element.getAttribute('data-t');
      if (Object.prototype.hasOwnProperty.call(customTexts, key)) element.textContent = customTexts[key];
    });

    var photos = jsonObject(settings.photos);
    document.querySelectorAll('.slot[data-photo]').forEach(function (slot) {
      var oldKey = slot.getAttribute('data-photo');
      var photo = (config.photos || []).find(function (item) { return item.oldKey === oldKey || item.key === oldKey; });
      var key = photo ? photo.key : oldKey;
      var oldImage = slot.querySelector('img[data-live-photo]');
      if (oldImage) oldImage.remove();
      var photoData = photos[key] || (photo && photo.oldKey ? photos[photo.oldKey] : '') || photos[oldKey];
      if (photoData) {
        var image = new Image();
        image.className = 'photo';
        image.dataset.livePhoto = 'true';
        image.alt = 'Photo du faire-part';
        image.src = photoData;
        slot.appendChild(image);
      }
    });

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
      window.addEventListener('message', function (event) {
        if (!event.data || event.data.type !== 'unique-invite-live-update') return;
        applyWedding(event.data.wedding);
      });
    })
    .catch(function () { config = null; });
})();
