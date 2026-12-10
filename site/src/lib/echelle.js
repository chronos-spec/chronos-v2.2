// Construit la ligne du temps d'un étage.
// Chaque période (catégorie) est un tronçon À L'ÉCHELLE : dans un tronçon,
// la même distance représente toujours la même durée.
// Entre deux tronçons, un « saut d'échelle » (l'échelle change).
// Le récit biblique n'a pas de date : ses événements sont simplement espacés, sans échelle.

import { ERES } from '../data/eres.js';

export const MESURES = {
  marge: 100,          // espace au début et à la fin d'un tronçon (px)
  tronconMin: 760,     // largeur minimale d'un tronçon (px)
  parEvenement: 230,   // largeur ajoutée par événement (px)
  saut: 120,           // espace entre deux tronçons (px)
  etiquette: 176,      // largeur d'une étiquette d'événement (px)
  rang: 128,           // hauteur d’un rang d’étiquettes (px)
  ecartMin: 48,        // écart minimal entre deux points, pour le doigt (px)
  rangsMax: 2,         // jamais plus de deux étiquettes l’une sous l’autre
  allongementMax: 4,   // une période peut s’allonger jusqu’à 4 fois pour aérer ses étiquettes
  // Périodes repliées (étage Vie) : une colonne étroite à la place du tronçon.
  replie: 180,         // largeur d'une période repliée (px)
  ereRepliee: 232,     // largeur d'une ère repliée (px)
  margeRepliee: 12,    // marge intérieure d'un tronçon replié (px)
  sautReplie: 16,      // espace entre deux tronçons quand l'un des deux est replié (px)
};

// Regroupe les catégories à afficher : une ère repliée devient un seul bloc.
// replis : { periodes: Set d'ids, eres: Set d'ids d'ères } ou null (rien n'est replié).
function blocsAffiches(categories, replis) {
  if (!replis) return categories.map((c) => ({ cat: c, replie: null }));
  const blocs = [];
  categories.forEach((c) => {
    if (c.ere && replis.eres.has(c.ere)) {
      const dernier = blocs[blocs.length - 1];
      if (dernier && dernier.replie === 'ere' && dernier.cat.ere === c.ere) {
        dernier.cat.periodes.push(c);
        dernier.cat.evenements.push(...c.evenements);
        dernier.cat.fin = c.fin;
      } else {
        blocs.push({
          replie: 'ere',
          // Une catégorie « virtuelle » : elle n'a ni page ni fiche.
          cat: { id: `ere-${c.ere}`, nom: ERES[c.ere]?.nom || c.groupe, ere: c.ere, virtuelle: true, periodes: [c], evenements: [...c.evenements], debut: c.debut, fin: c.fin },
        });
      }
    } else {
      blocs.push({ cat: c, replie: replis.periodes.has(c.id) ? 'periode' : null });
    }
  });
  return blocs;
}

// Les thèmes d'un étage, dans l'ordre (une catégorie sans thème appartient au thème « principal »).
// Le « thème » spécial qui réunit tous les thèmes d'un étage sur une seule ligne (menu « Tout »).
export const TOUT = '__tout';

// La catégorie « Tout » : une seule période qui contient les événements de toutes les autres.
// Elle n'a pas de page ni de fiche (virtuelle : true).
export function categorieTout(etage) {
  const vus = new Set();
  const evenements = etage.categories.flatMap((c) => c.evenements).filter((id) => !vus.has(id) && vus.add(id));
  return { id: TOUT, nom: etage.choixTout || 'Tout', virtuelle: true, evenements };
}

export function themesDe(etage) {
  const themes = [];
  etage.categories.forEach((c) => {
    const t = c.theme || 'principal';
    if (!themes.includes(t)) themes.push(t);
  });
  return themes;
}

// options.zoom : agrandit la ligne (2 = deux fois plus d'espace). En dessous de 1, on ne garde
// que les événements principaux (vue d'ensemble).
// options.filtre : ne garder que certains événements (ex. un lieu).
// options.replis : les périodes et les ères repliées (voir blocsAffiches).
export function construireLigne(etage, parId, theme = 'principal', options = {}) {
  const m = MESURES;
  const zoom = options.zoom || 1;
  const garder = (e) => (zoom >= 1 || e.principal) && (!options.filtre || options.filtre(e));
  const espace = m.etiquette + 12; // place d'une étiquette sur un même rang
  let x = 0;
  const categories = theme === TOUT ? [categorieTout(etage)] : etage.categories.filter((c) => (c.theme || 'principal') === theme);
  const blocs = blocsAffiches(categories, options.replis || null);
  const troncons = blocs.map(({ cat, replie }, i) => {
    let saut = 0;
    if (i > 0) {
      saut = replie || blocs[i - 1].replie ? m.sautReplie : m.saut;
      x += saut;
    }
    const evenements = cat.evenements.map((id) => parId[id]).filter(garder);
    // Un tronçon replié : une colonne étroite, à l'échelle, sans étiquettes.
    // Ses points ne servent qu'à dessiner un aperçu (petits points décoratifs).
    if (replie) {
      const largeur = replie === 'ere' ? m.ereRepliee : m.replie;
      const marge = m.margeRepliee;
      const dates = evenements.map((e) => e.ans).filter((a) => a !== null && a !== undefined);
      const debutAns = cat.debut ?? Math.max(...dates);
      const finAns = cat.fin ?? Math.min(...dates);
      const pxParAn = (largeur - 2 * marge) / (debutAns - finAns || 1);
      const apercu = dates.map((a) => x + marge + (debutAns - Math.min(debutAns, Math.max(finAns, a))) * pxParAn);
      const troncon = {
        categorie: cat, x, largeur, debutAns, finAns, pxParAn, sansEchelle: false,
        points: [], rangs: 1, saut, marge, replie, apercu, nbEvenements: evenements.length,
      };
      x += largeur;
      return troncon;
    }
    const dates = evenements.map((e) => e.ans).filter((a) => a !== null && a !== undefined);
    const sansEchelle = dates.length < evenements.length || (dates.length === 0 && cat.debut === undefined);
    let largeur = Math.max(m.tronconMin, evenements.length * m.parEvenement) * zoom;
    let utile = largeur - 2 * m.marge;

    // On allonge la période si ses événements sont trop serrés :
    // un point sur deux doit laisser la place d'une étiquette entière (deux rangs au plus).
    if (!sansEchelle && evenements.length > 2) {
      const debut = cat.debut ?? Math.max(...dates);
      const fin = cat.fin ?? Math.min(...dates);
      const duree = debut - fin || 1;
      const u = dates
        .map((a) => (debut - Math.min(debut, Math.max(fin, a))) / duree)
        .sort((a, b) => a - b);
      let besoin = utile;
      for (let k = 1; k < u.length; k++) {
        const d1 = u[k] - u[k - 1];
        if (d1 > 0) besoin = Math.max(besoin, m.ecartMin / d1);
        if (k >= 2) {
          const d2 = u[k] - u[k - 2];
          if (d2 > 0) besoin = Math.max(besoin, espace / d2);
        }
      }
      utile = Math.min(besoin, utile * m.allongementMax);
      utile = Math.max(utile, (largeur - 2 * m.marge));
      largeur = utile + 2 * m.marge;
    }

    let debutAns = null;
    let finAns = null;
    let pxParAn = null;
    let points;

    if (sansEchelle) {
      points = evenements.map((e, k) => ({
        carte: e,
        x: x + m.marge + (evenements.length === 1 ? utile / 2 : (k * utile) / (evenements.length - 1)),
      }));
    } else {
      // Bornes de la période si on les connaît, sinon celles de ses événements.
      debutAns = cat.debut ?? Math.max(...dates);
      finAns = cat.fin ?? Math.min(...dates);
      const duree = debutAns - finAns || 1;
      pxParAn = utile / duree;
      points = evenements.map((e) => {
        const ans = Math.min(debutAns, Math.max(finAns, e.ans));
        return { carte: e, x: x + m.marge + (debutAns - ans) * pxParAn };
      });
    }

    // S'il reste des points trop serrés, on les décale légèrement vers la droite
    // (l'ordre reste juste) : assez d'écart pour le doigt, et jamais plus de deux rangs d'étiquettes.
    points.sort((a, b) => a.x - b.x);
    for (let k = 1; k < points.length; k++) {
      let min = points[k - 1].x + m.ecartMin;
      if (k >= m.rangsMax) min = Math.max(min, points[k - m.rangsMax].x + espace);
      if (points[k].x < min) points[k].x = min;
    }
    if (points.length) largeur = Math.max(largeur, points[points.length - 1].x - x + m.marge);

    // Les étiquettes trop proches s'empilent sur des rangs différents.
    const nbRangs = rangerPoints(points);

    const troncon = {
      categorie: cat,
      x,
      largeur,
      debutAns,
      finAns,
      pxParAn,
      sansEchelle,
      points,
      rangs: nbRangs,
      saut,
      marge: m.marge,
      replie: null,
    };
    x += largeur;
    return troncon;
  });

  return {
    theme,
    troncons,
    largeur: x,
    rangs: Math.max(1, ...troncons.map((t) => t.rangs)),
  };
}

// Range des points (triés ou non) en rangs d'étiquettes ; renvoie le nombre de rangs.
export function rangerPoints(points) {
  const espace = MESURES.etiquette + 12;
  const finRangs = [];
  points
    .slice()
    .sort((a, b) => a.x - b.x)
    .forEach((p) => {
      let r = finRangs.findIndex((fin) => p.x - fin >= espace);
      if (r === -1) {
        r = finRangs.length;
        finRangs.push(p.x);
      } else {
        finRangs[r] = p.x;
      }
      p.rang = r;
    });
  return finRangs.length;
}

// Où se trouve une date sur la ligne ? (pour le bandeau du vivant)
// Avant le premier tronçon : 0 ; après le dernier : la fin de la ligne.
export function xPourAns(ligne, ans) {
  const m = MESURES;
  const aEchelle = ligne.troncons.filter((t) => !t.sansEchelle);
  if (aEchelle.length === 0) return 0;
  const marge = (t) => t.marge ?? m.marge;
  if (ans >= aEchelle[0].debutAns) return aEchelle[0].x + (ans === aEchelle[0].debutAns ? marge(aEchelle[0]) : 0);
  for (const t of aEchelle) {
    if (ans <= t.debutAns && ans >= t.finAns) return t.x + marge(t) + (t.debutAns - ans) * t.pxParAn;
    if (ans > t.debutAns) return t.x; // dans le saut entre deux tronçons
  }
  return ligne.largeur;
}

// Quelle date se trouve à la position x de la ligne ?
// Renvoie { troncon, ans } ; ans vaut null dans un tronçon sans échelle.
export function lirePosition(ligne, x) {
  const m = MESURES;
  let troncon = ligne.troncons[0];
  for (const t of ligne.troncons) {
    if (x >= t.x - (t.saut ?? m.saut) / 2) troncon = t;
  }
  if (troncon.sansEchelle) return { troncon, ans: null };
  const marge = troncon.marge ?? m.marge;
  const dedans = Math.min(Math.max(x - troncon.x - marge, 0), troncon.largeur - 2 * marge);
  return { troncon, ans: Math.max(troncon.finAns, troncon.debutAns - dedans / troncon.pxParAn) };
}

// Écrit une durée « il y a … » lisible.
export function texteIlYA(ans) {
  if (ans === null || ans === undefined) return 'Récit biblique, sans date';
  const nombre = (n, d = 1) => n.toLocaleString('fr-FR', { maximumFractionDigits: d });
  if (ans >= 1e9) return `il y a ${nombre(ans / 1e9)} milliard${ans >= 2e9 ? 's' : ''} d’années`;
  if (ans >= 1e6) return `il y a ${nombre(ans / 1e6)} million${ans >= 2e6 ? 's' : ''} d’années`;
  if (ans >= 10000) return `il y a ${nombre(Math.round(ans / 1000) * 1000, 0)} ans`;
  const annee = 2026 - Math.round(ans);
  return annee <= 0 ? `vers ${nombre(1 - annee, 0)} av. J.-C.` : `vers ${annee}`;
}
