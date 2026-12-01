import { useEffect, useRef, useState } from 'react';
import { idPeriode } from '../data/index.js';
import { ERES, COULEUR_PERIODE } from '../data/eres.js';
import { WIKI_EVENEMENTS } from '../data/wiki.js';
import { TEXTES } from '../data/textes.js';
import { imageDe } from '../lib/images.js';
import { Bestiaire } from './Frise.jsx';

// La ligne du temps du téléphone, en récit immersif : le temps descend de haut en bas,
// et chaque événement occupe (presque) tout l'écran, son image en fond.
// L'image monte un peu moins vite que le texte (effet de profondeur), et la page
// s'aimante doucement sur chaque événement.
// Mêmes périodes, mêmes événements que la ligne horizontale de l'ordinateur.

const VITESSE_FOND = 0.2; // part du mouvement « retenue » par l'image de fond (0 = aucun effet)
const TAILLE_FOND = 1280; // taille demandée à Wikipédia pour les images de fond (px)

export default function FriseVerticale({ etage, ligne, carteOuverte, onBasculer, groupes, classe, voies = null, lienPeriode = null }) {
  const couleurLieu = voies ? Object.fromEntries(voies.map((v) => [v.id, v])) : null;
  const racine = useRef(null);
  useScenes(racine, [ligne, voies]);
  let ereAvant = null;
  let n = 0;

  return (
    <div ref={racine} className={`lignev ${classe || ''}`}>
      {ligne.troncons.map((t, i) => {
        const cat = t.categorie;
        const nouvelleEre = cat.ere && cat.ere !== ereAvant ? ERES[cat.ere] : null;
        ereAvant = cat.ere || null;
        const idFiche = idPeriode(cat.id);
        const ouverte = carteOuverte === idFiche;

        // Les événements de la période, du plus ancien au plus récent.
        const points = t.points.filter((p) => !voies || voies.some((v) => v.filtre(p.carte))).sort((a, b) => (t.sansEchelle ? a.x - b.x : b.carte.ans - a.carte.ans));

        return (
          <div key={cat.id} className="lignev__bloc">
            {i > 0 && (
              <div className="lignev__saut" aria-hidden="true">
                <svg width="28" height="22" viewBox="0 0 40 32"><path d="M10 28 L18 4 M22 28 L30 4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
                <span>l’échelle change</span>
              </div>
            )}

            {nouvelleEre && (
              <p className="lignev__ere" style={{ '--ere': nouvelleEre.couleur }}>
                {nouvelleEre.nom} <span className="ere__detail">· {nouvelleEre.detail}</span>
              </p>
            )}

            <div
              className={cat.ere ? 'lignev__troncon lignev__troncon--ere' : 'lignev__troncon'}
              data-troncon={i}
              id={`troncon-${etage.id}-${cat.id}`}
              style={{ '--ere': cat.ere ? ERES[cat.ere].couleur : undefined, '--periode': COULEUR_PERIODE[cat.id] }}
            >
              {cat.virtuelle ? (
                // « Tout » n'a ni page ni fiche : son titre est un simple texte.
                <p className="troncon__titre lignev__titre">
                  <span className="troncon__nom">{cat.nom}</span>
                  <span className="troncon__echelle">à l’échelle</span>
                </p>
              ) : lienPeriode ? (
                <a id={`point-${idFiche}`} className="troncon__titre troncon__titre--lien lignev__titre" href={lienPeriode(cat.id)}>
                  {cat.groupe && !cat.ere && <span className="troncon__groupe">{cat.groupe}</span>}
                  <span className="troncon__nom">
                    {COULEUR_PERIODE[cat.id] && <span className="troncon__pastille" aria-hidden="true" />}
                    {cat.nom}
                    <span className="troncon__info" aria-hidden="true">→</span>
                  </span>
                  <span className="troncon__echelle">{t.sansEchelle ? 'récit, sans échelle de temps' : cat.periode || 'à l’échelle'}</span>
                  <span className="sr-only"> : ouvrir la page de la période</span>
                </a>
              ) : (
              <button
                  type="button"
                  id={`point-${idFiche}`}
                  className={ouverte ? 'troncon__titre troncon__titre--ouvert lignev__titre' : 'troncon__titre lignev__titre'}
                  aria-expanded={ouverte}
                  onClick={() => onBasculer(idFiche)}
                >
                  {cat.groupe && !cat.ere && <span className="troncon__groupe">{cat.groupe}</span>}
                  <span className="troncon__nom">
                    {COULEUR_PERIODE[cat.id] && <span className="troncon__pastille" aria-hidden="true" />}
                    {cat.nom}
                    <span className="troncon__info" aria-hidden="true">i</span>
                  </span>
                  <span className="troncon__echelle">
                    {t.sansEchelle ? 'récit, sans échelle de temps' : cat.periode || 'à l’échelle'}
                  </span>
                </button>
              )}

              {groupes && <Vivants groupes={groupes} debut={t.debutAns} fin={t.finAns} />}
              <Bestiaire categorie={cat} carteOuverte={carteOuverte} onBasculer={onBasculer} />

              <ol className="lignev__points lignev__points--scenes" aria-label={`Événements : ${cat.nom}`}>
                {points.map(({ carte }) => (
                  <Scene
                    key={carte.id}
                    carte={carte}
                    ouvert={carte.id === carteOuverte}
                    onBasculer={onBasculer}
                    couleurLieu={couleurLieu}
                    rang={Math.min(n++, 14)}
                  />
                ))}
              </ol>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Un événement plein écran : l'image en fond, le titre, la date, deux lignes, et « Lire la suite ».
function Scene({ carte, ouvert, onBasculer, couleurLieu, rang }) {
  const boite = useRef(null);
  const image = useImageDeFond(boite, WIKI_EVENEMENTS[carte.id]);
  const [chargee, setChargee] = useState(false);
  const resume = resumeDe(carte);
  return (
    <li
      ref={boite}
      className={`lignev__item scene${carte.invention ? ' scene--invention' : ''}${ouvert ? ' scene--ouverte' : ''}`}
      style={{ '--i': rang }}
      data-ans={carte.ans ?? ''}
    >
      {/* Le décor : caché aux lecteurs d'écran */}
      <div className="scene__fond" aria-hidden="true">
        <div className="scene__image">
          {image && (
            <img
              src={image.src}
              alt=""
              decoding="async"
              className={chargee ? 'scene__img scene__img--chargee' : 'scene__img'}
              onLoad={() => setChargee(true)}
            />
          )}
        </div>
      </div>

      <div className="scene__texte">
        {carte.invention && <p className="scene__type">◆ Invention</p>}
        <h3 className="scene__titre">{carte.titre}</h3>
        <p className="scene__date">{carte.dateCourte}</p>
        {resume && <p className="scene__resume">{resume}</p>}
        {couleurLieu && carte.lieux && (
          <p className="scene__lieux">
            {carte.lieux.filter((l) => couleurLieu[l]).map((l) => (
              <span key={l} className="lieu-pastille" style={{ '--lieu': couleurLieu[l].couleur }}>{couleurLieu[l].court}</span>
            ))}
          </p>
        )}
        <button
          type="button"
          id={`point-${carte.id}`}
          className="scene__bouton"
          aria-expanded={ouvert}
          aria-controls={ouvert ? `carte-${carte.id}` : undefined}
          onClick={() => onBasculer(carte.id)}
        >
          Lire la suite<span className="sr-only"> : {carte.titre}</span>
        </button>
      </div>

      {image && (
        <a className="scene__credit" href={image.page} target="_blank" rel="noreferrer">
          Image : Wikipédia<span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
        </a>
      )}
    </li>
  );
}

// Deux lignes pour donner envie : le résumé s'il existe, sinon la première phrase du texte.
function resumeDe(carte) {
  if (carte.resume) return carte.resume;
  const texte = carte.texte || TEXTES[carte.id]?.[0];
  if (!texte) return null;
  const fin = texte.search(/[.!?](\s|$)/);
  const phrase = fin > 0 ? texte.slice(0, fin + 1) : texte;
  return phrase.length > 200 ? `${phrase.slice(0, 197).replace(/\s+\S*$/, '')}…` : phrase;
}

// L'image de fond est demandée à Wikipédia un écran avant d'arriver, pas avant.
function useImageDeFond(boite, titre) {
  const [image, setImage] = useState(null);
  useEffect(() => {
    const el = boite.current;
    if (!el || !titre) return undefined;
    let actif = true;
    const charger = () => imageDe(titre, TAILLE_FOND).then((r) => actif && setImage(r));
    if (!('IntersectionObserver' in window)) {
      charger();
      return () => { actif = false; };
    }
    const obs = new IntersectionObserver((entrees) => {
      if (entrees.some((e) => e.isIntersecting)) {
        obs.disconnect();
        charger();
      }
    }, { rootMargin: '100% 0px' });
    obs.observe(el);
    return () => {
      actif = false;
      obs.disconnect();
    };
  }, [boite, titre]);
  return image;
}

// Le mouvement des scènes : le texte apparaît en douceur, l'image de fond monte moins vite.
// Un seul écouteur pour toute la ligne ; on ne calcule que les scènes à l'écran.
function useScenes(racine, dependances) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return undefined;
    const scenes = [...el.querySelectorAll('.scene')];
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
    const visibles = new Set();
    let image = 0;

    const dessiner = () => {
      image = 0;
      const milieu = window.innerHeight / 2;
      visibles.forEach((scene) => {
        const fond = scene.querySelector('.scene__image');
        if (!fond) return;
        if (calme.matches) {
          fond.style.transform = '';
          return;
        }
        const r = scene.getBoundingClientRect();
        const ecart = r.top + r.height / 2 - milieu; // 0 quand la scène est au centre de l'écran
        fond.style.transform = `translate3d(0, ${(-ecart * VITESSE_FOND).toFixed(1)}px, 0)`;
      });
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(dessiner);
    };

    if (!('IntersectionObserver' in window)) {
      scenes.forEach((s) => s.classList.add('scene--vue'));
      return undefined;
    }
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        if (e.isIntersecting) visibles.add(e.target);
        else visibles.delete(e.target);
        if (e.intersectionRatio >= 0.25) e.target.classList.add('scene--vue');
      });
      demander();
    }, { threshold: [0, 0.25] });
    scenes.forEach((s) => obs.observe(s));

    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(image);
      window.removeEventListener('scroll', demander);
      window.removeEventListener('resize', demander);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependances);
}

// Étage Vie : ce qui change pendant la période (groupes qui apparaissent ou disparaissent),
// puis, en une ligne discrète, ceux qui sont déjà là.
function Vivants({ groupes, debut, fin }) {
  if (debut === null) return null;
  const vivants = groupes.filter((g) => g.depuis > fin && g.jusqua < debut);
  const nouveaux = vivants.filter((g) => g.depuis <= debut);
  const derniers = vivants.filter((g) => g.jusqua > 0 && g.jusqua >= fin);
  const dejaLa = vivants.filter((g) => !nouveaux.includes(g) && !derniers.includes(g));
  if (!vivants.length) return null;
  return (
    <div className="vivants">
      {(nouveaux.length > 0 || derniers.length > 0) && (
        <ul className="vivants__liste" aria-label="Ce qui change pendant cette période">
          {nouveaux.map((g) => (
            <li key={g.id} className="vivants__groupe vivants__groupe--nouveau">
              {g.nom}<span className="vivants__mention"> · apparaissent</span>
            </li>
          ))}
          {derniers.map((g) => (
            <li key={g.id} className="vivants__groupe vivants__groupe--fin">
              {g.nom}<span className="vivants__mention vivants__mention--fin"> · disparaissent</span>
            </li>
          ))}
        </ul>
      )}
      {dejaLa.length > 0 && (
        <p className="vivants__deja">Déjà là : {dejaLa.map((g) => g.nom.replace(/ \(.*\)/, '').toLowerCase()).join(', ')}.</p>
      )}
    </div>
  );
}
