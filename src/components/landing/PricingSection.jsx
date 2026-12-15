import { useEffect, useRef, useState } from "react";
import { MessageCircle, UserPlus } from "lucide-react";

/* ───────── Modèles affichés dans les aperçus ─────────
   ⚠️ Adapte les chemins à tes vrais dossiers. */
const MODELS = [
  { src: "/modeles/invitation-sceau-arche/index.html", name: "Sceau d'arche" },
  { src: "/modeles/invitation-kawtar-ayoub/index.html", name: "Sauge" },
  { src: "/modeles/elisa-jhon/index.html", name: "Édition luxe" },
  { src: "/modeles/sarah-yanis/index.html", name: "Sarah & Yanis" },
];

const PACKAGES = [
  {
    name: "Basic", price: "390", duration: "1 mois",
    trio: [0, 3, 1],
    features: [
      "Choix libre d'une invitation parmi les modèles",
      "Personnalisation : informations, couleurs, style et langue",
      "Lien public à partager avec vos proches",
      "Version souvenir de votre invitation",
    ],
  },
  {
    name: "Standard", price: "690", duration: "2 mois",
    trio: [1, 0, 2],
    features: [
      "Tout le pack Basic",
      "Formulaire de réponse intégré à l'invitation",
      "Espace de gestion des invités et tableau de bord récapitulatif",
      "Import et export des invités via Excel ou saisie manuelle",
    ],
  },
  {
    name: "Premium", price: "1 200", duration: "4 mois",
    trio: [2, 3, 0],
    features: [
      "Tout le pack Standard",
      "Partage individuel ou groupé par WhatsApp ou Gmail",
      "Gestionnaire de plan de table",
      "Gestionnaire de budget",
    ],
  },
];

const WAX = ["#8d7a5c", "#a8823f", "#6a1f23"];
const PERKS = PACKAGES.flatMap((p, level) =>
  p.features.filter((f) => !f.startsWith("Tout le")).map((text) => ({ text, level }))
);

/* ───────── Aperçu d'un téléphone (iframe réduite) ───────── */
function InvitationPreview({ src, title }) {
  const frameRef = useRef(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const resize = () => setScale(element.clientWidth / 390);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} className="pk-window">
      {scale > 0 && (
        <iframe
          src={src}
          title={`Aperçu de l'invitation ${title}`}
          loading="lazy"
          tabIndex={-1}
          scrolling="no"
          className="pk-frame"
          style={{ width: 390, height: 844, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}

/* ───────── Trois téléphones en éventail, cliquables ───────── */
function PhoneFan({ trio }) {
  const [front, setFront] = useState(trio[0]);
  const others = trio.filter((k) => k !== front);
  const role = (k) => (k === front ? "pk-c" : k === others[0] ? "pk-l" : "pk-r");

  return (
    <div>
      <div className="pk-stage">
        {trio.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === front}
            aria-label={`Voir le modèle ${MODELS[k].name}`}
            onClick={() => setFront(k)}
            className={`pk-slot ${role(k)}`}
          >
            <div className="pk-phone">
              <InvitationPreview src={MODELS[k].src} title={MODELS[k].name} />
            </div>
          </button>
        ))}
      </div>
      <p className="mt-1 text-center text-[13px] text-[#3a2a22]/70" aria-live="polite">
        Modèle <strong className="font-semibold text-[#6a1f23]">{MODELS[front].name}</strong>
        <span className="block text-[11px] tracking-[0.08em] text-[#3a2a22]/45">
          Touchez un autre téléphone pour le voir
        </span>
      </p>
    </div>
  );
}

/* ───────── Section principale ───────── */
export default function PricingSection() {
  const [active, setActive] = useState(2);
  const pack = PACKAGES[active];
  const message = encodeURIComponent(`Bonjour, je souhaite avoir des informations pour le pack ${pack.name} à ${pack.price} DH.`);

  return (
    <section id="offres" className="pk-section relative overflow-hidden px-4 pb-24 pt-16 text-[#3a2a22] lg:pb-16 lg:pt-12">
      <style>{CSS}</style>

      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <i key={i} className="pk-dust" style={{ left: `${(i * 37) % 100}%`, width: 3 + (i % 4), height: 3 + (i % 4), animationDuration: `${12 + (i % 7) * 2}s`, animationDelay: `${-i * 1.9}s` }} />
        ))}
      </div>

      <div className="relative mx-auto max-w-6xl">
        <header className="text-center">
          <p className="pk-script text-[36px] leading-tight text-[#a8823f]">Brisez le sceau</p>
          <h2 className="font-heading text-[clamp(2rem,1.6rem+1.4vw,2.8rem)] leading-tight text-[#3a2a22]">de la formule qui vous ressemble</h2>
        </header>

        {/* Mobile : 700 px max ; ordinateur : carte centrée de 840 px max */}
        <div className="mx-auto mt-8 max-w-[700px] lg:mt-6 lg:max-w-[840px]">
          <div className="relative z-10 flex justify-center gap-5 sm:gap-12">
            {PACKAGES.map((item, i) => (
              <button key={item.name} type="button" aria-pressed={active === i} onClick={() => setActive(i)} className={`pk-seal ${active === i ? "pk-on" : ""}`} style={{ "--w": WAX[i] }}>
                <span className="pk-script text-[25px] leading-none">{item.name}</span>
                <span className="text-[11px] tracking-[0.1em]">{item.price} DH</span>
              </button>
            ))}
          </div>

          <div key={pack.name} className="pk-letter -mt-12 grid gap-6 px-5 pb-9 pt-20 sm:grid-cols-[230px_1fr] sm:px-9 lg:items-center lg:px-12" aria-live="polite">
            <PhoneFan trio={pack.trio} />

            <div className="flex flex-col">
              {/* Mobile : nom, prix et durée empilés ; ordinateur : nom à gauche, prix à droite */}
              <div className="text-center sm:text-left lg:flex lg:items-end lg:justify-between lg:gap-4">
                <p className="pk-script text-[44px] leading-none text-[#96763c]">{pack.name}</p>
                <div className="lg:text-right">
                  <p className="font-heading text-[40px] leading-tight">{pack.price} <span className="text-[16px] tracking-[0.2em]">DH</span></p>
                  <p className="text-[13px] text-[#3a2a22]/65">{pack.duration} d'accès à l'espace de modification</p>
                </div>
              </div>

              {/* Mobile : une colonne ; ordinateur : deux colonnes */}
              <ul className="mt-5 space-y-2 text-[14px] leading-snug lg:grid lg:grid-cols-2 lg:gap-x-6 lg:gap-y-2 lg:space-y-0">
                {PERKS.map((perk, i) => {
                  const on = perk.level <= active;
                  return (
                    <li key={perk.text} className={`flex gap-2.5 border-b border-dotted border-[#a8894f]/40 pb-2 ${on ? "pk-ink" : "text-[#3a2a22]/35"}`} style={{ "--i": i }}>
                      <span aria-hidden="true" className={on ? "text-[#99573a]" : ""}>{on ? "♥" : "♡"}</span>
                      <span>{perk.text}{!on && <span className="sr-only"> (non inclus)</span>}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                <a href={`https://wa.me/212638508853?text=${message}`} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#99573a] px-3 text-center text-[12px] tracking-[0.06em] text-white transition hover:bg-[#6a1f23]">
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Continuer via WhatsApp
                </a>
                <a href={`/register?package=${pack.name.toLowerCase()}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#99573a]/45 bg-white/70 px-3 text-center text-[12px] tracking-[0.06em] text-[#6a1f23] transition hover:bg-white">
                  <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Créer mon compte
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const CSS = `
/* Fond : du blanc cassé en haut vers le blanc en bas */
.pk-section{background:linear-gradient(180deg,#f8f2e4 0%,#fdfaf2 55%,#ffffff 100%)}
.pk-script{font-family:"Pinyon Script","Great Vibes",cursive}

.pk-seal{display:flex;flex-direction:column;align-items:center;justify-content:center;width:96px;height:96px;border-radius:47% 53% 50% 50%/52% 48% 52% 48%;color:#fff3d4;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.3),transparent 45%),var(--w);box-shadow:inset 0 0 0 6px rgba(0,0,0,.14),inset 0 0 0 7px rgba(255,255,255,.3),0 10px 18px -6px rgba(40,30,15,.5);transition:transform .4s cubic-bezier(.3,1.6,.5,1),box-shadow .3s}
.pk-seal:hover{transform:rotate(-8deg) scale(1.06)}
.pk-seal.pk-on{transform:translateY(8px) scale(1.18);box-shadow:inset 0 0 0 6px rgba(0,0,0,.14),inset 0 0 0 7px rgba(255,255,255,.45),0 0 0 5px rgba(201,162,74,.45),0 0 28px rgba(201,162,74,.55)}

.pk-letter{position:relative;border-radius:200px 200px 18px 18px/60px 60px 18px 18px;background:linear-gradient(#fffefa,#fbf5e6);box-shadow:inset 0 0 0 8px #fffdf7,inset 0 0 0 9px #b8975a,0 30px 50px -24px rgba(90,60,30,.35);animation:pk-unfold .7s cubic-bezier(.2,.8,.3,1) backwards}
.pk-ink{animation:pk-write .5s ease-out calc(.3s + var(--i)*.09s) backwards}

/* téléphones */
.pk-stage{position:relative;height:270px;width:220px;margin:0 auto}
.pk-slot{position:absolute;top:14px;left:56px;cursor:pointer;transition:transform .6s cubic-bezier(.3,1.3,.5,1),filter .4s;-webkit-tap-highlight-color:transparent}
.pk-c{transform:translateX(0) scale(1.08);z-index:3;cursor:default}
.pk-l{transform:translateX(-66px) rotate(-8deg) scale(.82);z-index:1;filter:brightness(.95)}
.pk-r{transform:translateX(66px) rotate(8deg) scale(.82);z-index:2;filter:brightness(.95)}
.pk-l:hover{transform:translateX(-72px) rotate(-10deg) scale(.86)}
.pk-r:hover{transform:translateX(72px) rotate(10deg) scale(.86)}
.pk-slot:focus-visible{outline:2px solid #a8823f;outline-offset:4px;border-radius:20px}
.pk-phone{position:relative;width:108px;padding:4px;border-radius:20px;background:linear-gradient(145deg,#34343b,#111);box-shadow:0 16px 26px -12px rgba(40,30,15,.6),inset 0 0 0 1px rgba(255,255,255,.14)}
.pk-phone::before{content:"";position:absolute;top:7px;left:50%;width:26px;height:5px;margin-left:-13px;border-radius:3px;background:#000;z-index:2}
.pk-window{position:relative;overflow:hidden;aspect-ratio:390/844;border-radius:16px;background:#f3ead8}
.pk-frame{position:absolute;top:0;left:0;border:0;transform-origin:top left;pointer-events:none}

.pk-dust{position:absolute;top:-3%;border-radius:50%;background:radial-gradient(circle,#e7c97a,#c9a24a);opacity:.5;animation:pk-fall linear infinite}

@keyframes pk-unfold{from{clip-path:inset(0 0 100% 0);transform:translateY(-16px)}to{clip-path:inset(-60px -60px -60px -60px)}}
@keyframes pk-write{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes pk-fall{50%{transform:translateX(22px)}to{top:103%}}

@media (prefers-reduced-motion:reduce){
  .pk-dust,.pk-letter,.pk-ink{animation:none}
  .pk-seal,.pk-slot{transition:none}
}
`;