// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION « RIDEAU DE VELOURS »
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
//  Pour une apostrophe dans un texte, utilisez ’ (comme dans les exemples).
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés et le jour J ───────────────────────────────────────
  couple: {
    n1: 'Camille',                    // premier prénom
    n2: 'Adrien',                     // second prénom
    day: '12',                        // médaillon 1, ex. '10'
    month: 'Juin',                    // médaillon 2, ex. 'Sept'
    year: '2027',                     // médaillon 3, ex. '2027'
    dateLong: '12 juin 2027',         // ex. '10 septembre 2027'
    venue: 'Château des Tilleuls',    // ex. 'Château de …'
    address: 'Chemin des Tilleuls',   // ex. '12 rue des Roses'
    city: 'Provence, France',         // ex. 'Bordeaux, France'
    rsvpBy: '1 juin 2027',            // date limite de réponse
    // Date et heure exactes, pour le compte à rebours et l'agenda.
    // Format : AAAA-MM-JJTHH:MM:SS+02:00 (+02:00 = heure d'été de Paris, +01:00 en hiver).
    // Laisser vide tant que la date n'est pas fixée.
    dateMariage: '2027-06-12T15:30:00+02:00'
  },

  // ── Menu : [titre, plat, détail] ──────────────────────────────────
  menu: [
    ['Apéritif', 'Tartelettes aux légumes', 'Crème de chèvre et herbes fraîches'],
    ['Entrée', 'Foie gras aux fruits', 'Pain brioché et chutney maison'],
    ['Plat', 'Pièce de bœuf', 'Purée truffée et légumes de saison'],
    ['Dessert', 'Pièce montée', 'Vanille, fruits rouges et chocolat']
  ],
  vins: 'Champagne brut · Bordeaux rouge · Rosé de Provence',

  // ── Dress code ────────────────────────────────────────────────────
  dressCode: {
    tenue: 'Tenue de soirée',
    consigne: 'Merci d’éviter le blanc'
  },

  // ── Cadeaux : coordonnées bancaires ───────────────────────────────
  cadeau: {
    titulaire: '',                    // vide = les deux prénoms
    iban: 'FR76 3000 6000 0112 3456 7890 189'
  },

  // ── Transport (navette) ───────────────────────────────────────────
  transport: {
    depart: '[Lieu de départ]',
    heureDepart: '15 h 30',
    heureRetour: '00 h 30'
  },

  // ── Réponses du formulaire ────────────────────────────────────────
  rsvp: {
  },

  // ── Musique (boîte à musique jouée par le navigateur) ─────────────
  musique: true,
  volume: 0.4
};
