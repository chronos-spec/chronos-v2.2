import { useEffect, useRef, useState } from 'react';
import { idPeriode } from '../data/index.js';
import { ERES, COULEUR_PERIODE } from '../data/eres.js';
import { WIKI_EVENEMENTS } from '../data/wiki.js';
import { TEXTES } from '../data/textes.js';
import { imageDe } from '../lib/images.js';
import { Bestiaire } from './Frise.jsx';

// La ligne du temps du téléphone : la frise descend en fond, chaque événement est une petite
// carte « pliée » accrochée à la ligne. Quand on arrête de faire défiler, la carte la plus
// proche du haut de l'écran se déplie (image, résumé) ; elle se replie dès qu'on repart.
// Le volet déplié passe par-dessus les cartes suivantes : rien ne bouge sous le doigt.

const TAILLE_IMAGE = 800; // taille demandée à Wikipédia pour l'image du volet (px)
const ATTENTE_ARRET = 180; // délai sans défilement avant de déplier (ms)

export default function FriseVerticale({ etage, ligne, carteOuverte, onBasculer, groupes, classe, voies = null, lienPeriode = null }) {
  const couleurLieu = voies ? Object.fromEntries(voies.map((v) => [v.id, v])) : null;
  const racine = useRef(null);
  const deplie = useDepli(racine, [ligne, voies]);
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

              <ol className="lignev__points lignev__points--plis" aria-label={`Événements : ${cat.nom}`}>
                {points.map(({ carte }) => (
                  <Pli
                    key={carte.id}
                    carte={carte}
                    deplie={carte.id === deplie}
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

// Un événement : une étiquette pliée (titre, date) et un volet qui se déplie (image, résumé).
function Pli({ carte, deplie, ouvert, onBasculer, couleurLieu, rang }) {
  const image = useImage(deplie ? WIKI_EVENEMENTS[carte.id] : null);
  const [chargee, setChargee] = useState(false);
  const resume = resumeDe(carte);
  return (
    <li
      className={`lignev__item pli${deplie ? ' pli--deplie' : ''}`}
      style={{ '--i': rang }}
      data-ans={carte.ans ?? ''}
      data-id={carte.id}
    >
      <button
        type="button"
        id={`point-${carte.id}`}
        className={`pointv${ouvert ? ' pointv--ouvert' : ''}${carte.invention ? ' pointv--invention' : ''}`}
        aria-expanded={ouvert}
        aria-controls={ouvert ? `carte-${carte.id}` : undefined}
        onClick={() => onBasculer(carte.id)}
      >
        <span className="pointv__disque" aria-hidden="true" />
        <span className="pointv__textes">
          {carte.invention && <span className="point__type">◆ Invention</span>}
          <span className="pointv__titre">{carte.titre}</span>
          <span className="pointv__date">{carte.dateCourte}</span>
          {couleurLieu && carte.lieux && (
            <span className="pointv__lieux">
              {carte.lieux.filter((l) => couleurLieu[l]).map((l) => (
                <span key={l} className="lieu-pastille" style={{ '--lieu': couleurLieu[l].couleur }}>{couleurLieu[l].court}</span>
              ))}
            </span>
          )}
        </span>
      </button>

      {/* Le volet : un aperçu visuel ; le même contenu complet est dans la carte (bouton ci-dessus). */}
      <div className="pli__volet" aria-hidden="true" onClick={() => onBasculer(carte.id)}>
        <div className="pli__image">
          {image && (
            <img src={image.src} alt="" decoding="async"
              className={chargee ? 'pli__img pli__img--chargee' : 'pli__img'} onLoad={() => setChargee(true)} />
          )}
        </div>
        {resume && <p className="pli__resume">{resume}</p>}
        <span className="pli__suite">Lire la suite →</span>
      </div>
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
  return phrase.length > 160 ? `${phrase.slice(0, 157).replace(/\s+\S*$/, '')}…` : phrase;
}

// L'image n'est demandée qu'au premier dépliage, puis gardée.
function useImage(titre) {
  const [image, setImage] = useState(null);
  const demande = useRef(false);
  useEffect(() => {
    if (!titre || demande.current) return undefined;
    demande.current = true;
    let actif = true;
    imageDe(titre, TAILLE_IMAGE).then((r) => actif && setImage(r));
    return () => { actif = false; };
  }, [titre]);
  return image;
}

// Quelle carte déplier : celle dont l'étiquette est la plus proche du tiers haut de l'écran,
// une fois le défilement arrêté. Dès qu'on défile, tout se replie.
function useDepli(racine, dependances) {
  const [deplie, setDeplie] = useState(null);
  useEffect(() => {
    const el = racine.current;
    if (!el) return undefined;
    let minuterie = 0;
    const choisir = () => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) { setDeplie(null); return; }
      const cible = window.innerHeight * 0.3;
      let meilleur = null;
      let distance = Infinity;
      el.querySelectorAll('.pli').forEach((li) => {
        const d = Math.abs(li.getBoundingClientRect().top - cible);
        if (d < distance) { distance = d; meilleur = li.dataset.id; }
      });
      setDeplie(distance < window.innerHeight * 0.35 ? meilleur : null);
    };
    const defile = () => {
      setDeplie(null);
      clearTimeout(minuterie);
      minuterie = setTimeout(choisir, ATTENTE_ARRET);
    };
    minuterie = setTimeout(choisir, 400);
    window.addEventListener('scroll', defile, { passive: true });
    window.addEventListener('resize', defile);
    return () => {
      clearTimeout(minuterie);
      window.removeEventListener('scroll', defile);
      window.removeEventListener('resize', defile);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependances);
  return deplie;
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
