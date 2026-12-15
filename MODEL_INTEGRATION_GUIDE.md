# Guide d'intégration des modèles d'invitation

Ce document décrit les règles obligatoires pour créer une nouvelle invitation dans `public/modeles/` et l'intégrer dans l'espace client.

## 1. Structure obligatoire

Chaque modèle doit avoir son propre dossier :

```text
public/modeles/<modele-id>/
  index.html
  bridge.js
  config.js
  script.js
  demarrage.js      # seulement si utilisé par le modèle
  moteur.js         # seulement si utilisé par le modèle
  images/
```

Ne mélangez jamais les données de plusieurs clients dans les fichiers du modèle. Ces fichiers doivent rester identiques pour tous les mariages.

## 2. Dimensions

- Format interne obligatoire : `390 × 844` pixels.
- Utiliser des positions en pixels dans cette base.
- Le modèle doit remplir toute sa scène sur mobile.
- Prévoir une échelle proportionnelle gérée par `SelectedModelPreview.jsx`.
- Ne pas intégrer de cadre téléphone, iPhone ou iPad dans `index.html`; cette coque appartient à l'application.

## 3. Données communes centralisées

L'application envoie au modèle, au chargement puis à chaque modification :

```js
{
  type: "unique-invite-live-update",
  wedding: {
    partner_one: "",
    partner_two: "",
    wedding_date: "2030-06-27",
    ceremony_time: "16h00",
    venue_name: "Nom du lieu",
    venue_city: "Ville",
    venue_address: "Adresse pour Maps",
    invitation_title: "Nous nous marions",
    closing_message: "",
    dress_code: "",
    dress_code_note: "",
    rsvp_deadline: "2030-06-20",
    schedule: [],
    model_settings: {}
  }
}
```

Règles:

- Prénoms, date, lieu, ville, heure, programme, dress code et RSVP doivent venir de ces données.
- `venue_address` est utilisé pour Google Maps/Waze/agenda uniquement.
- Ne pas afficher `venue_address` comme texte visible sauf si une fonctionnalité spécifique le demande.
- Chaque modification est isolée par `wedding_id` côté serveur.

## 4. Bridge obligatoire

Chaque modèle doit contenir `bridge.js` chargé dans cet ordre :

```html
<script src="config.js"></script>
<script src="bridge.js"></script>
<script src="moteur.js"></script>
<script src="invitation.js"></script>
<script src="demarrage.js"></script>
```

Pour les modèles sans moteur, charger `config.js`, `bridge.js`, puis le script principal.

Le bridge doit écouter :

```js
window.addEventListener("message", (event) => {
  if (event.data?.type !== "unique-invite-live-update") return;
  applyWedding(event.data.wedding);
});
```

Le bridge doit mettre à jour les valeurs du modèle, les appels au moteur ou les éléments DOM existants. Ne pas recréer ou recharger l'iframe lors d'une modification.

Règles obligatoires pour le live:

- Définir `window.__UNIQUE_INVITE_CUSTOM_TEXTS = model_settings.custom_texts || {}` avant chaque `MOTEUR.refresh()`.
- Après chaque rendu du moteur, réappliquer `custom_texts` aux éléments portant `data-t`, `data-bind` ou `data-invite-key`.
- Ne pas utiliser plusieurs listeners qui écrivent les mêmes clés dans des ordres concurrents.
- Toute clé centrale doit être visible via `c.partnerOne`, `c.partnerTwo`, `c.names`, `c.dateCaps`, `c.hours`, `c.venue`, `c.cityLine`, `c.address` ou `c.rsvpBy`.
- Toute liste de programme doit être limitée à 40 lignes et indexée comme `programme.<index>.0`, `.1`, `.2` si elle est éditable directement.
- Toute photo doit être remplacée sans supprimer/recréer le slot `data-photo`.

## 5. Éléments éditables

Marquez chaque texte modifiable avec une clé stable :

```html
<span data-edit-key="hero.names" data-bind="c.names"></span>
<span data-edit-key="venue.name" data-t="venue.name"></span>
```

Convention obligatoire pour les données centralisées utilisées par l’éditeur :

- `c.partnerOne`
- `c.partnerTwo`
- `c.names`
- `c.dateCaps`
- `c.hours`
- `c.venue`
- `c.cityLine`
- `c.address`
- `c.rsvpBy`

Clés textuelles supplémentaires du modèle :

- `hero.names`
- `hero.subtitle`
- `hero.date`
- `details.venue`
- `details.city`
- `details.address` uniquement pour Maps
- `details.time`
- `program.title`
- `program.row.0.time`
- `program.row.0.title`
- `program.row.0.description`
- `dress.title`
- `dress.description`
- `rsvp.title`
- `rsvp.deadline`
- `gift.text`
- `transport.text`
- `footer.names`

Au clic en mode aperçu, envoyer :

```js
window.parent.postMessage({
  type: "unique-invite-select",
  selection: {
    key: "hero.names",
    text: element.textContent.trim()
  }
}, "*");
```

En mode `?mode=preview`, autoriser la sélection et la modification. En mode `?mode=public`, désactiver la sélection directe.

## 6. Photos

Le modèle ne doit pas référencer une photo inexistante.

Chaque emplacement photo utilise :

```html
<div class="slot" data-photo="venue-photo"></div>
<div class="slot" data-photo="couple-photo"></div>
```

Le bridge reçoit les photos dans :

```js
wedding.model_settings.photos["venue-photo"]
```

Les images sont des data URLs PNG, JPEG ou WebP, avec une limite maximale de 5 Mo avant encodage.

Comportement attendu:

- Emplacement vide avant ajout.
- Texte ou icône placeholder dans le cadre.
- Remplacement immédiat après sélection.
- Suppression immédiate si la photo est retirée.
- Utiliser `object-fit: cover` sans déformer le cadre.

## 7. Google Maps

Google Maps doit être construit avec `venue_name`, `venue_address` et `venue_city` :

```js
const address = [
  wedding.venue_name,
  wedding.venue_address,
  wedding.venue_city
].filter(Boolean).join(", ");

const mapUrl = "https://www.google.com/maps/search/?api=1&query="
  + encodeURIComponent(address);
```

Ne pas afficher `venue_address` comme adresse visible dans le contenu de l'invitation.

## 8. RSVP intégré

Le formulaire RSVP doit être à l'intérieur du modèle.

Champs obligatoires:

- Nom complet
- E-mail
- Téléphone avec indicatif
- Adresse postale
- Code postal
- Ville
- Pays
- Présence
- Nombre de convives
- Message facultatif

Soumission publique :

```http
POST /api/public/invitations/:slug/rsvp
```

Corps JSON :

```js
{
  full_name: "",
  email: "",
  phone: "",
  address_line: "",
  postal_code: "",
  city: "",
  country: "Maroc",
  status: "confirmed", // confirmed ou declined
  party_size: 1,
  message: ""
}
```

Le serveur doit détecter un invité existant dans le même mariage avant d'en créer un nouveau.

## 9. Animation

- L'ouverture se lance une seule fois au chargement public.
- Ne pas rejouer l'ouverture après chaque modification de texte.
- En mode aperçu, ouvrir directement ou laisser une commande `Rejouer l'ouverture`.
- Préférer `prefers-reduced-motion`.
- Ne jamais bloquer les boutons RSVP, Maps ou photo pendant l'ouverture.

## 10. Isolation des données

Interdictions :

- Aucun prénom, date, lieu ou invité codé définitivement dans le modèle.
- Aucun stockage localStorage contenant les données client.
- Aucun modèle ne lit directement les données d'un autre mariage.
- Aucun script ne mélange plusieurs `wedding_id`.
- Aucun appel API anonyme hors de `/api/public/invitations/:slug`.
- Aucun secret ou clé API dans les fichiers publics.

## 11. Catalogue

Après création, ajouter le modèle dans `src/lib/registration-catalog.js` avec :

```js
{
  id: "modele-id",
  name: "Nom affiché",
  src: "/modeles/modele-id/index.html",
  templateId: "edition-luxe"
}
```

`templateId` correspond à une variante React de base uniquement. Le vrai rendu du client doit être le fichier HTML sélectionné.

## 12. Checklist designer avant livraison

- [ ] Page interne de `390 × 844`.
- [ ] Aucun texte client codé en dur.
- [ ] Tous les champs communs sont dynamiques.
- [ ] Tous les éléments modifiables possèdent une clé stable.
- [ ] Les photos ont des emplacements `data-photo`.
- [ ] Aucun fichier image absent n'est demandé.
- [ ] Le lien Maps utilise l'adresse complète privée.
- [ ] RSVP complet avec tous les champs invités.
- [ ] Responsive sur iPhone, Android et ordinateur.
- [ ] Mode aperçu sans répétition d'ouverture.
- [ ] Mode public avec RSVP actif.
- [ ] Testé avec deux mariages différents dans deux comptes.
- [ ] Aucun mélange de données entre les deux mariages.
- [ ] Bridge ajouté après `config.js`.
- [ ] Bridge ajouté avant les moteurs/scripts principaux.
- [ ] Aucun secret dans les fichiers publics.

## 13. Test minimal

Pour valider un nouveau modèle :

1. Sélectionner le modèle lors de l'inscription.
2. Ouvrir Faire-part.
3. Modifier les prénoms, date, heure, lieu, ville, texte, programme et photo.
4. Cliquer Enregistrer.
5. Recharger la page.
6. Vérifier que toutes les valeurs restent celles du client.
7. Ouvrir le lien public.
8. Envoyer une réponse RSVP avec nom + e-mail.
9. Vérifier que la réponse apparaît dans les invités du même mariage.
10. Répéter avec un deuxième client utilisant le même modèle.
11. Vérifier qu'aucune donnée du premier client n'apparaît chez le second.
