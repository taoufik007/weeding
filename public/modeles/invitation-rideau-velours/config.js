// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION « RIDEAU DE VELOURS »
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
//  Pour une apostrophe dans un texte, utilisez ’ (comme dans les exemples).
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés et le jour J ───────────────────────────────────────
  couple: {
    n1: 'Prénom',                     // premier prénom
    n2: 'Prénom',                     // second prénom
    day: 'JJ',                        // médaillon 1, ex. '10'
    month: 'Mois',                    // médaillon 2, ex. 'Sept'
    year: 'AAAA',                     // médaillon 3, ex. '2027'
    dateLong: '[Date]',               // ex. '10 septembre 2027'
    venue: '[Nom du lieu]',           // ex. 'Château de …'
    address: '[Adresse]',             // ex. '12 rue des Roses'
    city: '[Ville]',                  // ex. 'Bordeaux, France'
    rsvpBy: '[date]',                 // date limite de réponse
    // Date et heure exactes, pour le compte à rebours et l'agenda.
    // Format : AAAA-MM-JJTHH:MM:SS+02:00 (+02:00 = heure d'été de Paris, +01:00 en hiver).
    // Laisser vide tant que la date n'est pas fixée.
    dateMariage: ''                   // ex. '2027-09-10T16:00:00+02:00'
  },

  // ── Menu : [titre, plat, détail] ──────────────────────────────────
  menu: [
    ['Apéritif', '[Amuse-bouche]', '[Petits fours, détails]'],
    ['Entrée', '[Entrée]', '[accompagnement]'],
    ['Plat', '[Plat principal]', '[accompagnement]'],
    ['Dessert', '[Pièce montée ou gâteau]', '[détails]']
  ],
  vins: '[Les vins]',

  // ── Dress code ────────────────────────────────────────────────────
  dressCode: {
    tenue: 'Tenue de soirée',
    consigne: 'Merci d’éviter le blanc'
  },

  // ── Cadeaux : coordonnées bancaires ───────────────────────────────
  cadeau: {
    titulaire: '',                    // vide = les deux prénoms
    iban: '[IBAN]'                    // ex. 'FR76 0000 0000 0000 0000 0000 000'
  },

  // ── Transport (navette) ───────────────────────────────────────────
  transport: {
    depart: '[Lieu de départ]',
    heureDepart: '[heure]',
    heureRetour: '[heure]'
  },

  // ── Réponses du formulaire ────────────────────────────────────────
  // Sans adresse, le formulaire affiche le remerciement mais n'envoie rien.
  // Voir LISEZ-MOI.txt (Formspree).
  rsvp: {
    adresseReponses: ''               // ex. 'https://formspree.io/f/xxxxxxx'
  },

  // ── Musique (boîte à musique jouée par le navigateur) ─────────────
  musique: true,
  volume: 0.4
};
