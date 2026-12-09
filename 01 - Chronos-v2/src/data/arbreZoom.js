// L'ARBRE ZOOMABLE (façon OneZoom) : la structure et la mise en place, calculées une seule fois.
// Une seule source de données : phylogenie.js (groupes) + construireFeuilles (espèces de l'arbre du vivant,
// du bestiaire et des espèces humaines). Le canvas ET la liste accessible lisent ce même arbre.
//
// Mise en place : un arbre dessiné façon OneZoom (déc. 2026), après les cercles imbriqués (nov. 2026).

import { BESTIAIRE } from './bestiaire.js';
import { WIKI_ANIMAUX } from './wiki.js';
import { GROUPES, GROUPE_PAR_ID, ENFANTS, construireFeuilles, chemin } from './phylogenie.js';

const FEUILLES = construireFeuilles(BESTIAIRE, WIKI_ANIMAUX);

// ---- 1. L'arbre : des nœuds { id, nom, type: 'groupe' | 'espece', parent, enfants[] } ----
const NOEUDS = {};
GROUPES.forEach((g) => {
  NOEUDS[g.id] = { ...g, type: 'groupe', enfants: [] };
});
FEUILLES.forEach((f) => {
  NOEUDS[`f:${f.id}`] = { ...f, idFeuille: f.id, id: `f:${f.id}`, type: 'espece', parent: f.groupe, enfants: [] };
});
// Les enfants : d'abord les sous-groupes (dans l'ordre de phylogenie.js), puis les espèces.
GROUPES.forEach((g) => {
  (ENFANTS[g.id] || []).forEach((e) => NOEUDS[g.id].enfants.push(NOEUDS[e]));
});
FEUILLES.forEach((f) => NOEUDS[f.groupe].enfants.push(NOEUDS[`f:${f.id}`]));

export const RACINE = NOEUDS.vivant;
export const NOEUD_PAR_ID = NOEUDS;
export const noeudDeFeuille = (idFeuille) => NOEUDS[`f:${idFeuille}`];

// Nombre d'espèces sous chaque nœud (sert à la taille des branches).
function compter(n) {
  n.nbEspeces = n.type === 'espece' ? 1 : n.enfants.reduce((s, e) => s + compter(e), 0);
  return n.nbEspeces;
}
compter(RACINE);

// Profondeur et parent (objet) pour remonter facilement.
function relier(n, parent, profondeur) {
  n.parentNoeud = parent;
  n.profondeur = profondeur;
  n.enfants.forEach((e) => relier(e, n, profondeur + 1));
}
relier(RACINE, null, 0);

// ---- 2. La mise en place : un arbre dessiné, façon OneZoom (décembre 2026) ----
// Chaque groupe est une branche qui se divise ; chaque espèce est une feuille ronde au bout d'un rameau.
// L'arbre est « fractal » : zoomer sur une branche fait apparaître un petit arbre complet.
// Méthode (de bas en haut) : chaque sous-arbre a une « couronne » (un cercle qui contient toutes ses
// feuilles). On dispose les couronnes des enfants en éventail au bout de la branche, sans qu'elles se
// chevauchent ; si l'éventail est trop serré, on allonge les rameaux. Puis (de haut en bas) on place
// tout dans le monde, le tronc en bas, l'arbre qui pousse vers le haut.
// Repère local : la branche part de (0, 0) et monte vers +y. Le monde (canvas) a y vers le bas.

export const RAYON_FEUILLE = 10;
const EVENTAIL = (140 * Math.PI) / 180; // ouverture maximale d'une fourche
const ECART_MAX = (22 * Math.PI) / 180; // écart maximal entre deux rameaux voisins

// Le plus petit cercle qui contient un ensemble de points (algorithme incrémental, ordre fixe).
function cercleMinimal(pts) {
  const deux = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: Math.hypot(a.x - b.x, a.y - b.y) / 2 });
  const trois = (a, b, c) => {
    const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
    if (Math.abs(d) < 1e-9) return null;
    const a2 = a.x * a.x + a.y * a.y;
    const b2 = b.x * b.x + b.y * b.y;
    const c2 = c.x * c.x + c.y * c.y;
    const x = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
    const y = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
    return { x, y, r: Math.hypot(a.x - x, a.y - y) };
  };
  const dedans = (c, p) => Math.hypot(p.x - c.x, p.y - c.y) <= c.r + 1e-7;
  let c = { x: pts[0].x, y: pts[0].y, r: 0 };
  for (let i = 1; i < pts.length; i++) {
    if (dedans(c, pts[i])) continue;
    c = { x: pts[i].x, y: pts[i].y, r: 0 };
    for (let j = 0; j < i; j++) {
      if (dedans(c, pts[j])) continue;
      c = deux(pts[i], pts[j]);
      for (let k = 0; k < j; k++) {
        if (dedans(c, pts[k])) continue;
        c = trois(pts[i], pts[j], pts[k]) || c;
      }
    }
  }
  return c;
}
const rot2 = (p, rot) => ({ x: p.x * Math.cos(rot) + p.y * Math.sin(rot), y: -p.x * Math.sin(rot) + p.y * Math.cos(rot) });

// Couronne d'un nœud dans SON repère : centre (cx, cy) par rapport à sa base, rayon q.
function mesurer(n) {
  const L = RAYON_FEUILLE;
  if (n.type === 'espece') {
    n.T = 2.2 * L;
    n.couronne = { cx: 0, cy: n.T + L * 0.9, q: L * 1.08 };
    n.pts = [{ x: 0, y: n.T + L * 0.9 }]; // centres des feuilles, dans le repère du nœud
    return;
  }
  n.enfants.forEach(mesurer);
  const kids = [...n.enfants];
  // Les plus grosses branches au milieu, les petites sur les côtés : une silhouette d'arbre.
  kids.sort((a, b) => b.nbEspeces - a.nbEspeces);
  const ordre = [];
  kids.forEach((k, i) => (i % 2 ? ordre.unshift(k) : ordre.push(k)));

  const largeur = (k, e) => {
    const { cx, cy, q } = k.couronne;
    const d = Math.hypot(cx, cy + e);
    return 2 * Math.asin(Math.min(1, q / Math.max(d, q + 1e-6)));
  };
  const total = (e) => ordre.reduce((t, k) => t + largeur(k, e), 0);
  // Allonger les rameaux (e) jusqu'à ce que l'éventail tienne dans EVENTAIL.
  let e = 0;
  if (ordre.length > 1 && total(0) > EVENTAIL) {
    let lo = 0;
    let hi = 10 * L;
    while (total(hi) > EVENTAIL) hi *= 2;
    for (let k = 0; k < 40; k++) {
      const m = (lo + hi) / 2;
      if (total(m) > EVENTAIL) lo = m;
      else hi = m;
    }
    e = hi;
  }
  ordre.forEach((k) => {
    k.T += e;
    k.couronne = { ...k.couronne, cy: k.couronne.cy + e };
    k.pts = k.pts.map((p) => ({ x: p.x, y: p.y + e }));
  });

  // Les angles : les couronnes côte à côte, l'éventail centré sur la verticale.
  const W = total(0); // (e déjà appliqué)
  const ecart = ordre.length > 1 ? Math.min(ECART_MAX, Math.max(0, (EVENTAIL - W) / (ordre.length - 1)) * 0.6) : 0;
  let a = -(W + ecart * (ordre.length - 1)) / 2;
  const centres = [];
  ordre.forEach((k) => {
    const w = largeur(k, 0);
    const angle = a + w / 2;
    const { cx, cy, q } = k.couronne;
    k.rot = angle - Math.atan2(cx, cy); // rotation du repère de l'enfant, par rapport au parent
    const d = Math.hypot(cx, cy);
    centres.push({ x: d * Math.sin(angle), y: d * Math.cos(angle), q });
    a += w + ecart;
  });

  // Couronne du groupe, par rapport au bout de sa branche : le plus petit cercle autour de ses feuilles.
  const pts = ordre.flatMap((k) => k.pts.map((p) => rot2(p, k.rot)));
  const c = cercleMinimal(pts);
  const q = c.r + L * 1.08;
  const ox = c.x;
  const oy = c.y;
  // Le tronc : assez long pour que la couronne ne retombe pas sur la base de la branche.
  n.T = Math.max(L * (1.2 + 0.6 * Math.sqrt(n.nbEspeces)), q * 1.02 - oy + L * 0.3);
  n.couronne = { cx: ox, cy: n.T + oy, q };
  n.pts = pts.map((p) => ({ x: p.x, y: p.y + n.T }));
  n.ordre = ordre;
}
mesurer(RACINE);

// Vecteur local (x à droite, y en haut) → monde (y vers le bas), pour un repère tourné de « rot ».
const tourner = (x, y, rot) => ({ x: x * Math.cos(rot) + y * Math.sin(rot), y: -(-x * Math.sin(rot) + y * Math.cos(rot)) });

function placer(n, bx, by, rot, rotParent) {
  const dir = tourner(0, 1, rot);
  n.bx = bx;
  n.by = by;
  n.tx = bx + dir.x * n.T;
  n.ty = by + dir.y * n.T;
  n.dirParent = tourner(0, 1, rotParent); // pour une courbe douce à la jonction
  n.epaisseur = Math.max(1.2, 1.6 * Math.sqrt(n.nbEspeces));
  const c = tourner(n.couronne.cx, n.couronne.cy, rot);
  n.x = bx + c.x;
  n.y = by + c.y;
  n.r = n.couronne.q;
  if (n.type === 'espece') {
    n.r = RAYON_FEUILLE;
  }
  n.boite = { x1: n.x - n.couronne.q, x2: n.x + n.couronne.q, y1: n.y - n.couronne.q, y2: n.y + n.couronne.q };
  (n.ordre || []).forEach((k) => placer(k, n.tx, n.ty, rot + k.rot, rot));
}
placer(RACINE, 0, 0, 0, 0);
// Les boîtes (pour cadrer la caméra) : au plus juste autour des feuilles, et de la fourche du groupe.
function boites(n) {
  if (n.type === 'espece') {
    n.boite = { x1: n.x - n.r, x2: n.x + n.r, y1: n.y - n.r, y2: n.y + n.r };
    return n.boite;
  }
  const bs = n.enfants.map(boites);
  n.boite = {
    x1: Math.min(n.tx, ...bs.map((b) => b.x1)), x2: Math.max(n.tx, ...bs.map((b) => b.x2)),
    y1: Math.min(n.ty, ...bs.map((b) => b.y1)), y2: Math.max(n.ty, ...bs.map((b) => b.y2)),
  };
  return n.boite;
}
boites(RACINE);
RACINE.boite = { ...RACINE.boite, y2: Math.max(RACINE.boite.y2, 0) };

// L'ordre « en profondeur » (pour la liste accessible et la recherche).
export const TOUS = [];
(function parcourir(n) {
  TOUS.push(n);
  n.enfants.forEach(parcourir);
})(RACINE);

export const cheminNoeud = (n) => {
  const ch = [];
  for (let x = n; x; x = x.parentNoeud) ch.unshift(x);
  return ch;
};

export { GROUPE_PAR_ID, chemin };
