import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DICT } from "./translations";

export const LANGS = [
  { code: "fr", label: "FR", name: "Français", dir: "ltr" },
  { code: "en", label: "EN", name: "English", dir: "ltr" },
  { code: "ar", label: "عربي", name: "العربية", dir: "rtl" },
];

const STORAGE_KEY = "noces-lang";

const I18nContext = createContext({
  lang: "fr",
  dir: "ltr",
  setLang: () => {},
  t: (key) => DICT.fr[key] ?? key,
});

// Règles globales : polices arabes, pas d'espacement entre les lettres arabes
// (il casse les liaisons), écriture manuscrite adaptée à l'arabe.
const GLOBAL_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Tajawal:wght@300;400;500;700&family=Aref+Ruqaa:wght@400;700&display=swap");

html[lang="ar"] body{font-family:"Tajawal",system-ui,sans-serif}
html[lang="ar"] .font-heading:not(:lang(fr)){font-family:"Amiri",serif}
html[lang="ar"] .font-heading:not(:lang(fr)){line-height:1.35}
html[lang="ar"] *{letter-spacing:0!important}
html[lang="ar"] .nl-script,
html[lang="ar"] .ft-script{font-family:"Aref Ruqaa","Amiri",serif!important;line-height:1.7!important}
`;

export function LanguageProvider({ children }) {
  // « fr » au départ pour que le serveur et le navigateur affichent la même chose
  const [lang, setLangState] = useState("fr");

  useEffect(() => {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    const browser = (navigator.language || "fr").slice(0, 2).toLowerCase();
    const known = (c) => LANGS.some((l) => l.code === c);
    setLangState(known(saved) ? saved : known(browser) ? browser : "fr");
  }, []);

  const dir = LANGS.find((l) => l.code === lang)?.dir ?? "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = useCallback((code) => {
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {}
  }, []);

  const t = useCallback((key) => DICT[lang]?.[key] ?? DICT.fr[key] ?? key, [lang]);

  const value = useMemo(() => ({ lang, dir, setLang, t }), [lang, dir, setLang, t]);

  return (
    <I18nContext.Provider value={value}>
      <style>{GLOBAL_CSS}</style>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

// Sélecteur de langue à placer dans l'en-tête
export function LanguageSwitcher({ className = "" }) {
  const { lang, setLang } = useI18n();
  return (
    <div className={`flex items-center gap-1 ${className}`} role="group" aria-label="Langue / Language / اللغة">
      {LANGS.map((l, i) => (
        <span key={l.code} className="flex items-center gap-1">
          {i > 0 && <span className="h-3 w-px bg-border" aria-hidden="true" />}
          <button
            type="button"
            onClick={() => setLang(l.code)}
            aria-pressed={lang === l.code}
            title={l.name}
            className={`px-1.5 py-1 text-[12px] uppercase tracking-[0.12em] transition-opacity ${
              lang === l.code
                ? "text-foreground underline decoration-accent decoration-1 underline-offset-[6px]"
                : "text-muted-foreground hover:opacity-70"
            }`}
          >
            {l.label}
          </button>
        </span>
      ))}
    </div>
  );
}
