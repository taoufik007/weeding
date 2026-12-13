// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION — tous les textes se modifient ici.
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés ─────────────────────────────────────────────────────
  prenoms: 'Elisa & Jhon',
  // lettres gravées dans le sceau de cire
  sceau: { lettre1: 'S', lettre2: 'Y' },

  // ── Couverture ────────────────────────────────────────────────────
  accroche: 'Nous nous marions',
  dateAffichee: '18 septembre 2027',
  consigneSceau: 'Touchez le sceau',

  // ── Date et heure exactes du mariage (pour le compte à rebours) ───
  //    format : AAAA-MM-JJTHH:MM:SS+02:00  (+02:00 = heure d'été de Paris)
  dateMariage: '2027-09-18T17:00:00+02:00',

  // ── Compte à rebours ──────────────────────────────────────────────
  compteARebours: {
    titre: 'Compte à rebours',
    jours: 'jours', jour: 'jour', heures: 'heures', minutes: 'minutes', secondes: 'secondes',
    jourJ: 'C’est le grand jour !'
  },

  // ── Détails du lieu ───────────────────────────────────────────────
  details: {
    titre: 'Les détails',
    sousTitre: 'Tout ce qu’il faut savoir',
    lieuTitre: 'Lieu',
    lieu: 'VILLA MONTALCINO',
    horaires: 'De 17 h 00 à 2 h 00',
    boutonCarte: 'Google Maps',
    rechercheCarte: 'Villa Montalcino',          // ce qui est cherché dans Google Maps
    boutonAgenda: 'Calendrier',
    agenda: {                                     // l'événement ajouté à Google Agenda
      titre: 'Mariage d’Elisa & Jhon',
      debut: '2027-09-18T17:00:00+02:00',
      fin: '2027-09-19T02:00:00+02:00',
      lieu: 'Villa Montalcino'
    }
  },

  // ── Gramophone (bouton de la musique) ─────────────────────────────
  gramophone: {
    mettre: 'Touchez le gramophone pour la musique',
    couper: 'Touchez pour couper la musique'
  },

  // ── Déroulé de la journée : [heure, moment] ───────────────────────
  programme: {
    titre: 'Déroulé de la journée',
    etapes: [
      ['17 h 00', 'Accueil des invités'],
      ['[heure]', 'Cérémonie'],
      ['[heure]', 'Cocktail'],
      ['[heure]', 'Dîner'],
      ['[heure]', 'Première danse'],
      ['2 h 00', 'Fin de la soirée']
    ]
  },

  // ── Formulaire de réponse ─────────────────────────────────────────
  rsvp: {
    titre: 'R.S.V.P',
    sousTitre: 'Nous espérons vous voir',
    question: 'Serez-vous présent(e) ? *',
    oui: 'Oui, je serai là',
    non: 'Désolé(e), je ne pourrai pas venir',
    nom: 'Nom complet *', nomExemple: 'Votre nom complet',
    allergies: 'Allergies ou régime alimentaire', allergiesExemple: 'ex. sans gluten, intolérance au lactose…',
    telephone: 'Téléphone *', telephoneExemple: '+33 6 12 34 56 78',
    accompagnants: 'Accompagnants',
    accompagnantsAide: 'Ajoutez les personnes qui vous accompagnent et leurs éventuelles allergies.',
    adulte: 'Adulte', enfant: 'Enfant',
    accompagnantNom: 'Nom', accompagnantAllergies: 'Allergies', retirer: 'Retirer',
    transport: 'J’ai besoin d’un transport jusqu’au lieu',
    hebergement: 'Hôtel / hébergement / quartier', hebergementExemple: 'Où logerez-vous ?',
    message: 'Un mot pour les mariés',
    envoyer: 'Envoyer ma réponse',
    envoiEnCours: 'Envoi…',
    erreurPresence: 'Merci de nous dire si vous serez présent(e).',
    erreurNom: 'Merci d’indiquer votre nom complet.',
    erreurTelephone: 'Merci d’indiquer un numéro de téléphone.',
    erreurEnvoi: 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.',
    merci: 'Merci',
    merciOui: 'Nous avons hâte de célébrer avec vous ({n}).',   // {n} = nombre de personnes
    personne: 'personne', personnes: 'personnes',
    merciNon: 'Vous nous manquerez. Merci d’avoir pris le temps de répondre.',
    modifier: 'Modifier ma réponse',

    // Adresse qui reçoit les réponses (laisser vide = rien n'est envoyé).
    // Ex. un formulaire Formspree : 'https://formspree.io/f/abcdwxyz'
    adresseReponses: ''
  },

  // ── Pied de page ──────────────────────────────────────────────────
  revoir: 'Revoir l’ouverture',

  // ── Musique (valse jouée par le navigateur, aucun fichier audio) ──
  musique: true,
  volume: 0.45,
  boutonSonMettre: 'Mettre la musique',
  boutonSonCouper: 'Couper la musique'
};
