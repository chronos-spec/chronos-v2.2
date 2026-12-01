import { useEffect, useMemo, useRef, useState } from 'react';
import { WIKI_EVENEMENTS } from '../data/wiki.js';
import { TEXTES } from '../data/textes.js';
import { imageDe } from '../lib/images.js';

// Le chemin du téléphone : c'est le fond de la page elle-même (fixe, derrière tous les textes).
// Une grande carte en papier, avec un chemin qui serpente vers le bas.
// Pendant le défilement, on voit le chemin de loin (dézoomé) ; quand on s'arrête, la vue
// s'approche de l'étape la plus proche et sa carte monte du bas de l'écran.
// Technique : la scène est « collante » (sticky) dans un grand bloc ; la hauteur du bloc
// donne la longueur du voyage. La caméra est le viewBox du SVG, mis à jour par requestAnimationFrame.

const PAS = 520; // distance entre deux étapes sur la carte (unités SVG)
const LARG = 900; // largeur de la carte
const LOIN = 1500; // largeur visible en défilant (dézoomé)
const PRES = 560; // largeur visible à l'arrêt (zoomé)
const ATTENTE_ARRET = 220; // délai sans défilement avant de s'approcher (ms)
const PART_ECRAN = 0.7; // une étape = 70 % de la hauteur d'écran de défilement

const pointDe = (i) => ({ x: LARG / 2 + Math.sin(i * 1.15) * 260, y: 300 + i * PAS });

export default function Chemin({ etage, ligne, voies = null, carteOuverte, onBasculer, onPosition, lienPeriode = null }) {
  // Les étapes : tous les événements de la ligne, dans l'ordre du temps, avec leur période.
  const etapes = useMemo(() => {
    const liste = [];
    ligne.troncons.forEach((t) => {
      t.points
        .filter((p) => !voies || voies.some((v) => v.filtre(p.carte)))
        .sort((a, b) => (t.sansEchelle ? a.x - b.x : b.carte.ans - a.carte.ans))
        .forEach((p) => liste.push({ carte: p.carte, troncon: t }));
    });
    return liste;
  }, [ligne, voies]);

  const bloc = useRef(null);
  const svg = useRef(null);
  const [arret, setArret] = useState(null); // index de l'étape où l'on s'est arrêté
  const [hEcran, setHEcran] = useState(() => (typeof window !== 'undefined' ? window.innerHeight : 800));
  const pasPx = hEcran * PART_ECRAN;
  const n = etapes.length;

  // Le dessin de la carte (calculé une fois par ligne).
  const dessin = useMemo(() => {
    let d = `M ${pointDe(-0.6).x} ${pointDe(-0.6).y}`;
    for (let i = -0.5; i <= n - 0.4; i += 0.1) {
      const p = pointDe(i);
      d += ` L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }
    // Une zone par période, en bandes alternées, avec son nom en grand.
    const zones = [];
    let debut = 0;
    etapes.forEach((e, i) => {
      if (i === n - 1 || etapes[i + 1].troncon !== e.troncon) {
        const a = pointDe(debut).y - PAS * 0.55;
        const b = pointDe(i).y + PAS * 0.55;
        zones.push({ id: e.troncon.categorie.id, nom: e.troncon.categorie.nom, a, b, pair: zones.length % 2 === 0 });
        debut = i + 1;
      }
    });
    return { d, zones, hauteur: 300 + n * PAS };
  }, [etapes, n]);

  // Hauteur d'écran (le bloc fait n étapes de défilement + un écran).
  useEffect(() => {
    const changer = () => setHEcran(window.innerHeight);
    window.addEventListener('resize', changer);
    return () => window.removeEventListener('resize', changer);
  }, []);

  // Le défilement fait avancer la caméra ; l'arrêt la rapproche de l'étape la plus proche.
  const rappel = useRef(onPosition);
  rappel.current = onPosition;
  useEffect(() => {
    const el = bloc.current;
    const s = svg.current;
    if (!el || !s || !n) return undefined;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cam = { ...pointDe(0), w: LOIN };
    let but = { ...cam };
    let arretIci = null;
    let minuterie = 0;
    let image = 0;
    let derniere = -1;

    const avancement = () => {
      const f = -el.getBoundingClientRect().top / pasPx;
      return Math.max(0, Math.min(n - 1, f));
    };
    const signaler = (i) => {
      if (i === derniere) return;
      derniere = i;
      const e = etapes[i];
      rappel.current?.(e.troncon, e.troncon.sansEchelle ? null : e.carte.ans ?? null);
    };
    const sArreter = () => {
      const r = el.getBoundingClientRect();
      // On ne s'approche qu'une fois entré sur le chemin (pas pendant l'introduction de l'étage).
      if (r.bottom < window.innerHeight * 0.5 || r.top > 0) return;
      const i = Math.round(avancement());
      const p = pointDe(i);
      but = { x: p.x + (p.x > LARG / 2 ? -150 : 150), y: p.y + PRES * 0.45, w: PRES }; // le nom de l'étape reste à l'écran
      arretIci = i;
      setArret(i);
      signaler(i);
    };
    const viser = () => {
      // Seul le chemin de l'étage à l'écran est affiché en fond de page.
      const r = el.getBoundingClientRect();
      el.classList.toggle('chemin--actif', r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4);
      const f = avancement();
      const p = pointDe(f);
      but = { x: p.x, y: p.y + 120, w: LOIN };
      if (arretIci !== null) {
        arretIci = null;
        setArret(null);
      }
      signaler(Math.round(f));
      clearTimeout(minuterie);
      minuterie = setTimeout(sArreter, ATTENTE_ARRET);
    };
    const boucle = () => {
      const k = calme ? 1 : arretIci === null ? 0.18 : 0.08;
      cam.x += (but.x - cam.x) * k;
      cam.y += (but.y - cam.y) * k;
      cam.w += (but.w - cam.w) * k;
      const largeur = s.clientWidth || 1;
      const h = (cam.w * (s.clientHeight || 1)) / largeur;
      s.setAttribute('viewBox', `${(cam.x - cam.w / 2).toFixed(1)} ${(cam.y - h / 2).toFixed(1)} ${cam.w.toFixed(1)} ${h.toFixed(1)}`);
      image = requestAnimationFrame(boucle);
    };
    viser();
    image = requestAnimationFrame(boucle);
    window.addEventListener('scroll', viser, { passive: true });
    return () => {
      cancelAnimationFrame(image);
      clearTimeout(minuterie);
      window.removeEventListener('scroll', viser);
    };
  }, [etapes, n, pasPx]);

  const courante = arret !== null ? etapes[arret] : null;

  return (
    <div ref={bloc} className="chemin" style={{ height: (n - 1) * pasPx + hEcran }}>
      {/* Accès clavier et lecteur d'écran : un bouton par étape, placé à sa hauteur de défilement. */}
      <ol className="chemin__acces" aria-label={`Étapes du chemin : ${etage.nom}`}>
        {etapes.map(({ carte }, i) => (
          <li key={carte.id} style={{ top: i * pasPx }} className="lignev__item" data-ans={carte.ans ?? ''}>
            <button
              type="button"
              id={`point-${carte.id}`}
              className="pointv chemin__bouton"
              aria-expanded={carte.id === carteOuverte}
              onClick={() => onBasculer(carte.id)}
            >
              {carte.titre}, {carte.dateCourte}
            </button>
          </li>
        ))}
      </ol>

      <div className="chemin__scene">
        <svg ref={svg} className="chemin__carte" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <rect className="chemin__papier" x="-3000" y="-3000" width={LARG + 6000} height={dessin.hauteur + 6000} />
          {dessin.zones.map((z) => (
            <g key={z.id}>
              <rect className={z.pair ? 'chemin__zone' : 'chemin__zone chemin__zone--b'} x="-600" y={z.a} width={LARG + 1200} height={z.b - z.a} />
              <text className="chemin__nom-zone" x="40" y={z.a + 96}>{z.nom}</text>
            </g>
          ))}
          <path className="chemin__route" d={dessin.d} />
          <path className="chemin__pointilles" d={dessin.d} />
          {etapes.map(({ carte }, i) => {
            const p = pointDe(i);
            const droite = p.x > LARG / 2;
            return (
              <g key={carte.id} transform={`translate(${p.x} ${p.y})`} className={i === arret ? 'chemin__etape chemin__etape--active' : 'chemin__etape'}>
                <circle r="34" />
                <text className="chemin__num" textAnchor="middle" dy="10">{i + 1}</text>
                <text className="chemin__titre" x={droite ? -52 : 52} textAnchor={droite ? 'end' : 'start'} dy="10">{carte.titre}</text>
              </g>
            );
          })}
        </svg>

        {courante && (
          <FicheEtape
            key={courante.carte.id}
            etape={courante}
            rang={arret + 1}
            total={n}
            ouverte={courante.carte.id === carteOuverte}
            onBasculer={onBasculer}
            lienPeriode={lienPeriode}
          />
        )}
      </div>
    </div>
  );
}

// La carte de l'étape, qui monte du bas quand on s'arrête.
function FicheEtape({ etape, rang, total, ouverte, onBasculer, lienPeriode }) {
  const { carte, troncon } = etape;
  const [image, setImage] = useState(null);
  const [chargee, setChargee] = useState(false);
  useEffect(() => {
    let actif = true;
    imageDe(WIKI_EVENEMENTS[carte.id], 800).then((r) => actif && setImage(r));
    return () => { actif = false; };
  }, [carte.id]);
  const resume = resumeDe(carte);
  return (
    <section className="chemin__fiche" aria-label={`Étape ${rang} : ${carte.titre}`}>
      {image && (
        <div className="chemin__image">
          <img src={image.src} alt="" decoding="async" onLoad={() => setChargee(true)} className={chargee ? 'chemin__img--chargee' : ''} />
        </div>
      )}
      <p className="chemin__etiquette">
        {lienPeriode && !troncon.categorie.virtuelle
          ? <a href={lienPeriode(troncon.categorie.id)}>{troncon.categorie.nom}</a>
          : troncon.categorie.nom}
        {' · '}étape {rang} sur {total}
      </p>
      <h3 className="chemin__fiche-titre">{carte.titre}</h3>
      <p className="chemin__date">{carte.dateCourte}</p>
      {resume && <p className="chemin__resume">{resume}</p>}
      <button type="button" className="chemin__suite" aria-expanded={ouverte} onClick={() => onBasculer(carte.id)}>
        Lire la suite
      </button>
    </section>
  );
}

function resumeDe(carte) {
  if (carte.resume) return carte.resume;
  const texte = carte.texte || TEXTES[carte.id]?.[0];
  if (!texte) return null;
  const fin = texte.search(/[.!?](\s|$)/);
  const phrase = fin > 0 ? texte.slice(0, fin + 1) : texte;
  return phrase.length > 160 ? `${phrase.slice(0, 157).replace(/\s+\S*$/, '')}…` : phrase;
}
