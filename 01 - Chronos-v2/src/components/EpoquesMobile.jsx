import { useEffect, useMemo, useRef, useState } from 'react';
import { ETAGES } from '../data/index.js';
import { WIKI_EVENEMENTS } from '../data/wiki.js';
import { TEXTES } from '../data/textes.js';
import { imageDe } from '../lib/images.js';
import { dateCosmique } from '../lib/calendrier.js';
import { THEMES } from '../lib/themesChemin.js';
import { etapesDuChemin } from './CheminTemps.jsx';

// Téléphone, page d'accueil : « une époque par écran » (version E).
// Chaque étage remplit l'écran avec le décor de son thème et son nom en grand.
// On glisse vers la gauche pour parcourir ses événements en cartes (avec image),
// et vers le haut pour passer à l'époque suivante. Des repères à droite montrent où l'on est.
// « Développer l'étage » descend à l'étage en détail (périodes, puis événements en rangées).

function resumeDe(carte) {
  const texte = carte.resume || carte.texte || TEXTES[carte.id]?.[0];
  if (!texte) return '';
  const fin = texte.search(/[.!?](\s|$)/);
  const phrase = fin > 0 ? texte.slice(0, fin + 1) : texte;
  return phrase.length > 120 ? `${phrase.slice(0, 117).replace(/\s+\S*$/, '')}…` : phrase;
}

// Une carte d'événement : l'image ne se charge que quand la carte approche de l'écran.
function Carte({ carte }) {
  const ref = useRef(null);
  const [image, setImage] = useState(null);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    let actif = true;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      imageDe(WIKI_EVENEMENTS[carte.id], 480).then((r) => actif && setImage(r));
    }, { rootMargin: '300px' });
    obs.observe(el);
    return () => { actif = false; obs.disconnect(); };
  }, [carte.id]);
  return (
    <li ref={ref} className="epo-m__carte">
      <div className="epo-m__img">{image && <img src={image.src} alt="" loading="lazy" />}</div>
      <div className="epo-m__corps">
        <h3>{carte.titre}</h3>
        <p className="epo-m__date">{carte.dateCourte}</p>
        <p>{resumeDe(carte)}</p>
      </div>
    </li>
  );
}

// Le décor du thème, dessiné une fois sur un canvas à la taille de l'écran.
function Decor({ theme }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return undefined;
    const dessiner = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = cv.clientWidth; const H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      THEMES[theme].fond(ctx, W, H);
    };
    dessiner();
    window.addEventListener('resize', dessiner);
    return () => window.removeEventListener('resize', dessiner);
  }, [theme]);
  return <canvas ref={ref} className="epo-m__fond" aria-hidden="true" />;
}

function direAnnees(y) {
  const nb = (v) => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  if (y >= 1e9) return `${nb(y / 1e9)} milliard${y >= 2e9 ? 's' : ''} d’années`;
  if (y >= 1e6) return `${nb(y / 1e6)} million${y >= 2e6 ? 's' : ''} d’années`;
  if (y >= 10000) return `${Math.round(y).toLocaleString('fr-FR')} ans`;
  const an = new Date().getFullYear() - Math.round(y);
  return an <= 0 ? `${(-an + 1).toLocaleString('fr-FR')} av. J.-C.` : `${an}`;
}

export default function EpoquesMobile({ onDevelopper }) {
  // Les événements, rangés par étage
  const groupes = useMemo(() => {
    const parEtage = ETAGES.map(() => []);
    etapesDuChemin(false).forEach((e) => parEtage[e.k].push(e));
    return parEtage;
  }, []);
  const sections = useRef([]);
  const [vue, setVue] = useState(0);

  // Quel étage est à l'écran ? + aimantation douce d'un écran à l'autre pendant ce bloc
  useEffect(() => {
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => { if (e.isIntersecting) setVue(Number(e.target.dataset.k)); });
    }, { threshold: 0.55 });
    sections.current.forEach((s) => s && obs.observe(s));
    const html = document.documentElement;
    html.classList.add('epo-m-aimant');
    return () => { obs.disconnect(); html.classList.remove('epo-m-aimant'); };
  }, []);

  const aller = (k) => {
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sections.current[k]?.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="epo-m">
      <nav className="epo-m__reperes" aria-label="Aller à un étage">
        {ETAGES.map((e, k) => (
          <button key={e.id} type="button" aria-label={e.nom} aria-current={k === vue ? 'true' : undefined} onClick={() => aller(k)}>
            <span aria-hidden="true" />
          </button>
        ))}
      </nav>

      {ETAGES.map((etage, k) => {
        const liste = groupes[k];
        if (!liste.length) return null;
        const debut = liste[0].carte.ans; const fin = liste[liste.length - 1].carte.ans;
        const suivant = ETAGES[k + 1];
        return (
          <section
            key={etage.id}
            ref={(el) => { sections.current[k] = el; }}
            data-k={k}
            data-etage={etage.id}
            className="epo-m__ecran"
            aria-labelledby={`epo-${etage.id}`}
          >
            <Decor theme={liste[0].theme} />
            <header className="epo-m__tete">
              <p className="epo-m__num">Étage {k + 1} sur {ETAGES.length}</p>
              <h2 id={`epo-${etage.id}`}>{etage.nom}</h2>
              <p className="epo-m__periode">de {direAnnees(debut)} à {fin < 1 ? 'aujourd’hui' : direAnnees(fin)}</p>
              <p className="epo-m__cosmique">Si l’univers tenait en un an : <b>{dateCosmique(debut) || ''}</b></p>
            </header>

            <ul className="epo-m__cartes" aria-label={`Les grands moments : ${etage.nom}`} tabIndex={0}>
              {liste.map((e) => <Carte key={e.carte.id} carte={e.carte} />)}
            </ul>
            <p className="epo-m__aide" aria-hidden="true">← glissez pour voir les {liste.length} événements</p>

            <div className="epo-m__bas">
              <button type="button" className="epo-m__developper" onClick={() => onDevelopper(etage.id)}>
                Développer l’étage {etage.nom}
              </button>
              {suivant && (
                <button type="button" className="epo-m__suivant" onClick={() => aller(k + 1)}>
                  <span aria-hidden="true">⌃</span> Glissez vers le haut : {suivant.nom}
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
