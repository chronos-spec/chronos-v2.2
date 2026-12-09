// Le fond d'écran choisi par le visiteur (mémorisé dans son navigateur).
//   etage   : l'ambiance de chaque étage (par défaut)
//   etoiles : la nuit étoilée partout
//   uni     : une couleur unie (toujours sombre, pour garder les textes clairs bien lisibles)
//   periode : une image de la période (ou de l'étage) qu'on regarde, sous un voile sombre
import { imageDe } from './images.js';
import { imageCarte } from '../data/wiki.js';
import { surChangementDePage } from './route.js';

const CLE = 'chronos-fond';
export const COULEURS_UNIES = [
  { id: 'nuit', nom: 'Nuit', valeur: '#0B0B1A' },
  { id: 'ardoise', nom: 'Ardoise', valeur: '#1E2430' },
  { id: 'ocean', nom: 'Océan', valeur: '#0A2238' },
  { id: 'foret', nom: 'Forêt', valeur: '#0E2A1E' },
  { id: 'prune', nom: 'Prune', valeur: '#2A1430' },
  { id: 'brique', nom: 'Brique', valeur: '#2E120C' },
];

// Image de l'étage, quand on n'est pas sur une page de période.
const IMAGE_ETAGE = {
  univers: 'Galaxie',
  terre: 'Formation et évolution du Système solaire',
  vie: 'Jurassique',
  humains: 'Grotte Chauvet',
  histoire: 'Pyramides de Gizeh',
  aujourdhui: 'The Blue Marble',
};

export function lireFond() {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) || 'null');
    if (v && v.mode) return v;
  } catch { /* rien */ }
  return { mode: 'etage', couleur: 'nuit' };
}

// Le titre Wikipédia de l'image à montrer, d'après l'adresse (/vie/jurassique) ou l'étage à l'écran.
const IMAGE_ESPACE = 'Piliers de la Création';
function titreImage() {
  if (document.body.dataset.fond === 'espace') return IMAGE_ESPACE;
  const [etage, periode] = window.location.pathname.split('/').filter(Boolean);
  if (periode && imageCarte(`periode-${periode}`)) return imageCarte(`periode-${periode}`);
  const id = IMAGE_ETAGE[etage] ? etage : document.body.dataset.etage;
  return IMAGE_ETAGE[id] || IMAGE_ETAGE.univers;
}

let titreMontre = null;
function majImage() {
  const corps = document.body;
  if (corps.dataset.fond !== 'periode' && corps.dataset.fond !== 'espace') return;
  const titre = titreImage();
  if (titre === titreMontre) return;
  titreMontre = titre;
  imageDe(titre, 1280).then((r) => {
    if (titreMontre !== titre) return;
    if (r) corps.style.setProperty('--fond-photo', `url("${r.src}")`);
    else corps.style.removeProperty('--fond-photo');
  });
}

export function appliquerFond(fond) {
  const corps = document.body;
  corps.dataset.fond = fond.mode;
  const c = COULEURS_UNIES.find((x) => x.id === fond.couleur) || COULEURS_UNIES[0];
  corps.style.setProperty('--fond-uni', c.valeur);
  titreMontre = null;
  majImage();
}

export function enregistrerFond(fond) {
  try { localStorage.setItem(CLE, JSON.stringify(fond)); } catch { /* rien */ }
  appliquerFond(fond);
}

// Au démarrage : appliquer le choix, puis suivre les changements de page et d'étage à l'écran.
export function brancherFond() {
  appliquerFond(lireFond());
  surChangementDePage(() => setTimeout(majImage, 0));
  new MutationObserver(majImage).observe(document.body, { attributes: true, attributeFilter: ['data-etage'] });
}
