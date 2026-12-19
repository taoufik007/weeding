// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION — tous les textes se modifient ici.
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
//  Pour une apostrophe dans un texte, utilisez ’ (comme dans les exemples).
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés et le jour J ───────────────────────────────────────
  couple: {
    n1: 'Sarah',                      // prénom de la mariée
    n2: 'Yanis',                      // prénom du marié
    ar: 'سارة ويانيس',                 // prénoms en arabe
    day: 'Samedi',                    // ex. 'Samedi'
    date: '26 juin 2027',             // ex. '26 décembre 2026'
    time: '17 h 30',                  // ex. '20 h 00'
    city: 'Carnac, France',           // ex. 'Rabat'
    venue: 'Domaine de Kerlann',
    address: 'Carnac, Morbihan',
    rsvpBy: '1 juin 2027',                 // date limite de réponse
    // Date et heure exactes, pour le compte à rebours et l'agenda.
    // Format : AAAA-MM-JJTHH:MM:SS+01:00 (+01:00 = heure du Maroc).
    // Laisser vide tant que la date n'est pas fixée.
    dateMariage: '2027-06-26T17:30:00+02:00'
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
      ['17 h 30', 'Accueil des invités', 'Thé à la menthe et douceurs.'],
      ['18 h 30', 'Entrée des mariés', 'Le cortège tant attendu.'],
      ['20 h 30', 'Dîner', 'Un dîner entre éclats de rire et souvenirs.'],
      ['23 h 00', 'Pièce montée & danses', 'Place à la fête, jusque tard dans la nuit.']
    ]
  },

  lieuTitre: 'Le lieu',

  // ── Tenue et infos pratiques ──────────────────────────────────────
  infos: {
    tenueTitre: 'Tenue',
    tenue: 'Tenue élégante',
    bonASavoirTitre: 'Bon à savoir',
    bonASavoir: 'Parking sur place · Hébergements à Carnac · Navette depuis le centre-ville'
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
