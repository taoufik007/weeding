// ─────────────────────────────────────────────────────────────────────
// Réglages de l'invitation — modifiez ces valeurs, puis enregistrez.
// ─────────────────────────────────────────────────────────────────────
window.INVITATION = {
  // Date et heure du mariage (heure de Paris), pour le compte à rebours
  mariage: '2027-06-26T15:30:00+02:00',

  // Date limite de réponse, affichée sur la couverture et dans le formulaire
  dateReponse: '[DATE RSVP]',

  // Adresse qui reçoit les réponses du formulaire (laisser vide = aucune
  // réponse n'est envoyée). Exemples : un formulaire Formspree
  // ('https://formspree.io/f/xxxxxxx') ou un script Google Apps Script
  // relié à une feuille Google Sheets. Voir LISEZ-MOI.txt.
  adresseReponses: '',

  // Couleur dorée des filets, du « & », des éclats et des étoiles
  or: '#b8955a',

  // Nombre de pétales qui tombent en continu (0 = aucun)
  petales: 24,

  // Musique d'ambiance (canon de Pachelbel en boîte à musique)
  musique: true,
  volume: 0.5
};
