// Liens de paiement du tunnel Market Profile (57 € → 197 € → 997 €) : LE SEUL endroit à changer.
// Chaque bouton porte data-offre="<slug de la table offres>" et, dans son href, le chemin de secours /paiement/?offre=<slug>.
// Depuis le 30/11 : notre page /paiement/ → session Stripe Checkout de F&S PARTNERS créée par api.basstrading.fr
// → accès élève ouvert automatiquement par le webhook, puis page suivante du tunnel (suite=…).
// option=… : case « Ajouter à votre commande » sur la page Stripe (coaching 1 h avec Bass, 97 €).
// Les liens de paiement Stripe (buy.stripe.com) restent actifs en secours mais n'ouvrent PAS l'accès : ne plus les mettre ici.
window.LIENS_PAIEMENT = {
  'market-profile': '/paiement/?offre=market-profile&option=coaching-1-to-1-avec-bass-97&suite=https://basstrading.fr/commande/sierra-chart/',
  'sierra-chart': '/paiement/?offre=sierra-chart&suite=https://basstrading.fr/commande/market-profile-expert/',
  'market-profile-expert-sans-les-live-997': '/paiement/?offre=market-profile-expert-sans-les-live-997&suite=https://basstrading.fr/commande/bienvenue/',
};
document.querySelectorAll('a[data-offre]').forEach((a) => {
  const lien = window.LIENS_PAIEMENT[a.dataset.offre];
  if (lien) a.href = lien;
});
