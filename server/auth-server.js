import "dotenv/config";
import crypto from "node:crypto";
import { readFile } from "node:fs/promises";
import express from "express";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import mysql from "mysql2/promise";
import nodemailer from "nodemailer";
import { registerWeddingRoutes } from "./wedding-routes.js";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "8mb" }));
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
const publicRsvpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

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
    ? { id: row.id, name: row.name, email: row.email, role: row.role, emailVerified: !!row.email_verified_at }
    : null;
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase().slice(0, 255);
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

async function sessionUser(req) {
  const token = req.cookies[SESSION_COOKIE];
  if (!token) return null;
  const [rows] = await db.execute(
    `SELECT u.id, u.name, u.email, u.role, u.email_verified_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > UTC_TIMESTAMP()
     LIMIT 1`,
    [hashSessionToken(token)],
  );
  return publicUser(rows[0]);
}

app.post("/api/auth/register", authLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const submittedName = String(req.body.name || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128 || (submittedName && submittedName.length < 2)) {
      return res.status(400).json({ error: "Email or password is invalid." });
    }

    const id = crypto.randomUUID();
    const name = submittedName.slice(0, 120) || email.split("@")[0];
    const passwordHash = await hashPassword(password);
    try {
      await db.execute(
        "INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)",
        [id, name, email, passwordHash],
      );
    } catch (error) {
      if (error?.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "An account already exists for this email." });
      throw error;
    }

    const token = crypto.randomBytes(32).toString("hex");
    await db.execute("DELETE FROM sessions WHERE user_id = ?", [id]);
    await db.execute(
      "INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? DAY))",
      [hashSessionToken(token), id, SESSION_DAYS],
    );
    setSessionCookie(res, token);
    return res.status(201).json({ user: { id, name, email, role: "user", emailVerified: false } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Unable to create account." });
  }
});

app.post("/api/auth/login", authLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const [rows] = await db.execute(
      "SELECT id, name, email, password_hash, role, email_verified_at FROM users WHERE email = ? LIMIT 1",
      [email],
    );
    const user = rows[0];
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return res.status(401).json({ error: "Invalid email or password." });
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
  if (process.env.NODE_ENV === "production" && (!process.env.SMTP_HOST || !process.env.SMTP_FROM)) {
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
    if (process.env.SMTP_HOST && process.env.SMTP_FROM) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD || "" } : undefined,
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "Réinitialisation de votre mot de passe Noces",
        text: `Pour choisir un nouveau mot de passe, ouvrez ce lien (valable une heure) : ${resetUrl}`,
        html: `<p>Vous avez demandé à réinitialiser votre mot de passe Noces.</p><p><a href="${resetUrl}">Choisir un nouveau mot de passe</a></p><p>Ce lien est valable une heure.</p>`,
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
app.listen(port, host, () => console.log(`Noces API listening on http://${host}:${port}`));
