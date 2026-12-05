import { useEffect, useMemo, useRef, useState } from 'react';
import { ETAGES } from '../data/index.js';
import { WIKI_EVENEMENTS } from '../data/wiki.js';
import { TEXTES } from '../data/textes.js';
import { imageDe } from '../lib/images.js';
import { dateCosmique } from '../lib/calendrier.js';
import { THEMES } from '../lib/themesChemin.js';
import { etapesDuChemin, VAISSEAU } from './CheminTemps.jsx';

// Téléphone, page d'accueil : le chemin du temps vu d'en haut.
// Le chemin serpente du haut vers le bas ; la soucoupe de Louis et Jeanne reste au milieu de
// l'écran et le descend quand on fait défiler. Le décor suit les thèmes des périodes (comme sur
// ordinateur). À gauche, l'« ascenseur » des six étages pour sauter vite ; en bas, un bouton
// « Développer l'étage » mène à l'étage en détail (périodes, puis événements en rangées).
// Toucher une étape ouvre sa fiche dans un tiroir. Le dessin est caché aux lecteurs d'écran :
// chaque étape a aussi un vrai bouton (invisible, sauf au clavier).

const PAS = 190; // distance entre deux étapes sur le chemin (px)
const PX_ETAPE = 0.42; // défilement par étape (part de la hauteur d'écran)

function resumeDe(carte) {
  if (carte.resume) return carte.resume;
  const texte = carte.texte || TEXTES[carte.id]?.[0];
  if (!texte) return '';
  const fin = texte.search(/[.!?](\s|$)/);
  const phrase = fin > 0 ? texte.slice(0, fin + 1) : texte;
  return phrase.length > 140 ? `${phrase.slice(0, 137).replace(/\s+\S*$/, '')}…` : phrase;
}

function direAnnees(y) {
  const nb = (v, d) => v.toLocaleString('fr-FR', { maximumFractionDigits: d });
  if (y >= 1e9) return `il y a ${nb(y / 1e9, 2)} milliard${y >= 2e9 ? 's' : ''} d’années`;
  if (y >= 1e6) return `il y a ${nb(y / 1e6, 1)} million${y >= 2e6 ? 's' : ''} d’années`;
  if (y >= 10000) return `il y a ${nb(Math.round(y / 100) * 100, 0)} ans`;
  const an = new Date().getFullYear() - Math.round(y);
  return an <= 0 ? `${nb(-an + 1, 0)} av. J.-C.` : y < 1 ? 'aujourd’hui' : `en ${an}`;
}

export default function CheminMobile({ onDevelopper }) {
  const etapes = useMemo(() => etapesDuChemin(false), []);
  const n = etapes.length;
  const bloc = useRef(null);
  const toile = useRef(null);
  const [hEcran, setHEcran] = useState(() => (typeof window !== 'undefined' ? window.innerHeight : 800));
  const [courante, setCourante] = useState(0);
  const [choix, setChoix] = useState(null);
  const [image, setImage] = useState(null);
  const pxEtape = Math.max(220, hEcran * PX_ETAPE);
  const choixRef = useRef(null);
  choixRef.current = choix;

  useEffect(() => {
    if (choix === null) return undefined;
    let actif = true;
    setImage(null);
    imageDe(WIKI_EVENEMENTS[etapes[choix].carte.id], 640).then((r) => actif && setImage(r));
    return () => { actif = false; };
  }, [choix, etapes]);

  useEffect(() => {
    const el = bloc.current; const cv = toile.current;
    if (!el || !cv || !n) return undefined;
    const ctx = cv.getContext('2d');
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0; let H = 0;
    const caches = {}; let cle = '';
    const fondDe = (nom) => {
      if (cle !== `${W}x${H}`) { Object.keys(caches).forEach((k) => delete caches[k]); cle = `${W}x${H}`; }
      if (!caches[nom]) { const o = document.createElement('canvas'); o.width = Math.max(1, W); o.height = Math.max(1, H); THEMES[nom].fond(o.getContext('2d'), W, H); caches[nom] = o; }
      return caches[nom];
    };
    const taille = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setHEcran(window.innerHeight);
    };
    taille();
    const ro = new ResizeObserver(taille); ro.observe(cv);
    const xDe = (y) => W / 2 + Math.sin(y * 0.006) * W * 0.22;
    let camY = 0; let reperes = []; let image = 0; let derniere = -1;

    const dessiner = () => {
      const r = el.getBoundingClientRect();
      const course = Math.max(1, r.height - window.innerHeight);
      const f = Math.max(0, Math.min(n - 1, (-r.top / course) * (n - 1)));
      const but = f * PAS;
      camY += calme ? but - camY : (but - camY) * 0.18;
      const fv = camY / PAS; const i0 = Math.floor(fv); const i1 = Math.min(n - 1, i0 + 1); const t = fv - i0;
      // décor du thème, en fondu entre deux périodes
      ctx.drawImage(fondDe(etapes[i0].theme), 0, 0, W, H);
      if (etapes[i1].theme !== etapes[i0].theme && t > 0) { ctx.globalAlpha = t; ctx.drawImage(fondDe(etapes[i1].theme), 0, 0, W, H); ctx.globalAlpha = 1; }
      // le chemin, vu d'en haut (la soucoupe est à 55 % de la hauteur)
      const yS = H * 0.55; const larg = 30;
      for (let y = -40; y < H + 40; y += 12) {
        const wy = camY + (y - yS); const wy2 = wy + 12;
        const c1 = xDe(wy); const c2 = xDe(wy2);
        const iz = Math.max(0, Math.min(n - 1, Math.round(wy / PAS)));
        THEMES[etapes[iz].theme].chemin(ctx, { x: c1 - larg, y, s: 0.12 }, { x: c1 + larg, y, s: 0.12 }, { x: c2 - larg, y: y + 12 }, { x: c2 + larg, y: y + 12 }, 0, Math.floor(wy / 12));
      }
      // les étapes
      reperes = [];
      for (let i = Math.max(0, i0 - 4); i < Math.min(n, i0 + 6); i++) {
        const y = yS + i * PAS - camY; if (y < -30 || y > H + 30) continue;
        const cote = i % 2 ? 1 : -1; const x = xDe(i * PAS) + cote * (larg + 18);
        const th = THEMES[etapes[i].theme]; const r0 = choixRef.current === i ? 11 : 8;
        ctx.fillStyle = th.point; ctx.beginPath(); ctx.arc(x, y, r0, 0, 7); ctx.fill(); ctx.strokeStyle = th.bord; ctx.lineWidth = 3; ctx.stroke();
        ctx.font = `600 15px ${th.police}`; const titre = etapes[i].carte.titre; const tw = Math.min(ctx.measureText(titre).width, W * 0.46);
        let tx = cote < 0 ? x - r0 - 8 - tw : x + r0 + 8; tx = Math.max(84, Math.min(W - tw - 10, tx));
        ctx.fillStyle = th.pastille; ctx.beginPath(); ctx.roundRect(tx - 6, y - 13, tw + 12, 26, 10); ctx.fill();
        ctx.fillStyle = th.texte; ctx.textAlign = 'left'; ctx.fillText(titre, tx, y + 5, tw);
        reperes.push({ i, x1: Math.min(x - r0, tx) - 8, x2: Math.max(x + r0, tx + tw) + 8, y1: y - 22, y2: y + 22 });
      }
      const ia = Math.round(fv);
      if (ia !== derniere) { derniere = ia; setCourante(ia); }
      const a = etapes[Math.min(n - 2, i0)].carte.ans; const b = etapes[Math.min(n - 1, i0 + 1)].carte.ans;
      const ans = 10 ** (Math.log10(a + 1) + (Math.log10(b + 1) - Math.log10(a + 1)) * Math.max(0, Math.min(1, t))) - 1;
      const cpt = el.querySelector('.chemin-m__an'); if (cpt) cpt.textContent = direAnnees(ans);
      const cos = el.querySelector('.chemin-m__cosmique b'); if (cos) cos.textContent = dateCosmique(ans) || '';
      image = requestAnimationFrame(dessiner);
    };
    image = requestAnimationFrame(dessiner);
    const surToucher = (ev) => {
      const r = cv.getBoundingClientRect();
      const ex = (ev.clientX - r.left) * (cv.clientWidth / r.width); const ey = (ev.clientY - r.top) * (cv.clientHeight / r.height);
      const p = reperes.find((q) => ex >= q.x1 && ex <= q.x2 && ey >= q.y1 && ey <= q.y2);
      if (p) setChoix(p.i);
    };
    cv.addEventListener('click', surToucher);
    const fermer = () => { if (choixRef.current !== null) setChoix(null); };
    window.addEventListener('scroll', fermer, { passive: true });
    return () => { cancelAnimationFrame(image); ro.disconnect(); cv.removeEventListener('click', surToucher); window.removeEventListener('scroll', fermer); };
  }, [etapes, n]);

  const allerEtape = (i) => {
    const r = bloc.current.getBoundingClientRect();
    const course = Math.max(1, r.height - window.innerHeight);
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: r.top + (i / Math.max(1, n - 1)) * course, behavior: calme ? 'auto' : 'smooth' });
  };
  const etageVu = etapes[courante]?.k ?? 0;
  const ouverte = choix !== null ? etapes[choix] : null;

  return (
    <section ref={bloc} className="chemin-m" style={{ height: (n - 1) * pxEtape + hEcran }} aria-label="Le chemin du temps">
      <div className="chemin-m__scene" data-etage={ETAGES[etageVu].id}>
        <canvas ref={toile} className="chemin-m__toile" aria-hidden="true" />
        <div className="chemin-m__compteur">
          <p className="chemin-m__etage">Étage {etageVu + 1} · {ETAGES[etageVu].nom}</p>
          <p className="chemin-m__an">il y a 13,8 milliards d’années</p>
          <p className="chemin-m__cosmique">Si l’univers tenait en un an : <b>1er janvier</b></p>
        </div>
        {/* L'ascenseur : sauter d'un étage à l'autre */}
        <nav className="chemin-m__ascenseur" aria-label="Aller à un étage">
          {ETAGES.map((e, k) => (
            <button key={e.id} type="button" data-etage={e.id} aria-current={k === etageVu ? 'true' : undefined}
              onClick={() => allerEtape(etapes.findIndex((x) => x.k === k))}>
              {e.nom}
            </button>
          ))}
        </nav>
        <svg className="chemin-m__vaisseau" viewBox="0 0 160 130" aria-hidden="true" dangerouslySetInnerHTML={{ __html: VAISSEAU }} />
        <button type="button" className="chemin-m__developper" onClick={() => onDevelopper(ETAGES[etageVu].id)}>
          Développer l’étage {ETAGES[etageVu].nom} ↓
        </button>
        <ol className="chemin-m__acces">
          {etapes.map((e, i) => (
            <li key={e.carte.id}><button type="button" onClick={() => setChoix(i)}>{e.carte.titre}, {e.carte.dateCourte}</button></li>
          ))}
        </ol>
        {ouverte && (
          <section className="chemin-m__fiche" data-etage={ETAGES[ouverte.k].id} aria-label={`Étape : ${ouverte.carte.titre}`}>
            <button type="button" className="chemin-m__fermer" aria-label="Fermer la fiche" onClick={() => setChoix(null)}>✕</button>
            {image && <img src={image.src} alt="" className="chemin-m__img" />}
            <p className="chemin-m__fiche-et">{ETAGES[ouverte.k].nom}</p>
            <h2>{ouverte.carte.titre}</h2>
            <p className="chemin-m__fiche-date">{ouverte.carte.dateCourte}</p>
            <p>{resumeDe(ouverte.carte)}</p>
          </section>
        )}
      </div>
    </section>
  );
}
