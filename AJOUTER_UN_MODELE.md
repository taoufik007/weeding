# Ajouter un modèle d'invitation

Ce document décrit l'intégration d'un modèle dans l'architecture actuelle. Il complète `MODEL_INTEGRATION_GUIDE.md` et s'applique d'abord aux modèles compatibles avec les scripts communs.

## Objectif

Un modèle doit fournir son apparence et ses comportements visuels. L'application fournit le format des données, l'édition dans Faire-part, la sauvegarde, les photos, les styles, les limites, la migration et les valeurs calculées.

Ne pas recoder dans chaque modèle:

- l'éditeur React du mariage;
- le stockage dans `wedding` ou `model_settings`;
- les limites serveur;
- les clés communes des prénoms, dates, lieu et adresse;
- la gestion des couleurs, polices et identifiants permanents;
- la migration du format ancien;
- le formulaire RSVP.

## Structure du dossier

Chaque modèle vit dans son propre dossier:

```text
public/modeles/<model-id>/
  config.json
  index.html
  config.js
  invitation.js
  demarrage.js
  moteur.js              # ancien modèle local ou moteur historique
  bridge.js              # ancien bridge historique conservé pendant la migration
  images/
```

Un modèle utilisant l'architecture commune doit charger:

```html
<script src="config.js"></script>
<script src="../shared/model-bridge.js"></script>
<script src="../shared/model-motor.js"></script>
<script src="invitation.js"></script>
<script src="demarrage.js"></script>
```

L'ordre est obligatoire:

1. `config.js`: configuration visuelle historique du moteur du modèle.
2. `model-bridge.js`: réception des données, photos, styles, listes et champs configurés.
3. `model-motor.js`: rendu générique des valeurs, des attributs et des actions DOM.
4. `invitation.js`: animations et logique propre au modèle.
5. `demarrage.js`: démarrage, canvas et interactions propres au modèle.

Ne pas supprimer les anciens `bridge.js` ou moteurs avant la fin d'une migration vérifiée. Ils servent de référence historique, mais ils ne doivent plus être chargés par `index.html` après adoption des scripts communs.

## Format interne

La scène HTML interne doit avoir une base fixe:

- largeur: `390px`;
- hauteur: `844px`;
- aucune coque iPhone/iPad dans le modèle;
- mise à l'échelle proportionnelle gérée par l'application;
- aucun prénom, date, adresse, IBAN ou programme codé comme donnée client;
- aucun stockage de données de mariage dans localStorage;
- aucune donnée d'un autre mariage conservée dans les scripts du modèle.

## Format de `config.json`

Chaque modèle doit avoir un fichier `/public/modeles/<model-id>/config.json` avec:

```json
{
  "configVersion": 1,
  "modelId": "<model-id>",
  "name": "Nom visible",
  "dimensions": {
    "width": 390,
    "height": 844
  },
  "sections": {},
  "fields": [],
  "photos": [],
  "migration": {},
  "allowedColors": [],
  "allowedFonts": [],
  "calculated": []
}
```

`configVersion` est obligatoire. Il permet de détecter les anciennes invitations qui doivent être migrées.

### Déclaration d'une section

```json
{
  "hero": {
    "label": "Couverture",
    "optional": false
  }
}
```

Une section peut être:

- obligatoire;
- facultative;
- dynamique;
- limitée à un nombre maximum de lignes;
- sans correspondance RSVP, tant que le RSVP reste hors de ce chantier.

### Déclaration d'un champ

```json
{
  "key": "venue_name",
  "domKey": "c.venue",
  "runtimeKey": "couple.venue",
  "storage": "wedding",
  "type": "text",
  "label": "Nom du lieu",
  "section": "details",
  "maxLength": 120,
  "required": true
}
```

Champs obligatoires dans chaque déclaration:

- `key`: identifiant stable côté données;
- `domKey`: clé utilisée dans le HTML;
- `storage`: `wedding` ou `model`;
- `type`: type contrôlé;
- `label`: libellé affiché dans Faire-part;
- `section`: identifiant de section;
- `maxLength` ou `maxItems` selon le type;
- `required`.

`domKey` doit correspondre exactement à un attribut `data-t`, `data-bind` ou à une photo déclarée.

`runtimeKey` est facultatif. Il sert aux modèles dont le moteur lit un chemin comme `couple.venue`, `dressCode.tenue` ou `transport.depart`.

### Storage `wedding`

Un champ `wedding` correspond à une donnée commune déjà enregistrée dans la table `weddings` ou à son programme commun.

Exemples:

- prénoms;
- date;
- heure;
- lieu;
- ville;
- adresse;
- dress code;
- programme;
- date limite RSVP si elle est déjà utilisée.

Les champs `wedding` existants ne doivent pas avoir une colonne propre créée dans `model_settings`.

### Storage `model`

Un champ `model` appartient à un modèle précis mais reste générique côté stockage:

```text
model_settings.models[modelId][key]
```

Exemple:

```json
{
  "models": {
    "<model-id>": {
      "champ_specifique": "Valeur"
    }
  }
}
```

Cette structure n'autorise aucun nouveau champ codé en dur dans le serveur.

Pour les anciennes données, `legacyModelKeys` permet de déclarer les anciens emplacements:

```json
{
  "key": "gift_iban",
  "legacyModelKeys": ["gift_iban", "iban"]
}
```

L'ancien emplacement reste lu puis migré dans `model_settings.models[modelId]`.

## Types disponibles

Types reconnus actuellement:

- `text`
- `textarea`
- `date`
- `schedule`
- `list`
- `iban`

Champs supplémentaires possibles par le même mécanisme:

- `number`
- `boolean`
- `select` avec `options`
- `color` avec `allowedColors`
- `font` avec `allowedFonts`
- `photo`

Tout nouveau type doit être implémenté une fois dans:

- `ModelConfigEditor.jsx`;
- `wedding-routes.js`;
- `model-bridge.js` si le champ touche le DOM;
- `model-motor.js` si le moteur doit appliquer une valeur calculée.

### Type `text`

Limite maximale via `maxLength`. Pour les anciens textes dépassant la limite:

- ne pas les tronquer;
- signaler l'ancien dépassement;
- autoriser la modification normale;
- bloquer uniquement une nouvelle saisie dépassant la limite.

### Type `textarea`

Même règle que `text`, avec une zone multiligne.

### Type `date`

Le serveur valide une date réelle au format `YYYY-MM-DD`. Une date vide peut être autorisée si `required: false`.

### Type `schedule`

Programme commun avec IDs permanents:

```json
{
  "id": "uuid",
  "time": "16h00",
  "title": "Cérémonie",
  "description": "Échange des voeux"
}
```

Chaque ligne doit avoir un `id`. Les styles suivent l'ID, pas la position.

`rowFields` déclare les colonnes et leurs limites.

### Type `list`

Liste spécifique enregistrée dans `model_settings`:

```json
{
  "key": "menu",
  "storage": "model",
  "type": "list",
  "maxItems": 4,
  "rowFields": [
    { "key": "category", "label": "Categorie", "maxLength": 40 },
    { "key": "dish", "label": "Plat", "maxLength": 120 },
    { "key": "detail", "label": "Detail", "maxLength": 500 }
  ]
}
```

Format stocké:

```json
[
  {
    "id": "menu-uuid",
    "category": "Apéritif",
    "dish": "Amuse-bouche",
    "detail": "Petits fours"
  }
]
```

Contrôles obligatoires:

- tableau;
- ID unique sur chaque ligne;
- ID permanent après déplacement;
- limite `maxItems`;
- limite par champ de ligne;
- pas de doublon lors d'une migration relancée.

Le type `list` reste disponible pour toute liste du même format. Il ne doit contenir aucun nom de modèle.

### Type `iban`

L'IBAN est stocké:

- en majuscules;
- sans espaces;
- sur 34 caractères maximum.

Format minimum:

```text
^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$
```

Un ancien IBAN invalide:

- reste conservé;
- reçoit un avertissement;
- ne bloque pas l'enregistrement d'un autre champ;
- peut être corrigé séparément.

## Clés communes

Tous les modèles compatibles doivent exposer les clés suivantes lorsqu'elles existent:

- `c.partnerOne`
- `c.partnerTwo`
- `c.names`
- `c.dateCaps`
- `c.hours`
- `c.venue`
- `c.cityLine`
- `c.address`
- `c.rsvpBy`

Le HTML peut utiliser directement ces clés:

```html
<span data-bind="c.partnerOne"></span>
<span data-bind="c.partnerTwo"></span>
<span data-bind="c.dateCaps"></span>
<span data-bind="c.hours"></span>
<span data-bind="c.venue"></span>
<span data-bind="c.cityLine"></span>
<span data-bind="c.address"></span>
```

Pour les autres textes du modèle:

```html
<span data-t="welcome.message"></span>
<span data-t="gift.text"></span>
<span data-t="transport.depart"></span>
```

Les noms dans `config.json` restent le contrat entre le HTML, l'éditeur et le bridge.

## Photos

Chaque photo utilise une clé stable:

```json
{
  "key": "couple_photo",
  "oldKey": "photo-maries.jpg",
  "domKey": "photo:couple_photo",
  "label": "Photo des mariés"
}
```

Dans le HTML:

```html
<div class="slot" data-photo="photo-maries.jpg"></div>
```

Le bridge résout:

```text
newKey -> oldKey -> legacy settings.photos[oldKey]
```

Sans photo enregistrée:

- conserver le placeholder visuel du modèle;
- ne pas référencer une image inexistante;
- ne pas supprimer l'ancien emplacement.

## Couleurs et polices

Déclarer uniquement les valeurs autorisées:

```json
{
  "allowedColors": [
    { "id": "wine", "label": "Bordeaux", "value": "#5e1218" }
  ],
  "allowedFonts": [
    { "id": "playfair", "label": "Playfair Display", "family": "Playfair Display, Georgia, serif" }
  ]
}
```

Chaque élément garde son propre style:

```json
{
  "elements": {
    "<dom-key>": {
      "size": 22,
      "color": "#5e1218",
      "font": "playfair",
      "align": "center",
      "x": 0,
      "y": 0
    }
  }
}
```

Le modèle peut définir un style par défaut sans rendre les autres couleurs éditables.

## Valeurs calculées

Ces valeurs ne sont pas directement modifiables:

- noms réunis;
- date formatée;
- jour, mois et année séparés;
- compte à rebours;
- URL Google Maps;
- URL Waze;
- URL Google Calendar;
- compteurs RSVP;
- numéro ou libellé calculé à partir de la réponse RSVP.

Le modèle reçoit les données communes. Il calcule son affichage localement sans écrire ces valeurs dans `model_settings`.

## Migration des anciennes données

La migration doit être:

- automatique lors du premier chargement;
- relançable;
- non destructrice;
- idempotente;
- indépendante du numéro de ligne pour les styles.

Règles générales:

1. Lire `modelSettings.models[modelId]`.
2. Lire les anciennes clés déclarées dans `legacyModelKeys`.
3. Lire les anciennes clés `custom_texts` déclarées par `domKey`.
4. Ajouter les nouveaux champs sans écraser ceux déjà modifiés.
5. Migrer les photos vers leurs nouvelles clés stables.
6. Migrer les listes vers des IDs permanents.
7. Conserver les anciennes clés pendant une période de compatibilité si nécessaire.

Ne jamais:

- vider `wedding.schedule`;
- écraser une liste modèle déjà modifiée;
- tronquer un ancien texte trop long;
- convertir un ancien programme en menu silencieusement;
- supprimer les anciens styles.

Pour les migrations de listes, déclarer:

```json
{
  "migration": {
    "menu": {
      "source": "schedule",
      "sourceFields": ["time", "title", "description"],
      "targetFields": ["category", "dish", "detail"],
      "legacyPrefix": "menu",
      "maxItems": 4,
      "warnIfLooksLikeProgramme": true
    }
  }
}
```

La migration doit:

- copier les données source;
- appliquer les surcharges `custom_texts` anciennes;
- copier les styles `elements` vers les nouvelles clés basées sur l'ID permanent;
- conserver le tableau source.

Si `wedding.schedule` ressemble à un programme, retourner un avertissement comme:

```text
wedding.schedule ressemble à un programme. Il n'a pas été vidé ni transformé en menu.
```

## Bridge commun

Le fichier [public/modeles/shared/model-bridge.js](public/modeles/shared/model-bridge.js) doit gérer:

- chargement du `config.json` du modèle courant;
- lecture de `wedding`;
- lecture de `model_settings.models[modelId]`;
- application des `custom_texts`;
- application des `elements`;
- photos anciennes et nouvelles;
- clés communes;
- listes configurées;
- sélection directe dans le modèle;
- appels au moteur commun;
- migration des DOM keys numériques vers les IDs permanents.

Le bridge ne doit contenir aucun nom de modèle, aucune clé photo ancienne ou aucun identifiant spécifique.

## Moteur commun

Le fichier [public/modeles/shared/model-motor.js](public/modeles/shared/model-motor.js) doit gérer:

- `DCLogic`;
- rendu des `data-bind`;
- rendu des `data-if`;
- rendu des `data-attr-*`;
- branchement des `data-click`, `data-change`, `data-submit` et `data-ref`;
- réapplication des `custom_texts` après chaque rendu;
- rafraîchissement via `MOTEUR.refresh()`.

Le moteur ne doit pas contenir de nom de modèle, de clé photo ou de logique métier propre à une section.

## Éditeur Faire-part

La page [src/routes/_authed/weddings.$weddingId.design.jsx](src/routes/_authed/weddings.$weddingId.design.jsx) doit:

- lire `draft.selected_model_id`;
- charger `/modeles/<modelId>/config.json`;
- construire les sections depuis `config.sections`;
- construire les champs depuis `config.fields`;
- envoyer les champs `wedding` vers la propriété commune correspondante;
- envoyer les champs `model` vers `model_settings.models[modelId][key]`;
- conserver les clés historiques uniquement via `legacyModelKeys`.

Le même éditeur doit être utilisé pour tous les modèles configurés.

## Serveur

Le serveur doit lire lui-même le `config.json` à partir du `selected_model_id` du mariage. Il ne fait jamais confiance à une configuration envoyée par le navigateur.

Lors d'un `PATCH`:

- vérifier que chaque champ existe dans le config courant;
- vérifier son `storage`;
- vérifier `required`;
- appliquer `maxLength`;
- appliquer `maxItems`;
- vérifier les lignes de `schedule` et `list`;
- vérifier les IDs permanents et leur unicité;
- valider les couleurs, polices et IBAN;
- préserver les anciens textes trop longs;
- ne jamais tronquer une ancienne valeur;
- sauvegarder les champs `model` dans `model_settings.models[modelId]`.

## Contrôle RSVP

Ne pas intégrer une nouvelle logique RSVP dans cette architecture tant qu'elle n'est pas validée séparément.

Les sections `rsvp` existantes restent propres à chaque modèle. Les API centrales actuelles ne doivent pas être modifiées pendant l'ajout d'un simple modèle.

## Liste des tests

### Test 1 - Champ commun

1. Modifier un prénom, une date, une ville ou un lieu.
2. Enregistrer.
3. Recharger.
4. Vérifier que toutes les occurrences du champ ont la nouvelle valeur.

### Test 2 - Champ model

1. Ajouter un champ `storage: model` dans le config.
2. Ajouter le même champ dans le HTML.
3. Modifier, enregistrer et recharger.
4. Vérifier `model_settings.models[modelId][key]`.

### Test 3 - Ancien mariage

Pour Perles, Velours ou tout autre modèle migré:

- textes identiques;
- photos identiques;
- couleurs identiques;
- polices identiques;
- programme ou menu identique;
- `wedding.schedule` inchangé;
- aucune donnée supprimée.

### Test 4 - Liste dynamique

1. Ajouter une ligne.
2. Modifier sa couleur ou police.
3. Déplacer la ligne.
4. Supprimer une autre ligne.
5. Recharger.
6. Vérifier que chaque style reste attaché à l'ID permanent.

### Test 5 - Limite maximum

1. Créer `maxItems + 1` lignes.
2. Vérifier le refus côté interface et côté serveur.

### Test 6 - Masquage

Pour chaque section facultative:

1. Masquer.
2. Enregistrer.
3. Réafficher.
4. Vérifier que le texte, la couleur, la police et les données restent présents.

### Test 7 - IBAN

1. Tester un IBAN valide sans espaces.
2. Tester un IBAN avec espaces.
3. Vérifier la conversion en majuscules sans espaces.
4. Tester un ancien IBAN invalide.
5. Vérifier qu'il reste conservé.
6. Modifier un autre champ et confirmer que l'ancien IBAN ne bloque pas l'enregistrement.

### Test 8 - Passage entre modèles

1. Modifier les données communes.
2. Passer Perles -> Velours -> Perles.
3. Vérifier que toutes les données communes sont conservées.
4. Vérifier que les champs spécifiques restent isolés par `modelId`.

### Test 9 - Fichiers sans régression

- Perles doit conserver son affichage.
- Velours doit conserver son affichage.
- Aucun autre modèle ne doit être chargé avec les scripts communs sans migration.
- Aucun changement RSVP ne doit apparaître.

## Cas où modifier le code commun est autorisé

Modifier [public/modeles/shared/model-bridge.js](public/modeles/shared/model-bridge.js), [public/modeles/shared/model-motor.js](public/modeles/shared/model-motor.js), [src/components/design/ModelConfigEditor.jsx](src/components/design/ModelConfigEditor.jsx) ou [server/wedding-routes.js](server/wedding-routes.js) est autorisé uniquement si:

- une nouvelle capacité est nécessaire pour tous les modèles;
- la modification reste décrite dans `config.json`;
- elle ne contient aucun nom de modèle;
- elle ne contient aucune ancien nom de photo;
- elle ne contient aucune clé propre à une seule invitation;
- elle ne modifie pas RSVP;
- les modèles déjà migrés passent tous les tests;
- les anciens mariages restent rétrocompatibles.

Exemples autorisés:

- ajout générique d'un nouveau type;
- nouvelle validation commune;
- nouvelle liste dynamique;
- nouvel emplacement photo avec clé stable;
- migration commune basée sur `legacyModelKeys`;
- nouvelle valeur calculée partagée;
- nouvelle limite déclarative;
- amélioration du rendu des `data-t`, `data-bind` ou `data-if`.

Exemples interdits:

- nom `invitation-rideau-perles` dans le code commun;
- nom `invitation-rideau-velours` dans le code commun;
- clé `photo-lieu.jpg` ou `photo-maries.jpg` dans le code commun;
- clé `menu.0.*` codée en dur dans le bridge commun;
- programme transformé automatiquement en menu;
- suppression de `wedding.schedule` pendant une migration;
- champ spécifique écrit directement dans une nouvelle colonne;
- modification manuelle du RSVP dans un modèle;
- condition serveur basée sur un nom de modèle ou une autre logique hors config.

## Spécificités encore présentes

Ces éléments restent propres au modèle actuel et ne doivent pas être déplacés dans les modules communs:

### Rideau de perles

- animation et rideau du modèle;
- mise en page du programme;
- section transport et cadeau;
- forme des placeholders;
- contraintes visuelles propres au modèle;
- ancien dossier `bridge.js` peut rester jusqu'à la fin de la migration;
- anciennes clés Perles dans `custom_texts` ou `elements` sont migrées via le config.

### Rideau de velours

- rideau rouge, médaillons à gratter et confettis;
- menu en quatre emplacements visuels;
- liste menu enregistrée séparément de `wedding.schedule`;
- coordonnées bancaires et titulaire;
- IBAN;
- section transport;
- photo des mariés;
- ancien dossier `bridge.js` et moteur local restent pendant la compatibilité;
- les anciennes clés `menu.0.*` à `menu.3.*` sont migrées avec leurs styles.

### Actuellement commun

- scripts `model-bridge.js`;
- scripts `model-motor.js`;
- chargement dynamique du `config.json`;
- `storage: wedding/model`;
- types `text`, `textarea`, `date`, `schedule`, `list`, `iban`;
- clés communes;
- gestion des photos;
- couleurs/polices;
- lecture et validation serveur basée sur les configs.

## Validation finale avant livraison

Avant de considérer un nouveau modèle intégré:

- le dossier possède `config.json`;
- toutes les données sont déclarées;
- toutes les clés DOM ont une correspondance;
- tous les champs ont une limite;
- toutes les anciennes données sont migrées;
- aucun texte client n'est codé en dur;
- aucun champ requis est silencieusement absent;
- aucun ancien style n'est déplacé;
- le modèle passe les cinq tests Perles/Velours;
- le passage entre modèles conserve les données;
- le build réussit;
- aucune modification RSVP n'a été faite.
