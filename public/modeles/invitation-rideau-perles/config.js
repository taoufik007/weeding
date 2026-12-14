// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION — les textes principaux se modifient ici.
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
//  Pour une apostrophe dans un texte, utilisez ’ (comme dans les exemples).
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés et le jour J ───────────────────────────────────────
  couple: {
    n1: 'Prénom',                     // premier prénom
    n2: 'Prénom',                     // second prénom
    dateCaps: '[Date]',               // ex. '3 octobre 2026' (affiché en capitales)
    venue: '[Nom du lieu]',           // ex. 'Mairie de Vauréal'
    city: '[Ville]',                  // ex. 'Vauréal, France'
    address: '',                      // adresse (facultative, utilisée pour Maps et l'agenda)
    hours: '[heure] – [heure]',       // ex. '15 h 15 – 23 h 00'
    rsvpBy: '[date]',                 // date limite de réponse
    // Date et heure exactes, pour le compte à rebours et l'agenda.
    // Format : AAAA-MM-JJTHH:MM:SS+02:00 (+02:00 = heure d'été de Paris).
    // Laisser vide tant que la date n'est pas fixée.
    dateMariage: ''                   // ex. '2026-10-03T15:15:00+02:00'
  },

  // ── Ouverture ─────────────────────────────────────────────────────
  ouverture: {
    indice: 'Glissez le doigt dans les perles',
    bouton: 'Ouvrir le rideau'
  },
  nousNousMarions: 'Nous nous marions',

  // ── Programme : [heure, moment, petite phrase] ────────────────────
  programme: [
    ['[heure]', 'Cérémonie', 'Accueil des invités'],
    ['[heure]', 'Cocktail', 'Un verre dans les jardins'],
    ['[heure]', 'Dîner', 'Le banquet dans la grande salle'],
    ['[heure]', 'Soirée dansante', 'Place à la fête !'],
    ['[heure]', 'Au revoir', 'Jusqu’au prochain toast']
  ],

  // ── Transport, cadeau, dress code ─────────────────────────────────
  transport: { texte: '[Infos parking et accès]' },
  cadeau: { texte: 'Votre présence est notre plus beau cadeau. Si vous souhaitez nous gâter, toute participation à notre voyage de noces sera reçue avec beaucoup de gratitude.' },
  dressCode: {
    tenue: '[Tenue souhaitée]',
    precisions: '[Précisions sur la tenue]',
    consigne: '[Une petite consigne, par exemple : merci d’éviter le blanc.]'
  },

  // ── Formulaire de réponse ─────────────────────────────────────────
  rsvp: {
    // Adresse qui reçoit les réponses (laisser vide = rien n'est envoyé).
    // Ex. un formulaire Formspree : 'https://formspree.io/f/abcdwxyz'
    adresseReponses: ''
  },

  // ── Son ───────────────────────────────────────────────────────────
  //    Boîte à musique jouée par le navigateur à l'ouverture du rideau
  //    (aucun fichier audio) ; les perles tintent quand on les bouscule.
  musique: true,
  volume: 0.4
};
