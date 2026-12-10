import { useEffect, useState } from 'react';

// Les pages du site, dans l'adresse (sans « # », pour que Google lise chaque page) :
//   /                 → l'intro animée, puis le choix Explorer / Apprendre
//   /explorer         → le chemin du temps et les six étages à la suite
//   /apprendre        → visites guidées, mode classe, récit…
//   /vie              → la page de l'étage Vie
//   /vie/jurassique   → la page de la période « Jurassique »
//   /methodes         → « Comment on le sait ? » : les méthodes de datation expliquées
// Les ancres de l'accueil (/#vie, /#titre-accueil) restent des ancres.
// Les anciennes adresses en « #/vie » (liens déjà partagés) sont converties à l'ouverture.

const EVENEMENT = 'odyssea-route'; // diffusé à chaque changement de page fait par le site

// Ancienne adresse « #/vie/jurassique » → « /vie/jurassique » (sans recharger la page).
export function convertirAncienneAdresse() {
  if (typeof window === 'undefined') return;
  const { hash } = window.location;
  if (hash.startsWith('#/')) {
    window.history.replaceState(null, '', hash.slice(1) || '/');
  }
  // La page « vue d'ensemble » d'un étage (/ensemble/vie) a été supprimée : on va à la page de l'étage.
  const ancienne = window.location.pathname.match(/^\/ensemble\/([^/]+)\/?$/);
  if (ancienne) window.history.replaceState(null, '', `/${ancienne[1]}`);
}

export function lireRoute(loc = window.location) {
  const morceaux = loc.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const [etage, periode] = morceaux;
  // « / » : l'intro animée, puis le choix Explorer / Apprendre.
  // (« /#vie » : ancien lien vers un étage de la frise → on l'affiche directement.)
  if (!etage) return loc.hash.length > 1 ? { page: 'accueil', ancre: loc.hash.slice(1) } : { page: 'intro' };
  // « /explorer » : le chemin du temps et les six étages à la suite.
  if (etage === 'explorer' && !periode) return { page: 'accueil', ancre: loc.hash.slice(1) || null };
  // Ancienne page « vue d'ensemble » d'un étage (supprimée) : la page de l'étage.
  if (etage === 'ensemble' && periode) return { page: 'etage', etage: periode };
  if (periode) return { page: 'periode', etage, periode };
  return { page: 'etage', etage };
}

export function useRoute() {
  const [route, setRoute] = useState(() => lireRoute());
  useEffect(() => {
    const changer = () => setRoute(lireRoute());
    window.addEventListener('popstate', changer); // touches Retour / Avancer
    window.addEventListener('hashchange', changer); // ancres de l'accueil
    window.addEventListener(EVENEMENT, changer); // liens du site
    return () => {
      window.removeEventListener('popstate', changer);
      window.removeEventListener('hashchange', changer);
      window.removeEventListener(EVENEMENT, changer);
    };
  }, []);
  return route;
}

// Écouter les changements de page (ex. : fermer le menu du téléphone).
export function surChangementDePage(fn) {
  window.addEventListener('popstate', fn);
  window.addEventListener('hashchange', fn);
  window.addEventListener(EVENEMENT, fn);
  return () => {
    window.removeEventListener('popstate', fn);
    window.removeEventListener('hashchange', fn);
    window.removeEventListener(EVENEMENT, fn);
  };
}

export const lienEtage = (idEtage) => `/${idEtage}`;
export const lienPeriode = (idEtage, idPeriode) => `/${idEtage}/${idPeriode}`;

// Le chemin de la page actuelle (pour marquer le lien de la page en cours).
export const cheminActuel = () => window.location.pathname;

// Aller à une page du site sans recharger (accepte aussi les anciens liens « #/… »).
export function allerVers(lien) {
  let adresse = lien.startsWith('#/') ? lien.slice(1) : lien;
  if (!adresse.startsWith('/')) adresse = `/${adresse}`;
  const avant = window.location.pathname;
  const url = new URL(adresse, window.location.origin);
  // Simple ancre sur la même page : le navigateur s'en charge.
  if (url.pathname === avant && url.hash) {
    window.location.hash = url.hash;
    return;
  }
  window.history.pushState(null, '', url.pathname + url.search + url.hash);
  if (!url.hash) window.scrollTo(0, 0);
  window.dispatchEvent(new Event(EVENEMENT));
}

// Les liens <a href="/vie"> du site changent de page sans recharger.
// (Un seul écouteur pour tout le site ; les liens externes, les fichiers et les clics
// avec Ctrl / Cmd / clic du milieu gardent leur comportement normal.)
export function intercepterLiens() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // un fichier (vidéo, pdf…)
    // Ancre sur la même page (#legal-editeur, /#vie depuis l'accueil) : comportement normal.
    if (url.pathname === window.location.pathname && url.hash) return;
    e.preventDefault();
    allerVers(url.pathname + url.search + url.hash);
  });
}
