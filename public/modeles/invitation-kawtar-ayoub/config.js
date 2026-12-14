// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION — tous les textes se modifient ici.
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
//  Pour une apostrophe dans un texte, utilisez ’ (comme dans les exemples).
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés ─────────────────────────────────────────────────────
  prenom1: 'Kawtar',
  prenom2: 'Ayoub',
  prenomsArabe: 'كوثر و أيوب',

  // ── Ouverture ─────────────────────────────────────────────────────
  ouverture: {
    invites: 'Vous êtes invités au mariage de',
    toucher: 'Touchez pour ouvrir'
  },

  // ── Couverture ────────────────────────────────────────────────────
  bismillah: 'بسم الله الرحمن الرحيم',
  leMariageDe: 'Le mariage de',
  leGrandJour: 'Le grand jour',
  date: '23 mars 2027',
  horaireEtVille: 'À partir de 19 h 00 · Salé',

  // ── Date et heure exactes (compte à rebours et agenda) ────────────
  //    format : AAAA-MM-JJTHH:MM:SS+01:00  (+01:00 = heure du Maroc)
  dateMariage: '2027-03-23T19:00:00+01:00',
  finMariage: '2027-03-24T02:00:00+01:00',

  // ── Verset ────────────────────────────────────────────────────────
  verset: {
    arabe: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
    traduction: '« Parmi Ses signes, Il vous a donné des épouses issues de vous-mêmes, afin que vous trouviez auprès d’elles la sérénité, et Il a placé entre vous amour et miséricorde. »',
    reference: 'Sourate Ar-Rûm · 30:21'
  },

  // ── Familles ──────────────────────────────────────────────────────
  familles: {
    mariee: '[Famille de la mariée]',
    marie: '[Famille du marié]',
    texte: 'ont l’immense joie de vous convier à la célébration du mariage de leurs enfants.'
  },

  boutonAgenda: 'Ajouter à mon agenda',
  titreAgenda: 'Mariage de Kawtar & Ayoub',

  // ── Programme de la soirée : [heure, moment, petite phrase] ───────
  programme: {
    titre: 'Programme de la soirée',
    etapes: [
      ['19 h 00', 'Accueil des invités', 'Thé, douceurs et premiers sourires.'],
      ['[heure]', 'Entrée des mariés', 'Le moment tant attendu.'],
      ['[heure]', 'Dîner', 'Un dîner entre éclats de rire et souvenirs.'],
      ['[heure]', 'Pièce montée & danses', 'Place à la fête, jusque tard dans la nuit.']
    ]
  },

  // ── Le lieu ───────────────────────────────────────────────────────
  lieu: {
    titre: 'Le lieu',
    nom: '[Nom de la salle]',
    adresse: '[Adresse]',
    ville: 'Salé',
    dateHeure: '23 mars · 19 h 00'
  },
  rechercheCarte: 'Salé, Maroc',                   // ce qui est cherché dans Google Maps et Waze
  adresseACopier: '[Nom de la salle], [Adresse], Salé',   // copié par le bouton « copier »

  // ── Tenue et infos pratiques ──────────────────────────────────────
  infos: {
    tenueTitre: 'Tenue',
    tenue: '[Tenue souhaitée]',
    bonASavoirTitre: 'Bon à savoir',
    bonASavoir: '[Parking, hébergements, navette…]'
  },

  // ── Formulaire de réponse ─────────────────────────────────────────
  rsvp: {
    titre: 'R.S.V.P',
    texte: 'Merci de nous répondre avant le [date].',
    nom: 'Votre nom',
    question: 'Serez-vous des nôtres ?',
    oui: 'Oui, avec joie',
    non: 'Hélas, non',
    nombre: 'Nombre de personnes',
    message: 'Un mot pour les mariés',
    envoyer: 'Envoyer ma réponse  →',
    modifier: 'Modifier ma réponse',

    // Adresse qui reçoit les réponses (laisser vide = rien n'est envoyé).
    // Ex. un formulaire Formspree : 'https://formspree.io/f/abcdwxyz'
    adresseReponses: ''
  },

  // ── Photo des mariés (à gratter) ──────────────────────────────────
  //    Mettez la photo dans images/ sous le nom photo-maries.jpg
  //    (et celle du lieu sous le nom photo-lieu.jpg).
  photo: { sansGratter: 'Afficher la photo sans gratter' },

  // ── Fin ───────────────────────────────────────────────────────────
  fin: { amour: 'Avec tout notre amour,', revoir: 'Revoir l’ouverture' },

  // ── Musique (boîte à musique jouée par le navigateur) ─────────────
  musique: true,
  volume: 0.4
};
