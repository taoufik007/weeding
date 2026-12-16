import crypto from "node:crypto";
import fs from "node:fs";
import { hasPackageFeature, REGISTRATION_MODELS } from "../src/lib/registration-catalog.js";

const PUBLIC_FIELDS = [
  "id", "partner_one", "partner_two", "wedding_date", "ceremony_time", "venue_name", "venue_city", "venue_address",
  "invitation_title", "welcome_message", "closing_message", "schedule", "dress_code", "dress_code_note", "cover_image",
  "template_id", "theme", "send_mode", "physical_format", "physical_paper", "physical_finish", "physical_quantity",
  "rsvp_deadline", "model_settings", "slug", "is_published", "selected_model_id",
];
const WEDDING_TEXT = {
  partner_one: 120, partner_two: 120, ceremony_time: 40, venue_name: 180, venue_city: 120, venue_address: 255,
  invitation_title: 180, welcome_message: 5000, closing_message: 500, dress_code: 180, dress_code_note: 2000,
  cover_image: 7_000_000, template_id: 80, physical_format: 40, physical_paper: 40, physical_finish: 40,
};
const GUEST_TEXT = { full_name: 120, email: 160, phone: 40, address_line: 200, postal_code: 20, city: 80, country: 60, message: 600 };
const WEDDING_FIELDS = [...Object.keys(WEDDING_TEXT), "wedding_date", "rsvp_deadline", "schedule", "theme", "model_settings", "send_mode", "physical_quantity", "is_published"];
const GUEST_FIELDS = [...Object.keys(GUEST_TEXT), "status", "party_size"];
const MODEL_CONFIGS = new Map();

const text = (value, limit) => String(value ?? "").trim().slice(0, limit);
const normalizeTextEmail = (value) => String(value ?? "").trim().toLowerCase().slice(0, 160);
const dateValue = (value) => {
  if (value === "" || value == null) return null;
  const date = String(value);
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error("Date invalide");
  }
  return date;
};
const jsonObject = (value, fallback = {}) => {
  if (value && typeof value === "object" && !Array.isArray(value)) return value;
  try { const parsed = JSON.parse(value); return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : fallback; } catch { return fallback; }
};
const jsonValue = (value, fallback) => {
  if (value == null) return fallback;
  if (typeof value !== "string") return value;
  try { return JSON.parse(value); } catch { return fallback; }
};
const slugPart = (value) => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 100);

function ensureListIds(list, maxItems = 40) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, maxItems).map((item, index) => {
    const row = { ...item };
    if (typeof row.id !== "string" || !row.id) row.id = `list-${index}`;
    return row;
  });
}

function normalizeIban(value) {
  return String(value ?? "").replace(/\s/g, "").toUpperCase();
}

function isValidIban(value) {
  const iban = normalizeIban(value);
  if (iban.length > 34) return false;
  return /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban);
}

function ensureScheduleIds(schedule) {
  if (!Array.isArray(schedule)) return [];
  return schedule.slice(0, 40).map((item, index) => {
    const row = {
      time: typeof item?.time === "string" ? item.time : String(item?.time ?? ""),
      title: typeof item?.title === "string" ? item.title : String(item?.title ?? ""),
      description: typeof item?.description === "string" ? item.description : String(item?.description ?? ""),
    };
    row.id = typeof item?.id === "string" && item.id ? item.id : `legacy-${index}`;
    return row;
  });
}

function modelConfigFor(modelId) {
  if (!modelId || MODEL_CONFIGS.has(modelId)) return MODEL_CONFIGS.get(modelId) || null;
  const model = REGISTRATION_MODELS.find((item) => item.id === modelId);
  if (!model?.src) return null;
  const directory = model.src.replace(/\/[^/]+$/, "");
  try {
    const config = JSON.parse(fs.readFileSync(new URL(`../public${directory}/config.json`, import.meta.url), "utf8"));
    MODEL_CONFIGS.set(modelId, config);
    return config;
  } catch {
    MODEL_CONFIGS.set(modelId, null);
    return null;
  }
}

function modelStoredValues(modelSettings, modelId) {
  const settings = jsonObject(modelSettings);
  const models = jsonObject(settings.models);
  return { settings, models, values: jsonObject(models[modelId]) };
}

function modelFieldValue(settings, modelId, field) {
  const stored = modelStoredValues(settings, modelId);
  if (Object.hasOwn(stored.values, field.key)) return stored.values[field.key];
  for (const legacyKey of field.legacyModelKeys || []) {
    if (Object.hasOwn(stored.settings, legacyKey)) return stored.settings[legacyKey];
  }
  if (field.domKey && stored.settings.custom_texts && Object.hasOwn(stored.settings.custom_texts, field.domKey)) {
    return stored.settings.custom_texts[field.domKey];
  }
  return Object.hasOwn(field, "default") ? field.default : "";
}

function validateModelElementStyles(existingSettings, nextSettings, modelConfig) {
  if (!modelConfig) return;
  const existingElements = jsonObject(existingSettings.elements);
  const nextElements = jsonObject(nextSettings.elements);
  const allowedColors = new Set((modelConfig.allowedColors || []).map((item) => item.value));
  const allowedFonts = new Set((modelConfig.allowedFonts || []).map((item) => item.id));

  for (const [key, style] of Object.entries(nextElements)) {
    if (!style || typeof style !== "object") continue;
    if (style.color && style.color !== existingElements[key]?.color && !allowedColors.has(style.color)) {
      throw new Error("Couleur non autorisée pour ce modèle.");
    }
    if (style.font && style.font !== existingElements[key]?.font && !allowedFonts.has(style.font)) {
      throw new Error("Police non autorisée pour ce modèle.");
    }
    if (style.align && !["left", "center", "right"].includes(style.align)) {
      throw new Error("Alignement invalide.");
    }
    if (style.size != null) {
      const size = Number(style.size);
      if (!Number.isFinite(size) || size < 8 || size > 120) throw new Error("Taille de texte invalide.");
    }
  }
}

function modelFieldWarnings(wedding, modelConfig) {
  if (!modelConfig) return [];
  const settings = jsonObject(wedding.model_settings);
  const warnings = [];
  for (const field of modelConfig.fields || []) {
    if (field.type === "list" && field.storage === "model") {
      const migration = modelConfig.migration?.[field.key];
      if (migration?.warnIfLooksLikeProgramme && Array.isArray(wedding.schedule) && wedding.schedule.length >= 2) {
        const looksLikeProgramme = wedding.schedule.slice(0, 4).filter((row) => /^([01]?\d|2[0-3])([h:][0-5]?\d?|h?\d{0,2})?/i.test(String(row.time || ""))).length >= 2;
        if (looksLikeProgramme) warnings.push({ key: `migration.${field.key}`, message: "wedding.schedule ressemble à un programme. Il n'a pas été vidé ni transformé en menu.", migration: true });
      }
    }

    if (field.type === "schedule") {
      for (const row of wedding.schedule || []) {
        for (const rowField of field.rowFields || []) {
          const value = row[rowField.key];
          if (typeof value === "string" && value.length > rowField.maxLength) {
            warnings.push({ key: `schedule.${row.id}.${rowField.key}`, message: `Le texte ${rowField.label} du programme contient plus de ${rowField.maxLength} caractères. Il n'a pas été tronqué.`, maxLength: rowField.maxLength });
          }
        }
      }
      continue;
    }
    if (!field.maxLength) continue;
    if (field.storage === "wedding") {
      const value = wedding[field.key];
      if (typeof value === "string" && value.length > field.maxLength) {
        warnings.push({ key: field.key, message: `Le texte ${field.label} contient plus de ${field.maxLength} caractères. Il n'a pas été tronqué.`, maxLength: field.maxLength });
      }
      continue;
    }
    if (field.storage !== "model") continue;
    let value = modelFieldValue(settings, modelConfig.modelId, field);
    if ((value === undefined || value === null || value === "") && Object.hasOwn(field, "default")) value = field.default;
    if (field.type === "iban" && typeof value === "string" && value) {
      const iban = normalizeIban(value);
      if (iban.length > 34 || !isValidIban(iban)) {
        warnings.push({ key: field.key, message: "L'IBAN ancien est invalide ou dépasse 34 caractères sans les espaces. Il n'a pas été tronqué.", maxLength: 34 });
      }
      continue;
    }
    if (typeof value === "string" && value.length > field.maxLength) {
      warnings.push({ key: field.key, message: `Le texte ${field.label} contient plus de ${field.maxLength} caractères. Il n'a pas été tronqué.`, maxLength: field.maxLength });
    }
  }
  return warnings;
}

function validateConfiguredModelField(field, incoming, existingValue) {
  if (field.type === "list") {
    if (!Array.isArray(incoming)) throw new Error(`Le champ ${field.label} doit être une liste.`);
    if (incoming.length > (field.maxItems || 40)) throw new Error(`Le champ ${field.label} dépasse ${field.maxItems || 40} lignes.`);
    const ids = new Set();
    for (const row of incoming) {
      if (typeof row.id !== "string" || !row.id) throw new Error(`Chaque ligne de ${field.label} doit avoir un identifiant permanent.`);
      if (ids.has(row.id)) throw new Error(`Les identifiants de ${field.label} doivent être uniques.`);
      ids.add(row.id);
      for (const rowField of field.rowFields || []) {
        const rowValue = String(row[rowField.key] ?? "");
        if (rowValue.length > rowField.maxLength) throw new Error(`Le champ ${rowField.label} de ${field.label} dépasse ${rowField.maxLength} caractères.`);
      }
    }
    return ensureListIds(incoming, field.maxItems || 40);
  }
  if (field.type === "iban") {
    const iban = normalizeIban(incoming);
    if (iban && !isValidIban(iban)) {
      if (iban !== normalizeIban(existingValue)) throw new Error("IBAN invalide.");
    }
    return iban;
  }
  const textValue = String(incoming ?? "");
  if (textValue.length > field.maxLength && textValue !== String(existingValue ?? "")) {
    throw new Error(`Le champ ${field.label} dépasse ${field.maxLength} caractères.`);
  }
  return textValue;
}

function configuredWeddingField(field, value, existingValue) {
  if (field.type === "date") return dateValue(value);
  if (field.type === "schedule") {
    if (!Array.isArray(value) || value.length > (field.maxItems || 40)) throw new Error("Programme invalide");
    const existingRows = ensureScheduleIds(jsonValue(existingValue, []));
    const nextRows = ensureScheduleIds(value);
    for (const rowField of field.rowFields || []) {
      nextRows.forEach((row, index) => {
        const incoming = String(row[rowField.key] ?? "");
        const existingRow = existingRows.find((item) => item.id === row.id) || existingRows[index] || {};
        if (incoming.length > rowField.maxLength && incoming !== String(existingRow[rowField.key] ?? "")) {
          throw new Error(`Le champ ${rowField.label} du programme dépasse ${rowField.maxLength} caractères.`);
        }
      });
    }
    return JSON.stringify(nextRows);
  }
  const incoming = String(value ?? "");
  if (incoming.length > field.maxLength && incoming !== String(existingValue ?? "")) {
    throw new Error(`Le champ ${field.label} dépasse ${field.maxLength} caractères.`);
  }
  const result = incoming;
  if (field.required && !result.trim()) throw new Error(`Le champ ${field.label} est obligatoire.`);
  return result;
}

function weddingField(key, value) {
  if (key === "wedding_date" || key === "rsvp_deadline") return dateValue(value);
  if (key === "schedule") {
    if (!Array.isArray(value) || value.length > 40) throw new Error("Programme invalide");
    return JSON.stringify(ensureScheduleIds(value));
  }
  if (key === "theme") {
    const result = jsonObject(value);
    if (JSON.stringify(result).length > 20_000) throw new Error("Thème trop volumineux");
    return JSON.stringify(result);
  }
  if (key === "model_settings") {
    const result = jsonObject(value);
    if (JSON.stringify(result).length > 7_000_000) throw new Error("Paramètres du modèle ou photos trop volumineux");
    return JSON.stringify(result);
  }
  if (key === "send_mode") {
    if (!["digital", "postal", "both"].includes(value)) throw new Error("Mode d'envoi invalide");
    return value;
  }
  if (key === "physical_quantity") {
    const number = Number(value);
    if (!Number.isInteger(number) || number < 0 || number > 10000) throw new Error("Quantité invalide");
    return number;
  }
  if (key === "is_published") return value === true || value === 1 || value === "1";
  if (!(key in WEDDING_TEXT)) throw new Error("Champ non autorisé");
  const result = text(value, WEDDING_TEXT[key]);
  if ((key === "partner_one" || key === "partner_two") && !result) throw new Error("Les deux prénoms sont obligatoires");
  return result;
}

function guestField(key, value) {
  if (key === "status") {
    if (!["pending", "confirmed", "declined"].includes(value)) throw new Error("Statut invalide");
    return value;
  }
  if (key === "party_size") {
    const size = Number(value);
    if (!Number.isInteger(size) || size < 1 || size > 20) throw new Error("Nombre de convives invalide");
    return size;
  }
  if (!(key in GUEST_TEXT)) throw new Error("Champ non autorisé");
  return text(value, GUEST_TEXT[key]);
}

function migrateModelSettings(settingsValue, schedule, modelConfig) {
  const settings = jsonObject(settingsValue);
  const models = jsonObject(settings.models);
  const modelValues = jsonObject(models[modelConfig.modelId]);

  for (const field of modelConfig.fields || []) {
    if (field.type === "list" && field.storage === "model") {
      const migration = modelConfig.migration?.[field.key];
      if (migration) {
        const sourceRows = migration.source === "schedule"
          ? schedule.slice(0, migration.maxItems || field.maxItems || 40)
          : [];
        const existingList = modelValues[field.key];

        if (!Array.isArray(existingList) || existingList.length === 0) {
          const targetFields = migration.targetFields || (field.rowFields || []).map((rowField) => rowField.key);
          const sourceFields = migration.sourceFields || targetFields;
          modelValues[field.key] = sourceRows.map((row, index) => {
            const migratedRow = { id: `legacy-${migration.legacyPrefix || field.domKey}-${index}` };
            targetFields.forEach((targetKey, targetIndex) => {
              const sourceKey = sourceFields[targetIndex];
              let value = row[sourceKey] || "";
              const legacyKey = `${migration.legacyPrefix || field.domKey}.${index}.${targetIndex}`;
              if (settings.custom_texts && Object.hasOwn(settings.custom_texts, legacyKey)) value = settings.custom_texts[legacyKey];
              migratedRow[targetKey] = value;
            });
            return migratedRow;
          });
        }

        const listRows = ensureListIds(modelValues[field.key], migration.maxItems || field.maxItems || 40);
        modelValues[field.key] = listRows;
        const customTexts = jsonObject(settings.custom_texts);
        const elements = jsonObject(settings.elements);

        listRows.forEach((row, index) => {
          (migration.targetFields || (field.rowFields || []).map((rowField) => rowField.key)).forEach((targetKey, targetIndex) => {
            const legacyKey = `${migration.legacyPrefix || field.domKey}.${index}.${targetIndex}`;
            const stableKey = `${migration.legacyPrefix || field.domKey}.${row.id}.${targetIndex}`;
            if (Object.hasOwn(customTexts, legacyKey) && !Object.hasOwn(customTexts, stableKey)) customTexts[stableKey] = customTexts[legacyKey];
            if (Object.hasOwn(elements, legacyKey) && !Object.hasOwn(elements, stableKey)) elements[stableKey] = elements[legacyKey];
          });
        });
        settings.custom_texts = customTexts;
        settings.elements = elements;
      }
      continue;
    }

    if (field.storage !== "model") continue;
    if (!Object.hasOwn(modelValues, field.key)) {
      const legacyValue = field.legacyModelKeys?.find((key) => Object.hasOwn(settings, key));
      if (legacyValue) modelValues[field.key] = settings[legacyValue];
      else if (field.domKey && settings.custom_texts && Object.hasOwn(settings.custom_texts, field.domKey)) {
        modelValues[field.key] = settings.custom_texts[field.domKey];
      }
    }
  }

  const elements = jsonObject(settings.elements);
  const migratedElements = { ...elements };
  schedule.forEach((row, index) => {
    if (!row.id) return;
    ["0", "1", "2"].forEach((suffix) => {
      const oldKey = `programme.${index}.${suffix}`;
      const newKey = `programme.${row.id}.${suffix}`;
      if (Object.hasOwn(elements, oldKey) && !Object.hasOwn(migratedElements, newKey)) migratedElements[newKey] = elements[oldKey];
      delete migratedElements[oldKey];
    });
  });
  settings.elements = migratedElements;

  const customTexts = jsonObject(settings.custom_texts);
  const migratedCustomTexts = { ...customTexts };
  schedule.forEach((row, index) => {
    ["0", "1", "2"].forEach((suffix) => {
      const oldKey = `programme.${index}.${suffix}`;
      const newKey = `programme.${row.id}.${suffix}`;
      if (Object.hasOwn(customTexts, oldKey) && !Object.hasOwn(migratedCustomTexts, newKey)) migratedCustomTexts[newKey] = customTexts[oldKey];
      delete migratedCustomTexts[oldKey];
    });
  });
  settings.custom_texts = migratedCustomTexts;

  for (const photo of modelConfig.photos || []) {
    if (photo.oldKey && settings.photos?.[photo.oldKey] && !settings.photos?.[photo.key]) {
      settings.photos = { ...settings.photos, [photo.key]: settings.photos[photo.oldKey] };
    }
  }

  models[modelConfig.modelId] = modelValues;
  settings.models = models;
  return settings;
}

function formatWedding(row) {
  if (!row) return row;
  let schedule = ensureScheduleIds(jsonValue(row.schedule, []));
  const modelConfig = modelConfigFor(row.selected_model_id);
  if (!schedule.length && modelConfig) {
    const scheduleField = (modelConfig.fields || []).find((field) => field.type === "schedule");
    if (Array.isArray(scheduleField?.default)) schedule = ensureScheduleIds(scheduleField.default);
  }
  return {
    ...row,
    schedule,
    theme: jsonObject(row.theme),
    model_settings: modelConfig ? migrateModelSettings(row.model_settings, schedule, modelConfig) : jsonObject(row.model_settings),
    physical_quantity: Number(row.physical_quantity),
    is_published: Boolean(row.is_published),
  };
}
function formatGuest(row) { return row && { ...row, party_size: Number(row.party_size) }; }

const budgetAmount = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0 || amount > 9999999999) throw new Error("Montant invalide");
  return Math.round(amount * 100) / 100;
};

function formatBudgetItem(row) {
  return row && {
    ...row,
    planned_amount: Number(row.planned_amount),
    paid_amount: Number(row.paid_amount),
    paid: Boolean(row.paid),
  };
}

function formatSeatingTable(row) {
  return row && { ...row, capacity: Number(row.capacity), sort_order: Number(row.sort_order) };
}

function formatSeatingAssignment(row) {
  return row && { ...row, seat_number: row.seat_number == null ? null : Number(row.seat_number) };
}

export function registerWeddingRoutes(app, { db, sessionUser, publicRsvpLimiter }) {
  const auth = async (req, res, next) => {
    try {
      req.user = await sessionUser(req);
      if (!req.user) return res.status(401).json({ error: "Connexion requise." });
      next();
    } catch (error) { next(error); }
  };
  const owner = async (req, res, next) => {
    try {
      const [rows] = await db.execute(
        `SELECT w.id, w.owner_id, w.model_settings,
          COALESCE(w.selected_model_id,
            (SELECT po.model_id FROM package_orders po
             WHERE po.user_id=w.owner_id AND po.status='approved' AND po.access_expires_at > UTC_TIMESTAMP()
             ORDER BY po.approved_at DESC, po.created_at DESC LIMIT 1)
          ) AS selected_model_id
         FROM weddings w WHERE w.id=? AND w.owner_id=? LIMIT 1`,
        [req.params.weddingId, req.user.id],
      );
      if (!rows[0]) return res.status(404).json({ error: "Faire-part introuvable." });
      req.wedding = rows[0];
      next();
    } catch (error) { next(error); }
  };
  const requirePlan = (minimum) => (req, res, next) => {
    if (req.user.role === "admin" || hasPackageFeature(req.user.packageKey, minimum)) return next();
    return res.status(403).json({ error: `Cette fonction nécessite le pack ${minimum === "standard" ? "Standard" : "Premium"}.`, code: "package_upgrade_required" });
  };

  app.get("/api/weddings", auth, async (req, res, next) => {
    try {
      const [rows] = await db.execute(
        `SELECT w.*,
         (SELECT COUNT(*) FROM guests g WHERE g.wedding_id=w.id) AS guest_total,
         (SELECT COUNT(*) FROM guests g WHERE g.wedding_id=w.id AND g.status='confirmed') AS guest_confirmed,
         (SELECT COUNT(*) FROM guests g WHERE g.wedding_id=w.id AND g.status='declined') AS guest_declined,
         (SELECT COUNT(*) FROM guests g WHERE g.wedding_id=w.id AND g.status='pending') AS guest_pending
         FROM weddings w WHERE w.owner_id=? ORDER BY w.created_at DESC LIMIT 50`,
        [req.user.id],
      );
      res.json({ weddings: rows.map((row) => ({ ...formatWedding(row), created_date: row.created_at, guest_total: Number(row.guest_total || 0), guest_confirmed: Number(row.guest_confirmed || 0), guest_declined: Number(row.guest_declined || 0), guest_pending: Number(row.guest_pending || 0) })) });
    } catch (error) { next(error); }
  });

  app.post("/api/weddings", auth, async (req, res, next) => {
    try {
      const body = req.body || {};
      const values = {};
      for (const key of WEDDING_FIELDS) if (Object.hasOwn(body, key) && key !== "is_published") values[key] = weddingField(key, body[key]);
      values.partner_one = weddingField("partner_one", body.partner_one);
      values.partner_two = weddingField("partner_two", body.partner_two);
      const defaults = {
        wedding_date: null, ceremony_time: "16h00", venue_name: "", venue_city: "", venue_address: "", invitation_title: "Nous nous marions",
        welcome_message: "", closing_message: "", schedule: "[]", dress_code: "", dress_code_note: "", cover_image: "", model_settings: "{}", template_id: "edition-luxe",
        theme: "{}", send_mode: "digital", physical_format: "double", physical_paper: "mat", physical_finish: "aucune", physical_quantity: 60, rsvp_deadline: null,
      };
      const data = { ...defaults, ...values, package_order_id: null, selected_model_id: null };
      if (req.user.role !== "admin" && req.user.packageKey) {
        const [orders] = await db.execute(
          `SELECT id, model_id FROM package_orders
           WHERE user_id = ? AND status = 'approved' AND access_expires_at > UTC_TIMESTAMP()
           ORDER BY approved_at DESC, created_at DESC LIMIT 1`,
          [req.user.id],
        );
        const order = orders[0];
        if (!order) return res.status(403).json({ error: "Aucun pack actif n'est associé à ce compte." });
        const [existingWeddings] = await db.execute("SELECT id FROM weddings WHERE owner_id = ? LIMIT 1", [req.user.id]);
        if (existingWeddings[0]) return res.status(409).json({ error: "Ce pack comprend un seul faire-part. Ouvrez celui qui existe déjà depuis votre espace." });
        const selectedModel = REGISTRATION_MODELS.find((item) => item.id === order.model_id);
        if (!selectedModel?.templateId) return res.status(409).json({ error: "Le modèle associé au pack n'est pas disponible." });
        data.package_order_id = order.id;
        data.template_id = selectedModel.templateId;
        data.selected_model_id = selectedModel.id;
      }
      const id = crypto.randomUUID();
      const slug = `${slugPart(data.partner_one) || "noces"}-${slugPart(data.partner_two) || "mariage"}-${crypto.randomBytes(4).toString("hex")}`;
      const columns = ["id", "owner_id", ...Object.keys(data), "slug", "is_published"];
      await db.execute(`INSERT INTO weddings (${columns.join(",")}) VALUES (${columns.map(() => "?").join(",")})`, [id, req.user.id, ...Object.values(data), slug, true]);
      const [rows] = await db.execute("SELECT * FROM weddings WHERE id=?", [id]);
      res.status(201).json({ wedding: formatWedding(rows[0]) });
    } catch (error) {
      if (error?.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Ce pack possède déjà un faire-part." });
      next(error);
    }
  });

  app.get("/api/weddings/:weddingId", auth, owner, async (req, res, next) => {
    try {
      const [rows] = await db.execute("SELECT * FROM weddings WHERE id=?", [req.wedding.id]);
      const wedding = formatWedding(rows[0]);
      wedding.selected_model_id = wedding.selected_model_id || req.wedding.selected_model_id;
      if (wedding.selected_model_id) {
        const selectedModel = REGISTRATION_MODELS.find((item) => item.id === wedding.selected_model_id);
        if (selectedModel) wedding.template_id = selectedModel.templateId;
      }
      const warnings = modelFieldWarnings(wedding, modelConfigFor(wedding.selected_model_id));
      res.json({ wedding, warnings });
    } catch (error) { next(error); }
  });

  app.patch("/api/weddings/:weddingId", auth, owner, async (req, res, next) => {
    try {
      if (req.wedding.selected_model_id && Object.hasOwn(req.body || {}, "template_id")) {
        const selectedModel = REGISTRATION_MODELS.find((item) => item.id === req.wedding.selected_model_id);
        if (selectedModel && req.body.template_id !== selectedModel.templateId) {
          return res.status(403).json({ error: "Votre pack permet de modifier ce modèle uniquement." });
        }
      }
      const updates = [];
      const values = [];
      const [existingRows] = await db.execute("SELECT * FROM weddings WHERE id=? LIMIT 1", [req.wedding.id]);
      const existingWedding = existingRows[0] || {};
      const modelConfig = modelConfigFor(req.wedding.selected_model_id);
      const existingSettings = jsonObject(req.wedding.model_settings);
      let nextSettings = existingSettings;

      for (const key of WEDDING_FIELDS) {
        if (key === "model_settings" || !Object.hasOwn(req.body || {}, key)) continue;
        const modelField = modelConfig?.fields?.find((item) => item.key === key);
        if (modelField?.storage === "model") continue;
        const field = modelConfig?.fields?.find((item) => item.storage === "wedding" && item.key === key);
        if (field) {
          updates.push(`${key}=?`);
          values.push(configuredWeddingField(field, req.body[key], existingWedding[key]));
        } else {
          updates.push(`${key}=?`);
          values.push(weddingField(key, req.body[key]));
        }
      }

      if (modelConfig) {
        const settings = jsonObject(Object.hasOwn(req.body || {}, "model_settings") ? req.body.model_settings : nextSettings);
        const models = jsonObject(settings.models);
        const modelValues = jsonObject(models[modelConfig.modelId]);
        const bodyModelValues = jsonObject(jsonObject(req.body?.model_settings).models?.[modelConfig.modelId]);

        for (const field of modelConfig.fields || []) {
          if (field.storage !== "model") continue;
          if (!Object.hasOwn(req.body || {}, field.key) && !Object.hasOwn(bodyModelValues, field.key)) continue;
          const rawIncoming = Object.hasOwn(req.body || {}, field.key) ? req.body[field.key] : bodyModelValues[field.key];
          const existing = modelFieldValue(settings, modelConfig.modelId, field);
          const incoming = ["list", "iban"].includes(field.type)
            ? validateConfiguredModelField(field, rawIncoming, existing)
            : rawIncoming;
          if (!["list", "iban"].includes(field.type)) {
            const incomingText = String(incoming ?? "");
            if (incomingText.length > field.maxLength && incomingText !== String(existing ?? "")) {
              throw new Error(`Le champ ${field.label} dépasse ${field.maxLength} caractères.`);
            }
          }

          modelValues[field.key] = incoming;
          if (field.domKey) {
            settings.custom_texts = jsonObject(settings.custom_texts);
            settings.custom_texts[field.domKey] = incoming;
          }
          for (const legacyKey of field.legacyModelKeys || []) {
            settings[legacyKey] = incoming;
          }
        }

        models[modelConfig.modelId] = modelValues;
        settings.models = models;
        nextSettings = settings;
        validateModelElementStyles(existingSettings, nextSettings, modelConfig);

        if (Object.keys(modelValues).length || JSON.stringify(nextSettings) !== JSON.stringify(existingSettings)) {
          updates.push("model_settings=?");
          values.push(JSON.stringify(nextSettings));
        }
      }
      if (!updates.length) return res.status(400).json({ error: "Aucun champ à enregistrer." });
      values.push(req.wedding.id, req.user.id);
      await db.execute(`UPDATE weddings SET ${updates.join(",")} WHERE id=? AND owner_id=?`, values);
      const [rows] = await db.execute("SELECT * FROM weddings WHERE id=?", [req.wedding.id]);
      const wedding = formatWedding(rows[0]);
      wedding.selected_model_id = wedding.selected_model_id || req.wedding.selected_model_id;
      if (wedding.selected_model_id) {
        const selectedModel = REGISTRATION_MODELS.find((item) => item.id === wedding.selected_model_id);
        if (selectedModel) wedding.template_id = selectedModel.templateId;
      }
      const warnings = modelFieldWarnings(wedding, modelConfigFor(wedding.selected_model_id));
      res.json({ wedding, warnings });
    } catch (error) { next(error); }
  });

  app.get("/api/weddings/:weddingId/budget", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const [rows] = await db.execute(
        "SELECT * FROM budget_items WHERE wedding_id=? AND owner_id=? ORDER BY due_date IS NULL, due_date ASC, created_at DESC",
        [req.wedding.id, req.user.id],
      );
      res.json({ items: rows.map(formatBudgetItem) });
    } catch (error) { next(error); }
  });

  app.post("/api/weddings/:weddingId/budget", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const title = text(req.body?.title, 160);
      if (!title) return res.status(400).json({ error: "Le titre du poste budgétaire est obligatoire." });
      const category = text(req.body?.category, 80) || "Autre";
      const plannedAmount = budgetAmount(req.body?.planned_amount ?? 0);
      const paidAmount = budgetAmount(req.body?.paid_amount ?? 0);
      const dueDate = dateValue(req.body?.due_date);
      const paid = req.body?.paid === true || req.body?.paid === 1 || req.body?.paid === "1";
      const id = crypto.randomUUID();
      await db.execute(
        "INSERT INTO budget_items (id,wedding_id,owner_id,title,category,planned_amount,paid_amount,due_date,paid) VALUES (?,?,?,?,?,?,?,?,?)",
        [id, req.wedding.id, req.user.id, title, category, plannedAmount, paidAmount, dueDate, paid],
      );
      const [rows] = await db.execute("SELECT * FROM budget_items WHERE id=? AND owner_id=?", [id, req.user.id]);
      res.status(201).json({ item: formatBudgetItem(rows[0]) });
    } catch (error) { next(error); }
  });

  app.patch("/api/weddings/:weddingId/budget/:itemId", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const updates = [];
      const values = [];
      const body = req.body || {};
      if (Object.hasOwn(body, "title")) {
        const title = text(body.title, 160);
        if (!title) return res.status(400).json({ error: "Le titre du poste budgétaire est obligatoire." });
        updates.push("title=?"); values.push(title);
      }
      if (Object.hasOwn(body, "category")) { updates.push("category=?"); values.push(text(body.category, 80) || "Autre"); }
      if (Object.hasOwn(body, "planned_amount")) { updates.push("planned_amount=?"); values.push(budgetAmount(body.planned_amount)); }
      if (Object.hasOwn(body, "paid_amount")) { updates.push("paid_amount=?"); values.push(budgetAmount(body.paid_amount)); }
      if (Object.hasOwn(body, "due_date")) { updates.push("due_date=?"); values.push(dateValue(body.due_date)); }
      if (Object.hasOwn(body, "paid")) {
        updates.push("paid=?");
        values.push(body.paid === true || body.paid === 1 || body.paid === "1");
      }
      if (!updates.length) return res.status(400).json({ error: "Aucun champ à enregistrer." });
      values.push(req.params.itemId, req.wedding.id, req.user.id);
      const [result] = await db.execute(
        `UPDATE budget_items SET ${updates.join(",")} WHERE id=? AND wedding_id=? AND owner_id=?`,
        values,
      );
      if (!result.affectedRows) return res.status(404).json({ error: "Poste budgétaire introuvable." });
      const [rows] = await db.execute("SELECT * FROM budget_items WHERE id=? AND wedding_id=? AND owner_id=?", [req.params.itemId, req.wedding.id, req.user.id]);
      res.json({ item: formatBudgetItem(rows[0]) });
    } catch (error) { next(error); }
  });

  app.delete("/api/weddings/:weddingId/budget/:itemId", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const [result] = await db.execute("DELETE FROM budget_items WHERE id=? AND wedding_id=? AND owner_id=?", [req.params.itemId, req.wedding.id, req.user.id]);
      if (!result.affectedRows) return res.status(404).json({ error: "Poste budgétaire introuvable." });
      res.json({ success: true });
    } catch (error) { next(error); }
  });

  app.get("/api/weddings/:weddingId/seating", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const [tables] = await db.execute("SELECT * FROM seating_tables WHERE wedding_id=? AND owner_id=? ORDER BY sort_order ASC, created_at ASC", [req.wedding.id, req.user.id]);
      const [assignments] = await db.execute(
        `SELECT sa.*, g.full_name AS guest_name
         FROM seating_assignments sa
         JOIN guests g ON g.id=sa.guest_id
         WHERE sa.wedding_id=? AND sa.owner_id=?
         ORDER BY sa.created_at ASC`,
        [req.wedding.id, req.user.id],
      );
      res.json({ tables: tables.map(formatSeatingTable), assignments: assignments.map(formatSeatingAssignment) });
    } catch (error) { next(error); }
  });

  app.post("/api/weddings/:weddingId/seating/tables", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const name = text(req.body?.name, 120);
      if (!name) return res.status(400).json({ error: "Le nom de la table est obligatoire." });
      const capacity = Number(req.body?.capacity ?? 8);
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > 50) return res.status(400).json({ error: "Capacité invalide." });
      const sortOrder = Number(req.body?.sort_order ?? 0);
      if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 10000) return res.status(400).json({ error: "Ordre invalide." });
      const id = crypto.randomUUID();
      await db.execute("INSERT INTO seating_tables (id,wedding_id,owner_id,name,capacity,sort_order) VALUES (?,?,?,?,?,?)", [id, req.wedding.id, req.user.id, name, capacity, sortOrder]);
      const [rows] = await db.execute("SELECT * FROM seating_tables WHERE id=? AND owner_id=?", [id, req.user.id]);
      res.status(201).json({ table: formatSeatingTable(rows[0]) });
    } catch (error) { next(error); }
  });

  app.patch("/api/weddings/:weddingId/seating/tables/:tableId", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const updates = [];
      const values = [];
      const body = req.body || {};
      if (Object.hasOwn(body, "name")) {
        const name = text(body.name, 120);
        if (!name) return res.status(400).json({ error: "Le nom de la table est obligatoire." });
        updates.push("name=?"); values.push(name);
      }
      if (Object.hasOwn(body, "capacity")) {
        const capacity = Number(body.capacity);
        if (!Number.isInteger(capacity) || capacity < 1 || capacity > 50) return res.status(400).json({ error: "Capacité invalide." });
        updates.push("capacity=?"); values.push(capacity);
      }
      if (Object.hasOwn(body, "sort_order")) {
        const sortOrder = Number(body.sort_order);
        if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 10000) return res.status(400).json({ error: "Ordre invalide." });
        updates.push("sort_order=?"); values.push(sortOrder);
      }
      if (!updates.length) return res.status(400).json({ error: "Aucun champ à enregistrer." });
      values.push(req.params.tableId, req.wedding.id, req.user.id);
      const [result] = await db.execute(`UPDATE seating_tables SET ${updates.join(",")} WHERE id=? AND wedding_id=? AND owner_id=?`, values);
      if (!result.affectedRows) return res.status(404).json({ error: "Table introuvable." });
      const [rows] = await db.execute("SELECT * FROM seating_tables WHERE id=? AND wedding_id=? AND owner_id=?", [req.params.tableId, req.wedding.id, req.user.id]);
      res.json({ table: formatSeatingTable(rows[0]) });
    } catch (error) { next(error); }
  });

  app.delete("/api/weddings/:weddingId/seating/tables/:tableId", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const [result] = await db.execute("DELETE FROM seating_tables WHERE id=? AND wedding_id=? AND owner_id=?", [req.params.tableId, req.wedding.id, req.user.id]);
      if (!result.affectedRows) return res.status(404).json({ error: "Table introuvable." });
      res.json({ success: true });
    } catch (error) { next(error); }
  });

  app.post("/api/weddings/:weddingId/seating/assignments", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const tableId = text(req.body?.table_id, 36);
      const guestId = text(req.body?.guest_id, 36);
      if (!tableId || !guestId) return res.status(400).json({ error: "Table et invité sont obligatoires." });
      const [[tableRows], [guestRows]] = await Promise.all([
        db.execute("SELECT id, capacity FROM seating_tables WHERE id=? AND wedding_id=? AND owner_id=?", [tableId, req.wedding.id, req.user.id]),
        db.execute("SELECT id FROM guests WHERE id=? AND wedding_id=? AND owner_id=?", [guestId, req.wedding.id, req.user.id]),
      ]);
      if (!tableRows[0]) return res.status(404).json({ error: "Table introuvable." });
      if (!guestRows[0]) return res.status(404).json({ error: "Invité introuvable." });
      const [countRows] = await db.execute("SELECT COUNT(*) AS total FROM seating_assignments WHERE table_id=?", [tableId]);
      if (Number(countRows[0].total) >= Number(tableRows[0].capacity)) return res.status(409).json({ error: "Cette table a atteint sa capacité." });
      const seatNumber = req.body?.seat_number == null || req.body?.seat_number === "" ? null : Number(req.body.seat_number);
      if (seatNumber !== null && (!Number.isInteger(seatNumber) || seatNumber < 1 || seatNumber > 50)) return res.status(400).json({ error: "Numéro de siège invalide." });
      const id = crypto.randomUUID();
      await db.execute("INSERT INTO seating_assignments (id,wedding_id,owner_id,table_id,guest_id,seat_number) VALUES (?,?,?,?,?,?)", [id, req.wedding.id, req.user.id, tableId, guestId, seatNumber]);
      const [rows] = await db.execute(
        `SELECT sa.*, g.full_name AS guest_name FROM seating_assignments sa JOIN guests g ON g.id=sa.guest_id WHERE sa.id=?`,
        [id],
      );
      res.status(201).json({ assignment: formatSeatingAssignment(rows[0]) });
    } catch (error) {
      if (error?.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Cet invité est déjà placé." });
      next(error);
    }
  });

  app.delete("/api/weddings/:weddingId/seating/assignments/:assignmentId", auth, requirePlan("premium"), owner, async (req, res, next) => {
    try {
      const [result] = await db.execute("DELETE FROM seating_assignments WHERE id=? AND wedding_id=? AND owner_id=?", [req.params.assignmentId, req.wedding.id, req.user.id]);
      if (!result.affectedRows) return res.status(404).json({ error: "Affectation introuvable." });
      res.json({ success: true });
    } catch (error) { next(error); }
  });

  app.get("/api/weddings/:weddingId/guests", auth, requirePlan("standard"), owner, async (req, res, next) => {
    try {
      const clauses = ["wedding_id=?"];
      const params = [req.wedding.id];
      if (["pending", "confirmed", "declined"].includes(req.query.status)) { clauses.push("status=?"); params.push(req.query.status); }
      const search = text(req.query.search, 120);
      if (search) { clauses.push("full_name LIKE ?"); params.push(`%${search}%`); }
      const [guestResult, pendingResult, statsResult] = await Promise.all([
        db.execute(`SELECT * FROM guests WHERE ${clauses.join(" AND ")} ORDER BY created_at DESC LIMIT 300`, params),
        db.execute("SELECT * FROM guests WHERE wedding_id=? AND status='pending' ORDER BY created_at DESC LIMIT 200", [req.wedding.id]),
        db.execute("SELECT COUNT(*) total, SUM(status='confirmed') confirmed, SUM(status='declined') declined, SUM(status='pending') pending FROM guests WHERE wedding_id=?", [req.wedding.id]),
      ]);
      const stats = statsResult[0][0];
      res.json({ guests: guestResult[0].map(formatGuest), pendingGuests: pendingResult[0].map(formatGuest), stats: { total: Number(stats.total || 0), confirmed: Number(stats.confirmed || 0), declined: Number(stats.declined || 0), pending: Number(stats.pending || 0) } });
    } catch (error) { next(error); }
  });

  app.post("/api/weddings/:weddingId/guests", auth, requirePlan("standard"), owner, async (req, res, next) => {
    try {
      const body = req.body || {};
      const data = {};
      for (const key of GUEST_FIELDS) data[key] = guestField(key, body[key] ?? (key === "status" ? "pending" : key === "party_size" ? 1 : ""));
      if (!data.full_name) return res.status(400).json({ error: "Le nom de l'invité est obligatoire." });
      const id = crypto.randomUUID();
      await db.execute(
        "INSERT INTO guests (id,wedding_id,owner_id,full_name,email,phone,address_line,postal_code,city,country,status,party_size,message,invite_token,source) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'manual')",
        [id, req.wedding.id, req.user.id, data.full_name, data.email, data.phone, data.address_line, data.postal_code, data.city, data.country, data.status, data.party_size, data.message, crypto.randomUUID()],
      );
      const [rows] = await db.execute("SELECT * FROM guests WHERE id=?", [id]);
      res.status(201).json({ guest: formatGuest(rows[0]) });
    } catch (error) { next(error); }
  });

  app.post("/api/weddings/:weddingId/guests/import", auth, requirePlan("standard"), owner, async (req, res, next) => {
    const source = req.body?.guests;
    if (!Array.isArray(source) || source.length === 0 || source.length > 500) {
      return res.status(400).json({ error: "Importez entre 1 et 500 invités à la fois." });
    }
    let data;
    try {
      data = source.map((row) => {
        const guest = {};
        for (const key of GUEST_FIELDS) {
          guest[key] = guestField(key, row?.[key] ?? (key === "status" ? "pending" : key === "party_size" ? 1 : ""));
        }
        if (!guest.full_name) throw new Error("Chaque ligne importée doit contenir un nom.");
        return guest;
      });
    } catch (error) {
      return res.status(400).json({ error: error.message || "Une ligne du fichier est invalide." });
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const placeholders = data.map(() => "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,'manual')").join(",");
      const values = data.flatMap((guest) => [
        crypto.randomUUID(), req.wedding.id, req.user.id, guest.full_name, guest.email, guest.phone,
        guest.address_line, guest.postal_code, guest.city, guest.country, guest.status, guest.party_size,
        guest.message, crypto.randomUUID(),
      ]);
      await connection.execute(
        `INSERT INTO guests (id,wedding_id,owner_id,full_name,email,phone,address_line,postal_code,city,country,status,party_size,message,invite_token,source) VALUES ${placeholders}`,
        values,
      );
      await connection.commit();
      return res.status(201).json({ imported: data.length });
    } catch (error) {
      await connection.rollback();
      return next(error);
    } finally {
      connection.release();
    }
  });

  app.patch("/api/guests/:guestId", auth, requirePlan("standard"), async (req, res, next) => {
    try {
      const updates = [];
      const values = [];
      for (const key of GUEST_FIELDS) if (Object.hasOwn(req.body || {}, key)) { updates.push(`${key}=?`); values.push(guestField(key, req.body[key])); }
      if (!updates.length) return res.status(400).json({ error: "Aucun champ à enregistrer." });
      values.push(req.params.guestId, req.user.id);
      const [result] = await db.execute(`UPDATE guests SET ${updates.join(",")} WHERE id=? AND owner_id=?`, values);
      if (!result.affectedRows) return res.status(404).json({ error: "Invité introuvable." });
      const [rows] = await db.execute("SELECT * FROM guests WHERE id=? AND owner_id=?", [req.params.guestId, req.user.id]);
      res.json({ guest: formatGuest(rows[0]) });
    } catch (error) { next(error); }
  });

  app.delete("/api/guests/:guestId", auth, requirePlan("standard"), async (req, res, next) => {
    try {
      const [result] = await db.execute("DELETE FROM guests WHERE id=? AND owner_id=?", [req.params.guestId, req.user.id]);
      if (!result.affectedRows) return res.status(404).json({ error: "Invité introuvable." });
      res.json({ success: true });
    } catch (error) { next(error); }
  });

  app.post("/api/guests/:guestId/remind", auth, requirePlan("premium"), async (req, res, next) => {
    try {
      const [result] = await db.execute("UPDATE guests SET last_reminded_at=UTC_TIMESTAMP() WHERE id=? AND owner_id=?", [req.params.guestId, req.user.id]);
      if (!result.affectedRows) return res.status(404).json({ error: "Invité introuvable." });
      res.json({ success: true });
    } catch (error) { next(error); }
  });

  app.get("/api/public/invitations/:slug", async (req, res, next) => {
    try {
      const [rows] = await db.execute("SELECT * FROM weddings WHERE slug=? AND is_published=TRUE LIMIT 1", [text(req.params.slug, 160)]);
      if (!rows[0]) return res.status(404).json({ error: "Invitation introuvable." });
      const wedding = formatWedding(rows[0]);
      res.json({ wedding: Object.fromEntries(PUBLIC_FIELDS.filter((field) => field in wedding).map((field) => [field, wedding[field]])) });
    } catch (error) { next(error); }
  });

  app.get("/api/public/invitations/:slug/rsvp/lookup", async (req, res, next) => {
    try {
      const fullName = text(req.query.full_name, 120);
      const email = normalizeTextEmail(req.query.email);
      if (!fullName || !email) return res.json({ guest: null });
      const [rows] = await db.execute(
        "SELECT * FROM weddings WHERE slug=? AND is_published=TRUE LIMIT 1",
        [text(req.params.slug, 160)],
      );
      if (!rows[0]) return res.status(404).json({ error: "Invitation introuvable." });
      const [guests] = await db.execute(
        "SELECT * FROM guests WHERE wedding_id=? AND LOWER(TRIM(full_name))=LOWER(TRIM(?)) AND LOWER(TRIM(email))=? LIMIT 1",
        [rows[0].id, fullName, email],
      );
      res.json({ guest: guests[0] ? formatGuest(guests[0]) : null });
    } catch (error) { next(error); }
  });

  app.post("/api/public/invitations/:slug/rsvp", publicRsvpLimiter, async (req, res, next) => {
    try {
      const [rows] = await db.execute("SELECT id, owner_id FROM weddings WHERE slug=? AND is_published=TRUE LIMIT 1", [text(req.params.slug, 160)]);
      if (!rows[0]) return res.status(404).json({ error: "Invitation introuvable." });
      const data = {};
      for (const key of GUEST_FIELDS) data[key] = guestField(key, req.body?.[key] ?? (key === "status" ? "confirmed" : key === "party_size" ? 1 : ""));
      if (!data.full_name) return res.status(400).json({ error: "Merci d'indiquer votre nom." });
      const email = data.email.toLowerCase();
      const phone = data.phone.replace(/[^+0-9]/g, "");
      let existing = null;
      if (email) {
        const [matches] = await db.execute(
          "SELECT * FROM guests WHERE wedding_id=? AND LOWER(TRIM(full_name))=LOWER(TRIM(?)) AND LOWER(TRIM(email))=? LIMIT 1",
          [rows[0].id, data.full_name, email],
        );
        existing = matches[0] || null;
      }
      if (!existing && (email || phone)) {
        const clauses = [];
        const params = [rows[0].id];
        if (email) { clauses.push("LOWER(email)=?"); params.push(email); }
        if (phone) { clauses.push("REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),')','')=?"); params.push(phone); }
        const [matches] = await db.execute(
          `SELECT * FROM guests WHERE wedding_id=? AND (${clauses.join(" OR ")}) ORDER BY updated_at DESC LIMIT 1`,
          params,
        );
        existing = matches[0] || null;
      }
      if (!existing) {
        const [matches] = await db.execute("SELECT id FROM guests WHERE wedding_id=? AND LOWER(full_name)=LOWER(?) LIMIT 1", [rows[0].id, data.full_name]);
        existing = matches[0] || null;
      }

      if (existing) {
        const merged = {
          full_name: data.full_name || existing.full_name,
          email: data.email || existing.email,
          phone: data.phone || existing.phone,
          address_line: data.address_line || existing.address_line,
          postal_code: data.postal_code || existing.postal_code,
          city: data.city || existing.city,
          country: data.country || existing.country,
          status: data.status,
          party_size: data.party_size,
          message: data.message || existing.message,
        };
        await db.execute(
          `UPDATE guests SET full_name=?,email=?,phone=?,address_line=?,postal_code=?,city=?,country=?,status=?,party_size=?,message=?,source='link' WHERE id=? AND wedding_id=? AND owner_id=?`,
          [merged.full_name, merged.email, merged.phone, merged.address_line, merged.postal_code, merged.city, merged.country, merged.status, merged.party_size, merged.message, existing.id, rows[0].id, rows[0].owner_id],
        );
        const [saved] = await db.execute("SELECT * FROM guests WHERE id=? AND wedding_id=? LIMIT 1", [existing.id, rows[0].id]);
        return res.json({ guest: formatGuest(saved[0]), updated: true });
      }

      const guestId = crypto.randomUUID();
      await db.execute(
        "INSERT INTO guests (id,wedding_id,owner_id,full_name,email,phone,address_line,postal_code,city,country,status,party_size,message,invite_token,source) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'link')",
        [guestId, rows[0].id, rows[0].owner_id, data.full_name, data.email, data.phone, data.address_line, data.postal_code, data.city, data.country, data.status, data.party_size, data.message, crypto.randomUUID()],
      );
      const [saved] = await db.execute("SELECT * FROM guests WHERE id=? AND wedding_id=? LIMIT 1", [guestId, rows[0].id]);
      res.status(201).json({ guest: formatGuest(saved[0]), updated: false });
    } catch (error) { next(error); }
  });

  app.post("/api/weddings/:weddingId/cover", auth, owner, async (req, res, next) => {
    try {
      const dataUrl = String(req.body?.dataUrl || "");
      const match = dataUrl.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!match || dataUrl.length > 7_000_000) return res.status(400).json({ error: "Image invalide ou trop volumineuse (maximum 5 Mo)." });
      const buffer = Buffer.from(match[2], "base64");
      const png = buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
      const jpeg = buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255;
      const webp = buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
      if (!png && !jpeg && !webp) return res.status(415).json({ error: "Format image non pris en charge." });
      const actualType = png ? "png" : jpeg ? "jpeg" : "webp";
      if (match[1] !== actualType) return res.status(415).json({ error: "Le type déclaré ne correspond pas au fichier image." });
      await db.execute("UPDATE weddings SET cover_image=? WHERE id=? AND owner_id=?", [dataUrl, req.wedding.id, req.user.id]);
      res.json({ cover_image: dataUrl });
    } catch (error) { next(error); }
  });
}
