// Offre après achat en un clic (29/12/2026). La carte du paiement qui vient d'être fait est réutilisée, après un clic explicite
// sur un bouton qui dit le montant et la carte. Sans carte réutilisable ou si la banque refuse : bon de commande habituel.
(async () => {
  const API = 'https://api.basstrading.fr/paiement/un-clic', u = new URLSearchParams(location.search);
  let cs = u.get('cs');
  try { if (cs) sessionStorage.setItem('bt_cs', cs); else cs = sessionStorage.getItem('bt_cs'); } catch {}
  if (u.has('cs')) history.replaceState(null, '', location.pathname); // l'identifiant ne reste ni dans l'adresse ni dans l'historique
  if (!cs) return;
  const B = [...document.querySelectorAll('a.btn[data-offre]')]; if (!B.length) return;
  const demande = B[0].dataset.offre, envoyer = (ch, o) => fetch(API + ch, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) });
  let e; try { const r = await envoyer('/etat', { cs, offre: demande }); if (!r.ok) return; e = await r.json(); } catch { return; }
  const liens = window.LIENS_PAIEMENT || {}, normal = liens[e.offre] || B[0].href, suite = new URL(normal, location.href).searchParams.get('suite') || '/commande/bienvenue/';
  const prix = (e.prix_cents / 100).toLocaleString('fr-FR') + ' €', dits = [...document.querySelectorAll('.carte-dit')];
  if (e.deja) { location.replace(suite); return; }
  document.querySelectorAll('[data-prix]').forEach((x) => { x.textContent = prix; });
  if (e.offre !== demande) document.querySelectorAll('.deduit').forEach((x) => { x.hidden = false; });
  B.forEach((b) => { b.href = normal; });
  if (!e.un_clic) return;
  const dire = (t, err) => dits.forEach((d) => { d.hidden = false; d.classList.toggle('err', !!err); d.textContent = t; });
  B.forEach((b) => { b.querySelector('small').textContent = `Payer ${prix} en un clic`; });
  dits.forEach((d) => { d.hidden = false; d.innerHTML = ''; d.append(`${prix} TTC seront débités une seule fois de ta carte ${e.carte}. `); const a = document.createElement('a'); a.href = normal; a.textContent = 'Payer autrement ou en plusieurs fois'; d.append(a); });
  B.forEach((b) => b.addEventListener('click', async (ev) => {
    ev.preventDefault(); if (b.getAttribute('aria-busy') === 'true') return;
    B.forEach((x) => x.setAttribute('aria-busy', 'true')); dire('Paiement en cours, ne ferme pas la page…');
    try {
      const r = await envoyer('', { cs, offre: demande, prix_cents: e.prix_cents }), d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) { window.suivi && window.suivi('achat-un-clic', { offre: e.offre }); location.href = suite; return; }
      if (r.ok && d.repli) { dire('Ta banque demande une vérification. Rien n’a été débité : on t’envoie sur la page de paiement sécurisée…'); setTimeout(() => { location.href = liens[d.repli] || normal; }, 1800); return; }
      throw new Error(typeof d.detail === 'string' ? d.detail : '');
    } catch (x) { dire(x.message && !/fetch|network/i.test(x.message) ? x.message : 'La connexion a coupé. Réessaie : tu ne peux pas être débité deux fois.', true); B.forEach((y) => y.removeAttribute('aria-busy')); }
  }));
})();
