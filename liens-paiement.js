// Liens de paiement du tunnel Market Profile (57 € → 197 € → 997 €) : LE SEUL endroit à changer.
// Chaque bouton porte data-offre="<slug de la table offres>" et, dans son href, le chemin de secours /paiement/?offre=<slug>.
// Aujourd'hui : liens Stripe de F&S PARTNERS (l'accès élève s'ouvre encore à la main après paiement).
// Plus tard (branche paiement-fs-2111 en ligne) : remplacer chaque lien par
//   '/paiement/?offre=<slug>&suite=https://basstrading.fr/commande/<étape suivante>/'  → accès ouvert automatiquement.
// Le 57 € inclut, sur la page de paiement Stripe, l'option « séance de coaching perso avec Bass » (1 h) à 97 € (réglée chez Stripe).
window.LIENS_PAIEMENT = {
  'market-profile': 'https://buy.stripe.com/aFa9AU7Ae1feg2SapM5Ne0c',                          // 57 € (+ option coaching 97 €)
  'sierra-chart': 'https://buy.stripe.com/cNidRa6wa3nm3g6btQ5Ne0d',                            // 197 €, offre unique après le 57 €
  'market-profile-expert-sans-les-live-997': 'https://buy.stripe.com/7sYbJ25s6aPOg2S69w5Ne0e', // 997 €, Klarna sur la page Stripe
};
document.querySelectorAll('a[data-offre]').forEach((a) => {
  const lien = window.LIENS_PAIEMENT[a.dataset.offre];
  if (lien) a.href = lien;
});
