// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION — tous les textes se modifient ici.
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
//  Pour une apostrophe dans un texte, utilisez ’ (comme dans les exemples).
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés et le jour J ───────────────────────────────────────
  couple: {
    n1: 'Prénom',                     // prénom de la mariée
    n2: 'Prénom',                     // prénom du marié
    ar: '',                           // prénoms en arabe, ex. 'سارة و علي' (vide = ligne masquée)
    day: '[Jour]',                    // ex. 'Samedi'
    date: '[Date]',                   // ex. '26 décembre 2026'
    time: '[heure]',                  // ex. '20 h 00'
    city: '[Ville]',                  // ex. 'Rabat'
    venue: '[Nom de la salle]',
    address: '[Adresse]',
    rsvpBy: '[date]',                 // date limite de réponse
    // Date et heure exactes, pour le compte à rebours et l'agenda.
    // Format : AAAA-MM-JJTHH:MM:SS+01:00 (+01:00 = heure du Maroc).
    // Laisser vide tant que la date n'est pas fixée.
    dateMariage: ''                   // ex. '2026-12-26T20:00:00+01:00'
  },

  // ── Ouverture ─────────────────────────────────────────────────────
  ouverture: {
    toucher: 'Touchez le sceau',
    defiler: 'Faites défiler pour découvrir'
  },

  // ── Couverture ────────────────────────────────────────────────────
  bismillah: 'بسم الله الرحمن الرحيم',
  leMariageDe: 'Le mariage de',
  leGrandJour: 'Le grand jour',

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

  // ── Programme de la soirée : [heure, moment, petite phrase] ───────
  programme: {
    titre: 'Programme de la soirée',
    etapes: [
      ['[heure]', 'Accueil des invités', 'Thé à la menthe et douceurs.'],
      ['[heure]', 'Entrée des mariés', 'Le cortège tant attendu.'],
      ['[heure]', 'Dîner', 'Un dîner entre éclats de rire et souvenirs.'],
      ['[heure]', 'Pièce montée & danses', 'Place à la fête, jusque tard dans la nuit.']
    ]
  },

  lieuTitre: 'Le lieu',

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
