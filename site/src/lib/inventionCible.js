// Petit relais entre une carte (bouton « Voir dans l'arbre ») et l'arbre des espèces humaines.
// La carte demande « montre cette invention dans l'arbre » ; la page Humains le lit en s'ouvrant
// (ou tout de suite si elle est déjà ouverte).
let enAttente = null;

export function demanderInvention(id) {
  enAttente = { id, n: Date.now() };
  window.dispatchEvent(new CustomEvent('chronos-invention', { detail: enAttente }));
}

export function prendreDemandeInvention() {
  const d = enAttente;
  enAttente = null;
  return d;
}
