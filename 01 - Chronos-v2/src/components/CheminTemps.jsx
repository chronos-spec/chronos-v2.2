import { useEffect, useMemo, useRef, useState } from 'react';
import { ETAGES, PAR_ID } from '../data/index.js';
import { WIKI_EVENEMENTS } from '../data/wiki.js';
import { TEXTES } from '../data/textes.js';
import { imageDe } from '../lib/images.js';
import { dateCosmique } from '../lib/calendrier.js';
import { lienPeriode } from '../lib/route.js';
import { PERSONNAGES, PETITS_OBJETS } from '../data/personnagesChemin.js';
import { THEMES, themeDe } from '../lib/themesChemin.js';

// « Le chemin du temps » (ordinateur, page d'accueil).
// Louis et sa petite sœur Jeanne (comme Louis Pasteur et Jeanne d'Arc) nous attendent ; « Commencer le voyage » les fait monter dans un
// vaisseau qui avance sur un chemin en perspective quand on fait défiler la page.
// Le paysage prend la couleur de chaque étage, avec une image de l'étage en transparence.
// Quand on s'arrête dans un étage, le chemin se distend pour montrer tous ses grands événements ;
// « Continuer le voyage » reprend la marche. Toucher une étape ouvre sa carte postale.
// Le dessin est un canvas (caché aux lecteurs d'écran) : tout son contenu se retrouve, en HTML,
// dans les six étages juste en dessous, et les boutons d'étage restent utilisables au clavier.

const ESP = 600; // distance entre deux étapes sur le chemin
const LARG = 70; // demi-largeur du chemin
const PX_ETAPE = 0.55; // défilement par étape (part de la hauteur d'écran)
const ATTENTE_ARRET = 700; // ms d'arrêt avant de distendre le chemin
const etapeZ = (i) => 200 + i * ESP;
const cheminX = (z) => Math.sin(z * 0.0016) * 340 + Math.sin(z * 0.0005) * 220;

// Ambiance de chaque étage : ciel (haut, bas) et sol. Les couleurs vives viennent du thème.
const AMBIANCE = {
  univers: { ciel: ['#0F0A24', '#3B2A7A'], sol: '#4A3796' },
  terre: { ciel: ['#2A1208', '#C2552A'], sol: '#8C3B1B' },
  vie: { ciel: ['#0C2A22', '#3E9A6A'], sol: '#2E7A4E' },
  humains: { ciel: ['#2A1E08', '#C9973A'], sol: '#94712A' },
  histoire: { ciel: ['#2A0E10', '#B8463E'], sol: '#8E3530' },
  aujourdhui: { ciel: ['#081A33', '#3C86D0'], sol: '#2A6AB0' },
};

const ENFANTS = `<ellipse cx="70" cy="155" rx="56" ry="5" fill="rgba(0,0,0,.18)"/><g><rect x="34" y="104" width="10" height="44" rx="5" fill="#2F3A56"/><rect x="48" y="104" width="10" height="44" rx="5" fill="#2F3A56"/><rect x="31" y="144" width="15" height="8" rx="4" fill="#3B2A1E"/><rect x="46" y="144" width="15" height="8" rx="4" fill="#3B2A1E"/><path d="M26 64q20-8 40 0l3 44H23z" fill="#E07A3F"/><rect x="18" y="66" width="10" height="36" rx="5" fill="#E07A3F" transform="rotate(10 23 66)"/><path d="M64 68q12 12 20 26" stroke="#E07A3F" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="46" cy="44" r="17" fill="#F2C9A0"/><path d="M29 42q2-20 17-20t17 20q-6-9-17-9t-17 9z" fill="#4A2E1C"/><circle cx="40" cy="46" r="2.2" fill="#2B2420"/><circle cx="52" cy="46" r="2.2" fill="#2B2420"/><path d="M40 53q6 5 12 0" stroke="#2B2420" stroke-width="2" fill="none" stroke-linecap="round"/></g><g><rect x="88" y="122" width="8" height="26" rx="4" fill="#F2C9A0"/><rect x="99" y="122" width="8" height="26" rx="4" fill="#F2C9A0"/><rect x="86" y="144" width="11" height="7" rx="3.5" fill="#B4542D"/><rect x="98" y="144" width="11" height="7" rx="3.5" fill="#B4542D"/><path d="M86 88q11-5 22 0l7 38H79z" fill="#E5645A"/><path d="M107 92q6 8 5 20" stroke="#E5645A" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="84" cy="96" r="4.5" fill="#F2C9A0"/><circle cx="97" cy="74" r="13" fill="#F2C9A0"/><path d="M84 73q1-16 13-16t13 16q-4-7-13-7t-13 7z" fill="#7A4A26"/><circle cx="83" cy="76" r="5" fill="#7A4A26"/><circle cx="111" cy="76" r="5" fill="#7A4A26"/><circle cx="93" cy="76" r="1.8" fill="#2B2420"/><circle cx="101" cy="76" r="1.8" fill="#2B2420"/><path d="M93 81q4 3.5 8 0" stroke="#2B2420" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`;

export const VAISSEAU = `<g class="flamme"><path d="M66 104q14 40 28 0z" fill="#FFB347"/><path d="M72 104q8 24 16 0z" fill="#FFF1C4"/></g><ellipse cx="80" cy="84" rx="74" ry="22" fill="#D9DEE8"/><ellipse cx="80" cy="80" rx="74" ry="18" fill="#F4F6FA"/><circle cx="30" cy="84" r="4" fill="#4FA3F0"/><circle cx="80" cy="92" r="4" fill="#E5645A"/><circle cx="130" cy="84" r="4" fill="#5CC27A"/><path d="M38 76q42-70 84 0z" fill="rgba(190,225,255,.55)" stroke="#fff" stroke-width="3"/><circle cx="66" cy="56" r="11" fill="#4A2E1C"/><path d="M56 60q10 6 20 0" stroke="#3A2214" stroke-width="2" fill="none"/><circle cx="55" cy="58" r="2.6" fill="#F2C9A0"/><circle cx="77" cy="58" r="2.6" fill="#F2C9A0"/><circle cx="94" cy="62" r="9" fill="#7A4A26"/><circle cx="84" cy="62" r="4" fill="#7A4A26"/><circle cx="104" cy="62" r="4" fill="#7A4A26"/><path d="M90 55q4-3 8 0" stroke="#5E3618" stroke-width="1.6" fill="none"/>`;

const mix = (a, b, t) => {
  const p = (s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16));
  const A = p(a); const B = p(b);
  return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(',')})`;
};
const lisse = (t) => t * t * (3 - 2 * t);

function direAnnees(y) {
  const nb = (v, d) => v.toLocaleString('fr-FR', { maximumFractionDigits: d });
  if (y >= 1e9) return `il y a ${nb(y / 1e9, 2)} milliard${y >= 2e9 ? 's' : ''} d’années`;
  if (y >= 1e6) return `il y a ${nb(y / 1e6, 1)} million${y >= 2e6 ? 's' : ''} d’années`;
  if (y >= 10000) return `il y a ${nb(Math.round(y / 100) * 100, 0)} ans`;
  const an = new Date().getFullYear() - Math.round(y);
  return an <= 0 ? `${nb(-an + 1, 0)} av. J.-C.` : y < 1 ? 'aujourd’hui' : `en ${an}`;
}

function resumeDe(carte) {
  if (carte.resume) return carte.resume;
  const texte = carte.texte || TEXTES[carte.id]?.[0];
  if (!texte) return '';
  const fin = texte.search(/[.!?](\s|$)/);
  const phrase = fin > 0 ? texte.slice(0, fin + 1) : texte;
  return phrase.length > 140 ? `${phrase.slice(0, 137).replace(/\s+\S*$/, '')}…` : phrase;
}

// Les étapes du chemin : les grands événements de chaque étage (ou tous, en version longue),
// du plus ancien au plus récent, chacune avec son thème. Servent aussi au chemin du téléphone.
export function etapesDuChemin(longue = false) {
    const liste = [];
    ETAGES.forEach((etage, k) => {
      // Histoire : tout le fil des grandes périodes (Antiquité → 1945), pas seulement les grands événements.
      const cats = etage.id === 'histoire' ? etage.categories.filter((c) => c.theme === 'periodes') : etage.categories;
      const ids = cats.flatMap((c) => c.evenements).filter((id) => (longue || PAR_ID[id]?.principal || etage.id === 'aujourdhui' || etage.id === 'histoire') && PAR_ID[id]?.ans != null);
      // Aujourd'hui n'a pas d'événements « principaux » : on prend ses événements datés.
      let cartes = ids.map((id) => PAR_ID[id]).sort((a, b) => b.ans - a.ans);
      // Aujourd'hui en compte plus de 50 : on en garde 8, bien répartis.
      if (!longue && etage.id === 'aujourdhui' && cartes.length > 8) cartes = cartes.filter((c, j) => j % Math.ceil(cartes.length / 8) === 0);
      cartes.forEach((carte) => liste.push({ carte, k, theme: themeDe(etage.id, carte) }));
    });
    // Un même événement peut être rangé deux fois (thèmes d'Aujourd'hui) : on n'en garde qu'un.
    const vus = new Set();
    return liste.filter((e) => (vus.has(e.carte.id) ? false : vus.add(e.carte.id)));
}

export default function CheminTemps() {
  // « Version longue » : tous les événements de la frise, plus espacés.
  const [longue, setLongue] = useState(false);
  // Les étapes : les grands événements (« principaux ») de chaque étage, du plus ancien au plus récent.
  const etapes = useMemo(() => etapesDuChemin(longue), [longue]);

  const bloc = useRef(null);
  const toile = useRef(null);
  const [parti, setParti] = useState(false);
  const [distendu, setDistendu] = useState(false);
  const [etageDistendu, setEtageDistendu] = useState(null); // l'étage dont on voit tous les événements
  const [frise, setFrise] = useState(false); // vue « frise verticale de côté »
  const [choix, setChoix] = useState(null); // index de l'étape dont la carte postale est ouverte
  const [coteFiche, setCoteFiche] = useState('droite'); // la fiche s'ouvre du côté de l'événement
  const [etageVu, setEtageVu] = useState(0);
  const [image, setImage] = useState(null); // image de la carte postale
  const commande = useRef({ parti: false, continuer: false, choix: null });
  const n = etapes.length;
  const [hEcran, setHEcran] = useState(() => (typeof window !== 'undefined' ? window.innerHeight : 900));
  const pxEtape = Math.max(260, hEcran * PX_ETAPE * (longue ? 1.35 : 1)); // version longue : plus espacée

  useEffect(() => { commande.current.parti = parti; }, [parti]);
  useEffect(() => { commande.current.choix = choix; }, [choix]);

  // Image de la carte postale ouverte
  useEffect(() => {
    if (choix === null) return undefined;
    let actif = true;
    setImage(null);
    imageDe(WIKI_EVENEMENTS[etapes[choix].carte.id], 640).then((r) => actif && setImage(r));
    return () => { actif = false; };
  }, [choix, etapes]);

  // Le dessin et le mouvement
  useEffect(() => {
    const el = bloc.current;
    const cv = toile.current;
    if (!el || !cv || !n) return undefined;
    const ctx = cv.getContext('2d');
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = getComputedStyle(document.documentElement);
    const couleur = (id, v) => {
      const s = document.querySelector(`[data-etage="${id}"]`);
      return (s ? getComputedStyle(s) : css).getPropertyValue(v).trim() || '#888888';
    };
    const vives = ETAGES.map((e) => couleur(e.id, '--etage-fonce'));
    // Une image par étage en arrière-plan (celle de son premier grand événement), en transparence
    // Deux vraies images par étage, en fond, de part et d'autre du chemin (premier et dernier grand événement)
    const fonds = ETAGES.map(() => [null, null]);
    ETAGES.forEach((e, k) => {
      const siens = etapes.filter((x) => x.k === k);
      [siens[0], siens[siens.length - 1]].forEach((x, cote) => {
        if (!x || !WIKI_EVENEMENTS[x.carte.id]) return;
        imageDe(WIKI_EVENEMENTS[x.carte.id], 1280).then((r) => {
          if (!r) return;
          const img = new Image();
          img.onload = () => { fonds[k][cote] = img; };
          img.src = r.src;
        });
      });
    });
    // Les personnages et objets dessinés, placés sur le chemin selon leur date
    const zDeAns = (ans) => {
      for (let i = 0; i < n - 1; i++) {
        const a = etapes[i].carte.ans; const b = etapes[i + 1].carte.ans;
        if (ans <= a && ans >= b) {
          const la = Math.log10(a + 1); const lb = Math.log10(b + 1);
          const t = la === lb ? 0 : (la - Math.log10(ans + 1)) / (la - lb);
          return etapeZ(i + t);
        }
      }
      return ans > etapes[0].carte.ans ? etapeZ(-0.5) : etapeZ(n - 1);
    };
    const figures = [...PERSONNAGES, ...PETITS_OBJETS].map((f) => {
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(f.svg)}`;
      return { ...f, z: zDeAns(f.ans) + 180, img };
    }).sort((a, b) => a.z - b.z); // du plus proche au plus loin (dessinés du loin vers le près)

    let W = 0; let H = 0;
    const taille = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setHEcran(window.innerHeight);
    };
    taille();
    window.addEventListener('resize', taille);
    const ro = new ResizeObserver(taille); // la scène peut changer de taille après le premier rendu
    ro.observe(cv);

    // Les décors de thème, dessinés une fois par taille d'écran (ils ne bougent pas).
    const caches = {}; let tailleCache = '';
    const fondDe = (nom) => {
      const cle = `${W}x${H}`;
      if (cle !== tailleCache) { Object.keys(caches).forEach((k) => delete caches[k]); tailleCache = cle; }
      if (!caches[nom]) {
        const o = document.createElement('canvas'); o.width = Math.max(1, W); o.height = Math.max(1, H);
        THEMES[nom].fond(o.getContext('2d'), W, H); caches[nom] = o;
      }
      return caches[nom];
    };
    let camZ = 0; let camX = 0; let etal = 0; let etalBut = 0; let etageEtale = -1; let dejaVu = -1;
    let dernierDefil = performance.now(); let aBouge = false; let image = 0; let dernierEtage = -1;
    let reperes = [];
    // L'avancement se lit en proportion du bloc parcouru : juste quel que soit le zoom de la page.
    const avancement = () => {
      const r = el.getBoundingClientRect();
      const course = Math.max(1, r.height - window.innerHeight);
      return Math.max(0, Math.min(n - 1, (-r.top / course) * (n - 1)));
    };
    const surDefil = () => {
      dernierDefil = performance.now();
      if (commande.current.parti) aBouge = true;
      if (etalBut === 0 && commande.current.choix !== null) setChoix(null);
    };
    window.addEventListener('scroll', surDefil, { passive: true });
    const surClic = (ev) => {
      if (!commande.current.parti) return;
      // Position du clic dans le repère du dessin (corrige le zoom de la page).
      const r = cv.getBoundingClientRect();
      const ex = (ev.clientX - r.left) * (cv.clientWidth / r.width);
      const ey = (ev.clientY - r.top) * (cv.clientHeight / r.height);
      let meilleur = null; let d = 30; let xm = 0;
      reperes.forEach((p) => {
        // On peut toucher le point OU le nom de l'étape (sa boîte de texte).
        if (ex >= p.x1 && ex <= p.x2 && ey >= p.y1 && ey <= p.y2) { d = -1; meilleur = p.i; xm = p.x; return; }
        const k = Math.hypot(p.x - ex, p.y - ey);
        if (k < d) { d = k; meilleur = p.i; xm = p.x; }
      });
      if (meilleur !== null) { setCoteFiche(xm < cv.clientWidth / 2 ? 'gauche' : 'droite'); setChoix(meilleur); }
    };
    cv.addEventListener('click', surClic);
    const surSurvol = (ev) => {
      const r = cv.getBoundingClientRect();
      const ex = (ev.clientX - r.left) * (cv.clientWidth / r.width); const ey = (ev.clientY - r.top) * (cv.clientHeight / r.height);
      cv.style.cursor = reperes.some((p) => (ex >= p.x1 && ex <= p.x2 && ey >= p.y1 && ey <= p.y2) || Math.hypot(p.x - ex, p.y - ey) < 30) ? 'pointer' : 'default';
    };
    cv.addEventListener('mousemove', surSurvol);
    const bloquer = (b) => document.documentElement.classList.toggle('chemin-arret', b);

    // Les images de fond : une à gauche, une à droite ; elles s'effacent vers le chemin, au centre.
    const decorImage = (k, a, bas) => {
      if (a <= 0) return;
      [0, 1].forEach((cote) => {
        const img = fonds[k][cote];
        if (!img) return;
        // Chaque image couvre sa moitié d'écran, sans bande entre les deux.
        const x0 = cote === 0 ? 0 : W / 2; const w = W / 2;
        ctx.save();
        ctx.globalAlpha = a * 0.3; // images plus transparentes
        ctx.beginPath(); ctx.rect(x0, 0, w, H); ctx.clip();
        const s = Math.max(w / img.width, H / img.height);
        ctx.drawImage(img, x0 + (w - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
        ctx.restore();
      });
    };

    const dessiner = () => {
      const c = commande.current;
      if (c.continuer) { c.continuer = false; etalBut = 0; bloquer(false); dernierDefil = performance.now(); }
      const f = avancement();
      const butZ = etapeZ(f) - 260;
      const ici = etapes[Math.round(Math.max(0, Math.min(n - 1, (camZ + 60) / ESP)))].k;
      const visible = el.getBoundingClientRect().top < window.innerHeight * 0.5 && el.getBoundingClientRect().bottom > window.innerHeight * 0.5;
      if (c.parti && aBouge && visible && etalBut === 0 && ici !== dejaVu && performance.now() - dernierDefil > ATTENTE_ARRET) {
        etalBut = 1; etageEtale = ici; dejaVu = ici; bloquer(true); setDistendu(true); setEtageDistendu(ici);
      }
      if (etalBut === 0 && etal < 0.02) setDistendu(false);
      etal += calme ? etalBut - etal : (etalBut - etal) * 0.08;
      if (etalBut === 0) camZ += calme ? butZ - camZ : (butZ - camZ) * 0.12;
      camX += (cheminX(camZ + 260) - camX) * (calme ? 1 : 0.08);
      const fv = Math.max(0, Math.min(n - 1, (camZ + 60) / ESP));

      // Couleurs du paysage, en fondu entre deux étages
      const i0 = Math.floor(fv); const i1 = Math.min(n - 1, i0 + 1); const t = lisse(fv - i0);
      const A = AMBIANCE[ETAGES[etapes[i0].k].id]; const B = AMBIANCE[ETAGES[etapes[i1].k].id];
      const haut = mix(A.ciel[0], B.ciel[0], t); const bas = mix(A.ciel[1], B.ciel[1], t); const sol = mix(A.sol, B.sol, t);
      const membresNb = etapes.filter((e) => e.k === etageEtale).length;
      const hor = H * (0.36 - 0.08 * etal); const foc = Math.min(W, 900) * 0.9; const camH = 160 + (340 + Math.max(0, (membresNb - 6) * 60)) * etal; // plus l'étage a d'événements, plus on monte
      const proj = (x, z) => { const dz = z - camZ; if (dz < 20) return null; const s = foc / dz; return { x: W / 2 + (x - camX) * s, y: hor + camH * s, s }; };

      // Le décor : celui du thème de l'étape où l'on est, en fondu avec le suivant.
      const th0 = etapes[i0].theme; const th1 = etapes[i1].theme;
      ctx.drawImage(fondDe(th0), 0, 0, W, H);
      if (th1 !== th0 && t > 0) { ctx.globalAlpha = t; ctx.drawImage(fondDe(th1), 0, 0, W, H); ctx.globalAlpha = 1; }

      // Le chemin de terre, avec ses cailloux et ses herbes
      const LOIN = 6000; const PAS = 40;
      const bords = [];
      for (let z = Math.floor((camZ + 20) / PAS) * PAS + LOIN; z >= camZ + 20; z -= PAS) {
        const x = cheminX(z); const a = proj(x - LARG, z); const b = proj(x + LARG, z);
        if (a && b) bords.push([a, b, z]);
      }
      for (let k = 0; k < bords.length - 1; k++) {
        const [a1, b1, z] = bords[k]; const [a2, b2] = bords[k + 1];
        const loin = Math.min(1, (z - camZ) / LOIN);
        // Le chemin change de matière avec les périodes qu'il traverse.
        const m = Math.floor(z / PAS);
        const iz = Math.max(0, Math.min(n - 1, Math.round((z - 200) / ESP)));
        THEMES[etapes[iz].theme].chemin(ctx, a1, b1, a2, b2, loin, m);
      }

      // Les personnages et objets au bord du chemin (ils s'effacent quand le chemin se distend)
      for (let q = figures.length - 1; q >= 0; q--) {
        const f = figures[q];
        const dz = f.z - camZ;
        if (dz < 80 || dz > 4200 || !f.img.complete) continue;
        const p = proj(cheminX(f.z) + f.cote * (LARG + 70 + 45 * f.h), f.z);
        if (!p) continue;
        const h = 95 * f.h * p.s;
        if (h < 6) continue;
        ctx.globalAlpha = (1 - etal) * Math.min(1, (4200 - dz) / 800) * Math.min(1, (dz - 80) / 120);
        ctx.drawImage(f.img, p.x - h / 2, p.y - h, h, h);
        ctx.globalAlpha = 1;
      }

      // Les étapes (en mode distendu : toutes celles de l'étage, réparties sur le chemin)
      reperes = [];
      const membres = etapes.map((e, i) => i).filter((i) => etapes[i].k === etageEtale);
      const etalement = 420; const portee = Math.max(2600, membres.length * etalement);
      if (c.parti) {
        for (let i = n - 1; i >= 0; i--) {
          let z = etapeZ(i); let cote = i % 2 ? 1 : -1; let vis = 1;
          if (etal > 0.01) {
            const j = membres.indexOf(i);
            if (j >= 0) { const zs = camZ + 500 + j * etalement; /* écart régulier */ z += (zs - z) * etal; cote = j % 2 ? 1 : -1; } else vis = 1 - etal;
          }
          const dz = z - camZ; const limite = ESP * 3.2 + portee * etal;
          if (dz < 140 || dz > limite || vis < 0.05) continue;
          const p = proj(cheminX(z) + cote * (LARG + 110), z);
          if (!p) continue;
          const alpha = vis * Math.min(1, (limite - dz) / 500) * Math.min(1, (dz - 140) / 160);
          const carte = etapes[i].carte;
          ctx.globalAlpha = alpha;
          const r = Math.max(5, Math.min(14, 10 * p.s * 4)) * (c.choix === i ? 1.4 : 1);
          const th = THEMES[etapes[i].theme];
          if (th.lueur) { ctx.shadowColor = th.point; ctx.shadowBlur = 16; }
          ctx.fillStyle = th.point; ctx.beginPath(); ctx.arc(p.x, p.y - r, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
          ctx.strokeStyle = th.bord; ctx.lineWidth = Math.max(1.5, r * 0.3); ctx.stroke();
          const fs = Math.max(13, Math.min(22, 120 * p.s + 6 * etal));
          ctx.font = `600 ${fs}px ${th.police}`; ctx.textAlign = cote < 0 ? 'right' : 'left';
          const tw = ctx.measureText(carte.titre).width; let tx = p.x + cote * (r + 8);
          if (cote < 0 && tx - tw < 8) { ctx.textAlign = 'left'; tx = p.x + r + 8; }
          if (cote > 0 && tx + tw > W - 8) { ctx.textAlign = 'right'; tx = p.x - r - 8; }
          // une pastille derrière le nom, pour qu'il reste lisible sur tous les décors
          { const gx = ctx.textAlign === 'right' ? tx - tw : tx; ctx.fillStyle = th.pastille; ctx.beginPath(); ctx.roundRect(gx - 8, p.y - r - fs * 0.75, tw + 16, fs * (etal > 0.5 ? 2.1 : 1.4), fs * 0.5); ctx.fill(); }
          ctx.fillStyle = th.texte;
          ctx.fillText(carte.titre, tx, p.y - r + fs * 0.35);
          if (etal > 0.5) { ctx.font = `500 ${fs * 0.7}px 'JetBrains Mono', monospace`; ctx.globalAlpha = alpha * (etal - 0.5) * 2; ctx.fillText(carte.dateCourte || '', tx, p.y - r + fs * 1.25); }
          ctx.shadowBlur = 0; ctx.globalAlpha = 1;
          { const g = ctx.textAlign === 'right' ? tx - tw : tx; reperes.push({ i, x: p.x, y: p.y - r, x1: Math.min(g, p.x - r) - 6, x2: Math.max(g + tw, p.x + r) + 6, y1: p.y - r - fs, y2: p.y - r + fs * 1.4 }); }
        }
      }

      // Compteur et étage courant
      const ia = Math.round(fv);
      if (etapes[ia].k !== dernierEtage) { dernierEtage = etapes[ia].k; setEtageVu(dernierEtage); }
      const i2 = Math.min(n - 2, Math.floor(fv)); const tt = Math.max(0, Math.min(1, fv - i2));
      const la = Math.log10(etapes[i2].carte.ans + 1); const lb = Math.log10(etapes[i2 + 1].carte.ans + 1);
      const ans = 10 ** (la + (lb - la) * tt) - 1;
      const cpt = el.querySelector('.chemin-t__an'); if (cpt) cpt.textContent = direAnnees(ans);
      const cos = el.querySelector('.chemin-t__cosmique b'); if (cos) cos.textContent = dateCosmique(ans) || '';
      const vs = el.querySelector('.chemin-t__vaisseau'); if (vs) vs.classList.toggle('chemin-t__vaisseau--avance', c.parti && etalBut === 0 && Math.abs(butZ - camZ) > 4);
      image = requestAnimationFrame(dessiner);
    };
    image = requestAnimationFrame(dessiner);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener('resize', taille);
      ro.disconnect();
      window.removeEventListener('scroll', surDefil);
      cv.removeEventListener('click', surClic);
      cv.removeEventListener('mousemove', surSurvol);
      bloquer(false);
    };
  }, [etapes, n]);

  const allerEtage = (k) => {
    const i = etapes.findIndex((e) => e.k === k);
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    commande.current.continuer = true;
    setChoix(null);
    const r = bloc.current.getBoundingClientRect();
    const course = Math.max(1, r.height - window.innerHeight);
    window.scrollBy({ top: r.top + (i / Math.max(1, n - 1)) * course, behavior: calme ? 'auto' : 'smooth' });
  };
  const ouverte = choix !== null ? etapes[choix] : null;
  const etageOuvert = ouverte ? ETAGES[ouverte.k] : null;

  return (
    <section ref={bloc} className="chemin-t" style={{ height: (n - 1) * pxEtape + hEcran }} aria-label="Le chemin du temps">
      <div className="chemin-t__scene" data-etage={ETAGES[etageVu].id}>
        <canvas ref={toile} className={`chemin-t__toile${distendu && frise ? ' chemin-t__toile--tourne' : ''}`} aria-hidden="true" />

        {!parti && (
          <div className="chemin-t__intro">
            <p className="chemin-t__sur">Odyssea Temporis</p>
            <p className="chemin-t__titre">Une odyssée du temps</p>
            <p className="chemin-t__presentation">Voici Louis et sa petite sœur Jeanne. Ils partent voyager dans le temps : venez avec eux !</p>
            <svg className="chemin-t__enfants" viewBox="0 0 140 160" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ENFANTS }} />
            <button type="button" className="chemin-t__go" onClick={() => setParti(true)}>Commencer le voyage</button>
          </div>
        )}

        {parti && (
          <>
            <div className="chemin-t__compteur verre" aria-live="off">
              <p className="chemin-t__etage">Étage {etageVu + 1} · {ETAGES[etageVu].nom}</p>
              <p className="chemin-t__an">il y a 13,8 milliards d’années</p>
              <p className="chemin-t__cosmique">Si l’univers tenait en un an : <b>1er janvier</b></p>
            </div>
            <nav className="chemin-t__etages verre" aria-label="Aller à un étage du chemin">
              {ETAGES.map((e, k) => (
                <button key={e.id} type="button" data-etage={e.id} aria-current={k === etageVu ? 'true' : undefined} onClick={() => allerEtage(k)}>
                  <i aria-hidden="true" />{e.nom}
                </button>
              ))}
              <button type="button" className="chemin-t__longue" aria-pressed={longue} onClick={() => { setChoix(null); setLongue((v) => !v); }}>
                {longue ? 'Version courte' : 'Version longue'}
              </button>
            </nav>
            {distendu && (
              <div className="chemin-t__boutons">
                <button type="button" className="chemin-t__continuer" onClick={() => { commande.current.continuer = true; setDistendu(false); setFrise(false); setChoix(null); }}>
                  Reprendre l’exploration ▸
                </button>
                <button type="button" className="chemin-t__frise-bouton" aria-pressed={frise} onClick={() => setFrise((f) => !f)}>
                  {frise ? 'Revoir le chemin' : 'Voir en frise'}
                </button>
              </div>
            )}
            {distendu && frise && etageDistendu !== null && (
              // Le chemin « se tourne » (voir la classe sur le canvas) et devient une frise horizontale.
              <div className="chemin-t__frise-h" data-etage={ETAGES[etageDistendu].id} role="region" aria-label={`Frise de l’étage ${ETAGES[etageDistendu].nom}`}>
                <h2 className="chemin-t__frise-titre">{ETAGES[etageDistendu].nom}</h2>
                <ol className="chemin-t__frise-ligne">
                  {etapes.map((e, i) => (e.k === etageDistendu ? (
                    <li key={e.carte.id}>
                      <button type="button" aria-pressed={choix === i} onClick={() => setChoix(i)}>
                        <span className="chemin-t__frise-nom">{e.carte.titre}</span>
                        <span className="chemin-t__frise-date">{e.carte.dateCourte}</span>
                      </button>
                    </li>
                  ) : null))}
                </ol>
              </div>
            )}
            {!distendu && <p className="chemin-t__aide">Faites défiler pour voyager · arrêtez-vous pour voir tout un étage · touchez une étape</p>}
          </>
        )}

        <svg className={`chemin-t__vaisseau${parti ? ' chemin-t__vaisseau--vole' : ''}`} viewBox="0 0 160 130" aria-hidden="true" dangerouslySetInnerHTML={{ __html: VAISSEAU }} />

        {ouverte && (
          <section className={`chemin-t__postale chemin-t__postale--${coteFiche}`} data-etage={etageOuvert.id} aria-label={`Étape : ${ouverte.carte.titre}`}>
            <div className="chemin-t__img">
              {image && <img src={image.src} alt="" />}
              <span>{ouverte.carte.dateCourte}</span>
            </div>
            <div className="chemin-t__corps">
              <p className="chemin-t__et">{etageOuvert.nom}</p>
              <h2>{ouverte.carte.titre}</h2>
              <p>{resumeDe(ouverte.carte)}</p>
              <a className="chemin-t__lien" href={lienPeriode(etageOuvert.id, ouverte.carte.categorie)}>Voir la période</a>
              <button type="button" className="chemin-t__fermer" aria-label="Fermer la carte postale" onClick={() => setChoix(null)}>✕</button>
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
