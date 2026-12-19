(function () {
  var query = new URLSearchParams(window.location.search);
  var invitation = window.INVITATION || (window.INVITATION = {});
  var couple = invitation.couple || (invitation.couple = {});
  var opening = invitation.ouverture || (invitation.ouverture = {});
  var dressCode = invitation.dressCode || (invitation.dressCode = {});
  function jsonObject(value) { if (value && typeof value === "object" && !Array.isArray(value)) return value; return {}; }

  if (query.get("a")) couple.n1 = query.get("a");
  if (query.get("b")) couple.n2 = query.get("b");
  if (query.get("d") || query.get("date")) couple.dateCaps = query.get("d") || query.get("date");
  if (query.get("v")) couple.venue = query.get("v");
  if (query.get("c")) couple.city = query.get("c");
  if (query.get("ceremony")) couple.hours = query.get("ceremony");
  if (query.get("rsvp")) couple.rsvpBy = query.get("rsvp");
  if (query.get("title")) invitation.nousNousMarions = query.get("title");
  if (query.get("closing") || query.get("gift")) invitation.cadeau = { texte: query.get("gift") || query.get("closing") };
  if (query.get("opening_hint")) opening.indice = query.get("opening_hint");
  if (query.get("opening_button")) opening.bouton = query.get("opening_button");
  if (query.get("transport")) invitation.transport = { texte: query.get("transport") };
  if (query.get("slug")) invitation.rsvpSlug = query.get("slug");
  if (query.get("dress")) dressCode.tenue = query.get("dress");
  if (query.get("dress_note")) dressCode.precisions = query.get("dress_note");

  var schedule = query.get("schedule");
  if (schedule) {
    try {
      var rows = JSON.parse(schedule);
      if (Array.isArray(rows)) {
        invitation.programme = rows.slice(0, 40).map(function (row) {
          return [row.time || "", row.title || "", row.description || ""];
        });
      }
    } catch (error) {
      console.warn("Programme du faire-part invalide", error);
    }
  }

  var date = query.get("date");
  var ceremony = query.get("ceremony");
  if (date) {
    var time = ceremony && /^\d{1,2}:?\d{2}/.test(ceremony)
      ? ceremony.replace("h", ":")
      : "15:30";
    var normalizedTime = time.includes(":") ? time : `${time}:00`;
    couple.dateMariage = `${date}T${normalizedTime.length === 5 ? normalizedTime : "15:30"}:00+01:00`;
  }

  function formatDate(dateText) {
    if (!dateText) return "";
    var parsed = new Date(dateText + "T12:00:00Z");
    if (Number.isNaN(parsed.getTime())) return dateText;
    return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(parsed);
  }

  function setupEditableText(wedding) {
    var settings = wedding.model_settings || {};
    var elements = settings.elements || {};
    var editable = document.querySelectorAll("[data-t], [data-bind], .slot[data-photo]");
    Array.prototype.forEach.call(editable, function (element) {
      var rawKey = element.getAttribute("data-t") || element.getAttribute("data-bind") || (element.getAttribute("data-photo") ? "photo:" + element.getAttribute("data-photo") : "");
      if (!rawKey) return;
      var key = rawKey;
      if (key === "photo:photo-lieu.jpg") key = "photo:venue_photo";
      var scheduleMatch = /^programme\.(\d+)\.([012])$/.exec(key);
      if (scheduleMatch) {
        var schedule = Array.isArray(wedding.schedule) ? wedding.schedule : [];
        var scheduleRow = schedule[Number(scheduleMatch[1])];
        if (scheduleRow?.id) key = "programme." + scheduleRow.id + "." + scheduleMatch[2];
      }
      var style = elements[key] || elements[rawKey] || {};
      element.dataset.inviteKey = key;
      element.style.cursor = "pointer";
      element.style.outline = "none";
      element.style.textAlign = style.align || "";
      if (style.size) element.style.fontSize = style.size + "px";
      if (style.color) element.style.color = style.color;
      if (style.font) {
        var fonts = { cormorant: "Cormorant Garamond, Georgia, serif", fraunces: "Fraunces, Georgia, serif", italiana: "Italiana, Georgia, serif", playfair: "Playfair Display, Georgia, serif" };
        element.style.fontFamily = fonts[style.font] || "";
      }
      var x = Number(style.x || 0), y = Number(style.y || 0);
      element.style.transform = (x || y) ? `translate(${x}px, ${y}px)` : "";
      element.title = "Modifier cet élément";
      element.onpointerdown = function (event) {
        if (new URLSearchParams(window.location.search).get("mode") !== "preview") return;
        event.preventDefault();
        event.stopPropagation();
        window.parent.postMessage({
          type: "unique-invite-select",
          selection: { key: key, text: element.textContent.trim() }
        }, "*");
      };
      element.onmouseenter = function () {
        if (new URLSearchParams(window.location.search).get("mode") === "preview") {
          element.style.outline = "1px dashed rgba(153,87,58,.75)";
          element.style.outlineOffset = "4px";
        }
      };
      element.onmouseleave = function () { element.style.outline = "none"; };
    });
  }

  function renderRideauProgramme(schedule) {
    var container = document.getElementById('programme-list');
    if (!container) {
      var daySection = document.querySelector('section[data-sec="day"]');
      if (!daySection) return;
      container = document.createElement('div');
      container.id = 'programme-list';
      container.style.cssText = 'margin-top:26px;width:100%';
      daySection.appendChild(container);
    }
    if (!container) return;
    var rows = Array.isArray(schedule) ? schedule.slice(0, 40) : [];
    Array.prototype.forEach.call(container.querySelectorAll('[data-generated-programme-row]'), function (row) { row.remove(); });
    container.innerHTML = '';
    rows.forEach(function (row) {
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
    if (daySection) daySection.hidden = rows.length === 0;
  }

  function applyWedding(wedding) {
    var settings = wedding.model_settings || {};
    var modelId = "invitation-rideau-perles";
    var modelValues = jsonObject(settings.models && settings.models[modelId]);

    function modelValue(key, fallback) {
      return Object.prototype.hasOwnProperty.call(modelValues, key) ? modelValues[key] : fallback;
    }

    var customTexts = Object.assign({}, settings.custom_texts || {});
    if (Object.prototype.hasOwnProperty.call(modelValues, "welcome_message")) customTexts["welcome.message"] = modelValues.welcome_message;
    if (Object.prototype.hasOwnProperty.call(modelValues, "transport")) { customTexts["transport.texte"] = modelValues.transport; }
    if (Object.prototype.hasOwnProperty.call(modelValues, "gift")) { customTexts["cadeau.texte"] = modelValues.gift; }
    if (Object.prototype.hasOwnProperty.call(modelValues, "dress_consigne")) { customTexts["dressCode.consigne"] = modelValues.dress_consigne; }
    if (Object.prototype.hasOwnProperty.call(modelValues, "opening_hint")) { customTexts["ouverture.indice"] = modelValues.opening_hint; }
    if (Object.prototype.hasOwnProperty.call(modelValues, "opening_button")) { customTexts["ouverture.bouton"] = modelValues.opening_button; }
    window.__UNIQUE_INVITE_CUSTOM_TEXTS = customTexts;
    var names = [wedding.partner_one, wedding.partner_two].filter(Boolean).join(" & ");
    couple.n1 = wedding.partner_one || "";
    couple.n2 = wedding.partner_two || "";
    couple.dateCaps = formatDate(wedding.wedding_date);
    couple.venue = wedding.venue_name || "";
    couple.city = wedding.venue_city || "";
    couple.address = wedding.venue_address || "";
    couple.hours = wedding.ceremony_time || "";
    couple.rsvpBy = wedding.rsvp_deadline ? formatDate(wedding.rsvp_deadline) : "";
    invitation.nousNousMarions = wedding.invitation_title || "Nous nous marions";
    invitation.welcome = { message: modelValue("welcome_message", settings.welcome_message || "") };
    invitation.cadeau = { texte: modelValue("gift", settings.gift || wedding.closing_message || "") };
    invitation.transport = { texte: modelValue("transport", settings.transport || "") };
    opening.indice = settings.opening_hint || opening.indice;
    opening.bouton = settings.opening_button || opening.bouton;
    dressCode.tenue = wedding.dress_code || dressCode.tenue;
    dressCode.precisions = wedding.dress_code_note || dressCode.precisions;
    dressCode.consigne = modelValue("dress_consigne", settings.dress_consigne || dressCode.consigne);
    var photos = settings.photos || {};
    Array.prototype.forEach.call(document.querySelectorAll(".slot[data-photo]"), function (slot) {
      var photoKey = slot.getAttribute("data-photo") === "photo-lieu.jpg" ? "venue_photo" : slot.getAttribute("data-photo");
      var oldImage = slot.querySelector("img[data-live-photo]");
      if (oldImage) oldImage.remove();
      var photoData = photos[photoKey] || photos["photo-lieu.jpg"] || photos.venue_photo || "";
      if (photoData) {
        var image = new Image();
        image.className = "photo";
        image.dataset.livePhoto = "true";
        image.alt = "Photo du faire-part";
        image.src = photoData;
        slot.appendChild(image);
      }
    });
    if (Array.isArray(wedding.schedule)) {
      invitation.programme = wedding.schedule.slice(0, 40).map(function (row) {
        return [row.time || "", row.title || "", row.description || ""];
      });
    }

    function get(path) {
      return path.split(".").reduce(function (value, key) {
        return value == null ? undefined : value[key];
      }, invitation);
    }
    Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (element) {
      var value = get(element.getAttribute("data-t"));
      if (value != null) element.textContent = value;
    });

    var namesElement = document.querySelectorAll('[data-bind="c.names"]');
    Array.prototype.forEach.call(namesElement, function (element) { element.textContent = names; });
    var dateElement = document.querySelectorAll('[data-bind="c.dateCaps"]');
    Array.prototype.forEach.call(dateElement, function (element) { element.textContent = couple.dateCaps; });
    var venueElement = document.querySelectorAll('[data-bind="c.venue"]');
    Array.prototype.forEach.call(venueElement, function (element) { element.textContent = couple.venue; });
    var cityElement = document.querySelectorAll('[data-bind="c.cityLine"]');
    Array.prototype.forEach.call(cityElement, function (element) { element.textContent = couple.city; });
    var hoursElement = document.querySelectorAll('[data-bind="c.hours"]');
    Array.prototype.forEach.call(hoursElement, function (element) { element.textContent = couple.hours; });
    var rsvpElement = document.querySelectorAll('[data-bind="c.rsvpBy"]');
    Array.prototype.forEach.call(rsvpElement, function (element) { element.textContent = couple.rsvpBy; });

    renderRideauProgramme(Array.isArray(wedding.schedule) ? wedding.schedule : []);
    var welcomeElement = document.querySelector('[data-t="welcome.message"]');
    if (welcomeElement) {
      var welcomeText = Object.prototype.hasOwnProperty.call(modelValues, 'welcome_message')
        ? modelValues.welcome_message
        : (settings.welcome_message || '');
      welcomeElement.textContent = welcomeText;
      welcomeElement.dataset.inviteKey = 'welcome.message';
    }
    setupEditableText(wedding);
    window.dispatchEvent(new CustomEvent("unique-invite-preview-update", { detail: wedding }));
  }

  var initialElements = {};
  var initialPhotos = {};
  try { initialElements = JSON.parse(query.get("elements") || "{}"); } catch (error) { initialElements = {}; }
  try { initialPhotos = JSON.parse(query.get("photos") || "{}"); } catch (error) { initialPhotos = {}; }
  setupEditableText({ model_settings: { elements: initialElements } });
  if (schedule && Array.isArray(invitation.programme)) {
    var initialScheduleRows = invitation.programme.map(function (row, index) {
      return { id: "initial-" + index, time: row[0] || "", title: row[1] || "", description: row[2] || "" };
    });
    window.setTimeout(function () { renderRideauProgramme(initialScheduleRows); }, 0);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".slot[data-photo]"), function (slot) {
    var photoKey = slot.getAttribute("data-photo");
    if (!initialPhotos[photoKey]) return;
    var image = new Image();
    image.className = "photo";
    image.dataset.livePhoto = "true";
    image.alt = "Photo du faire-part";
    image.src = initialPhotos[photoKey];
    slot.appendChild(image);
  });

  window.addEventListener("message", function (event) {
    if (!event.data || event.data.type !== "unique-invite-live-update") return;
    applyWedding(event.data.wedding);
  });

  window.setTimeout(function () {
    if (typeof window.parent !== "undefined" && window.parent !== window) {
      window.parent.postMessage({ type: "unique-invite-programme-ready" }, "*");
    }
  }, 100);

  window.addEventListener("message", function (event) {
    if (!event.data || event.data.type !== "unique-invite-live-update") return;
    var liveSettings = event.data.wedding.model_settings || {};
    var liveModelValues = jsonObject(liveSettings.models && liveSettings.models["invitation-rideau-perles"]);
    var customTexts = Object.assign({}, liveSettings.custom_texts || {});
    [
      ["welcome_message", "welcome.message"], ["transport", "transport.texte"], ["gift", "cadeau.texte"],
      ["dress_consigne", "dressCode.consigne"], ["opening_hint", "ouverture.indice"], ["opening_button", "ouverture.bouton"]
    ].forEach(function (mapping) {
      if (Object.prototype.hasOwnProperty.call(liveModelValues, mapping[0])) customTexts[mapping[1]] = liveModelValues[mapping[0]];
    });
    window.__UNIQUE_INVITE_CUSTOM_TEXTS = customTexts;
    window.setTimeout(function () {
      document.querySelectorAll("[data-t],[data-bind],[data-invite-key]").forEach(function (element) {
        var key = element.getAttribute("data-t") || element.getAttribute("data-bind") || element.dataset.inviteKey || "";
        if (Object.prototype.hasOwnProperty.call(customTexts, key)) element.textContent = customTexts[key];
      });
    }, 0);
  });
})();
