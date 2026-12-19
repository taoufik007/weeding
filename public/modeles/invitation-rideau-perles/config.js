// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION — les textes principaux se modifient ici.
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
//  Pour une apostrophe dans un texte, utilisez ’ (comme dans les exemples).
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés et le jour J ───────────────────────────────────────
  couple: {
    n1: 'Camille',                    // premier prénom
    n2: 'Adrien',                     // second prénom
    dateCaps: '12 juin 2027',         // ex. '3 octobre 2026' (affiché en capitales)
    venue: 'Château des Tilleuls',    // ex. 'Mairie de Vauréal'
    city: 'Provence, France',         // ex. 'Vauréal, France'
    address: 'Chemin des Tilleuls, Provence', // adresse (facultative, utilisée pour Maps et l'agenda)
    hours: '15 h 30 – 23 h 30',       // ex. '15 h 15 – 23 h 00'
    rsvpBy: '1 juin 2027',            // date limite de réponse
    // Date et heure exactes, pour le compte à rebours et l'agenda.
    // Format : AAAA-MM-JJTHH:MM:SS+02:00 (+02:00 = heure d'été de Paris).
    // Laisser vide tant que la date n'est pas fixée.
    dateMariage: '2027-06-12T15:30:00+02:00'
  },

  // ── Ouverture ─────────────────────────────────────────────────────
  ouverture: {
    indice: 'Glissez le doigt dans les perles',
    bouton: 'Ouvrir le rideau'
  },
  nousNousMarions: 'Nous nous marions',

  // ── Programme : [heure, moment, petite phrase] ────────────────────
  programme: [
    ['15 h 30', 'Cérémonie', 'Accueil des invités'],
    ['17 h 00', 'Cocktail', 'Un verre dans les jardins'],
    ['19 h 30', 'Dîner', 'Le banquet dans la grande salle'],
    ['22 h 00', 'Soirée dansante', 'Place à la fête !'],
    ['00 h 30', 'Au revoir', 'Jusqu’au prochain toast']
  ],

  // ── Transport, cadeau, dress code ─────────────────────────────────
  transport: { texte: 'Parking disponible au domaine. Une navette reliera le centre-ville au château.' },
  cadeau: { texte: 'Votre présence est notre plus beau cadeau. Si vous souhaitez nous gâter, toute participation à notre voyage de noces sera reçue avec beaucoup de gratitude.' },
  dressCode: {
    tenue: 'Tenue de cérémonie',
    precisions: 'Tenue élégante, adaptée à une réception dans les jardins.',
    consigne: 'Merci d’éviter le blanc et les talons aiguilles dans le jardin.'
  },

  // ── Formulaire de réponse ─────────────────────────────────────────
  rsvp: {},

  // ── Son ───────────────────────────────────────────────────────────
  //    Boîte à musique jouée par le navigateur à l'ouverture du rideau
  //    (aucun fichier audio) ; les perles tintent quand on les bouscule.
  musique: true,
  volume: 0.4
};
