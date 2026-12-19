# Noces

Application de faire-part et de gestion des invités. Interface React 19 avec TanStack Start; authentification et données métier servies par une API Node/Express qui écrit dans MariaDB.

## Intégration des modèles d'invitation

Les règles complètes pour créer un nouveau modèle compatible avec l'éditeur, les photos, le RSVP, Google Maps et l'isolation des données sont décrites dans [MODEL_INTEGRATION_GUIDE.md](MODEL_INTEGRATION_GUIDE.md).

## Démarrer en local

Prérequis: Node.js 22+, npm et Docker Desktop démarré.

```sh
test -f .env || cp .env.example .env
npm ci
npm run dev
```

`npm run dev` démarre MariaDB, l’API Node sur `http://127.0.0.1:3001` et le site sur `http://localhost:5173`. Vite relaie `/api/*` vers l’API. Au lancement, l’API applique `database/init.sql` de manière idempotente.

Pour arrêter l’application, arrêtez `npm run dev`; pour arrêter MariaDB sans effacer ses données:

```sh
docker compose stop
```

Le volume `mariadb_data` conserve les données entre les redémarrages. `docker compose down -v` efface définitivement la base locale.

## Données persistées

- Comptes: nom, e-mail, mot de passe PBKDF2-SHA256 et rôle.
- Demandes d'inscription: coordonnées et code OTP à usage unique (10 minutes), formule et modèle; aucun compte n'est activé avant vérification et approbation.
- Commandes de packs: formule, prix, durée, modèle choisi, statut d'approbation et administrateur approbateur.
- Sessions: jeton aléatoire HttpOnly dans le navigateur, hash SHA-256 seulement dans MariaDB, expiration après sept jours.
- Mariages: informations du couple, lieu, date, programme JSON, textes, thème, modèle, préférences courrier, publication et slug public.
- Invités: coordonnées, adresse postale, statut RSVP, nombre de convives, message, origine et date de relance.
- Images de couverture: image PNG/JPEG/WebP jusqu’à 5 Mo stockée en data URL dans `weddings.cover_image`.

Les changements de conception sont sauvegardés par le bouton **Enregistrer**. Les autres formulaires écrivent lors de leur soumission ou bouton d’enregistrement.

## E-mail et réinitialisation

En développement sans SMTP, le formulaire de mot de passe oublié affiche le lien de test dans l’interface. Pour l’envoi réel, renseignez `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_SECURE` et `APP_ORIGIN` dans les variables du serveur. En production, gardez ces secrets hors du dépôt et activez HTTPS.

La vérification WhatsApp nécessite un numéro WhatsApp Business Cloud API, un `WHATSAPP_PHONE_NUMBER_ID`, un jeton `WHATSAPP_ACCESS_TOKEN`, la version Graph utilisée et un modèle OTP approuvé correspondant à `WHATSAPP_OTP_TEMPLATE_NAME` / `WHATSAPP_OTP_TEMPLATE_LANGUAGE`. Le numéro de support seul ne suffit pas à envoyer des codes. Si ces variables serveur ne sont pas configurées, les clients peuvent choisir la vérification par e-mail. Définissez aussi `AUTH_OTP_SECRET` avec une valeur aléatoire longue en production.

L’espace administrateur (`/admin/orders`) permet de consulter les demandes et tous les comptes, d’approuver ou refuser les commandes, de bloquer ou réactiver un accès et de promouvoir un compte approuvé. La durée du pack démarre à l’approbation; une fois expirée, la connexion est refusée. Un administrateur peut aussi inviter un autre administrateur par e-mail, qui choisit son mot de passe via un lien à usage unique. Pour créer le premier administrateur, attribuez le rôle `admin` à un compte approuvé dans MariaDB.

À la dernière étape d’inscription, Basic (36 €), Standard (57,50 €) et Premium (100 €) proposent chacun leur checkout Gumroad; le virement WhatsApp et le rappel sous 30 minutes restent disponibles avec validation manuelle. Pour activer automatiquement les commandes Gumroad, configurez le Ping vers `https://<domaine-api>/api/webhooks/gumroad`, activez la signature des Pings dans Gumroad, puis définissez `GUMROAD_PING_SECRET` et les trois identifiants produit `GUMROAD_*_PRODUCT_ID` côté serveur. L’API n’active un compte qu’après un Ping signé qui correspond au produit et au pack commandé. N’utilisez jamais le retour du navigateur comme preuve de paiement.

## Vérification

```sh
npm run lint
npm run build
```

## Déploiement

L’API utilise `mysql2` et doit s’exécuter dans un environnement Node.js qui peut joindre MariaDB. Elle ne peut pas être embarquée dans le Worker Cloudflare de TanStack Start. En production, déployez `server/auth-server.js` comme service Node persistant, configurez `MARIADB_*`, et faites relayer `/api/*` depuis le même domaine public vers ce service pour que les cookies HttpOnly same-site fonctionnent. Le site TanStack peut ensuite être publié séparément; le relais `/api` doit rester configuré sur la plateforme d’hébergement.

N’exposez jamais MariaDB directement à Internet. Autorisez uniquement l’accès du service API, utilisez des identifiants de production dédiés et remplacez les valeurs de développement du fichier Compose.

```
wedding
├─ AGENTS.md
├─ CLAUDE.md
├─ README.md
├─ base44
│  ├─ config.jsonc
│  └─ entities
│     ├─ Guest.jsonc
│     ├─ User.jsonc
│     └─ Wedding.jsonc
├─ base44-exit-report
│  ├─ entities.csv
│  ├─ functions.csv
│  ├─ pages.csv
│  ├─ report.html
│  ├─ report.md
│  └─ scan.json
├─ components.json
├─ database
│  └─ init.sql
├─ docker-compose.yml
├─ eslint.config.js
├─ index.html.legacy
├─ jsconfig.json
├─ package-lock.json
├─ package.json
├─ postcss.config.js
├─ public
│  ├─ favicon.svg
│  ├─ icons.svg
│  └─ modeles
│     ├─ classique
│     │  └─ index.html
│     ├─ elisa-jhon
│     │  ├─ LISEZ-MOI.txt
│     │  ├─ apercu.css
│     │  ├─ apercu.js
│     │  ├─ config.js
│     │  ├─ images
│     │  │  ├─ chandelier.webp
│     │  │  ├─ cover_bg.jpg
│     │  │  ├─ curtain_l.webp
│     │  │  ├─ curtain_r.webp
│     │  │  ├─ flap.webp
│     │  │  ├─ frame.jpg
│     │  │  ├─ gramophone.webp
│     │  │  └─ pocket.webp
│     │  ├─ index.html
│     │  ├─ script.js
│     │  └─ style.css
│     ├─ sarah-yanis
│     │  ├─ LISEZ-MOI.txt
│     │  ├─ apercu.css
│     │  ├─ apercu.js
│     │  ├─ config.js
│     │  ├─ images
│     │  │  ├─ enveloppe.jpg
│     │  │  └─ fond.jpg
│     │  ├─ index.html
│     │  ├─ script.js
│     │  └─ style.css
│     └─ sauge-camille-adrien
│        └─ index.html
├─ server
│  ├─ auth-server.js
│  └─ wedding-routes.js
├─ src
│  ├─ App.css
│  ├─ App.jsx
│  ├─ api
│  ├─ assets
│  │  ├─ hero.png
│  │  ├─ react.svg
│  │  └─ vite.svg
│  ├─ components
│  │  ├─ DefaultCatchBoundary.jsx
│  │  ├─ NotFound.jsx
│  │  ├─ app
│  │  │  ├─ AppHeader.jsx
│  │  │  ├─ CreateWeddingDialog.jsx
│  │  │  ├─ StatTile.jsx
│  │  │  ├─ WeddingCard.jsx
│  │  │  └─ WeddingTabs.jsx
│  │  ├─ auth
│  │  │  ├─ AuthGate.jsx
│  │  │  ├─ AuthLayout.jsx
│  │  │  ├─ ConsentPage.jsx
│  │  │  ├─ ForgotPasswordPage.jsx
│  │  │  ├─ LoginPage.jsx
│  │  │  ├─ RegisterPage.jsx
│  │  │  ├─ ResetPasswordPage.jsx
│  │  │  ├─ UserNotRegistered.jsx
│  │  │  └─ parts.jsx
│  │  ├─ design
│  │  │  ├─ ProgrammeEditor.jsx
│  │  │  ├─ TemplatePicker.jsx
│  │  │  ├─ TextEditor.jsx
│  │  │  └─ ThemeEditor.jsx
│  │  ├─ forms
│  │  │  └─ CountryInput.jsx
│  │  ├─ guests
│  │  │  ├─ GuestDialog.jsx
│  │  │  ├─ GuestTable.jsx
│  │  │  └─ RemindDialog.jsx
│  │  ├─ invitation
│  │  │  ├─ InvitationCard.jsx
│  │  │  ├─ InvitationPreview.jsx
│  │  │  ├─ LuxeInvitation.jsx
│  │  │  ├─ RsvpForm.jsx
│  │  │  └─ luxe
│  │  │     ├─ LuxeAtmosphere.jsx
│  │  │     ├─ LuxeCard.jsx
│  │  │     ├─ LuxeCountdown.jsx
│  │  │     ├─ LuxeGate.jsx
│  │  │     ├─ LuxeSchedule.jsx
│  │  │     ├─ LuxeSeal.jsx
│  │  │     ├─ LuxeSection.jsx
│  │  │     ├─ palette.js
│  │  │     └─ paperArt.js
│  │  ├─ landing
│  │  │  ├─ FeaturesSection.jsx
│  │  │  ├─ HeroSection.jsx
│  │  │  ├─ StepsSection.jsx
│  │  │  └─ TemplatesSection.jsx
│  │  ├─ share
│  │  │  ├─ PostalSettings.jsx
│  │  │  └─ ShareLink.jsx
│  │  ├─ site
│  │  │  ├─ SiteFooter.jsx
│  │  │  └─ SiteHeader.jsx
│  │  └─ ui
│  │     ├─ accordion.jsx
│  │     ├─ alert-dialog.jsx
│  │     ├─ alert.jsx
│  │     ├─ aspect-ratio.jsx
│  │     ├─ avatar.jsx
│  │     ├─ badge.jsx
│  │     ├─ breadcrumb.jsx
│  │     ├─ button.jsx
│  │     ├─ calendar.jsx
│  │     ├─ card.jsx
│  │     ├─ carousel.jsx
│  │     ├─ chart.jsx
│  │     ├─ checkbox.jsx
│  │     ├─ collapsible.jsx
│  │     ├─ command.jsx
│  │     ├─ context-menu.jsx
│  │     ├─ dialog.jsx
│  │     ├─ drawer.jsx
│  │     ├─ dropdown-menu.jsx
│  │     ├─ form.jsx
│  │     ├─ hover-card.jsx
│  │     ├─ image-helpers.js
│  │     ├─ image.jsx
│  │     ├─ input-otp.jsx
│  │     ├─ input.jsx
│  │     ├─ label.jsx
│  │     ├─ menubar.jsx
│  │     ├─ navigation-menu.jsx
│  │     ├─ pagination.jsx
│  │     ├─ popover.jsx
│  │     ├─ progress.jsx
│  │     ├─ radio-group.jsx
│  │     ├─ resizable.jsx
│  │     ├─ responsive-image.jsx
│  │     ├─ scroll-area.jsx
│  │     ├─ select.jsx
│  │     ├─ separator.jsx
│  │     ├─ sheet.jsx
│  │     ├─ sidebar.jsx
│  │     ├─ skeleton.jsx
│  │     ├─ slider.jsx
│  │     ├─ sonner.jsx
│  │     ├─ switch.jsx
│  │     ├─ table.jsx
│  │     ├─ tabs.jsx
│  │     ├─ textarea.jsx
│  │     ├─ toast.jsx
│  │     ├─ toaster.jsx
│  │     ├─ toggle-group.jsx
│  │     ├─ toggle.jsx
│  │     ├─ tooltip.jsx
│  │     ├─ use-responsive-image.jsx
│  │     └─ use-toast.jsx
│  ├─ hooks
│  │  ├─ use-mobile.jsx
│  │  ├─ use-size.jsx
│  │  └─ useWedding.js
│  ├─ index.css
│  ├─ lib
│  │  ├─ AuthContext.jsx
│  │  ├─ ai.server.js
│  │  ├─ api.js
│  │  ├─ app-params.js
│  │  ├─ auth-middleware.js
│  │  ├─ authReturnTo.js
│  │  ├─ error-capture.js
│  │  ├─ error-capture.server.js
│  │  ├─ query-client.js
│  │  ├─ templates.js
│  │  ├─ utils.js
│  │  └─ wedding.js
│  ├─ main.jsx.legacy
│  ├─ routeTree.gen.ts
│  ├─ router.jsx
│  ├─ routes
│  │  ├─ __root.jsx
│  │  ├─ _authed
│  │  │  ├─ dashboard.jsx
│  │  │  ├─ weddings.$weddingId.design.jsx
│  │  │  ├─ weddings.$weddingId.guests.jsx
│  │  │  ├─ weddings.$weddingId.index.jsx
│  │  │  ├─ weddings.$weddingId.jsx
│  │  │  └─ weddings.$weddingId.share.jsx
│  │  ├─ _authed.jsx
│  │  ├─ forgot-password.jsx
│  │  ├─ i.$slug.jsx
│  │  ├─ index.jsx
│  │  ├─ login.jsx
│  │  ├─ mfa.jsx
│  │  ├─ register.jsx
│  │  └─ reset-password.jsx
│  ├─ server.js
│  └─ start.js
├─ tailwind.config.js
├─ vite.config.js
└─ wrangler.jsonc

```