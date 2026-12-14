// ═════════════════════════════════════════════════════════════════════
//  RÉGLAGES DE L'INVITATION — tous les textes se modifient ici.
//  Changez ce qui est entre guillemets, enregistrez, puis rechargez la page.
//  (Gardez les guillemets, les virgules et les crochets.)
//  Pour une apostrophe dans un texte, utilisez ’ (comme dans les exemples).
// ═════════════════════════════════════════════════════════════════════
window.INVITATION = {

  // ── Les mariés ─────────────────────────────────────────────────────
  prenom1: 'Sarah',
  prenom2: 'Yanis',
  // lettres gravées dans le sceau de l'enveloppe
  initiale1: 'S',
  initiale2: 'Y',

  // ── Enveloppe ─────────────────────────────────────────────────────
  consigneSceau: 'Touchez le sceau',

  // ── Couverture ────────────────────────────────────────────────────
  benediction: ['Avec la bénédiction', 'de leurs familles'],   // deux lignes
  dateCourte: '26.06.2027',
  lieu: 'Domaine de Kerlann',
  ville: 'Carnac · Morbihan',

  // ── Date et heure exactes du mariage (pour le compte à rebours) ───
  //    format : AAAA-MM-JJTHH:MM:SS+02:00  (+02:00 = heure d'été de Paris)
  dateMariage: '2027-06-26T15:30:00+02:00',

  // ── Introduction ──────────────────────────────────────────────────
  intro: 'Sarah & Yanis ont le bonheur de vous convier à leur mariage et de commencer ce nouveau chapitre entourés de celles et ceux qu’ils aiment.',

  // ── Compte à rebours ──────────────────────────────────────────────
  compteARebours: {
    titre: 'Compte à rebours',
    jours: 'jours', jour: 'jour', heures: 'heures', minutes: 'minutes', secondes: 'secondes',
    jourJ: 'C’est le grand jour !'
  },

  // ── Le lieu ───────────────────────────────────────────────────────
  lieuSection: {
    titre: 'Le lieu',
    description: '[Quelques mots sur le lieu et conseils d’arrivée.]',
    rechercheCarte: 'Domaine de Kerlann Carnac',   // ce qui est cherché dans Google Maps
    boutonItineraire: 'Itinéraire',
    boutonAgenda: 'Agenda',
    agenda: {                                      // l'événement ajouté à Google Agenda
      titre: 'Mariage de Sarah & Yanis',
      debut: '2027-06-26T15:30:00+02:00',
      fin: '2027-06-27T03:00:00+02:00',
      lieu: 'Domaine de Kerlann, Carnac'
    }
  },

  // ── La journée : [heure, moment, petite phrase] ───────────────────
  //    (5 étapes, une petite illustration pour chacune, dans l'ordre)
  journee: {
    titre: 'La journée',
    sousTitre: ['Une journée à célébrer,', 'du premier bonjour à la dernière danse.'],
    etapes: [
      ['[heure]', 'Accueil', 'Arrivée des invités et premiers sourires.'],
      ['15 h 30', 'Cérémonie', 'Le moment de nous dire oui.'],
      ['[heure]', 'Cocktail', 'Un verre pour trinquer ensemble.'],
      ['[heure]', 'Dîner', 'Un dîner joyeux, entre toasts et éclats de rire.'],
      ['[heure]', 'Soirée dansante', 'Place à la fête, jusque tard dans la nuit.']
    ]
  },

  // ── Le cadeau ─────────────────────────────────────────────────────
  cadeau: {
    titre: 'Le cadeau',
    phrase: 'Votre présence est notre plus beau cadeau.',
    texte: 'Si vous souhaitez nous gâter, vous pouvez le faire en espèces ou par virement.',
    iban: 'IBAN [votre IBAN]'
  },

  // ── Formulaire de réponse ─────────────────────────────────────────
  rsvp: {
    titre: 'RSVP',
    texte: 'Rien ne nous rendrait plus heureux que de célébrer ce jour entourés de ceux que nous aimons. Merci de nous répondre avant le [date].',
    nom: 'Votre nom', nomExemple: 'Nom et prénom',
    presence: 'Serez-vous présent(e) ?', oui: 'Avec joie', non: 'À regret',
    accompagne: 'Serez-vous accompagné(e) ?', accompagneOui: 'Oui, avec plaisir', accompagneNon: 'Je viens seul(e)',
    enfants: 'Enfants', aucunEnfant: 'Aucun enfant', unEnfant: '1 enfant', nEnfants: '{n} enfants',
    regime: 'Régime alimentaire', regimeExemple: 'Allergies ou régime particulier',
    invite: 'Invité', enfant: 'Enfant',
    message: 'Un mot pour les mariés',
    envoyer: 'Envoyer ma réponse', envoiEnCours: 'Envoi…',
    erreurNom: 'Merci d’indiquer votre nom.',
    erreurPresence: 'Merci de nous dire si vous serez présent(e).',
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
  dateLongue: '26 juin 2027',
  revoir: 'Revoir l’ouverture',

  // ── Musique (valse jouée par le navigateur, aucun fichier audio) ──
  musique: true,
  volume: 0.45,
  boutonSonMettre: 'Mettre la musique',
  boutonSonCouper: 'Couper la musique'
};
