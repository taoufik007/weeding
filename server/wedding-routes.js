import crypto from "node:crypto";

const PUBLIC_FIELDS = [
  "id", "partner_one", "partner_two", "wedding_date", "ceremony_time", "venue_name", "venue_city", "venue_address",
  "invitation_title", "welcome_message", "closing_message", "schedule", "dress_code", "dress_code_note", "cover_image",
  "template_id", "theme", "send_mode", "physical_format", "physical_paper", "physical_finish", "physical_quantity",
  "rsvp_deadline", "slug", "is_published",
];
const WEDDING_TEXT = {
  partner_one: 120, partner_two: 120, ceremony_time: 40, venue_name: 180, venue_city: 120, venue_address: 255,
  invitation_title: 180, welcome_message: 5000, closing_message: 500, dress_code: 180, dress_code_note: 2000,
  cover_image: 7_000_000, template_id: 80, physical_format: 40, physical_paper: 40, physical_finish: 40,
};
const GUEST_TEXT = { full_name: 120, email: 160, phone: 40, address_line: 200, postal_code: 20, city: 80, country: 60, message: 600 };
const WEDDING_FIELDS = [...Object.keys(WEDDING_TEXT), "wedding_date", "rsvp_deadline", "schedule", "theme", "send_mode", "physical_quantity", "is_published"];
const GUEST_FIELDS = [...Object.keys(GUEST_TEXT), "status", "party_size"];

const text = (value, limit) => String(value ?? "").trim().slice(0, limit);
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

function weddingField(key, value) {
  if (key === "wedding_date" || key === "rsvp_deadline") return dateValue(value);
  if (key === "schedule") {
    if (!Array.isArray(value) || value.length > 40) throw new Error("Programme invalide");
    return JSON.stringify(value.map((item) => ({ time: text(item?.time, 40), title: text(item?.title, 120), description: text(item?.description, 500) })));
  }
  if (key === "theme") {
    const result = jsonObject(value);
    if (JSON.stringify(result).length > 20_000) throw new Error("Thème trop volumineux");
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

function formatWedding(row) {
  return row && {
    ...row,
    schedule: jsonValue(row.schedule, []),
    theme: jsonObject(row.theme),
    physical_quantity: Number(row.physical_quantity),
    is_published: Boolean(row.is_published),
  };
}
function formatGuest(row) { return row && { ...row, party_size: Number(row.party_size) }; }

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
      const [rows] = await db.execute("SELECT id, owner_id FROM weddings WHERE id = ? AND owner_id = ? LIMIT 1", [req.params.weddingId, req.user.id]);
      if (!rows[0]) return res.status(404).json({ error: "Faire-part introuvable." });
      req.wedding = rows[0];
      next();
    } catch (error) { next(error); }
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
        welcome_message: "", closing_message: "", schedule: "[]", dress_code: "", dress_code_note: "", cover_image: "", template_id: "edition-luxe",
        theme: "{}", send_mode: "digital", physical_format: "double", physical_paper: "mat", physical_finish: "aucune", physical_quantity: 60, rsvp_deadline: null,
      };
      const data = { ...defaults, ...values };
      const id = crypto.randomUUID();
      const slug = `${slugPart(data.partner_one) || "noces"}-${slugPart(data.partner_two) || "mariage"}-${crypto.randomBytes(4).toString("hex")}`;
      const columns = ["id", "owner_id", ...Object.keys(data), "slug", "is_published"];
      await db.execute(`INSERT INTO weddings (${columns.join(",")}) VALUES (${columns.map(() => "?").join(",")})`, [id, req.user.id, ...Object.values(data), slug, true]);
      const [rows] = await db.execute("SELECT * FROM weddings WHERE id=?", [id]);
      res.status(201).json({ wedding: formatWedding(rows[0]) });
    } catch (error) { next(error); }
  });

  app.get("/api/weddings/:weddingId", auth, owner, async (req, res, next) => {
    try {
      const [rows] = await db.execute("SELECT * FROM weddings WHERE id=?", [req.wedding.id]);
      res.json({ wedding: formatWedding(rows[0]) });
    } catch (error) { next(error); }
  });

  app.patch("/api/weddings/:weddingId", auth, owner, async (req, res, next) => {
    try {
      const updates = [];
      const values = [];
      for (const key of WEDDING_FIELDS) {
        if (!Object.hasOwn(req.body || {}, key)) continue;
        updates.push(`${key}=?`);
        values.push(weddingField(key, req.body[key]));
      }
      if (!updates.length) return res.status(400).json({ error: "Aucun champ à enregistrer." });
      values.push(req.wedding.id, req.user.id);
      await db.execute(`UPDATE weddings SET ${updates.join(",")} WHERE id=? AND owner_id=?`, values);
      const [rows] = await db.execute("SELECT * FROM weddings WHERE id=?", [req.wedding.id]);
      res.json({ wedding: formatWedding(rows[0]) });
    } catch (error) { next(error); }
  });

  app.get("/api/weddings/:weddingId/guests", auth, owner, async (req, res, next) => {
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

  app.post("/api/weddings/:weddingId/guests", auth, owner, async (req, res, next) => {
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

  app.patch("/api/guests/:guestId", auth, async (req, res, next) => {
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

  app.delete("/api/guests/:guestId", auth, async (req, res, next) => {
    try {
      const [result] = await db.execute("DELETE FROM guests WHERE id=? AND owner_id=?", [req.params.guestId, req.user.id]);
      if (!result.affectedRows) return res.status(404).json({ error: "Invité introuvable." });
      res.json({ success: true });
    } catch (error) { next(error); }
  });

  app.post("/api/guests/:guestId/remind", auth, async (req, res, next) => {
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

  app.post("/api/public/invitations/:slug/rsvp", publicRsvpLimiter, async (req, res, next) => {
    try {
      const [rows] = await db.execute("SELECT id, owner_id FROM weddings WHERE slug=? AND is_published=TRUE LIMIT 1", [text(req.params.slug, 160)]);
      if (!rows[0]) return res.status(404).json({ error: "Invitation introuvable." });
      const data = {};
      for (const key of GUEST_FIELDS) data[key] = guestField(key, req.body?.[key] ?? (key === "status" ? "confirmed" : key === "party_size" ? 1 : ""));
      if (!data.full_name) return res.status(400).json({ error: "Merci d'indiquer votre nom." });
      await db.execute(
        "INSERT INTO guests (id,wedding_id,owner_id,full_name,email,phone,address_line,postal_code,city,country,status,party_size,message,invite_token,source) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'link')",
        [crypto.randomUUID(), rows[0].id, rows[0].owner_id, data.full_name, data.email, data.phone, data.address_line, data.postal_code, data.city, data.country, data.status, data.party_size, data.message, crypto.randomUUID()],
      );
      res.status(201).json({ guest: { full_name: data.full_name, status: data.status, party_size: data.party_size } });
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
