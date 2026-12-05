import { useEffect, useMemo, useRef, useState } from 'react';
import { ETAGES } from '../data/index.js';
import { WIKI_EVENEMENTS } from '../data/wiki.js';
import { TEXTES } from '../data/textes.js';
import { imageDe } from '../lib/images.js';
import { dateCosmique } from '../lib/calendrier.js';
import { THEMES } from '../lib/themesChemin.js';
import { etapesDuChemin, VAISSEAU } from './CheminTemps.jsx';

// Téléphone, page d'accueil : « l'ascenseur du temps ».
// À gauche, la frise des six étages ; la soucoupe de Louis et Jeanne sert de curseur :
// on fait défiler la page, ou on fait glisser la soucoupe pour voyager vite.
// Au centre, l'événement du moment en grande carte (image, date, résumé), et les deux
// précédents en dessous. Le décor suit le thème de la période. « Développer l'étage »
// descend à l'étage en détail (ses périodes, puis ses événements en rangées).

const PX_ETAPE = 0.32; // défilement par étape (part de la hauteur d'écran)

function resumeDe(carte) {
  if (carte.resume) return carte.resume;
  const texte = carte.texte || TEXTES[carte.id]?.[0];
  if (!texte) return '';
  const fin = texte.search(/[.!?](\s|$)/);
  const phrase = fin > 0 ? texte.slice(0, fin + 1) : texte;
  return phrase.length > 150 ? `${phrase.slice(0, 147).replace(/\s+\S*$/, '')}…` : phrase;
}

function direAnnees(y) {
  const nb = (v, d) => v.toLocaleString('fr-FR', { maximumFractionDigits: d });
  if (y >= 1e9) return `il y a ${nb(y / 1e9, 2)} milliard${y >= 2e9 ? 's' : ''} d’années`;
  if (y >= 1e6) return `il y a ${nb(y / 1e6, 1)} million${y >= 2e6 ? 's' : ''} d’années`;
  if (y >= 10000) return `il y a ${nb(Math.round(y / 100) * 100, 0)} ans`;
  const an = new Date().getFullYear() - Math.round(y);
  return an <= 0 ? `${nb(-an + 1, 0)} av. J.-C.` : y < 1 ? 'aujourd’hui' : `en ${an}`;
}

export default function AscenseurMobile({ onDevelopper }) {
  const etapes = useMemo(() => etapesDuChemin(false), []);
  const n = etapes.length;
  const bloc = useRef(null);
  const fond = useRef(null);
  const rail = useRef(null);
  const [hEcran, setHEcran] = useState(() => (typeof window !== 'undefined' ? window.innerHeight : 800));
  const [i, setI] = useState(0);
  const [frac, setFrac] = useState(0);
  const [image, setImage] = useState(null);
  const pxEtape = Math.max(180, hEcran * PX_ETAPE);
  const courante = etapes[i];
  const k = courante.k;

  // Position dans le voyage (0 → 1) à partir du défilement
  useEffect(() => {
    let image_ = 0;
    const lire = () => {
      image_ = 0;
      const el = bloc.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const f = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight)));
      setFrac(f);
      setI(Math.round(f * (n - 1)));
    };
    const demander = () => { if (!image_) image_ = requestAnimationFrame(lire); };
    const taille = () => { setHEcran(window.innerHeight); demander(); };
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', taille);
    lire();
    return () => { window.removeEventListener('scroll', demander); window.removeEventListener('resize', taille); cancelAnimationFrame(image_); };
  }, [n]);

  // Le décor du thème de la période (dessiné sur un canvas, comme le chemin)
  useEffect(() => {
    const cv = fond.current; if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth; const H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    THEMES[courante.theme].fond(ctx, W, H);
  }, [courante.theme, hEcran]);

  // Image de l'événement
  useEffect(() => {
    let actif = true;
    setImage(null);
    imageDe(WIKI_EVENEMENTS[courante.carte.id], 640).then((r) => actif && setImage(r));
    return () => { actif = false; };
  }, [courante.carte.id]);

  // Aller à une position (0 → 1) du voyage
  const allerA = (f, doux = true) => {
    const r = bloc.current.getBoundingClientRect();
    const course = Math.max(1, r.height - window.innerHeight);
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: r.top + f * course, behavior: doux && !calme ? 'smooth' : 'auto' });
  };
  // Faire glisser la soucoupe le long de la frise
  const glisser = (ev) => {
    const r = rail.current.getBoundingClientRect();
    allerA(Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)), false);
  };
  const debut = (k2) => etapes.findIndex((e) => e.k === k2) / Math.max(1, n - 1);
  const avant = [etapes[i - 1], etapes[i - 2]].filter(Boolean);
  const ans = courante.carte.ans;

  return (
    <section ref={bloc} className="asc-m" style={{ height: (n - 1) * pxEtape + hEcran }} aria-label="L’ascenseur du temps">
      <div className="asc-m__scene" data-etage={ETAGES[k].id}>
        <canvas ref={fond} className="asc-m__fond" aria-hidden="true" />

        <nav className="asc-m__frise" aria-label="Les six étages">
          <div
            ref={rail}
            className="asc-m__rail"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); glisser(e); }}
            onPointerMove={(e) => { if (e.buttons) glisser(e); }}
          >
            <svg className="asc-m__soucoupe" style={{ top: `${frac * 100}%` }} viewBox="0 0 160 130" aria-hidden="true" dangerouslySetInnerHTML={{ __html: VAISSEAU }} />
          </div>
          {ETAGES.map((e, k2) => (
            <button key={e.id} type="button" data-etage={e.id} aria-current={k2 === k ? 'true' : undefined}
              style={{ top: `${debut(k2) * 100}%` }} onClick={() => allerA(debut(k2))}>
              {e.nom}
            </button>
          ))}
        </nav>

        <div className="asc-m__contenu">
          <div className="asc-m__compteur">
            <p className="asc-m__etage">Étage {k + 1} · {ETAGES[k].nom}</p>
            <p className="asc-m__an">{direAnnees(ans)}</p>
            <p className="asc-m__cosmique">Si l’univers tenait en un an : <b>{dateCosmique(ans) || ''}</b></p>
          </div>

          <article className="asc-m__carte" aria-live="polite">
            <div className="asc-m__img">{image && <img src={image.src} alt="" />}</div>
            <div className="asc-m__corps">
              <h2>{courante.carte.titre}</h2>
              <p className="asc-m__date">{courante.carte.dateCourte}</p>
              <p>{resumeDe(courante.carte)}</p>
            </div>
          </article>

          {avant.length > 0 && (
            <div className="asc-m__avant">
              <p>Juste avant</p>
              {avant.map((e) => (
                <button key={e.carte.id} type="button" onClick={() => allerA(etapes.indexOf(e) / Math.max(1, n - 1))}>
                  <span>{e.carte.titre}</span><span className="asc-m__date">{e.carte.dateCourte}</span>
                </button>
              ))}
            </div>
          )}

          <button type="button" className="asc-m__developper" onClick={() => onDevelopper(ETAGES[k].id)}>
            Développer l’étage {ETAGES[k].nom} ↓
          </button>
        </div>
      </div>
    </section>
  );
}
