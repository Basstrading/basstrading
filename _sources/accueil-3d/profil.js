// Market Profile d'une séance : une lettre par demi-heure à chaque prix touché.
// POC = le prix qui a le plus de TPO (à égalité, le plus proche du milieu). Zone de valeur = 70 % des TPO autour du POC,
// en ajoutant à chaque pas les deux prix du dessus ou les deux du dessous, selon le côté qui a le plus de TPO.
export function profil(plages) {
  const par = new Map(), tpos = [];
  plages.forEach(([bas, haut], periode) => { for (let prix = bas; prix <= haut; prix++) { const colonne = par.get(prix) ?? 0; tpos.push({ prix, periode, colonne }); par.set(prix, colonne + 1); } });
  const prix = [...par.keys()], bas = Math.min(...prix), haut = Math.max(...prix), n = (p) => par.get(p) ?? 0, milieu = (bas + haut) / 2;
  const poc = prix.sort((a, b) => n(b) - n(a) || Math.abs(a - milieu) - Math.abs(b - milieu))[0];
  let vah = poc, val = poc, somme = n(poc);
  while (somme < tpos.length * 0.7) {
    const dessus = n(vah + 1) + n(vah + 2), dessous = n(val - 1) + n(val - 2);
    if (dessus >= dessous) { somme += dessus; vah = Math.min(haut, vah + 2); } else { somme += dessous; val = Math.max(bas, val - 2); }
  }
  return { tpos, poc, vah, val };
}
