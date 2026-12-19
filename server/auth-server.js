import "dotenv/config";
import crypto from "node:crypto";
import { readFile } from "node:fs/promises";
import express from "express";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import mysql from "mysql2/promise";
import nodemailer from "nodemailer";
import { REGISTRATION_MODELS, REGISTRATION_PACKAGES } from "../src/lib/registration-catalog.js";
import { registerWeddingRoutes } from "./wedding-routes.js";

const app = express();
app.disable("x-powered-by");
app.use(express.json({
  limit: "8mb",
  verify: (req, res, buffer) => { req.rawBody = Buffer.from(buffer); },
}));
app.use(express.urlencoded({
  extended: false,
  verify: (req, res, buffer) => { req.rawBody = Buffer.from(buffer); },
}));
app.use(cookieParser());
app.set("trust proxy", 1);

const db = mysql.createPool({
  host: process.env.MARIADB_HOST || "127.0.0.1",
  port: Number(process.env.MARIADB_PORT || 3306),
  database: process.env.MARIADB_DATABASE || "noces",
  user: process.env.MARIADB_USER || "noces",
  password: process.env.MARIADB_PASSWORD || "noces_dev_password",
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",
  dateStrings: true,
});

const SESSION_COOKIE = "noces_session";
const SESSION_DAYS = Number(process.env.AUTH_SESSION_DAYS || 7);
const PBKDF2_ITERATIONS = 600000;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
const paymentStatusLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 90,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
const publicRsvpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

/* ───────── Transporteur SMTP pour le formulaire de contact ───────── */
const contactTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.hostinger.com",
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true" || Number(process.env.SMTP_PORT || 587) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD || process.env.SMTP_PASS,
  },
});

const emailFrom = () => process.env.SMTP_FROM || process.env.SMTP_USER;
const smtpReady = () => Boolean(
  process.env.SMTP_HOST
  && process.env.SMTP_USER
  && (process.env.SMTP_PASSWORD || process.env.SMTP_PASS)
  && emailFrom(),
);

const escapeEmailHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

function themedEmailHtml({ preheader, eyebrow, title, intro, details = [], code, actionLabel, actionUrl, note }) {
  const rows = details.map(([label, value]) => `
    <tr>
      <td style="padding:11px 0;border-bottom:1px solid #e8dfce;color:#756b5a;font-size:13px;vertical-align:top">${escapeEmailHtml(label)}</td>
      <td style="padding:11px 0;border-bottom:1px solid #e8dfce;color:#173a2d;font-size:13px;font-weight:600;text-align:right;vertical-align:top">${escapeEmailHtml(value)}</td>
    </tr>`).join("");
  const button = actionLabel && actionUrl
    ? `<table role="presentation" align="center" cellspacing="0" cellpadding="0" style="margin:26px auto 0"><tr><td align="center" bgcolor="#173a2d" style="border-radius:3px"><a href="${escapeEmailHtml(actionUrl)}" style="display:inline-block;padding:14px 24px;color:#fffdf8;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;letter-spacing:1px;text-decoration:none;text-transform:uppercase">${escapeEmailHtml(actionLabel)}</a></td></tr></table>`
    : "";
  const codeBlock = code
    ? `<div style="margin:24px auto;padding:18px 12px;border:1px solid #d6b370;background:#fbf6e8;color:#173a2d;font-family:Arial,sans-serif;font-size:30px;font-weight:bold;letter-spacing:9px;text-align:center">${escapeEmailHtml(code)}</div>`
    : "";
  const detailsTable = rows
    ? `<table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="margin-top:22px;border-collapse:collapse">${rows}</table>`
    : "";

  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeEmailHtml(title)}</title>
<style>
@keyframes ti-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes ti-gold{0%,100%{opacity:.55}50%{opacity:1}}
.ti-card{animation:ti-rise .65s ease-out both}.ti-rule{animation:ti-gold 3s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.ti-card,.ti-rule{animation:none!important}}
@media screen and (max-width:620px){.ti-wrap{padding:18px 10px!important}.ti-card{padding:28px 22px!important}.ti-title{font-size:27px!important}}
</style></head>
<body style="margin:0;padding:0;background:#f4efe5;color:#173a2d;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeEmailHtml(preheader || intro)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4efe5"><tr><td align="center" class="ti-wrap" style="padding:38px 16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px">
<tr><td align="center" style="padding:0 12px 17px;color:#173a2d">
<div style="display:inline-block;border:1px solid #d6b370;border-radius:50%;padding:5px;background:#fffdf8"><img src="cid:the-unique-invite-logo" width="66" height="66" alt="The Unique Invite" style="display:block;width:66px;height:66px;border-radius:50%;object-fit:contain"></div>
<div style="margin-top:9px;color:#173a2d;font-family:Georgia,'Times New Roman',serif;font-size:15px;font-style:italic">The Unique Invite</div>
</td></tr>
<tr><td class="ti-card" style="padding:38px 42px;border:1px solid #dfcfad;background:#fffdf8;box-shadow:0 14px 38px rgba(23,58,45,.09)">
<div class="ti-rule" style="height:2px;margin:0 0 23px;background:linear-gradient(90deg,transparent,#b8975a 18%,#e8c987 50%,#b8975a 82%,transparent)"></div>
<p style="margin:0 0 10px;color:#99573a;font-size:10px;font-weight:bold;letter-spacing:2.5px;text-align:center;text-transform:uppercase">${escapeEmailHtml(eyebrow || "The Unique Invite")}</p>
<h1 class="ti-title" style="margin:0;color:#173a2d;font-family:Georgia,'Times New Roman',serif;font-size:31px;font-weight:normal;line-height:1.2;text-align:center">${escapeEmailHtml(title)}</h1>
<p style="margin:18px 0 0;color:#655f54;font-size:15px;line-height:1.75;text-align:center">${escapeEmailHtml(intro)}</p>
${codeBlock}${detailsTable}${button}
${note ? `<p style="margin:22px 0 0;color:#776e5f;font-size:12px;line-height:1.7;text-align:center">${escapeEmailHtml(note)}</p>` : ""}
<div style="height:1px;margin:28px 0 17px;background:#e8dfce"></div>
<p style="margin:0;color:#8a8173;font-family:Georgia,'Times New Roman',serif;font-size:13px;font-style:italic;text-align:center">Avec élégance, The Unique Invite</p>
</td></tr>
<tr><td align="center" style="padding:17px 18px 0;color:#928a7c;font-size:10px;line-height:1.6">Invitations numériques &amp; événements<br>team@theuniqueinvite.com</td></tr>
</table></td></tr></table></body></html>`;
}

function themedEmailText({ eyebrow, title, intro, details = [], code, actionLabel, actionUrl, note }) {
  const lines = [eyebrow || "The Unique Invite", title, "", intro];
  if (code) lines.push("", `Code de vérification : ${code}`);
  if (details.length) lines.push("", ...details.map(([label, value]) => `${label} : ${value}`));
  if (actionLabel && actionUrl) lines.push("", `${actionLabel} : ${actionUrl}`);
  if (note) lines.push("", note);
  lines.push("", "The Unique Invite");
  return lines.join("\n");
}

async function sendThemedEmail({ to, cc, subject, preheader, eyebrow, title, intro, details, code, actionLabel, actionUrl, note }) {
  let logoAttachment = [];
  try {
    const logo = await readFile(new URL("../public/img/the-unique-invite-logo.png", import.meta.url));
    logoAttachment = [{ filename: "the-unique-invite-logo.png", content: logo, cid: "the-unique-invite-logo", contentType: "image/png" }];
  } catch (error) {
    console.warn("Logo e-mail introuvable.", error.message);
  }
  await contactTransporter.sendMail({
    from: emailFrom(),
    to,
    ...(cc ? { cc } : {}),
    subject,
    text: themedEmailText({ eyebrow, title, intro, details, code, actionLabel, actionUrl, note }),
    html: themedEmailHtml({ preheader, eyebrow, title, intro, details, code, actionLabel, actionUrl, note }),
    attachments: logoAttachment,
  });
}

async function sendActivationEmail({ email, name, packageName, durationMonths, modelName }) {
  if (!smtpReady() || !email) return;
  await sendThemedEmail({
    to: email,
    subject: "Votre accès The Unique Invite est activé",
    preheader: "Votre compte est prêt. Votre faire-part vous attend.",
    eyebrow: "Accès activé",
    title: "Bienvenue chez The Unique Invite",
    intro: `Bonjour ${name || ""}, votre paiement est confirmé et votre espace est maintenant actif.`,
    details: [
      ["Pack", packageName || "Pack actif"],
      ["Durée", durationMonths ? `${durationMonths} mois` : "Selon votre abonnement"],
      ["Modèle", modelName || "Modèle sélectionné"],
    ],
    actionLabel: "Accéder à mon espace",
    actionUrl: new URL("/dashboard", process.env.APP_ORIGIN || "http://localhost:5173").href,
    note: "Vous pouvez maintenant créer, personnaliser et publier votre faire-part.",
  });
}

async function sendRegistrationCode({ method, email, phone, code }) {
  if (method === "email") {
    if (!smtpReady()) {
      const error = new Error("L'envoi par e-mail n'est pas configuré sur le serveur.");
      error.status = 503;
      throw error;
    }
    await sendThemedEmail({
      to: email,
      subject: "Votre code de vérification — The Unique Invite",
      eyebrow: "Vérification de votre inscription",
      title: "Votre code de vérification",
      intro: "Utilisez ce code pour confirmer votre adresse e-mail et poursuivre votre réservation.",
      code,
      note: "Ce code expire dans 10 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.",
    });
    return;
  }

  const { WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, WHATSAPP_OTP_TEMPLATE_NAME, WHATSAPP_GRAPH_API_VERSION } = process.env;
  if (!WHATSAPP_PHONE_NUMBER_ID || !WHATSAPP_ACCESS_TOKEN || !WHATSAPP_OTP_TEMPLATE_NAME || !WHATSAPP_GRAPH_API_VERSION) {
    const error = new Error("La vérification WhatsApp nécessite une API WhatsApp Business et un modèle OTP approuvé configurés sur le serveur. Vous pouvez choisir la vérification par e-mail.");
    error.status = 503;
    error.code = "whatsapp_not_configured";
    throw error;
  }

  const response = await fetch(`https://graph.facebook.com/${WHATSAPP_GRAPH_API_VERSION}/${WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone.replace(/\D/g, ""),
      type: "template",
      template: {
        name: WHATSAPP_OTP_TEMPLATE_NAME,
        language: { code: process.env.WHATSAPP_OTP_TEMPLATE_LANGUAGE || "fr" },
        components: [{ type: "body", parameters: [{ type: "text", text: code }] }],
      },
    }),
  });
  if (!response.ok) {
    const error = new Error("WhatsApp n'a pas pu envoyer le code. Vérifiez la configuration du modèle OTP.");
    error.status = 502;
    throw error;
  }
}

app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  if (!origin) return next();
  try {
    const configuredOrigin = process.env.APP_ORIGIN ? new URL(process.env.APP_ORIGIN).origin : null;
    const localOrigins = process.env.NODE_ENV === "production"
      ? []
      : ["http://localhost:5173", "http://127.0.0.1:5173"];
    if (origin === configuredOrigin || localOrigins.includes(origin)) return next();
    const forwardedHost = req.get("x-forwarded-host")?.split(",")[0].trim();
    const requestHost = forwardedHost || req.get("host");
    if (new URL(origin).host !== requestHost) return res.status(403).json({ error: "Origine de requête refusée." });
    return next();
  } catch {
    return res.status(403).json({ error: "Origine de requête invalide." });
  }
});

function publicUser(row) {
  return row
    ? {
      id: row.id,
      name: row.name,
      firstName: row.first_name || "",
      lastName: row.last_name || "",
      email: row.email,
      phone: row.phone || "",
      role: row.role,
      accountStatus: row.account_status || "approved",
      accessExpiresAt: row.access_expires_at || null,
      packageKey: row.package_key || null,
      packageName: row.package_name || null,
      selectedModelId: row.package_model_id || null,
      packageDurationMonths: row.package_duration_months ? Number(row.package_duration_months) : null,
      emailVerified: !!row.email_verified_at,
    }
    : null;
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase().slice(0, 255);
}

function normalizePhone(phone) {
  let value = String(phone || "").trim().replace(/[\s()-]/g, "");
  if (value.startsWith("00")) value = `+${value.slice(2)}`;
  return value;
}

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function hashRegistrationCode(challengeId, code) {
  const secret = process.env.AUTH_OTP_SECRET || process.env.MARIADB_PASSWORD || "noces_dev_password";
  return crypto.createHmac("sha256", secret).update(`${challengeId}:${code}`).digest("hex");
}

function hashSessionToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function bytesToHex(bytes) {
  return Buffer.from(bytes).toString("hex");
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await new Promise((resolve, reject) => {
    crypto.pbkdf2(password, salt, PBKDF2_ITERATIONS, 32, "sha256", (error, derived) => {
      if (error) reject(error);
      else resolve(derived);
    });
  });
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(hash)}`;
}

async function verifyPassword(password, stored) {
  const [algorithm, iterationsText, saltHex, hashHex] = String(stored || "").split("$");
  if (algorithm !== "pbkdf2") return false;
  const expected = Buffer.from(hashHex, "hex");
  const derived = await new Promise((resolve, reject) => {
    crypto.pbkdf2(password, Buffer.from(saltHex, "hex"), Number(iterationsText), expected.length, "sha256", (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
  return crypto.timingSafeEqual(expected, derived);
}

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

async function expireExpiredAccounts() {
  const [expiredUsers] = await db.execute(
    `SELECT u.id
     FROM users u
     JOIN (
       SELECT user_id, MAX(access_expires_at) AS latest_expiration
       FROM package_orders
       WHERE status = 'approved' AND access_expires_at IS NOT NULL
       GROUP BY user_id
     ) po ON po.user_id = u.id
     WHERE u.role <> 'admin'
       AND u.account_status = 'approved'
       AND po.latest_expiration <= UTC_TIMESTAMP()`,
  );
  if (!expiredUsers.length) return 0;

  const ids = expiredUsers.map((row) => row.id);
  const placeholders = ids.map(() => "?").join(",");
  await db.execute(`UPDATE users SET account_status='blocked' WHERE role <> 'admin' AND account_status='approved' AND id IN (${placeholders})`, ids);
  await db.execute(`DELETE FROM sessions WHERE user_id IN (${placeholders})`, ids);
  return expiredUsers.length;
}

async function sessionUser(req) {
  await expireExpiredAccounts();
  const token = req.cookies[SESSION_COOKIE];
  if (!token) return null;
  const [rows] = await db.execute(
        `SELECT u.id, u.name, u.first_name, u.last_name, u.email, u.phone, u.role, u.account_status, u.email_verified_at,
          (SELECT MAX(po.access_expires_at) FROM package_orders po WHERE po.user_id = u.id AND po.status = 'approved') AS access_expires_at,
          (SELECT po.package_key FROM package_orders po WHERE po.user_id = u.id AND po.status = 'approved' AND po.access_expires_at > UTC_TIMESTAMP() ORDER BY po.created_at DESC LIMIT 1) AS package_key,
          (SELECT po.package_name FROM package_orders po WHERE po.user_id = u.id AND po.status = 'approved' AND po.access_expires_at > UTC_TIMESTAMP() ORDER BY po.created_at DESC LIMIT 1) AS package_name,
          (SELECT po.model_id FROM package_orders po WHERE po.user_id = u.id AND po.status = 'approved' AND po.access_expires_at > UTC_TIMESTAMP() ORDER BY po.created_at DESC LIMIT 1) AS package_model_id,
          (SELECT po.duration_months FROM package_orders po WHERE po.user_id = u.id AND po.status = 'approved' AND po.access_expires_at > UTC_TIMESTAMP() ORDER BY po.created_at DESC LIMIT 1) AS package_duration_months
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > UTC_TIMESTAMP() AND u.account_status = 'approved'
       AND (u.role = 'admin'
         OR NOT EXISTS (SELECT 1 FROM package_orders po WHERE po.user_id = u.id AND po.status = 'approved')
         OR EXISTS (SELECT 1 FROM package_orders po WHERE po.user_id = u.id AND po.status = 'approved' AND po.access_expires_at > UTC_TIMESTAMP()))
     LIMIT 1`,
    [hashSessionToken(token)],
  );
  return publicUser(rows[0]);
}

async function requireAdmin(req, res, next) {
  try {
    req.user = await sessionUser(req);
    if (!req.user) return res.status(401).json({ error: "Connexion requise." });
    if (req.user.role !== "admin") return res.status(403).json({ error: "Accès administrateur requis." });
    return next();
  } catch (error) {
    return next(error);
  }
}

app.post("/api/auth/register", authLimiter, (req, res) =>
  res.status(410).json({ error: "Utilisez le parcours d'inscription avec vérification." }),
);

app.post("/api/auth/registration/start", authLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const firstName = String(req.body.firstName || "").trim().slice(0, 80);
    const lastName = String(req.body.lastName || "").trim().slice(0, 80);
    const phone = normalizePhone(req.body.phone);
    const packageItem = REGISTRATION_PACKAGES.find((item) => item.key === req.body.packageKey);
    const verificationMethod = "email";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || firstName.length < 1 || lastName.length < 1 || !/^\+[1-9]\d{7,14}$/.test(phone) || password.length < 8 || password.length > 128 || !packageItem) {
      return res.status(400).json({ error: "Vérifiez vos coordonnées, votre formule et votre mot de passe." });
    }

    const [existingUsers] = await db.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (existingUsers[0]) return res.status(409).json({ error: "Un compte existe déjà pour cette adresse e-mail." });

    const id = crypto.randomUUID();
    const code = String(crypto.randomInt(100000, 1000000));
    const passwordHash = await hashPassword(password);
    const name = `${firstName} ${lastName}`.slice(0, 120);
    await db.execute("DELETE FROM registration_challenges WHERE email = ? AND completed_at IS NULL", [email]);
    await db.execute(
      `INSERT INTO registration_challenges
       (id, first_name, last_name, email, phone, password_hash, package_key, price_mad, duration_months, verification_method, code_hash, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE))`,
      [id, firstName, lastName, email, phone, passwordHash, packageItem.key, packageItem.priceMad, packageItem.durationMonths, verificationMethod, hashRegistrationCode(id, code)],
    );
    try {
      await sendRegistrationCode({ method: verificationMethod, email, phone, code });
    } catch (error) {
      await db.execute("DELETE FROM registration_challenges WHERE id = ?", [id]);
      return res.status(error.status || 502).json({ error: error.message, code: error.code });
    }
    return res.status(201).json({ challengeId: id });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Impossible de démarrer l'inscription." });
  }
});

app.post("/api/auth/registration/verify", authLimiter, async (req, res) => {
  const challengeId = String(req.body.challengeId || "");
  const code = String(req.body.code || "");
  if (!/^[0-9a-f-]{36}$/i.test(challengeId) || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: "Saisissez le code à 6 chiffres reçu." });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT id, code_hash, attempts FROM registration_challenges
        WHERE id = ? AND verified_at IS NULL AND completed_at IS NULL AND expires_at > UTC_TIMESTAMP() FOR UPDATE`,
      [challengeId],
    );
    const challenge = rows[0];
    if (!challenge) {
      await connection.rollback();
      return res.status(410).json({ error: "Ce code a expiré. Recommencez votre inscription." });
    }
    if (challenge.attempts >= 5) {
      await connection.rollback();
      return res.status(429).json({ error: "Trop d'essais. Recommencez votre inscription." });
    }
    const expected = Buffer.from(challenge.code_hash, "hex");
    const submitted = Buffer.from(hashRegistrationCode(challengeId, code), "hex");
    if (!crypto.timingSafeEqual(expected, submitted)) {
      await connection.execute("UPDATE registration_challenges SET attempts = attempts + 1 WHERE id = ?", [challengeId]);
      await connection.commit();
      return res.status(400).json({ error: "Code incorrect. Vérifiez le message reçu et réessayez." });
    }

    const verificationToken = crypto.randomBytes(32).toString("base64url");
    await connection.execute(
      `UPDATE registration_challenges SET verified_at = UTC_TIMESTAMP(), verification_token_hash = ?, code_hash = REPEAT('0', 64),
       expires_at = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE) WHERE id = ?`,
      [sha256(verificationToken), challengeId],
    );
    await connection.commit();
    return res.json({ verificationToken });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    return res.status(500).json({ error: "Impossible de vérifier le code." });
  } finally {
    connection.release();
  }
});

app.post("/api/auth/registration/complete", authLimiter, async (req, res) => {
  const challengeId = String(req.body.challengeId || "");
  const verificationToken = String(req.body.verificationToken || "");
  const paymentMethod = String(req.body.paymentMethod || "callback");
  const model = REGISTRATION_MODELS.find((item) => item.id === req.body.modelId);
  if (!/^[0-9a-f-]{36}$/i.test(challengeId) || verificationToken.length < 40 || !model || !["gumroad", "whatsapp_transfer", "callback"].includes(paymentMethod)) {
    return res.status(400).json({ error: "La demande ou le modèle choisi est invalide." });
  }

  const connection = await db.getConnection();
  let newUser = null;
  let orderId = null;
  let paymentResumeToken = null;
  let requestSummary = null;
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT * FROM registration_challenges
       WHERE id = ? AND verification_token_hash = ? AND verified_at IS NOT NULL
         AND completed_at IS NULL AND expires_at > UTC_TIMESTAMP() FOR UPDATE`,
      [challengeId, sha256(verificationToken)],
    );
    const challenge = rows[0];
    if (!challenge) {
      await connection.rollback();
      return res.status(410).json({ error: "Votre validation a expiré. Recommencez l'inscription." });
    }

    const [existingUsers] = await connection.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [challenge.email]);
    if (existingUsers[0]) {
      await connection.rollback();
      return res.status(409).json({ error: "Un compte existe déjà pour cette adresse e-mail." });
    }

    newUser = crypto.randomUUID();
    orderId = crypto.randomUUID();
    paymentResumeToken = crypto.randomBytes(32).toString("base64url");
    const name = `${challenge.first_name} ${challenge.last_name}`.slice(0, 120);
    await connection.execute(
      `INSERT INTO users
       (id, name, first_name, last_name, email, phone, password_hash, role, account_status, verification_method, email_verified_at, phone_verified_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'user', 'pending', ?, IF(? = 'email', UTC_TIMESTAMP(), NULL), IF(? = 'whatsapp', UTC_TIMESTAMP(), NULL))`,
      [newUser, name, challenge.first_name, challenge.last_name, challenge.email, challenge.phone, challenge.password_hash, challenge.verification_method, challenge.verification_method, challenge.verification_method],
    );
    const packageItem = REGISTRATION_PACKAGES.find((item) => item.key === challenge.package_key);
    if (!packageItem || packageItem.priceMad !== Number(challenge.price_mad) || packageItem.durationMonths !== Number(challenge.duration_months)) {
      throw new Error("La formule enregistrée est invalide.");
    }
    requestSummary = {
      name,
      email: challenge.email,
      phone: challenge.phone,
      packageName: packageItem.name,
      priceMad: packageItem.priceMad,
      durationMonths: packageItem.durationMonths,
      modelName: model.name,
      verificationMethod: challenge.verification_method,
      paymentMethod,
    };
    await connection.execute(
      `INSERT INTO package_orders (id, user_id, package_key, package_name, price_mad, duration_months, model_id, payment_method, payment_resume_token_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderId, newUser, packageItem.key, packageItem.name, packageItem.priceMad, packageItem.durationMonths, model.id, paymentMethod, sha256(paymentResumeToken)],
    );
    await connection.execute("DELETE FROM registration_challenges WHERE id = ?", [challengeId]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (error?.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Un compte existe déjà pour cette adresse e-mail." });
    console.error(error);
    return res.status(500).json({ error: "Impossible d'enregistrer votre réservation." });
  } finally {
    connection.release();
  }

  const supportEmail = process.env.SUPPORT_EMAIL || process.env.SMTP_USER || "team@theuniqueinvite.com";
  if (smtpReady()) {
    try {
      await sendThemedEmail({
        to: supportEmail,
        cc: requestSummary.email,
        subject: `Nouvelle demande ${requestSummary.packageName} à valider`,
        eyebrow: "Nouvelle réservation",
        title: `Récapitulatif ${requestSummary.packageName}`,
        intro: requestSummary.paymentMethod === "gumroad"
          ? "Une commande Gumroad attend la confirmation du paiement. Le client reçoit ce récapitulatif en copie."
          : "Une commande attend le traitement du service client. Le client reçoit ce récapitulatif en copie.",
        details: [
          ["Nom", requestSummary.name],
          ["E-mail", requestSummary.email],
          ["Téléphone", requestSummary.phone],
          ["Vérification", requestSummary.verificationMethod === "whatsapp" ? "WhatsApp" : "E-mail"],
          ["Pack", requestSummary.packageName],
          ["Prix", `${requestSummary.priceMad} DH`],
          ["Durée", `${requestSummary.durationMonths} mois`],
          ["Modèle", requestSummary.modelName],
          ["Paiement", requestSummary.paymentMethod === "gumroad" ? "Gumroad (en attente de confirmation)" : requestSummary.paymentMethod === "whatsapp_transfer" ? "Virement via WhatsApp" : "Rappel par l'équipe"],
          ["Référence", orderId],
        ],
        note: requestSummary.paymentMethod === "callback"
          ? "La demande est en attente. Notre service client contactera le client sous 30 minutes."
          : requestSummary.paymentMethod === "whatsapp_transfer"
            ? "La demande est en attente du virement et de sa validation par l'équipe."
            : "La demande Gumroad sera activée dès réception et vérification du paiement.",
      });
    } catch (error) {
      console.error("Impossible d'envoyer la notification de demande.", error);
    }
  }
  return res.status(201).json({ success: true, status: "pending_approval", orderId, paymentResumeToken });
});

app.post("/api/auth/payment/status", paymentStatusLimiter, async (req, res, next) => {
  const orderId = String(req.body?.orderId || "");
  const resumeToken = String(req.body?.paymentResumeToken || "");
  if (!/^[0-9a-f-]{36}$/i.test(orderId) || resumeToken.length < 40) {
    return res.status(400).json({ error: "La référence de paiement est invalide." });
  }
  try {
    const [orders] = await db.execute(
      `SELECT o.status, o.package_key, o.model_id, u.account_status
       FROM package_orders o JOIN users u ON u.id=o.user_id
       WHERE o.id=? AND o.payment_resume_token_hash=? LIMIT 1`,
      [orderId, sha256(resumeToken)],
    );
    if (!orders[0]) return res.status(404).json({ error: "Commande introuvable." });
    return res.json({
      status: orders[0].status,
      accountStatus: orders[0].account_status,
      packageKey: orders[0].package_key,
      modelId: orders[0].model_id,
      approved: orders[0].status === "approved" && orders[0].account_status === "approved",
    });
  } catch (error) {
    return next(error);
  }
});

app.patch("/api/auth/payment/:orderId", authLimiter, async (req, res, next) => {
  const resumeToken = String(req.body?.paymentResumeToken || "");
  const packageItem = REGISTRATION_PACKAGES.find((item) => item.key === req.body?.packageKey);
  const model = REGISTRATION_MODELS.find((item) => item.id === req.body?.modelId);
  const paymentMethod = String(req.body?.paymentMethod || "");
  if (!/^[0-9a-f-]{36}$/i.test(req.params.orderId) || resumeToken.length < 40 || !packageItem || !model || !["gumroad", "whatsapp_transfer", "callback"].includes(paymentMethod)) {
    return res.status(400).json({ error: "La sélection de paiement est invalide." });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [orders] = await connection.execute(
      `SELECT o.id, o.user_id, o.status, u.account_status
       FROM package_orders o JOIN users u ON u.id=o.user_id
       WHERE o.id=? AND o.payment_resume_token_hash=? LIMIT 1 FOR UPDATE`,
      [req.params.orderId, sha256(resumeToken)],
    );
    const order = orders[0];
    if (!order) {
      await connection.rollback();
      return res.status(404).json({ error: "Commande introuvable." });
    }
    if (order.status !== "pending_approval" || order.account_status !== "pending") {
      await connection.rollback();
      return res.status(409).json({ error: "Cette commande est déjà confirmée et ne peut plus être modifiée." });
    }
    await connection.execute(
      `UPDATE package_orders SET package_key=?, package_name=?, price_mad=?, duration_months=?, model_id=?, payment_method=? WHERE id=?`,
      [packageItem.key, packageItem.name, packageItem.priceMad, packageItem.durationMonths, model.id, paymentMethod, order.id],
    );
    await connection.commit();
    return res.json({ success: true, orderId: order.id, status: order.status });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
});

app.post("/api/webhooks/gumroad", async (req, res, next) => {
  const secret = process.env.GUMROAD_PING_SECRET;
  if (!secret) return res.status(503).send("Gumroad Ping signing is not configured.");

  const signature = String(req.get("X-Gumroad-Signature") || "");
  const match = /^t=(\d+),v1=([a-f0-9]{64})$/i.exec(signature);
  if (!match || Math.abs(Date.now() / 1000 - Number(match[1])) > 300) {
    return res.status(400).send("Invalid or stale Gumroad signature.");
  }
  const expected = crypto.createHmac("sha256", secret).update(`${match[1]}.`).update(req.rawBody || Buffer.alloc(0)).digest();
  const received = Buffer.from(match[2], "hex");
  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
    return res.status(400).send("Invalid Gumroad signature.");
  }

  const event = req.body || {};
  if (event.test === "true" || event.test === true) return res.sendStatus(200);
  const gumroadProducts = {
    basic: process.env.GUMROAD_BASIC_PRODUCT_ID || "Q6PASTH3I8G0DHYL7dDCtA==",
    standard: process.env.GUMROAD_STANDARD_PRODUCT_ID || "TjQNOQAkhgCSAiPsl7IfJQ==",
    premium: process.env.GUMROAD_PREMIUM_PRODUCT_ID || "XNaezQ35XpLoED3ByUP7fg==",
  };
  const packageKey = Object.entries(gumroadProducts).find(([, productId]) => productId === event.product_id)?.[0];
  if (event.resource_name !== "sale" || !packageKey || !event.sale_id || !event.email || event.refunded === "true" || event.refunded === true) {
    return res.sendStatus(200);
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [orders] = await connection.execute(
      `SELECT o.id, o.user_id, o.package_name, o.duration_months, o.model_id,
              u.email, u.name
       FROM package_orders o
       JOIN users u ON u.id=o.user_id
      WHERE LOWER(u.email)=LOWER(?) AND o.package_key=? AND o.payment_method='gumroad'
         AND o.status='pending_approval'
       ORDER BY o.created_at DESC LIMIT 1 FOR UPDATE`,
      [String(event.email).trim(), packageKey],
    );
    const order = orders[0];
    let activationRecipient = null;
    if (order) {
      await connection.execute(
        `UPDATE package_orders SET status='approved', approved_at=UTC_TIMESTAMP(),
         access_expires_at=DATE_ADD(UTC_TIMESTAMP(), INTERVAL duration_months MONTH), gumroad_sale_id=?
         WHERE id=? AND status='pending_approval'`,
        [String(event.sale_id).slice(0, 128), order.id],
      );
      await connection.execute("UPDATE users SET account_status='approved' WHERE id=? AND account_status='pending'", [order.user_id]);
      activationRecipient = {
        email: order.email,
        name: order.name,
        packageName: order.package_name,
        durationMonths: order.duration_months,
        modelName: REGISTRATION_MODELS.find((item) => item.id === order.model_id)?.name,
      };
    }
    await connection.commit();
    if (activationRecipient) {
      try {
        await sendActivationEmail(activationRecipient);
      } catch (error) {
        console.error("Impossible d'envoyer l'e-mail d'activation Gumroad.", error);
      }
    }
    return res.sendStatus(200);
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
});

app.get("/api/admin/package-orders", requireAdmin, async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      `SELECT o.id, o.package_key, o.package_name, o.price_mad, o.duration_months, o.model_id, o.payment_method, o.status, o.created_at,
              u.id AS user_id, u.name, u.email, u.phone, u.verification_method
       FROM package_orders o JOIN users u ON u.id = o.user_id
       WHERE o.status = 'pending_approval' ORDER BY o.created_at ASC LIMIT 100`,
    );
    return res.json({ orders: rows.map((row) => ({ ...row, price_mad: Number(row.price_mad), duration_months: Number(row.duration_months) })) });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/admin/accounts", requireAdmin, async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.name, u.first_name, u.last_name, u.email, u.phone, u.role, u.account_status,
              u.verification_method, u.created_at, o.id AS order_id, o.package_key, o.package_name,
              o.price_mad, o.duration_months, o.model_id, o.payment_method, o.status AS order_status,
              o.created_at AS order_created_at, o.approved_at, o.access_expires_at
       FROM users u
       LEFT JOIN package_orders o ON o.id = (
         SELECT latest.id FROM package_orders latest WHERE latest.user_id = u.id
         ORDER BY latest.created_at DESC LIMIT 1
       )
       ORDER BY CASE u.account_status WHEN 'pending' THEN 0 WHEN 'blocked' THEN 1 ELSE 2 END, u.created_at DESC`,
    );
    return res.json({
      accounts: rows.map((row) => ({
        ...row,
        price_mad: row.price_mad == null ? null : Number(row.price_mad),
        duration_months: row.duration_months == null ? null : Number(row.duration_months),
      })),
    });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/admin/accounts/:userId/access", requireAdmin, async (req, res, next) => {
  const action = req.body.action;
  if (!/^[0-9a-f-]{36}$/i.test(req.params.userId) || !["block", "unblock"].includes(action)) {
    return res.status(400).json({ error: "Action ou compte invalide." });
  }
  if (req.params.userId === req.user.id && action === "block") {
    return res.status(400).json({ error: "Vous ne pouvez pas bloquer votre propre compte." });
  }
  try {
    const [rows] = await db.execute("SELECT id, account_status FROM users WHERE id = ? LIMIT 1", [req.params.userId]);
    if (!rows[0]) return res.status(404).json({ error: "Compte introuvable." });
    if (action === "block") {
      await db.execute("UPDATE users SET account_status = 'blocked' WHERE id = ?", [req.params.userId]);
      await db.execute("DELETE FROM sessions WHERE user_id = ?", [req.params.userId]);
      return res.json({ success: true, accountStatus: "blocked" });
    }

    const [orders] = await db.execute(
      `SELECT status, access_expires_at FROM package_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
      [req.params.userId],
    );
    const latestOrder = orders[0];
    if (latestOrder?.status === "pending_approval" || latestOrder?.status === "rejected") {
      return res.status(409).json({ error: "La dernière demande doit être approuvée avant de réactiver ce compte." });
    }
    if (latestOrder?.status === "approved" && (!latestOrder.access_expires_at || new Date(latestOrder.access_expires_at) <= new Date())) {
      return res.status(409).json({ error: "Le pack de ce compte a expiré. Approuvez d'abord une nouvelle commande." });
    }
    await db.execute("UPDATE users SET account_status = 'approved' WHERE id = ?", [req.params.userId]);
    return res.json({ success: true, accountStatus: "approved" });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/admin/accounts/:userId/role", requireAdmin, async (req, res, next) => {
  const role = req.body.role;
  if (!/^[0-9a-f-]{36}$/i.test(req.params.userId) || !["admin", "user"].includes(role)) {
    return res.status(400).json({ error: "Rôle ou compte invalide." });
  }
  if (req.params.userId === req.user.id && role !== "admin") {
    return res.status(400).json({ error: "Vous ne pouvez pas retirer votre propre rôle administrateur." });
  }
  try {
    const [rows] = await db.execute("SELECT id, role, account_status FROM users WHERE id = ? LIMIT 1", [req.params.userId]);
    if (!rows[0]) return res.status(404).json({ error: "Compte introuvable." });
    if (role === "admin" && rows[0].account_status !== "approved") {
      return res.status(409).json({ error: "Seul un compte approuvé peut devenir administrateur." });
    }
    if (rows[0].role === "admin" && role === "user") {
      const [[{ total }]] = await db.query("SELECT COUNT(*) AS total FROM users WHERE role = 'admin' AND account_status = 'approved'");
      if (Number(total) <= 1) return res.status(409).json({ error: "Le dernier administrateur ne peut pas être rétrogradé." });
    }
    await db.execute("UPDATE users SET role = ? WHERE id = ?", [role, req.params.userId]);
    return res.json({ success: true, role });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/admin/accounts/:userId/package", requireAdmin, async (req, res, next) => {
  const packageKey = req.body?.packageKey;
  const modelId = req.body?.modelId;
  if (!/^[0-9a-f-]{36}$/i.test(req.params.userId)) {
    return res.status(400).json({ error: "Compte invalide." });
  }
  const packageItem = REGISTRATION_PACKAGES.find((item) => item.key === packageKey);
  const model = REGISTRATION_MODELS.find((item) => item.id === modelId);
  if (!packageItem || !model) return res.status(400).json({ error: "Pack ou modèle invalide." });
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [users] = await connection.execute("SELECT id, name, email, role, account_status FROM users WHERE id=? LIMIT 1 FOR UPDATE", [req.params.userId]);
    const account = users[0];
    if (!account) {
      await connection.rollback();
      return res.status(404).json({ error: "Compte introuvable." });
    }
    if (account.role === "admin") {
      await connection.rollback();
      return res.status(409).json({ error: "Le pack d’un administrateur ne peut pas être modifié depuis cette action." });
    }

    const [orders] = await connection.execute("SELECT id,status,model_id FROM package_orders WHERE user_id=? ORDER BY created_at DESC LIMIT 1 FOR UPDATE", [req.params.userId]);
    const previousModelId = orders[0]?.model_id || null;
    let orderId = orders[0]?.id;
    if (orderId) {
      await connection.execute(
        `UPDATE package_orders SET package_key=?,package_name=?,price_mad=?,duration_months=?,model_id=?,status='approved',approved_at=UTC_TIMESTAMP(),access_expires_at=DATE_ADD(UTC_TIMESTAMP(),INTERVAL ? MONTH),approved_by=? WHERE id=?`,
        [packageItem.key, packageItem.name, packageItem.priceMad, packageItem.durationMonths, model.id, packageItem.durationMonths, req.user.id, orderId],
      );
    } else {
      orderId = crypto.randomUUID();
      await connection.execute(
        `INSERT INTO package_orders (id,user_id,package_key,package_name,price_mad,duration_months,model_id,status,approved_at,access_expires_at,approved_by)
         VALUES (?,? ,?,?,?,?,?,'approved',UTC_TIMESTAMP(),DATE_ADD(UTC_TIMESTAMP(),INTERVAL ? MONTH),?)`,
        [orderId, req.params.userId, packageItem.key, packageItem.name, packageItem.priceMad, packageItem.durationMonths, model.id, packageItem.durationMonths, req.user.id],
      );
    }

    await connection.execute("UPDATE users SET account_status='approved' WHERE id=?", [req.params.userId]);

    const [weddings] = await connection.execute(
      "SELECT id, selected_model_id FROM weddings WHERE owner_id=? LIMIT 1 FOR UPDATE",
      [req.params.userId],
    );
    const wedding = weddings[0] || null;
    const oldModelId = wedding?.selected_model_id || previousModelId;
    const modelChanged = Boolean(wedding && oldModelId && oldModelId !== model.id);

    if (modelChanged) {
      await connection.execute(
        `UPDATE weddings SET
          package_order_id=?, selected_model_id=?, template_id=?, model_settings='{}'
         WHERE id=? AND owner_id=?`,
        [orderId, model.id, model.templateId, wedding.id, req.params.userId],
      );
    } else if (wedding) {
      await connection.execute(
        "UPDATE weddings SET package_order_id=?,selected_model_id=?,template_id=? WHERE id=? AND owner_id=?",
        [orderId, model.id, model.templateId, wedding.id, req.params.userId],
      );
    }
    await connection.commit();
    try {
      await sendActivationEmail({
        email: account.email,
        name: account.name,
        packageName: packageItem.name,
        durationMonths: packageItem.durationMonths,
        modelName: model.name,
      });
    } catch (error) {
      console.error("Impossible d'envoyer l'e-mail d'activation après modification du pack.", error);
    }
    return res.json({ success: true, packageKey: packageItem.key, packageName: packageItem.name, modelId: model.id });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
});

app.delete("/api/admin/accounts/:userId", requireAdmin, async (req, res, next) => {
  if (!/^[0-9a-f-]{36}$/i.test(req.params.userId)) {
    return res.status(400).json({ error: "Compte invalide." });
  }
  if (req.params.userId === req.user.id) {
    return res.status(409).json({ error: "Vous ne pouvez pas supprimer votre propre compte." });
  }
  try {
    const [rows] = await db.execute("SELECT id, role FROM users WHERE id=? LIMIT 1", [req.params.userId]);
    if (!rows[0]) return res.status(404).json({ error: "Compte introuvable." });
    if (rows[0].role === "admin") return res.status(409).json({ error: "Les comptes administrateurs ne peuvent pas être supprimés depuis cette action." });
    await db.execute("DELETE FROM users WHERE id=?", [req.params.userId]);
    return res.json({ success: true });
  } catch (error) { return next(error); }
});

app.post("/api/admin/accounts/admin-invite", requireAdmin, async (req, res, next) => {
  const name = String(req.body.name || "").trim().slice(0, 120);
  const email = normalizeEmail(req.body.email);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Saisissez un nom et une adresse e-mail valides." });
  }
  if (!smtpReady()) {
    return res.status(503).json({ error: "Le service e-mail est nécessaire pour envoyer une invitation administrateur." });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [existing] = await connection.execute("SELECT id FROM users WHERE email = ? LIMIT 1 FOR UPDATE", [email]);
    if (existing[0]) {
      await connection.rollback();
      return res.status(409).json({ error: "Un compte existe déjà pour cette adresse. Vous pouvez le promouvoir depuis la liste." });
    }

    const userId = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString("hex");
    const temporaryPassword = crypto.randomBytes(48).toString("hex");
    await connection.execute(
      `INSERT INTO users (id, name, first_name, last_name, email, password_hash, role, account_status, verification_method, email_verified_at)
       VALUES (?, ?, ?, '', ?, ?, 'admin', 'approved', 'email', UTC_TIMESTAMP())`,
      [userId, name, name.slice(0, 80), email, await hashPassword(temporaryPassword)],
    );
    await connection.execute(
      `INSERT INTO password_resets (id, user_id, token_hash, expires_at)
       VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 1 HOUR))`,
      [crypto.randomUUID(), userId, sha256(token)],
    );
    const resetUrl = new URL(`/reset-password?token=${token}`, process.env.APP_ORIGIN || "http://localhost:5173").href;
    await sendThemedEmail({
      to: email,
      subject: "Invitation administrateur — The Unique Invite",
      eyebrow: "Accès équipe",
      title: "Bienvenue dans l’équipe",
      intro: `Bonjour ${name}, vous avez été invité à administrer The Unique Invite. Choisissez un mot de passe personnel pour activer votre accès.`,
      actionLabel: "Choisir mon mot de passe",
      actionUrl: resetUrl,
      note: "Ce lien sécurisé expire dans une heure. Si vous n'attendiez pas cette invitation, vous pouvez ignorer cet e-mail.",
    });
    await connection.commit();
    return res.status(201).json({ success: true });
  } catch (error) {
    await connection.rollback();
    if (error?.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Un compte existe déjà pour cette adresse." });
    console.error("Impossible d'inviter le compte administrateur.", error);
    return next(error);
  } finally {
    connection.release();
  }
});

app.post("/api/admin/package-orders/:orderId/decision", requireAdmin, async (req, res, next) => {
  const decision = req.body.decision;
  if (!/^[0-9a-f-]{36}$/i.test(req.params.orderId) || !["approve", "reject"].includes(decision)) {
    return res.status(400).json({ error: "Décision invalide." });
  }
  const connection = await db.getConnection();
  let approvedUser = null;
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT o.id, o.user_id, o.status, u.email, u.name, u.email_verified_at
       FROM package_orders o JOIN users u ON u.id = o.user_id WHERE o.id = ? FOR UPDATE`,
      [req.params.orderId],
    );
    const order = rows[0];
    if (!order) {
      await connection.rollback();
      return res.status(404).json({ error: "Demande introuvable." });
    }
    if (order.status !== "pending_approval") {
      await connection.rollback();
      return res.status(409).json({ error: "Cette demande a déjà été traitée." });
    }

    const orderStatus = decision === "approve" ? "approved" : "rejected";
    const accountStatus = decision === "approve" ? "approved" : "rejected";
    await connection.execute(
      `UPDATE package_orders SET status = ?, approved_at = IF(? = 'approved', UTC_TIMESTAMP(), NULL),
       access_expires_at = IF(? = 'approved', DATE_ADD(UTC_TIMESTAMP(), INTERVAL duration_months MONTH), NULL), approved_by = ? WHERE id = ?`,
      [orderStatus, orderStatus, orderStatus, req.user.id, order.id],
    );
    await connection.execute("UPDATE users SET account_status = ? WHERE id = ?", [accountStatus, order.user_id]);
    approvedUser = order;
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }

  if (decision === "approve" && approvedUser.email_verified_at) {
    try {
      await sendActivationEmail({
        email: approvedUser.email,
        name: approvedUser.name,
      });
    } catch (error) {
      console.error("Impossible d'envoyer l'avis d'approbation.", error);
    }
  }
  return res.json({ success: true, status: decision === "approve" ? "approved" : "rejected" });
});

app.post("/api/auth/login", authLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const [rows] = await db.execute(
      `SELECT id, name, first_name, last_name, email, phone, password_hash, role, account_status, email_verified_at,
              EXISTS (SELECT 1 FROM package_orders po WHERE po.user_id = users.id AND po.status = 'approved') AS has_approved_package,
              EXISTS (SELECT 1 FROM package_orders po WHERE po.user_id = users.id AND po.status = 'approved' AND po.access_expires_at > UTC_TIMESTAMP()) AS has_active_package
       FROM users WHERE email = ? LIMIT 1`,
      [email],
    );
    const user = rows[0];
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (user.account_status === "pending") {
      return res.status(403).json({ error: "Votre compte attend encore l'approbation du service client sous 30 minutes.", code: "account_pending" });
    }
    if (user.account_status !== "approved") {
      return res.status(403).json({ error: "Ce compte n'est pas activé. Contactez notre service client." });
    }
    if (user.role !== "admin" && user.has_approved_package && !user.has_active_package) {
      return res.status(403).json({ error: "La durée de votre pack est terminée. Contactez notre service client pour renouveler l'accès." });
    }

    await db.execute("DELETE FROM sessions WHERE expires_at <= UTC_TIMESTAMP() OR user_id = ?", [user.id]);
    const token = crypto.randomBytes(32).toString("hex");
    await db.execute(
      "INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? DAY))",
      [hashSessionToken(token), user.id, SESSION_DAYS],
    );
    setSessionCookie(res, token);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Unable to sign in." });
  }
});

app.get("/api/auth/me", async (req, res) => {
  try {
    return res.json({ user: await sessionUser(req) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Unable to load session." });
  }
});

app.post("/api/auth/logout", async (req, res) => {
  const token = req.cookies[SESSION_COOKIE];
  if (token) await db.execute("DELETE FROM sessions WHERE id = ?", [hashSessionToken(token)]);
  res.clearCookie(SESSION_COOKIE, { path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return res.json({ success: true });
});

app.post("/api/auth/password-reset-request", authLimiter, async (req, res) => {
  if (process.env.NODE_ENV === "production" && !smtpReady()) {
    return res.status(503).json({ error: "Le service de courriel n'est pas configuré." });
  }
  const email = normalizeEmail(req.body.email);
  const [rows] = await db.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
  if (rows[0]) {
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await db.execute(
      "INSERT INTO password_resets (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 1 HOUR))",
      [crypto.randomUUID(), rows[0].id, tokenHash],
    );
    const resetUrl = new URL(`/reset-password?token=${token}`, process.env.APP_ORIGIN || "http://127.0.0.1:5173").href;
    if (smtpReady()) {
      await sendThemedEmail({
        to: email,
        subject: "Réinitialisation de votre mot de passe — The Unique Invite",
        eyebrow: "Sécurité du compte",
        title: "Réinitialiser votre mot de passe",
        intro: "Vous avez demandé un nouveau mot de passe pour votre compte The Unique Invite.",
        actionLabel: "Choisir un nouveau mot de passe",
        actionUrl: resetUrl,
        note: "Ce lien expire dans une heure. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.",
      });
      return res.json({ success: true });
    }
    return res.json({ success: true, resetUrl });
  }
  return res.json({ success: true });
});

app.post("/api/auth/password-reset", authLimiter, async (req, res) => {
  const token = String(req.body.token || "");
  const password = String(req.body.password || "");
  if (!/^[a-f0-9]{64}$/i.test(token) || password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: "Reset link or password is invalid." });
  }
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const [rows] = await db.execute(
    "SELECT id, user_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > UTC_TIMESTAMP() LIMIT 1",
    [tokenHash],
  );
  if (!rows[0]) return res.status(400).json({ error: "This password reset link is invalid or has expired." });

  const passwordHash = await hashPassword(password);
  await db.execute("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, rows[0].user_id]);
  await db.execute("UPDATE password_resets SET used_at = UTC_TIMESTAMP() WHERE id = ?", [rows[0].id]);
  await db.execute("DELETE FROM sessions WHERE user_id = ?", [rows[0].user_id]);
  return res.json({ success: true });
});

/* ───────── Formulaire de contact ───────── */
/* ───────── Formulaire de contact ───────── */
app.post("/api/contact", publicRsvpLimiter, async (req, res) => {
  try {
    const { name, email, phone, message } = req.body || {};
    if (!name || !email || !phone || !message) {
      return res.status(400).json({ error: "Champs obligatoires manquants" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Adresse e-mail invalide" });
    }
    if (String(message).length < 5) {
      return res.status(400).json({ error: "Message trop court" });
    }

    if (!smtpReady()) return res.status(503).json({ error: "Le service de courriel n'est pas configuré." });
    await sendThemedEmail({
      to: process.env.SMTP_USER,
      cc: email,
      subject: `Nouvelle question de ${name}`,
      eyebrow: "Service client",
      title: `Message de ${name}`,
      intro: message,
      details: [["E-mail", email], ["Téléphone", phone]],
      note: "Envoyé depuis le formulaire de contact de The Unique Invite.",
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("Erreur contact:", error);
    return res.status(500).json({ error: "Envoi impossible" });
  }
});

registerWeddingRoutes(app, { db, sessionUser, publicRsvpLimiter });

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const validation = ["invalide", "obligatoires", "obligatoire", "non autorisé", "trop volumineux", "maximum"].some((part) =>
    String(error?.message || "").toLowerCase().includes(part),
  );
  if (validation) return res.status(400).json({ error: error.message });
  console.error("API error:", error);
  return res.status(500).json({ error: "Une erreur serveur est survenue." });
});

const port = Number(process.env.AUTH_API_PORT || 3001);
const host = process.env.AUTH_API_HOST || "127.0.0.1";
const schema = await readFile(new URL("../database/init.sql", import.meta.url), "utf8");
let databaseReady = false;
for (let attempt = 0; attempt < 30; attempt += 1) {
  try {
    await db.query("SELECT 1");
    databaseReady = true;
    break;
  } catch (error) {
    if (attempt === 29) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}
if (!databaseReady) throw new Error("MariaDB did not become ready");
for (const statement of schema.split(";").map((part) => part.trim()).filter(Boolean)) {
  await db.query(statement);
}
const userColumnsToAdd = [
  ["first_name", "VARCHAR(80) NOT NULL DEFAULT ''"],
  ["last_name", "VARCHAR(80) NOT NULL DEFAULT ''"],
  ["phone", "VARCHAR(24) NOT NULL DEFAULT ''"],
  ["account_status", "ENUM('pending', 'approved', 'rejected', 'blocked') NOT NULL DEFAULT 'approved'"],
  ["verification_method", "ENUM('email', 'whatsapp') NULL"],
  ["phone_verified_at", "DATETIME NULL"],
];
const [existingUserColumns] = await db.query("SHOW COLUMNS FROM users");
const existingUserColumnNames = new Set(existingUserColumns.map((column) => column.Field));
for (const [columnName, definition] of userColumnsToAdd) {
  if (!existingUserColumnNames.has(columnName)) {
    await db.query(`ALTER TABLE users ADD COLUMN ${columnName} ${definition}`);
  }
}
await db.query("ALTER TABLE users MODIFY COLUMN account_status ENUM('pending', 'approved', 'rejected', 'blocked') NOT NULL DEFAULT 'approved'");
const [existingOrderColumns] = await db.query("SHOW COLUMNS FROM package_orders");
if (!existingOrderColumns.some((column) => column.Field === "access_expires_at")) {
  await db.query("ALTER TABLE package_orders ADD COLUMN access_expires_at DATETIME NULL AFTER approved_at");
}
if (!existingOrderColumns.some((column) => column.Field === "payment_method")) {
  await db.query("ALTER TABLE package_orders ADD COLUMN payment_method ENUM('gumroad', 'whatsapp_transfer', 'callback') NOT NULL DEFAULT 'callback' AFTER model_id");
}
if (!existingOrderColumns.some((column) => column.Field === "gumroad_sale_id")) {
  await db.query("ALTER TABLE package_orders ADD COLUMN gumroad_sale_id VARCHAR(128) NULL UNIQUE AFTER payment_method");
}
if (!existingOrderColumns.some((column) => column.Field === "payment_resume_token_hash")) {
  await db.query("ALTER TABLE package_orders ADD COLUMN payment_resume_token_hash CHAR(64) NULL AFTER gumroad_sale_id");
}
await db.query("UPDATE package_orders SET access_expires_at = DATE_ADD(COALESCE(approved_at, created_at), INTERVAL duration_months MONTH) WHERE status = 'approved' AND access_expires_at IS NULL");
const [existingWeddingColumns] = await db.query("SHOW COLUMNS FROM weddings");
const existingWeddingColumnNames = new Set(existingWeddingColumns.map((column) => column.Field));
if (!existingWeddingColumnNames.has("package_order_id")) await db.query("ALTER TABLE weddings ADD COLUMN package_order_id CHAR(36) NULL AFTER owner_id");
if (!existingWeddingColumnNames.has("selected_model_id")) await db.query("ALTER TABLE weddings ADD COLUMN selected_model_id VARCHAR(80) NULL AFTER template_id");
if (!existingWeddingColumnNames.has("model_settings")) await db.query("ALTER TABLE weddings ADD COLUMN model_settings JSON NULL AFTER rsvp_deadline");
await db.query("UPDATE weddings SET model_settings='{}' WHERE model_settings IS NULL");
const [weddingIndexes] = await db.query("SHOW INDEX FROM weddings");
if (!weddingIndexes.some((index) => index.Key_name === "uq_weddings_package_order")) {
  await db.query("CREATE UNIQUE INDEX uq_weddings_package_order ON weddings (package_order_id)");
}
await expireExpiredAccounts();
const expirationTimer = setInterval(() => {
  expireExpiredAccounts().catch((error) => console.error("Expiration automatique des comptes impossible:", error));
}, 15 * 60 * 1000);
expirationTimer.unref?.();
await db.query(`UPDATE weddings w
  JOIN package_orders po
    ON po.user_id=w.owner_id
   AND po.status='approved'
   AND po.access_expires_at > UTC_TIMESTAMP()
  SET w.selected_model_id=po.model_id,
      w.template_id=CASE po.model_id
        WHEN 'classique' THEN 'ivoire'
        WHEN 'invitation-rideau-velours' THEN 'edition-minuit'
        WHEN 'sarah-yanis' THEN 'edition-minuit'
        WHEN 'sauge-camille-adrien' THEN 'edition-jardin'
        ELSE 'edition-luxe'
      END,
      w.package_order_id=po.id
  WHERE w.selected_model_id IS NULL OR w.selected_model_id=''`);
app.listen(port, host, () => console.log(`Noces API listening on http://${host}:${port}`));