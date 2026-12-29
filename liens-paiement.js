// Liens de paiement du tunnel Market Profile (57 € → 197 € → 997 €) : LE SEUL endroit à changer.
// Chaque bouton porte data-offre="<slug de la table offres>" et, dans son href, le chemin de secours /paiement/?offre=<slug>.
// Depuis le 30/11 : notre page /paiement/ → session Stripe Checkout de F&S PARTNERS créée par api.basstrading.fr
// → accès élève ouvert automatiquement par le webhook, puis page suivante du tunnel (suite=…).
// bump=… : case « Oui, j'ajoute » sur notre bon de commande (coaching 1 h avec Bass, 97 €). option=… (case sur la page Stripe) marche encore.
// Les liens de paiement Stripe (buy.stripe.com) restent actifs en secours mais n'ouvrent PAS l'accès : ne plus les mettre ici.
// « Trouve ton trading » 2 990 € (contrat de formation, 30 % max) : PAS de bouton sur le site. Lien d acompte de 897 €
// à envoyer après signature du contrat et fin du délai de rétractation : https://buy.stripe.com/7sYeVe6wa0ba8Aq69w5Ne0m
// Solde 2 093 € = 2 versements de 1 046,50 € (produit Stripe F&S prod_VirMUwfk1OviCx). Ancien lien à 747 € désactivé le 20/12/2026.
window.LIENS_PAIEMENT = {
  'market-profile': '/paiement/?offre=market-profile&bump=coaching-1-to-1-avec-bass-97&suite=https://basstrading.fr/commande/sierra-chart/',
  'sierra-chart': '/paiement/?offre=sierra-chart&suite=https://basstrading.fr/commande/market-profile-expert/',
  'market-profile-expert-apres-sierra-800': '/paiement/?offre=market-profile-expert-apres-sierra-800&suite=https://basstrading.fr/commande/bienvenue/', // Sierra déduit, réservé aux acheteurs de Sierra
  'market-profile-expert-sans-les-live-997': '/paiement/?offre=market-profile-expert-sans-les-live-997&suite=https://basstrading.fr/commande/bienvenue/',
};
document.querySelectorAll('a[data-offre]').forEach((a) => {
  const lien = window.LIENS_PAIEMENT[a.dataset.offre];
  if (lien) a.href = lien;
});
