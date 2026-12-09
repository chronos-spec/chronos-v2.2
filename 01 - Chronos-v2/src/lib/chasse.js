// L'état de la Chasse du temps, gardé dans le navigateur (rien n'est envoyé).
// { pour, de, debut, trouves: ['silex', …], fin }
import { useEffect, useState } from 'react';
import { OBJETS, FINALE } from '../data/chasse.js';

const CLE = 'chronos-chasse';
const EVENEMENT = 'chronos-chasse';

export function lireChasse() {
  try {
    return JSON.parse(localStorage.getItem(CLE) || 'null');
  } catch {
    return null;
  }
}
function ecrire(etat, detail) {
  try {
    if (etat) localStorage.setItem(CLE, JSON.stringify(etat));
    else localStorage.removeItem(CLE);
  } catch { /* stockage indisponible */ }
  window.dispatchEvent(new CustomEvent(EVENEMENT, { detail }));
}

export function commencerChasse(pour = '', de = 'Pierre', apresVisite = false) {
  ecrire({ pour: pour.trim(), de: de.trim() || 'Pierre', debut: Date.now(), trouves: [], fin: null, apresVisite }, { type: 'debut' });
}

// Fin de la visite du site (tutoriel) : si la chasse l'attendait, le carnet s'ouvre sur la première devinette.
export function brancherApresVisite() {
  const fini = () => {
    const etat = lireChasse();
    if (!etat?.apresVisite) return;
    ecrire({ ...etat, apresVisite: false, debut: Date.now() }, { type: 'pret' });
    setTimeout(ouvrirCarnet, 300);
  };
  window.addEventListener('chronos-decouvrir-fini', fini);
  return () => window.removeEventListener('chronos-decouvrir-fini', fini);
}
export function abandonnerChasse() {
  ecrire(null, { type: 'fin' });
}

// L'objet qu'on cherche maintenant (un seul à la fois), ou la finale, ou null (pas de chasse / finie).
export function objetCherche(etat = lireChasse()) {
  if (!etat || etat.fin || etat.apresVisite) return null;
  return OBJETS.find((o) => !etat.trouves.includes(o.id)) || FINALE;
}

export function trouver(id) {
  const etat = lireChasse();
  const cherche = objetCherche(etat);
  if (!cherche || cherche.id !== id) return;
  const suivant = id === FINALE.id
    ? { ...etat, fin: Date.now() }
    : { ...etat, trouves: [...etat.trouves, id] };
  ecrire(suivant, { type: 'trouve', id });
}

// Les chiffres trouvés, à leur place dans le code (« _ » pour ceux qui manquent).
export function chiffres(etat) {
  return OBJETS.map((o) => (etat?.trouves.includes(o.id) ? String(o.chiffre) : null));
}

// Le lien d'invitation (prénom de l'invité, prénom de celui qui invite).
export function lienInvitation(pour, de) {
  // Sur la page d'accueil (« /?invitation… ») : cette adresse marche toujours, quel que soit l'hébergement.
  const p = new URLSearchParams();
  if (pour?.trim()) p.set('pour', pour.trim());
  if (de?.trim()) p.set('de', de.trim());
  const q = p.toString();
  return `${window.location.origin}/?invitation${q ? `&${q}` : ''}`;
}

// Le hook React : l'état à jour, et le dernier événement (pour les annonces).
export function useChasse() {
  const [etat, setEtat] = useState(lireChasse);
  useEffect(() => {
    const maj = () => setEtat(lireChasse());
    window.addEventListener(EVENEMENT, maj);
    window.addEventListener('storage', maj);
    return () => {
      window.removeEventListener(EVENEMENT, maj);
      window.removeEventListener('storage', maj);
    };
  }, []);
  return etat;
}

export function ecouterChasse(fn) {
  window.addEventListener(EVENEMENT, fn);
  return () => window.removeEventListener(EVENEMENT, fn);
}

// Ouvrir le panneau Jeu sur l'onglet de la chasse (depuis l'invitation ou une annonce).
export function ouvrirCarnet() {
  window.dispatchEvent(new CustomEvent('chronos-jeu-ouvrir', { detail: { onglet: 'chasse' } }));
}
