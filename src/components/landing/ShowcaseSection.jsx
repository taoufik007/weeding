import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  PenTool, Wand2, Mail, CircleCheck, Globe, LayoutDashboard, Armchair, MessageCircleHeart,
  Check, ArrowLeft, ArrowRight,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { TEXTS } from "./showcaseTexts";

const ICONS = [PenTool, Wand2, Mail, CircleCheck, Globe, LayoutDashboard, Armchair, MessageCircleHeart];
const SOON = [0, 6];
const INTERACTIVE = [1, 2, 3, 4, 5, 6, 7];
const DURATION = 9000;
const DIR = "/modeles/classique/";

const GREEN = "#173a2d";
const GOLD = "#c8a96a";
const IVORY = "#fcfaf6";
const WINE = "#5a1622";

const Live = createContext({ live: false, setLive: () => {} });
const useLive = () => useContext(Live);

const Frame = ({ w = 180, className = "", children, onPointerEnter }) => (
  <div
    onPointerEnter={onPointerEnter}
    className={`shrink-0 rounded-[34px] bg-[#1b1213] p-[7px] shadow-[0_34px_60px_-26px_rgba(23,58,45,.55)] ${className}`}
  >
    <div className="relative overflow-hidden rounded-[28px] bg-[#fcfaf6] text-[#173a2d]" style={{ width: w, height: (w * 844) / 390 }}>
      {children}
    </div>
  </div>
);

const Laptop = ({ w = 440, h = 270, className = "", children }) => (
  <div className={`shrink-0 ${className}`} style={{ width: w }}>
    <div className="rounded-t-[16px] bg-[#1b1213] px-[6px] pt-[6px] shadow-[0_34px_60px_-26px_rgba(23,58,45,.55)]">
      <div className="overflow-hidden rounded-t-[10px] bg-[#fcfaf6] text-[10px] text-[#173a2d]" style={{ height: h }}>
        {children}
      </div>
    </div>
    <div className="-mx-3 h-2.5 rounded-b-2xl bg-gradient-to-b from-[#d6cdbd] to-[#b9ae9b]" />
  </div>
);

const Cap = ({ children }) => (
  <p className="mt-4 text-center text-[9px] font-semibold uppercase tracking-[0.3em] text-[#173a2d]/70">{children}</p>
);

function Phone({
  w = 180,
  stage = "open",
  section,
  texts = {},
  invitation = null,
  color,
  rtl,
  guest,
  interactive = false,
  staticPreview = false,
  watermark = false,
  scrollDuration = 0,
  className = "",
}) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const [loadVersion, setLoadVersion] = useState(0);
  const { live, setLive } = useLive();
  const tk = JSON.stringify(texts);
  const ti = invitation ? JSON.stringify(invitation) : null;

  useEffect(() => {
    const d = ref.current?.contentDocument;
    if (!ready || !d) return;

    d.querySelectorAll("[data-sec]").forEach((e) => e.classList.add("seen"));

    const data = JSON.parse(tk);
    Object.entries(data).forEach(([k, v]) => {
      d.querySelectorAll(`[data-t="${k}"]`).forEach((e) => (e.textContent = v));
    });

    if (data.date) {
      const dateSelectors = ["[data-date]", ".date", ".cover-date", ".wedding-date", ".hero-date"];
      dateSelectors.forEach((sel) => {
        d.querySelectorAll(sel).forEach((e) => (e.textContent = data.date));
      });
      d.querySelectorAll("*").forEach((e) => {
        if (e.children.length !== 0) return;
        const txt = (e.textContent || "").trim();
        if (
          /^\d{1,2}[./\-]\d{1,2}[./\-]\d{2,4}$/.test(txt) ||
          /^\d{1,2}\s+(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+\d{4}$/i.test(txt)
        ) {
          e.textContent = data.date;
        }
      });
    }

    d.querySelectorAll(".cover-names .script").forEach((e) => (e.style.color = color || ""));
    const cover = d.querySelector(".cover-text");
    if (cover) cover.dir = rtl ? "rtl" : "ltr";

    if (staticPreview) {
      const style = d.createElement("style");
      style.textContent = `*,*::before,*::after{animation:none!important;transition:none!important}`;
      d.head.appendChild(style);

      const rootStage = d.getElementById("stage");
      if (rootStage) {
        rootStage.classList.remove("is-opening", "is-open");
        rootStage.classList.add("is-open");
      }
      d.querySelectorAll(".cover, .gate, #gate, .seal, #seal, .curtain, .rideau").forEach((el) => {
        el.style.display = "none";
      });

      const sc = d.getElementById("scroller") || d.scrollingElement || d.body;
      const target = section && d.querySelector(section);
      if (sc && target) {
        let scrollFrame = 0;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (scrollDuration <= 0) {
              sc.scrollTo({ top: target.offsetTop, behavior: "auto" });
              return;
            }

            const startTop = sc.scrollTop;
            const distance = target.offsetTop - startTop;
            let startTime = null;
            const scrollStep = (timestamp) => {
              if (startTime === null) startTime = timestamp;
              const progress = Math.min((timestamp - startTime) / scrollDuration, 1);
              const eased = progress * progress * (3 - 2 * progress);
              sc.scrollTop = startTop + distance * eased;
              if (progress < 1) scrollFrame = requestAnimationFrame(scrollStep);
            };
            scrollFrame = requestAnimationFrame(scrollStep);
          });
        });
        return () => cancelAnimationFrame(scrollFrame);
      }
    }
  }, [ready, loadVersion, tk, color, rtl, staticPreview, section, scrollDuration]);

  useEffect(() => {
    if (!ready || !ti) return;
    const win = ref.current?.contentWindow;
    if (!win) return;

    const data = JSON.parse(ti);
    win.INVITATION = { ...(win.INVITATION || {}), ...data };
    win.INVITATION.__rtl = !!rtl;

    if (typeof win.renderInvitation === "function") {
      win.renderInvitation();
      const doc = win.document;
      const rsvp = data.rsvp || {};
      const rsvpSection = doc.querySelector(".rsvp");
      if (rsvpSection) rsvpSection.dir = rtl ? "rtl" : "ltr";
      [
        ['label[for="f-tel"]', rsvp.telephone],
        ['label[for="f-email"]', rsvp.email],
        ['label[for="f-postal"]', rsvp.postalCode],
        ['label[for="f-city"]', rsvp.city],
        ['label[for="f-country"]', rsvp.country],
        ['label[for="f-count"]', rsvp.partySize],
      ].forEach(([selector, value]) => {
        const label = doc.querySelector(selector);
        if (label && value) label.textContent = value;
      });
      const phoneCode = doc.getElementById("f-phone-code");
      if (phoneCode && rsvp.phoneCode) phoneCode.setAttribute("aria-label", rsvp.phoneCode);
      const country = doc.getElementById("f-country");
      if (country && rsvp.countryValue) country.value = rsvp.countryValue;
      const partySize = doc.getElementById("f-count");
      if (partySize && Array.isArray(rsvp.partySizeOptions)) {
        rsvp.partySizeOptions.forEach((label, index) => {
          if (partySize.options[index]) partySize.options[index].textContent = label;
        });
      }
      const deadline = doc.querySelector("[data-rsvp-deadline]");
      if (deadline && rsvp.texte) deadline.textContent = rsvp.texte;
      ["f-tel", "f-email", "f-postal", "f-count", "f-phone-code"].forEach((id) => {
        const field = doc.getElementById(id);
        if (field) field.dir = "ltr";
      });
    } else {
      const src = ref.current.src;
      ref.current.src = "about:blank";
      setTimeout(() => {
        if (ref.current) ref.current.src = src;
      }, 30);
    }
  }, [ready, ti, rtl]);

  useEffect(() => {
    const d = ref.current?.contentDocument;
    const root = d?.getElementById("stage");
    if (!ready || !root || (interactive && live)) return;
    if (!staticPreview) {
      root.classList.remove("is-opening", "is-open");
      if (stage !== "env") root.classList.add(`is-${stage}`);
    }
    if (!staticPreview) {
      const target = section && d.querySelector(section);
      const sc = d.getElementById("scroller");
      if (sc) sc.scrollTo({ top: target ? target.offsetTop : 0, behavior: "smooth" });
    }
    const input = d.getElementById("f-name");
    if (input && guest !== undefined) input.value = guest;
  }, [ready, stage, section, guest, live, interactive, staticPreview]);

  const onLoad = () => {
    setReady(true);
    setLoadVersion((version) => version + 1);
    if (!interactive) return;
    ref.current?.contentDocument?.addEventListener("pointerdown", () => setLive(true), {
      once: true,
      passive: true,
    });
  };

  return (
    <Frame w={w} className={className} onPointerEnter={interactive ? () => setLive(true) : undefined}>
      <iframe
        ref={ref}
        src={`${DIR}index.html?rsvp_enabled=1`}
        title="Modèle"
        tabIndex={interactive ? 0 : -1}
        onLoad={onLoad}
        className={`absolute left-0 top-0 origin-top-left border-0 ${interactive ? "" : "pointer-events-none"}`}
        style={{ width: 390, height: 844, transform: `scale(${w / 390})` }}
      />
      {watermark && (
        <div className="pointer-events-none absolute inset-0 z-10 grid grid-cols-2 grid-rows-3 place-items-center overflow-hidden py-2.5" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <img
              key={index}
              src="/img/the-unique-invite-logo.png"
              alt=""
              className="h-auto w-[88%] max-w-[155px] opacity-[0.18]"
              style={{ transform: `rotate(${index % 2 === 0 ? -8 : 8}deg)` }}
            />
          ))}
        </div>
      )}
    </Frame>
  );
}

const Sidebar = ({ active, items }) => (
  <div className="w-[100px] space-y-1 border-e border-[#173a2d]/10 bg-[#f3eee6] p-2 text-[9px]">
    <p className="mb-2 font-heading text-[13px] italic text-[#173a2d]">Noces.</p>
    {items.map((t, i) => (
      <p key={t} className={`rounded-md px-1.5 py-1 transition-colors ${i === active ? "bg-[#173a2d] text-[#e8c987]" : "text-[#173a2d]/70"}`}>{t}</p>
    ))}
  </div>
);

const StatCard = ({ number, label, active }) => (
  <div className={`rounded-lg border px-2 py-1.5 transition-colors ${active ? "border-[#173a2d] bg-[#173a2d] text-[#e8c987]" : "border-[#173a2d]/15 bg-white text-[#173a2d]"}`}>
    <p className="font-heading text-[16px] leading-none">{number}</p>
    <p className="text-[8px] opacity-80">{label}</p>
  </div>
);

const GuestRow = ({ name, status, tone }) => (
  <div className="flex items-center justify-between border-b border-[#173a2d]/10 px-1 py-1.5 text-[9px]">
    <span className="text-[#173a2d]">{name}</span>
    <span className={
      tone === "ok" ? "text-[#2f6b4f]" :
      tone === "wait" ? "text-[#a8843f]" :
      "text-[#b5654a]"
    }>{status}</span>
  </div>
);

const SKETCH_SECTIONS = [".countdown", ".programme", ".lieu"];

function Designer() {
  const [i, setI] = useState(0);
  const { setLive } = useLive();
  const section = SKETCH_SECTIONS[i];

  return (
    <div className="flex items-center gap-6">
      <div className="relative">
        <div className="relative w-[220px] rounded-2xl rounded-bl-sm bg-white p-4 shadow-[0_20px_40px_-24px_rgba(23,58,45,.4)]">
          <div className="flex items-center gap-2">
            <div className="grid h-7 w-7 place-items-center rounded-full bg-[#173a2d] text-[10px] font-semibold text-[#e8c987]">S</div>
            <div>
              <p className="text-[11px] font-semibold text-[#173a2d]">Sarah (la mariée)</p>
              <p className="text-[9px] text-[#173a2d]/50">Il y a 2 minutes</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[#173a2d]">
            Bonjour, j'aimerais un faire-part <em>élégant et très romantique</em>. Nos prénoms en calligraphie dorée, avec le lieu de la cérémonie bien mis en valeur ✨
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#173a2d]/10 bg-[#f3eee6] p-2">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-[#173a2d]/10 text-[#173a2d]">📷</div>
            <div>
              <p className="text-[10px] font-medium text-[#173a2d]">Domaine de Kerlann.jpg</p>
              <p className="text-[8px] text-[#173a2d]/50">Photo du lieu</p>
            </div>
          </div>
          <p className="mt-3 text-right text-[9px] text-[#2f6b4f]">✓✓ Vu par la designer</p>
        </div>
        <Cap>Brief du client</Cap>
      </div>

      <div className="flex flex-col items-center gap-1 text-[#c8a96a]">
        <svg viewBox="0 0 40 20" className="h-4 w-8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 10h34M30 4l6 6-6 6" />
        </svg>
      </div>

      <div>
        <Phone key={i} w={190} section={section} color={GOLD} staticPreview />
        <Cap>Création finale</Cap>
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {SKETCH_SECTIONS.map((_, k) => (
            <button
              key={k}
              type="button"
              aria-label={`Section ${k + 1}`}
              onClick={() => setI(k)}
              className={`h-1.5 rounded-full transition-all ${k === i ? "w-5 bg-[#173a2d]" : "w-1.5 bg-[#173a2d]/20 hover:bg-[#173a2d]/40"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const EDIT_SECTIONS = [
  { key: "names", label: "Prénoms" },
  { key: "color", label: "Couleur" },
  { key: "date", label: "Date" },
  { key: "place", label: "Lieu" },
];

function Custom() {
  const { setLive } = useLive();
  const [name1, setName1] = useState("Sarah");
  const [name2, setName2] = useState("Yanis");
  const [color, setColor] = useState(GOLD);
  const [date, setDate] = useState("26.06.2027");
  const [place, setPlace] = useState("Domaine de Kerlann");
  const [section, setSection] = useState("names");

  const previewTexts = { prenom1: name1, prenom2: name2, date, lieu: place };

  const reset = () => {
    setName1("Sarah");
    setName2("Yanis");
    setColor(GOLD);
    setDate("26.06.2027");
    setPlace("Domaine de Kerlann");
    setLive(true);
  };

  return (
    <Laptop w={520} h={320}>
      <div className="flex items-center gap-2 border-b border-[#173a2d]/10 bg-white px-3 py-2 text-[9px]">
        <span className="rounded-md bg-[#eee6da] px-2 py-1 text-[#173a2d]">Brouillon</span>
        <button type="button" onClick={reset} className="ms-auto text-[#173a2d]/50 transition hover:text-[#173a2d]">
          ↶ Retour à l’original
        </button>
        <span className="rounded-md bg-[#173a2d]/10 px-2.5 py-1 text-[#173a2d]">Enregistrer</span>
        <span className="rounded-md bg-[#173a2d] px-2.5 py-1 text-[#e8c987]">Publier</span>
      </div>

      <div className="flex" style={{ height: "calc(100% - 37px)" }}>
        <div className="w-[86px] space-y-1 border-e border-[#173a2d]/10 bg-[#f3eee6] p-2 text-[9px]">
          <p className="mb-2 font-heading text-[13px] italic text-[#173a2d]">Éditeur</p>
          {EDIT_SECTIONS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSection(s.key)}
              className={`w-full rounded-md px-1.5 py-1 text-start transition ${section === s.key ? "bg-[#173a2d] text-[#e8c987]" : "text-[#173a2d]/70 hover:text-[#173a2d]"}`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="w-[150px] space-y-2.5 border-e border-[#173a2d]/10 bg-white p-3 text-[10px]">
          {section === "names" && (
            <>
              <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-[#173a2d]/60">Prénom 1</p>
              <input value={name1} onChange={(e) => { setName1(e.target.value); setLive(true); }} className="w-full rounded-lg border border-[#173a2d]/20 bg-white px-2 py-1.5 text-[11px] text-[#173a2d] outline-none focus:border-[#173a2d]" />
              <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-[#173a2d]/60">Prénom 2</p>
              <input value={name2} onChange={(e) => { setName2(e.target.value); setLive(true); }} className="w-full rounded-lg border border-[#173a2d]/20 bg-white px-2 py-1.5 text-[11px] text-[#173a2d] outline-none focus:border-[#173a2d]" />
            </>
          )}
          {section === "color" && (
            <>
              <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-[#173a2d]/60">Couleur des prénoms</p>
              <div className="flex gap-2">
                {[GOLD, GREEN, "#8a5a64"].map((c) => (
                  <button key={c} type="button" onClick={() => { setColor(c); setLive(true); }} className={`h-6 w-6 rounded-full transition ${c === color ? "ring-2 ring-[#173a2d] ring-offset-2" : "hover:scale-110"}`} style={{ background: c }} />
                ))}
              </div>
              <p className="text-[8px] text-[#173a2d]/50">Appliquée aux prénoms sur la couverture.</p>
            </>
          )}
          {section === "date" && (
            <>
              <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-[#173a2d]/60">Date du mariage</p>
              <input value={date} onChange={(e) => { setDate(e.target.value); setLive(true); }} className="w-full rounded-lg border border-[#173a2d]/20 bg-white px-2 py-1.5 text-[11px] text-[#173a2d] outline-none focus:border-[#173a2d]" />
              <p className="text-[8px] text-[#173a2d]/50">Format libre : 26.06.2027, 26 juin 2027, etc.</p>
            </>
          )}
          {section === "place" && (
            <>
              <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-[#173a2d]/60">Lieu</p>
              <input value={place} onChange={(e) => { setPlace(e.target.value); setLive(true); }} className="w-full rounded-lg border border-[#173a2d]/20 bg-white px-2 py-1.5 text-[11px] text-[#173a2d] outline-none focus:border-[#173a2d]" />
            </>
          )}
        </div>

        <div className="grid flex-1 place-items-center bg-[#f3eee6] [background-image:radial-gradient(#173a2d26_1px,transparent_1px)] [background-size:14px_14px]">
          <Phone w={120} color={color} texts={previewTexts} />
        </div>
      </div>
    </Laptop>
  );
}

/* ───────── 03 · Enveloppe : coverflow 3D + neige ───────── */
const ENVELOPPE_MODELS = [
  { id: "sceau-arche", src: "/modeles/invitation-sceau-arche/index.html", label: "Sceau d'arche" },
  { id: "rideau-perles", src: "/modeles/invitation-rideau-perles/index.html?mode=public&showcase=1", label: "Rideau de perles" },
  { id: "rideau-velours", src: "/modeles/invitation-rideau-velours/index.html", label: "Rideau de velours" },
  { id: "sarah-yanis", src: "/modeles/classique/index.html", label: "Dentelle" },
  { id: "elisa-jhon", src: "/modeles/elisa-jhon/index.html", label: "Élisa & Jhon" },
  { id: "sauge", src: "/modeles/sauge-camille-adrien/index.html", label: "Sauge" },
  { id: "kawtar", src: "/modeles/sauge-camille-adrien/index.html", label: "Kawtar" },
];

const PHONE_W = 130;
const IFRAME_SCALE = PHONE_W / 390;

const demoModelSrc = (src) => `${src}${src.includes("?") ? "&" : "?"}rsvp_enabled=1`;
const GAP_NEAR = 150;
const GAP_FAR = 80;
const MAX_TILT = 52;
const AUTO_EVERY = 3200;
const RESUME_DELAY = 5000;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mod = (n, m) => ((n % m) + m) % m;
const wrap = (d, n) => mod(d + n / 2, n) - n / 2;

const rnd = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function SnowFall({ count = 40 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" style={{ zIndex: 40 }}>
      {Array.from({ length: count }).map((_, i) => {
        const size = 2.5 + rnd(i, 1) * 4.5;
        const left = rnd(i, 2) * 100;
        const delay = -rnd(i, 3) * 18;
        const dur = 8 + rnd(i, 4) * 10;
        const drift = (rnd(i, 5) - 0.5) * 90;
        return (
          <i
            key={i}
            className="envelope-flake"
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              opacity: 0.55 + rnd(i, 6) * 0.45,
              "--dx": `${drift}px`,
              animationDuration: `${dur}s`,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
    </div>
  );
}

function Envelope() {
  const { setLive } = useLive();
  const count = ENVELOPPE_MODELS.length;
  const [active, setActive] = useState(0);

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const glowRef = useRef(null);
  const itemRefs = useRef([]);
  const shadeRefs = useRef([]);

  const s = useRef({
    pos: 0, target: 0, vel: 0,
    dragging: false, captured: false, moved: 0, lastX: 0, lastT: 0,
    hovering: false, visible: true, nextAuto: 0, unit: GAP_NEAR,
    tx: 0, ty: 0, ttx: 0, tty: 0, active: 0,
  }).current;

  const render = (now) => {
    for (let i = 0; i < count; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const d = wrap(i - s.pos, count);
      const a = Math.abs(d);
      const sgn = Math.sign(d);
      const near = Math.min(a, 1);

      const x = sgn * (near * GAP_NEAR + Math.max(a - 1, 0) * GAP_FAR);
      const rot = -sgn * near * MAX_TILT;
      const z = -Math.min(a, 2.5) * 120 + (1 - near) * 40;
      const bob = Math.sin(now / 800) * 5 * (1 - near);
      const op = clamp(1 - (a - 2.2) / 0.8, 0, 1);

      el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${bob}px, ${z}px) rotateY(${rot}deg)`;
      el.style.opacity = String(op);
      el.style.visibility = op <= 0.01 ? "hidden" : "visible";
      el.style.zIndex = String(100 - Math.round(a * 10));

      const shade = shadeRefs.current[i];
      if (shade) shade.style.opacity = String(Math.min(a, 2) * 0.2);
    }

    s.tx += (s.ttx - s.tx) * 0.08;
    s.ty += (s.tty - s.ty) * 0.08;
    if (stageRef.current) {
      stageRef.current.style.transform = `rotateX(${s.ty}deg) rotateY(${s.tx}deg)`;
    }
    if (glowRef.current) {
      glowRef.current.style.transform = `translate(-50%, -50%) scale(${1 + Math.sin(now / 1200) * 0.05})`;
    }

    const idx = mod(Math.round(s.pos), count);
    if (idx !== s.active) {
      s.active = idx;
      setActive(idx);
    }
  };

  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      const w = root.getBoundingClientRect().width;
      s.unit = (w / 580) * GAP_NEAR;
    };
    measure();
    render(performance.now());
    s.nextAuto = performance.now() + AUTO_EVERY;

    const ro = new ResizeObserver(measure);
    ro.observe(root);
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(root);

    let raf;
    let last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(now - last, 50);
      last = now;
      if (!s.visible) return;

      if (!s.dragging) {
        if (!reduced && !s.hovering && now > s.nextAuto) {
          s.target = Math.round(s.target) + 1;
          s.nextAuto = now + AUTO_EVERY;
        }
        if (s.target > count + 2) s.target -= count;
        if (s.target < -2) s.target += count;
        if (s.pos > count + 2) s.pos -= count;
        if (s.pos < -2) s.pos += count;

        s.pos += (s.target - s.pos) * (1 - Math.exp(-dt / 130));
        if (Math.abs(s.target - s.pos) < 0.0005) s.pos = s.target;
      }
      render(now);
    };
    raf = requestAnimationFrame(loop);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  const goTo = (i) => {
    const d = wrap(i - s.pos, count);
    s.target = Math.round(s.pos + d);
    s.nextAuto = performance.now() + RESUME_DELAY;
  };

  const onPointerDown = (e) => {
    s.dragging = true;
    s.captured = false;
    s.moved = 0;
    s.vel = 0;
    s.lastX = e.clientX;
    s.lastT = performance.now();
    s.target = s.pos;
    s.nextAuto = performance.now() + RESUME_DELAY;
    setLive(true);
  };

  const onPointerMove = (e) => {
    const now = performance.now();
    if (s.dragging) {
      const dx = e.clientX - s.lastX;
      const dt = Math.max(now - s.lastT, 1);
      s.moved += Math.abs(dx);
      if (s.moved > 6) {
        if (!s.captured) {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          s.captured = true;
        }
        const dPos = -dx / s.unit;
        s.pos += dPos;
        s.target = s.pos;
        s.vel = 0.7 * s.vel + 0.3 * (dPos / dt);
      }
      s.lastX = e.clientX;
      s.lastT = now;
    } else if (e.pointerType === "mouse") {
      const r = rootRef.current.getBoundingClientRect();
      s.ttx = ((e.clientX - r.left) / r.width - 0.5) * 10;
      s.tty = -((e.clientY - r.top) / r.height - 0.5) * 6;
    }
  };

  const onPointerUp = (e) => {
    if (!s.dragging) return;
    s.dragging = false;
    if (s.captured) e?.currentTarget?.releasePointerCapture?.(e.pointerId);
    s.target = s.moved > 6 ? Math.round(s.pos + clamp(s.vel * 220, -2, 2)) : Math.round(s.pos);
    s.nextAuto = performance.now() + RESUME_DELAY;
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") { s.target = Math.round(s.target) - 1; s.nextAuto = performance.now() + RESUME_DELAY; }
    if (e.key === "ArrowRight") { s.target = Math.round(s.target) + 1; s.nextAuto = performance.now() + RESUME_DELAY; }
  };

  return (
    <div className="relative h-[500px] w-full" onKeyDown={onKeyDown} tabIndex={0}>
      <style>{`
        .envelope-flake {
          position: absolute;
          top: -10%;
          border-radius: 50%;
          background: #fff;
          box-shadow: 0 0 8px rgba(255,255,255,.9), 0 0 14px rgba(200,169,106,.55);
          animation: envelope-snow linear infinite;
          pointer-events: none;
        }
        @keyframes envelope-snow {
          0%   { top: -10%; transform: translateX(0); }
          50%  { transform: translateX(var(--dx)); }
          100% { top: 110%; transform: translateX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .envelope-flake { animation: none; opacity: .4; top: 40%; }
        }
      `}</style>

      <SnowFall count={40} />

      <div
        ref={rootRef}
        className="absolute inset-x-0 top-0 h-[420px] cursor-grab select-none active:cursor-grabbing"
        style={{ perspective: "1100px", touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") s.hovering = true; }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") { s.hovering = false; s.ttx = 0; s.tty = 0; }
          onPointerUp(e);
        }}
      >
        <div ref={glowRef} className="pointer-events-none absolute left-1/2 top-[44%] h-[380px] w-[380px] rounded-full" style={{ background: "radial-gradient(circle, rgba(200,169,106,.45) 0%, rgba(200,169,106,0) 68%)" }} />
        <div className="pointer-events-none absolute left-1/2 h-7 w-[300px] -translate-x-1/2 rounded-[50%]" style={{ top: 372, background: "radial-gradient(ellipse at center, rgba(23,58,45,.4) 0%, rgba(23,58,45,0) 70%)" }} />

        <div ref={stageRef} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          {ENVELOPPE_MODELS.map((m, i) => (
            <div
              key={m.id}
              ref={(el) => (itemRefs.current[i] = el)}
              className="absolute left-1/2 top-[44%] w-fit cursor-pointer will-change-transform"
              onClick={() => { if (s.moved <= 6) goTo(i); }}
            >
              <Frame w={PHONE_W}>
                <iframe
                  src={demoModelSrc(m.src)}
                  title={m.label}
                  tabIndex={-1}
                  loading="lazy"
                  className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
                  style={{ width: 390, height: 844, transform: `scale(${IFRAME_SCALE})` }}
                />
              </Frame>
              <div ref={(el) => (shadeRefs.current[i] = el)} className="pointer-events-none absolute inset-0 rounded-[34px] bg-[#0a1812]" style={{ opacity: 0 }} />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-3 flex flex-col items-center gap-3">
        <p key={active} className="sc-a rounded-full bg-white/80 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#173a2d] shadow-sm backdrop-blur">
          {ENVELOPPE_MODELS[active].label}
        </p>
        <div className="flex items-center gap-1.5">
          {ENVELOPPE_MODELS.map((m, i) => (
            <button
              key={m.id}
              type="button"
              aria-label={m.label}
              onClick={() => { setLive(true); goTo(i); }}
              className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-[#173a2d]" : "w-1.5 bg-[#173a2d]/25 hover:bg-[#173a2d]/50"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Rsvp() {
  return (
    <div className="relative flex items-start gap-8">
      <div>
        <Phone w={175} section=".rsvp" interactive watermark />
        <Cap>Ce que voit l’invité</Cap>
      </div>
      <div>
        <Frame w={175}>
          <div className="p-3 pt-4">
            <p className="font-heading text-[20px] italic leading-none text-[#173a2d]">Invités</p>
            <p className="mt-1.5 text-[8px] leading-snug text-[#173a2d]/60">104 présents · 36 sans réponse · 19 refus</p>
            <div className="mt-3">
              <GuestRow name="Ana Puig" status="Présente" tone="ok" />
              <GuestRow name="Pol Vidal" status="Présent" tone="ok" />
              <GuestRow name="Clara Roig" status="Sans réponse" tone="wait" />
              <GuestRow name="Laia Pons" status="Absente" tone="no" />
              <GuestRow name="Marta Roca" status="Présente" tone="ok" />
              <GuestRow name="Teresa Serra" status="Sans réponse" tone="wait" />
            </div>
          </div>
        </Frame>
        <Cap>Ce que vous voyez</Cap>
      </div>
    </div>
  );
}

/* ───────── 05 · Langues : traduction complète du modèle ───────── */
const LANGS = [
  {
    code: "FR",
    label: "Français",
    rtl: false,
    invitation: {
      prenom1: "Sarah",
      prenom2: "Yanis",
      initiale1: "S",
      initiale2: "Y",
      consigneSceau: "Touchez le sceau",
      benediction: ["Avec la bénédiction", "de leurs familles"],
      dateCourte: "26.06.2027",
      lieu: "Domaine de Kerlann",
      ville: "Carnac · Morbihan",
      dateMariage: "2027-06-26T15:30:00+02:00",
      intro: "Sarah & Yanis ont le bonheur de vous convier à leur mariage et de commencer ce nouveau chapitre entourés de celles et ceux qu’ils aiment.",
      compteARebours: {
        titre: "Compte à rebours",
        jours: "jours", jour: "jour", heures: "heures", minutes: "minutes", secondes: "secondes",
        jourJ: "C’est le grand jour !",
      },
      lieuSection: {
        titre: "Le lieu",
        description: "Au cœur du Morbihan, le domaine se rejoint facilement depuis le centre de Carnac.",
        rechercheCarte: "Domaine de Kerlann Carnac",
        boutonItineraire: "Itinéraire",
        boutonAgenda: "Agenda",
        agenda: {
          titre: "Mariage de Sarah & Yanis",
          debut: "2027-06-26T15:30:00+02:00",
          fin: "2027-06-27T03:00:00+02:00",
          lieu: "Domaine de Kerlann, Carnac",
        },
      },
      journee: {
        titre: "La journée",
        sousTitre: ["Une journée à célébrer,", "du premier bonjour à la dernière danse."],
        etapes: [
          ["15 h 00", "Accueil", "Arrivée des invités et premiers sourires."],
          ["15 h 30", "Cérémonie", "Le moment de nous dire oui."],
          ["18 h 30", "Cocktail", "Un verre pour trinquer ensemble."],
          ["20 h 30", "Dîner", "Un dîner joyeux, entre toasts et éclats de rire."],
          ["23 h 00", "Soirée dansante", "Place à la fête, jusque tard dans la nuit."],
        ],
      },
      cadeau: {
        titre: "Le cadeau",
        phrase: "Votre présence est notre plus beau cadeau.",
        texte: "Si vous souhaitez nous gâter, vous pouvez le faire en espèces ou par virement.",
        iban: "Les coordonnées de virement seront communiquées prochainement.",
      },
      rsvp: {
        titre: "RSVP",
        texte: "Merci de nous répondre avant le 1 juin 2027.",
        nom: "Votre nom", nomExemple: "Nom et prénom",
        question: "Serez-vous présent(e) ?", oui: "Avec joie", non: "À regret",
        telephone: "Numéro de téléphone", phoneCode: "Indicatif téléphonique",
        email: "Adresse e-mail", postalCode: "Code postal", city: "Ville",
        country: "Pays", countryValue: "Maroc", partySize: "Nombre de personnes",
        partySizeOptions: ["1 personne", "2 personnes", "3 personnes", "4 personnes", "5 personnes", "6 personnes"],
        accompagne: "Serez-vous accompagné(e) ?", accompagneOui: "Oui, avec plaisir", accompagneNon: "Je viens seul(e)",
        enfants: "Enfants", aucunEnfant: "Aucun enfant", unEnfant: "1 enfant", nEnfants: "{n} enfants",
        regime: "Régime alimentaire", regimeExemple: "Allergies ou régime particulier",
        invite: "Invité", enfant: "Enfant",
        message: "Un mot pour les mariés",
        envoyer: "Envoyer ma réponse", envoiEnCours: "Envoi…",
        erreurNom: "Merci d’indiquer votre nom.",
        erreurPresence: "Merci de nous dire si vous serez présent(e).",
        erreurEnvoi: "L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.",
        merci: "Merci",
        merciOui: "Nous avons hâte de célébrer avec vous ({n}).",
        personne: "personne", personnes: "personnes",
        merciNon: "Vous nous manquerez. Merci d’avoir pris le temps de répondre.",
        modifier: "Modifier ma réponse",
        adresseReponses: "",
      },
      dateLongue: "26 juin 2027",
      revoir: "Revoir l’ouverture",
      boutonSonMettre: "Mettre la musique",
      boutonSonCouper: "Couper la musique",
    },
  },
  {
    code: "EN",
    label: "English",
    rtl: false,
    invitation: {
      prenom1: "Sarah",
      prenom2: "Yanis",
      initiale1: "S",
      initiale2: "Y",
      consigneSceau: "Touch the seal",
      benediction: ["With the blessing", "of their families"],
      dateCourte: "26.06.2027",
      lieu: "Kerlann Estate",
      ville: "Carnac · Brittany",
      dateMariage: "2027-06-26T15:30:00+02:00",
      intro: "Sarah & Yanis are delighted to invite you to their wedding and to begin this new chapter surrounded by those they love.",
      compteARebours: {
        titre: "Countdown",
        jours: "days", jour: "day", heures: "hours", minutes: "minutes", secondes: "seconds",
        jourJ: "The big day is here!",
      },
      lieuSection: {
        titre: "The venue",
        description: "In the heart of Morbihan, the estate is easy to reach from central Carnac.",
        rechercheCarte: "Kerlann Estate Carnac",
        boutonItineraire: "Directions",
        boutonAgenda: "Calendar",
        agenda: {
          titre: "Sarah & Yanis's wedding",
          debut: "2027-06-26T15:30:00+02:00",
          fin: "2027-06-27T03:00:00+02:00",
          lieu: "Kerlann Estate, Carnac",
        },
      },
      journee: {
        titre: "The day",
        sousTitre: ["A day to celebrate,", "from the first hello to the last dance."],
        etapes: [
          ["3:00 pm", "Welcome", "Guests arrive and first smiles."],
          ["3:30 pm", "Ceremony", "The moment we say yes."],
          ["6:30 pm", "Cocktail", "A drink to toast together."],
          ["8:30 pm", "Dinner", "A joyful dinner, between toasts and laughter."],
          ["11:00 pm", "Dancing", "Time to party, late into the night."],
        ],
      },
      cadeau: {
        titre: "The gift",
        phrase: "Your presence is our greatest gift.",
        texte: "If you wish to spoil us, you can do so in cash or by bank transfer.",
        iban: "Bank transfer details will be shared soon.",
      },
      rsvp: {
        titre: "RSVP",
        texte: "Please reply by 1 June 2027.",
        nom: "Your name", nomExemple: "First and last name",
        question: "Will you be attending?", oui: "With joy", non: "Unfortunately not",
        telephone: "Phone number", phoneCode: "Country calling code",
        email: "Email address", postalCode: "Postal code", city: "City",
        country: "Country", countryValue: "Morocco", partySize: "Number of people",
        partySizeOptions: ["1 person", "2 people", "3 people", "4 people", "5 people", "6 people"],
        accompagne: "Will you be accompanied?", accompagneOui: "Yes, with pleasure", accompagneNon: "I'm coming alone",
        enfants: "Children", aucunEnfant: "No children", unEnfant: "1 child", nEnfants: "{n} children",
        regime: "Dietary requirements", regimeExemple: "Allergies or special diet",
        invite: "Guest", enfant: "Child",
        message: "A word for the bride and groom",
        envoyer: "Send my reply", envoiEnCours: "Sending…",
        erreurNom: "Please enter your name.",
        erreurPresence: "Please let us know if you will attend.",
        erreurEnvoi: "Sending failed. Check your connection and try again.",
        merci: "Thank you",
        merciOui: "We look forward to celebrating with you ({n}).",
        personne: "person", personnes: "people",
        merciNon: "We will miss you. Thank you for taking the time to reply.",
        modifier: "Edit my reply",
        adresseReponses: "",
      },
      dateLongue: "26 June 2027",
      revoir: "Replay the opening",
      boutonSonMettre: "Play music",
      boutonSonCouper: "Mute music",
    },
  },
  {
    code: "AR",
    label: "العربية",
    rtl: true,
    invitation: {
      prenom1: "سارة",
      prenom2: "يانيس",
      initiale1: "س",
      initiale2: "ي",
      consigneSceau: "المس الختم",
      benediction: ["بمباركة", "عائلتيهما"],
      dateCourte: "26.06.2027",
      lieu: "ضيعة كيرلان",
      ville: "كارناك · بريتاني",
      dateMariage: "2027-06-26T15:30:00+02:00",
      intro: "يسعد سارة ويانيس أن يدعوكم إلى حفل زفافهما لبدء هذه الصفحة الجديدة وسط أحبائهما.",
      compteARebours: {
        titre: "العد التنازلي",
        jours: "أيام", jour: "يوم", heures: "ساعات", minutes: "دقائق", secondes: "ثوانٍ",
        jourJ: "إنه اليوم الكبير!",
      },
      lieuSection: {
        titre: "المكان",
        description: "يقع الدومين في قلب موربيان، ويمكن الوصول إليه بسهولة من وسط كارناك.",
        rechercheCarte: "ضيعة كيرلان كارناك",
        boutonItineraire: "الاتجاهات",
        boutonAgenda: "التقويم",
        agenda: {
          titre: "حفل زفاف سارة ويانيس",
          debut: "2027-06-26T15:30:00+02:00",
          fin: "2027-06-27T03:00:00+02:00",
          lieu: "ضيعة كيرلان، كارناك",
        },
      },
      journee: {
        titre: "اليوم",
        sousTitre: ["يوم للاحتفال،", "من أول تحية إلى آخر رقصة."],
        etapes: [
          ["15:00", "الاستقبال", "وصول الضيوف وأول الابتسامات."],
          ["15:30", "المراسم", "لحظة قول نعم."],
          ["18:30", "كوكتيل", "كأس لنخب معًا."],
          ["20:30", "العشاء", "عشاء مبهج، بين الخطب والضحكات."],
          ["23:00", "الرقص", "وقت الحفل، حتى وقت متأخر من الليل."],
        ],
      },
      cadeau: {
        titre: "الهدية",
        phrase: "حضوركم أجمل هدية لنا.",
        texte: "إذا أردتم إسعادنا، يمكنكم ذلك نقدًا أو بتحويل بنكي.",
        iban: "سيتم مشاركة تفاصيل التحويل قريبًا.",
      },
      rsvp: {
        titre: "الرد",
        texte: "يرجى الرد قبل 1 يونيو 2027.",
        nom: "اسمك", nomExemple: "الاسم الكامل",
        question: "هل ستحضرون؟", oui: "بكل سرور", non: "للأسف لا",
        telephone: "رقم الهاتف", phoneCode: "رمز الاتصال الدولي",
        email: "البريد الإلكتروني", postalCode: "الرمز البريدي", city: "المدينة",
        country: "البلد", countryValue: "المغرب", partySize: "عدد الأشخاص",
        partySizeOptions: ["شخص واحد", "شخصان", "3 أشخاص", "4 أشخاص", "5 أشخاص", "6 أشخاص"],
        accompagne: "هل سترافقك؟", accompagneOui: "نعم، بكل سرور", accompagneNon: "سآتي بمفردي",
        enfants: "الأطفال", aucunEnfant: "بدون أطفال", unEnfant: "طفل واحد", nEnfants: "{n} أطفال",
        regime: "النظام الغذائي", regimeExemple: "حساسية أو نظام خاص",
        invite: "ضيف", enfant: "طفل",
        message: "كلمة للعروسين",
        envoyer: "إرسال ردي", envoiEnCours: "جارٍ الإرسال…",
        erreurNom: "يرجى إدخال اسمك.",
        erreurPresence: "يرجى إخبارنا إذا كنت ستحضر.",
        erreurEnvoi: "فشل الإرسال. تحقق من اتصالك وحاول مرة أخرى.",
        merci: "شكرًا",
        merciOui: "نتطلع للاحتفال معكم ({n}).",
        personne: "شخص", personnes: "أشخاص",
        merciNon: "سنفتقدكم. شكرًا لوقتكم في الرد.",
        modifier: "تعديل ردي",
        adresseReponses: "",
      },
      dateLongue: "26 يونيو 2027",
      revoir: "إعادة الفتح",
      boutonSonMettre: "تشغيل الموسيقى",
      boutonSonCouper: "كتم الموسيقى",
    },
  },
];

function Lang() {
  const { setLive } = useLive();
  const [i, setI] = useState(0);
  const lang = LANGS[i];

  return (
    <div className="flex items-center gap-9">
      <Phone
        w={200}
        interactive
        staticPreview
        watermark
        scrollDuration={2800}
        section=".rsvp"
        rtl={lang.rtl}
        invitation={lang.invitation}
      />
      <div className="space-y-2.5">
        {LANGS.map((l, k) => (
          <button
            key={l.code}
            type="button"
            onClick={() => { setI(k); setLive(true); }}
            className={`flex w-36 items-center justify-between rounded-full border px-4 py-2.5 text-[13px] transition ${
              k === i
                ? "border-[#173a2d] bg-[#173a2d] text-[#e8c987]"
                : "border-[#173a2d]/20 bg-white/70 text-[#173a2d] hover:border-[#173a2d]"
            }`}
          >
            {l.label}{k === i && <Check className="h-3.5 w-3.5" />}
          </button>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const [copied, setCopied] = useState(false);
  const { setLive } = useLive();
  const nav = ["Accueil", "Mon invitation", "Invités & RSVP", "Messages", "Plan de table", "Budget"];

  return (
    <div className="flex items-end">
      <Laptop w={410} h={262}>
        <div className="flex h-full">
          <Sidebar active={2} items={nav} />
          <div className="flex-1 space-y-3 p-3">
            <p className="font-heading text-[19px] italic leading-none text-[#173a2d]">Sarah & Yanis</p>
            <div className="grid grid-cols-4 gap-1.5">
              <StatCard number="159" label="invités" active />
              <StatCard number="104" label="confirmés" />
              <StatCard number="36" label="en attente" />
              <StatCard number="19" label="refus" />
            </div>
            <div className="flex items-center gap-3">
              <div className="grid h-[84px] w-[84px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${GREEN} 0 65%, ${GOLD} 0 88%, #b5654a 0)` }}>
                <div className="grid h-[54px] w-[54px] place-items-center rounded-full bg-[#fcfaf6] text-[13px] text-[#173a2d]">65 %</div>
              </div>
              <div className="flex-1">
                <GuestRow name="Famille Benali" status="Confirmé" tone="ok" />
                <GuestRow name="Claire Martin" status="Refus" tone="no" />
                <GuestRow name="Marc Petit" status="En attente" tone="wait" />
              </div>
            </div>
          </div>
        </div>
      </Laptop>
      <Frame w={150} className="-ms-14 mb-[-6px]">
        <div className="p-3 pt-4">
          <p className="font-heading text-[17px] italic leading-none text-[#173a2d]">Sarah & Yanis</p>
          <div className="mt-3 flex items-center justify-between text-[7.5px]">
            {["Formulaire", "Design", "Livrée"].map((t) => (
              <span key={t} className="flex flex-col items-center gap-1 text-[#173a2d]">
                <i className="grid h-4 w-4 place-items-center rounded-full bg-[#173a2d] text-[#e8c987]"><Check className="h-2.5 w-2.5" /></i>{t}
              </span>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-[#173a2d] p-3 text-[#f6efe0]">
            <p className="font-heading text-[16px] italic leading-none">Sarah & Yanis</p>
            <p className="mt-1 text-[8px] opacity-70">26 juin 2027 · Domaine de Kerlann</p>
            <div className="mt-3 grid gap-1.5 text-[8.5px]">
              <span className="rounded-md bg-white/90 py-1.5 text-center text-[#173a2d]">Ouvrir l’invitation</span>
              <button type="button" onClick={() => { setCopied(true); setLive(true); }} className="rounded-md border border-white/30 py-1.5 text-white">
                {copied ? "Lien copié ✓" : "Copier le lien"}
              </button>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-white p-2.5 text-[8.5px] shadow-sm">
            <p className="text-[7px] font-semibold uppercase tracking-[0.2em] text-[#173a2d]/50">À suivre</p>
            <p className="mt-1.5 text-[#173a2d]">Relancer les 36 invités sans réponse</p>
          </div>
        </div>
      </Frame>
    </div>
  );
}

/* Remplace ta fonction Tables par ce fichier.
   Il utilise tes composants existants : Laptop et useLive.
   Vérifie que useEffect et useState sont bien importés de "react". */

const SCRIPT = { fontFamily: '"Pinyon Script","Great Vibes",cursive' };

const NAMES = [
  "Sofia", "Marc", "Lina", "Karim", "Nora", "Paul", "Amine", "Yasmine",
  "Omar", "Salma", "Reda", "Hind", "Zineb", "Hugo", "Inès", "Adam",
  "Maya", "Yanis", "Leila", "Tom", "Samia", "Ayoub", "Clara", "Ilyas",
  "Rita", "Walid", "Anaïs", "Sami", "Dina", "Noé", "Kenza", "Mehdi",
];
const TABLE_NAMES = ["Pivoines", "Jasmins", "Roses", "Orangers"];
const INITIAL = [[6, 7, 8], [9, 10], [11], []]; // invités déjà assis au départ
const CAP = 8;
const TOTAL = NAMES.length; // 32 places
const R = 41; // rayon des chaises autour de la table

function Tables() {
  const [seats, setSeats] = useState(INITIAL);
  const [picked, setPicked] = useState(null);
  const [running, setRunning] = useState(false);
  const { setLive } = useLive();

  const seated = seats.flat();
  const placed = seated.length;
  const pool = NAMES.map((_, g) => g).filter((g) => !seated.includes(g));
  const done = placed >= TOTAL;

  /* Placement automatique : les invités s'assoient un par un */
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeats((s) => {
        const used = new Set(s.flat());
        const next = NAMES.findIndex((_, g) => !used.has(g));
        const t = s.findIndex((a) => a.length < CAP);
        if (next === -1 || t === -1) return s;
        return s.map((a, i) => (i === t ? [...a, next] : a));
      });
    }, 70);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && done) setRunning(false);
  }, [running, done]);

  const place = (t) => {
    if (picked === null || seats[t].length >= CAP) return;
    setSeats((s) => s.map((a, i) => (i === t ? [...a, picked] : a)));
    setPicked(null);
    setLive(true);
  };
  const unseat = (t, g) => {
    setSeats((s) => s.map((a, i) => (i === t ? a.filter((x) => x !== g) : a)));
    setLive(true);
  };
  const auto = () => {
    setPicked(null);
    setRunning(true);
    setLive(true);
  };
  const reset = () => {
    setSeats(INITIAL);
    setPicked(null);
  };

  const hint = picked !== null
    ? `Choisissez une table pour ${NAMES[picked]}`
    : done
      ? "Salle complète ♥"
      : "Touchez un invité, puis une table";

  return (
    <Laptop w={500} h={310}>
      <style>{`
        .tb-pop{animation:tb-pop .35s cubic-bezier(.3,1.6,.5,1)}
        .tb-pulse{animation:tb-pulse 1.2s ease-in-out infinite}
        @keyframes tb-pop{from{transform:scale(0)}to{transform:scale(1)}}
        @keyframes tb-pulse{50%{box-shadow:0 0 0 3px rgba(200,169,106,.5)}}
        @media (prefers-reduced-motion:reduce){.tb-pop,.tb-pulse{animation:none}}
      `}</style>

      {/* ── Barre du haut ── */}
      <div className="flex h-[37px] items-center gap-2 border-b border-[#c8a96a]/40 bg-[#fffdf7] px-3 text-[9px]">
        <p style={SCRIPT} className="text-[20px] leading-none text-[#173a2d]">Plan de table</p>
        <span className="text-[#173a2d]/60">{placed} / {TOTAL} placés</span>
        <span className="h-1 w-14 overflow-hidden rounded-full bg-[#173a2d]/10" aria-hidden="true">
          <span className="block h-full rounded-full bg-[#c8a96a] transition-all duration-300" style={{ width: `${(placed / TOTAL) * 100}%` }} />
        </span>
        <button
          type="button"
          onClick={done ? reset : auto}
          disabled={running}
          className="ms-auto rounded-full bg-[#6a1f23] px-3 py-1.5 text-[#f1dba0] transition hover:opacity-90 disabled:opacity-60"
        >
          {done ? "↺ Recommencer" : "✦ Placer automatiquement"}
        </button>
      </div>

      <div className="flex" style={{ height: "calc(100% - 37px)" }}>
        {/* ── Invités à placer (cartons) ── */}
        <div className="w-[112px] space-y-1.5 border-e border-[#c8a96a]/40 bg-[#fffdf7] p-2.5">
          <p className="font-heading text-[10px] italic text-[#173a2d]/60">Invités à placer</p>
          {pool.slice(0, 6).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={picked === g}
              onClick={() => setPicked(picked === g ? null : g)}
              className={`flex w-full items-center gap-1.5 rounded-[3px] border px-1.5 py-1 text-start transition ${
                picked === g
                  ? "translate-x-1 border-[#6a1f23] bg-[#fff3d6] shadow-md"
                  : "border-[#c8a96a]/70 bg-white shadow-sm hover:-translate-y-px"
              }`}
            >
              <i className="h-2 w-2 shrink-0 rounded-full bg-[#6a1f23]" />
              <span style={SCRIPT} className="text-[14px] leading-none text-[#173a2d]">{NAMES[g]}</span>
            </button>
          ))}
          <p className="text-[8.5px] text-[#173a2d]/50">
            {pool.length > 6 ? `+ ${pool.length - 6} autres invités` : pool.length === 0 ? "Tous placés ♥" : ""}
          </p>
        </div>

        {/* ── La salle ── */}
        <div
          className="flex flex-1 flex-col items-center px-2 pt-2"
          style={{ background: "radial-gradient(circle at 50% 0%,#fffaf0,transparent 70%),#f6f0e2" }}
        >
          <p className="rounded-full border border-[#c8a96a]/60 bg-[#fffdf7] px-3 py-0.5 font-heading text-[9px] italic text-[#6a1f23]">
            ♥ Les mariés ♥
          </p>

          <div className="grid w-full flex-1 grid-cols-2 place-items-center">
            {seats.map((list, t) => {
              const full = list.length >= CAP;
              const canDrop = picked !== null && !full;
              return (
                <div key={t} className="relative h-[96px] w-[96px]">
                  {/* nappe */}
                  <button
                    type="button"
                    onClick={() => place(t)}
                    disabled={!canDrop}
                    aria-label={`Table ${TABLE_NAMES[t]}, ${list.length} sur ${CAP}`}
                    className={`absolute inset-5 grid place-items-center rounded-full bg-[#fffdf7] text-center shadow-md ring-1 transition ${
                      full ? "ring-2 ring-[#c8a96a]" : canDrop ? "tb-pulse ring-[#c8a96a]" : "ring-[#c8a96a]/50"
                    }`}
                  >
                    <span className="grid h-[46px] w-[46px] place-items-center rounded-full border border-dashed border-[#c8a96a]/70 leading-tight text-[#173a2d]">
                      <span>
                        <span className="block font-heading text-[9px] italic">{TABLE_NAMES[t]}</span>
                        <span className="block text-[8px] text-[#173a2d]/60">{full ? "♥ complète" : `${list.length}/${CAP}`}</span>
                      </span>
                    </span>
                  </button>

                  {/* chaises : sceau de cire avec initiale si occupée */}
                  {Array.from({ length: CAP }, (_, i) => {
                    const a = ((-90 + i * 45) * Math.PI) / 180;
                    const pos = {
                      left: `calc(50% + ${Math.cos(a) * R}px - 7px)`,
                      top: `calc(50% + ${Math.sin(a) * R}px - 7px)`,
                    };
                    const g = list[i];
                    if (g !== undefined) {
                      return (
                        <button
                          key={`f${g}`}
                          type="button"
                          title={NAMES[g]}
                          aria-label={`Retirer ${NAMES[g]} de la table`}
                          onClick={() => unseat(t, g)}
                          className="tb-pop group absolute grid h-[14px] w-[14px] place-items-center rounded-full font-heading text-[9px] italic leading-none text-[#f1dba0] shadow"
                          style={{ ...pos, background: "radial-gradient(circle at 35% 30%,#a8404a,#6a1f23)" }}
                        >
                          {NAMES[g][0]}
                          <span className="pointer-events-none absolute -top-5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-[#173a2d] px-1.5 py-0.5 font-sans text-[8px] not-italic text-[#fbf6ea] opacity-0 transition group-hover:opacity-100">
                            {NAMES[g]}
                          </span>
                        </button>
                      );
                    }
                    return (
                      <button
                        key={`e${i}`}
                        type="button"
                        disabled={!canDrop}
                        aria-label={`Placer ici à la table ${TABLE_NAMES[t]}`}
                        onClick={() => place(t)}
                        className={`absolute h-[14px] w-[14px] rounded-full border border-dashed bg-[#fffdf7]/70 ${
                          canDrop ? "tb-pulse border-[#c8a96a]" : "border-[#c8a96a]/60"
                        }`}
                        style={pos}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>

          <p className="pb-1.5 text-[8.5px] text-[#173a2d]/55" aria-live="polite">{hint}</p>
        </div>
      </div>
    </Laptop>
  );
}

const Field = ({ label, children }) => (
  <div className="mt-2">
    <p className="text-[8px] text-[#173a2d]/60">{label}</p>
    <div className="mt-1 rounded-lg border border-[#173a2d]/15 bg-white px-2 py-1.5 leading-snug text-[#173a2d]">{children}</div>
  </div>
);

function Remind() {
  const { setLive } = useLive();
  const [channel, setChannel] = useState("mail");
  const mail = channel === "mail";
  const [sent, setSent] = useState(false);

  return (
    <div className="flex items-center gap-6">
      <Frame w={190}>
        <div className="flex h-full flex-col p-3 pt-4 text-[9px]">
          <p className="font-heading text-[18px] italic leading-none text-[#173a2d]">Rappel RSVP</p>
          <div className="mt-3 rounded-xl bg-white p-2 shadow-sm">
            <p className="text-[8px] text-[#173a2d]/60">Envoyer par</p>
            <div className="mt-1 grid grid-cols-2 gap-1 rounded-lg bg-[#eee6da] p-0.5">
              {[["mail", "E-mail"], ["wa", "WhatsApp"]].map(([k, l]) => (
                <button key={k} type="button" onClick={() => { setChannel(k); setSent(false); setLive(true); }} className={`rounded-md py-1.5 transition ${channel === k ? "bg-white font-semibold text-[#173a2d] shadow-sm" : "text-[#173a2d]/60"}`}>
                  {l}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[8px] text-[#173a2d]/60">À</p>
            <div className="mt-1 rounded-lg border border-[#173a2d]/15 px-2 py-1.5 text-[#173a2d]">Ceux qui n’ont pas répondu</div>
            <p className="mt-1.5 text-[#2f6b4f]">✓ Touchera 36 invités</p>
          </div>
          {mail && <Field label="Objet">Serez-vous des nôtres ?</Field>}
          <Field label="Message">Bonjour {"{prénom}"}, nous bouclons la liste et attendons votre réponse. Une minute suffit sur l’invitation.</Field>
          <button type="button" onClick={() => { setSent(true); setLive(true); }} className="mt-auto rounded-xl bg-[#173a2d] py-2.5 text-[10px] font-semibold text-[#e8c987]">
            {sent ? "✓ Envoyé à 36 invités" : "Vérifier et envoyer"}
          </button>
        </div>
      </Frame>
      <Frame w={176}>
        <div className="h-full p-2 text-[9px] transition-colors duration-500" style={{ background: mail ? "#fff" : "#e7ddd0" }}>
          <p className="py-2 font-semibold text-[#173a2d]">{mail ? "Gmail · Sarah & Yanis" : "WhatsApp · Sarah & Yanis"}</p>
          <div className={`rounded-xl p-2 shadow transition-all duration-500 ${mail ? "bg-white" : "bg-[#dcf8c6]"} ${sent ? "" : "opacity-60"}`}>
            <img src={`${DIR}images/couverture.jpg`} alt="" className="h-32 w-full rounded-lg object-cover" />
            <p className="mt-2 leading-snug text-[#173a2d]">Bonjour Marc, pensez à confirmer votre présence avant le 26 juin.</p>
            <p className="mt-2 rounded-full bg-[#173a2d] py-1.5 text-center text-white">Répondre</p>
          </div>
          <p className={`mt-3 text-center text-[#2f6b4f] transition-opacity duration-500 ${sent ? "opacity-100" : "opacity-0"}`}>✓ Envoyé · rappel automatique J-14</p>
        </div>
      </Frame>
    </div>
  );
}

const SCENES = [Designer, Custom, Envelope, Rsvp, Lang, Dashboard, Tables, Remind];

function Fit({ children }) {
  const ref = useRef(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setK(Math.min(1.12, e.contentRect.width / 580)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative w-full" dir="ltr" style={{ height: 500 * k + 60 }}>
      <div className="absolute left-1/2 top-1/2 flex h-[500px] w-[580px] items-center justify-center" style={{ transform: `translate(-50%,-50%) scale(${k})` }}>
        {children}
      </div>
    </div>
  );
}

const arrowBtn = "grid h-10 w-10 place-items-center rounded-full border border-[#173a2d]/15 bg-white text-[#173a2d] shadow-sm transition hover:-translate-y-0.5 hover:border-[#173a2d] hover:bg-[#173a2d] hover:text-[#e8c987]";

export default function ShowcaseSection() {
  const { lang } = useI18n();
  const texts = TEXTS[lang] ?? TEXTS.fr;
  const n = ICONS.length;
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [live, setLive] = useState(false);
  const [run, setRun] = useState(0);

  const go = (i) => { setActive((i + n) % n); setLive(false); setRun((r) => r + 1); };
  const replay = () => { setLive(false); setRun((r) => r + 1); };

  useEffect(() => {
    if (!auto || live || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % n), DURATION);
    return () => clearTimeout(id);
  }, [active, auto, live, n]);

  const [label, title, text, ...points] = texts.items[active];
  const Icon = ICONS[active];
  const Scene = SCENES[active];
  const num = String(active + 1).padStart(2, "0");
  const tot = String(n).padStart(2, "0");

  return (
    <section id="decouvrir" className="scroll-mt-16 border-b border-border/60 bg-background px-4 py-20 sm:px-8">
      <style>{`
        .no-scrollbar::-webkit-scrollbar{display:none}
        .no-scrollbar{scrollbar-width:none;-ms-overflow-style:none}
        @keyframes sc-in{from{opacity:0;transform:translateY(8px)}}
        .sc-a{animation:sc-in .5s ease both}
        @keyframes snow-fall {
          0% { transform: translateY(-10vh) translateX(0); }
          50% { transform: translateY(45vh) translateX(30px); }
          100% { transform: translateY(110vh) translateX(0); }
        }
        .snow-flake {
          position: fixed;
          top: -10vh;
          border-radius: 50%;
          background: #fff;
          box-shadow: 0 0 8px rgba(255,255,255,.9), 0 0 14px rgba(200,169,106,.55);
          animation: snow-fall linear infinite;
          pointer-events: none;
          z-index: 9999;
        }
        @media (prefers-reduced-motion: reduce) { .snow-flake { animation: none; opacity: .3; } }
      `}</style>

      <div aria-hidden="true">
        {Array.from({ length: 50 }).map((_, i) => {
          const size = 2 + rnd(i, 91) * 4;
          return (
            <i
              key={i}
              className="snow-flake"
              style={{
                left: `${rnd(i, 92) * 100}vw`,
                width: size,
                height: size,
                opacity: 0.5 + rnd(i, 93) * 0.5,
                animationDuration: `${8 + rnd(i, 94) * 10}s`,
                animationDelay: `${-rnd(i, 95) * 18}s`,
              }}
            />
          );
        })}
      </div>

      <div className="mx-auto max-w-6xl">
        <h2 className="text-center font-heading text-[clamp(2rem,1.3rem+2.4vw,3.2rem)] leading-tight">
          {texts.head}
        </h2>

        <div className="mt-10 -mx-4 sm:mx-0">
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-8">
            {ICONS.map((TabIcon, i) => {
              const isActive = i === active;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setAuto(false); go(i); }}
                  aria-pressed={isActive}
                  className={`flex min-w-[92px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3.5 text-[11px] transition-all duration-300 sm:min-w-0 ${
                    isActive
                      ? "border-[#173a2d] bg-[#173a2d] text-[#e8c987] shadow-[0_12px_30px_-12px_rgba(23,58,45,.6)]"
                      : "border-[#e6dac6] bg-[#fcfaf6] text-[#173a2d] hover:-translate-y-0.5 hover:border-[#173a2d]/40 hover:shadow-[0_10px_24px_-14px_rgba(23,58,45,.4)]"
                  }`}
                >
                  <TabIcon className="h-4 w-4" strokeWidth={1.6} />
                  <span className="whitespace-nowrap font-medium tracking-tight">{texts.items[i][0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid overflow-hidden rounded-[40px] border border-[#173a2d]/10 bg-[#fcfaf6] p-3 shadow-[0_50px_90px_-60px_rgba(23,58,45,.5)] sm:p-4 lg:grid-cols-[0.85fr_1.15fr]">
          <div key={active} className="sc-a flex flex-col justify-center px-5 py-10 sm:px-12">
            <p className="flex flex-wrap items-center gap-3 text-[#173a2d]">
              <span className="font-heading text-lg italic text-[#173a2d]/50">{num} / {tot}</span>
              <Icon className="h-4 w-4 text-[#c8a96a]" strokeWidth={1.5} />
              <span className="text-[12px] font-semibold uppercase tracking-[0.3em]">{label}</span>
              {SOON.includes(active) && (
                <span className="rounded-full border border-current px-2 py-0.5 text-[10px]">{texts.soon}</span>
              )}
            </p>
            <h3 className="mt-5 font-heading text-[clamp(2.3rem,1.6rem+2.2vw,3.7rem)] italic leading-[1.06] text-[#173a2d]">
              {title}
            </h3>
            <p className="mt-5 max-w-md text-[1.15rem] leading-relaxed text-[#173a2d]/80">{text}</p>
            <ul className="mt-7 space-y-3.5">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-3.5 text-[1.02rem] text-[#173a2d]">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#173a2d] text-[#e8c987]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#e6dac6] via-[#eee6da] to-[#f3ede4]">
            <Live.Provider value={{ live, setLive }}>
              <div key={`${active}-${run}`} className="sc-a">
                {active === 2 ? <Scene /> : <Fit><Scene /></Fit>}
              </div>
            </Live.Provider>

            <div className="flex items-center justify-between gap-3 px-5 pb-5">
              <div className="min-w-0 flex-1">
                {INTERACTIVE.includes(active) && (
                  <button
                    type="button"
                    onClick={live ? replay : () => setLive(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 text-[11px] tracking-wide text-[#173a2d] shadow-sm backdrop-blur transition hover:bg-[#173a2d] hover:text-[#e8c987]"
                  >
                    <span className={`h-2 w-2 rounded-full ${live ? "bg-[#e8c987]" : "bg-[#c8a96a] animate-pulse"}`} />
                    {live ? `↺ ${texts.replay ?? "Revoir la démo"}` : (texts.try ?? "Essayez, c’est interactif")}
                  </button>
                )}
              </div>
              <div className="flex flex-1 justify-end gap-2">
                <button type="button" aria-label="Précédent" className={arrowBtn} onClick={() => { setAuto(false); go(active - 1); }}>
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button type="button" aria-label="Suivant" className={arrowBtn} onClick={() => { setAuto(false); go(active + 1); }}>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}