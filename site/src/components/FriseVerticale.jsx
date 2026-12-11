import { useEffect, useRef, useState } from 'react';
import { idPeriode } from '../data/index.js';
import { imageCarte } from '../data/wiki.js';
import { TEXTES } from '../data/textes.js';
import { imageDe } from '../lib/images.js';
import { ERES, COULEUR_PERIODE } from '../data/eres.js';
import { Bestiaire } from './Frise.jsx';
import { BESTIAIRE } from '../data/bestiaire.js';
import { texteAge, plageAges } from '../lib/ages.js';

// La ligne du temps du téléphone : le temps descend de haut en bas, on avance avec le pouce.
// Mêmes périodes, mêmes événements que la ligne horizontale ; un événement par ligne.
// Dans chaque période, les événements forment une rangée de cartes (avec image) qu'on fait glisser.
// Étage Vie (replis) : chaque période se replie en une ligne compacte (accordéon), et chaque ère
// peut se replier en un seul bloc. L'état replié vient de l'étage (le même que sur ordinateur).


export default function FriseVerticale({ etage, ligne, carteOuverte, onBasculer, groupes, classe, voies = null, lienPeriode = null, replis = null }) {
  const couleurLieu = voies ? Object.fromEntries(voies.map((v) => [v.id, v])) : null;
  let ereAvant = null;
  let replieAvant = false;
  const estReplie = (cat) => !!replis && !cat.virtuelle && (replis.periodes.has(cat.id) || (cat.ere && replis.eres.has(cat.ere)));

  return (
    <div className={`lignev ${classe || ''}`}>
      {ligne.troncons.map((t, i) => {
        const cat = t.categorie;
        const nouvelleEre = cat.ere && cat.ere !== ereAvant ? ERES[cat.ere] : null;
        ereAvant = cat.ere || null;
        const idFiche = idPeriode(cat.id);
        const ouverte = carteOuverte === idFiche;
        const ereRepliee = !!replis && cat.ere && replis.eres.has(cat.ere);
        const replie = estReplie(cat);
        // Le zigzag « l'échelle change » seulement entre deux périodes dépliées.
        const saut = i > 0 && !replie && !replieAvant;
        replieAvant = replie;

        // Une ère repliée : un seul bloc, au niveau de sa première période ; on saute les suivantes.
        if (ereRepliee && !nouvelleEre) return null;

        // Les événements de la période, du plus ancien au plus récent.
        const points = t.points.filter((p) => !voies || voies.some((v) => v.filtre(p.carte))).sort((a, b) => (t.sansEchelle ? a.x - b.x : b.carte.ans - a.carte.ans));

        const enteteEre = nouvelleEre && (
          <p className="lignev__ere" style={{ '--ere': nouvelleEre.couleur }}>
            {replis && (
              <button
                type="button"
                className="ere__replier"
                aria-expanded={!ereRepliee}
                aria-label={`${ereRepliee ? 'Déplier' : 'Replier'} l’ère ${nouvelleEre.nom}`}
                onClick={() => replis.onEre(cat.ere)}
              >
                <span aria-hidden="true">{ereRepliee ? '+' : '−'}</span>
              </button>
            )}
            {nouvelleEre.nom} <span className="ere__detail">· {nouvelleEre.detail}</span>
          </p>
        );

        if (ereRepliee) {
          const periodes = ligne.troncons.filter((x) => x.categorie.ere === cat.ere);
          const derniere = periodes[periodes.length - 1].categorie;
          return (
            <div key={`ere-${cat.ere}`} className="lignev__bloc">
              {enteteEre}
              <div className="lignev__troncon lignev__troncon--replie" data-troncon={i} data-ere-bloc={cat.ere} style={{ '--ere': nouvelleEre.couleur, '--periode': nouvelleEre.couleur }}>
                <LigneRepliee
                  nom={nouvelleEre.nom}
                  dates={derniere.fin ? plageAges(cat.debut, derniere.fin) : `depuis ${texteAge(cat.debut)}`}
                  categories={periodes.map((x) => x.categorie)}
                  nbEvenements={periodes.reduce((s, x) => s + x.points.length, 0)}
                  libelle="déplier l’ère"
                  onDeplier={() => replis.onEre(cat.ere)}
                />
              </div>
            </div>
          );
        }

        if (replie) {
          return (
            <div key={cat.id} className="lignev__bloc">
              {enteteEre}
              <div
                className="lignev__troncon lignev__troncon--replie"
                data-troncon={i}
                id={`troncon-${etage.id}-${cat.id}`}
                style={{ '--ere': cat.ere ? ERES[cat.ere].couleur : undefined, '--periode': COULEUR_PERIODE[cat.id] }}
              >
                <LigneRepliee
                  nom={cat.nom}
                  pastille={!!COULEUR_PERIODE[cat.id]}
                  dates={cat.periode || (cat.fin ? plageAges(cat.debut, cat.fin) : '')}
                  categories={[cat]}
                  nbEvenements={points.length}
                  libelle="déplier la période"
                  onDeplier={() => replis.onPeriode(cat.id)}
                />
              </div>
            </div>
          );
        }

        return (
          <div key={cat.id} className="lignev__bloc">
            {saut && (
              <div className="lignev__saut" aria-hidden="true">
                <svg width="28" height="22" viewBox="0 0 40 32"><path d="M10 28 L18 4 M22 28 L30 4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
                <span>l’échelle change</span>
              </div>
            )}

            {enteteEre}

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

              {replis && !cat.virtuelle && (
                <button
                  type="button"
                  className="troncon__replier lignev__replier"
                  aria-expanded="true"
                  aria-label={`Replier la période ${cat.nom}`}
                  onClick={() => replis.onPeriode(cat.id)}
                >
                  <span aria-hidden="true">−</span>
                </button>
              )}

              {groupes && <Vivants groupes={groupes} debut={t.debutAns} fin={t.finAns} />}
              <Bestiaire categorie={cat} carteOuverte={carteOuverte} onBasculer={onBasculer} />

              {/* Les événements de la période : une rangée de cartes à faire glisser de droite à gauche. */}
              <Rangee points={points} carteOuverte={carteOuverte} onBasculer={onBasculer} couleurLieu={couleurLieu} nom={cat.nom} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Une période (ou une ère) repliée : une seule ligne, tout entière un bouton qui la déplie.
function LigneRepliee({ nom, pastille = false, dates, categories, nbEvenements, libelle, onDeplier }) {
  const animaux = categories.reduce((s, c) => s + (BESTIAIRE[c.id]?.filter((a) => !a.plus).length || 0), 0);
  const compte = [
    categories.length > 1 ? `${categories.length} périodes` : null,
    `${nbEvenements} événement${nbEvenements > 1 ? 's' : ''}`,
    animaux ? `${animaux} ${animaux > 1 ? 'animaux' : 'animal'}` : null,
  ].filter(Boolean);
  return (
    <button type="button" className="lignev__replie" aria-expanded="false" onClick={onDeplier}>
      <span className="lignev__replie-texte">
        <span className="troncon__nom">
          {pastille && <span className="troncon__pastille" aria-hidden="true" />}
          {nom}
        </span>
        {dates && <span className="troncon__echelle">{dates}</span>}
        <span className="lignev__replie-compte">{compte.join(' · ')}</span>
      </span>
      <span className="replie__plus lignev__replie-plus" aria-hidden="true">+</span>
      <span className="sr-only"> : {libelle}</span>
    </button>
  );
}

// Une rangée de cartes : on glisse du doigt (aimantation carte par carte), ou avec les flèches.
function Rangee({ points, carteOuverte, onBasculer, couleurLieu, nom }) {
  const boite = useRef(null);
  const [visible, setVisible] = useState(false);
  // Les images ne sont demandées qu'à l'approche de la rangée.
  useEffect(() => {
    const el = boite.current;
    if (!el || !('IntersectionObserver' in window)) { setVisible(true); return undefined; }
    const obs = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setVisible(true); obs.disconnect(); } }, { rootMargin: '100% 0px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const defiler = (sens) => {
    const el = boite.current;
    if (!el) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: sens * el.clientWidth * 0.75, behavior: calme ? 'auto' : 'smooth' });
  };
  if (!points.length) return null;
  return (
    <div className="rangee">
      <ol
        ref={boite}
        className="rangee__liste"
        aria-label={`Événements : ${nom} (${points.length})`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); defiler(1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); defiler(-1); }
        }}
      >
        {points.map(({ carte }) => (
          <li key={carte.id} className="lignev__item rangee__item" data-ans={carte.ans ?? ''}>
            <CarteRangee carte={carte} ouvert={carte.id === carteOuverte} onBasculer={onBasculer} couleurLieu={couleurLieu} chargerImage={visible} />
          </li>
        ))}
      </ol>
      {points.length > 1 && (
        <p className="rangee__compte" aria-hidden="true">
          {points.length} événements · glissez vers la gauche →
        </p>
      )}
    </div>
  );
}

function CarteRangee({ carte, ouvert, onBasculer, couleurLieu, chargerImage }) {
  const [image, setImage] = useState(null);
  const [chargee, setChargee] = useState(false);
  const titreWiki = imageCarte(carte.id);
  useEffect(() => {
    if (!chargerImage || !titreWiki) return undefined;
    let actif = true;
    imageDe(titreWiki, 640).then((r) => actif && setImage(r));
    return () => { actif = false; };
  }, [chargerImage, titreWiki]);
  const resume = resumeDe(carte);
  return (
    <button
      type="button"
      id={`point-${carte.id}`}
      className={`pointv carte-r${ouvert ? ' pointv--ouvert carte-r--ouverte' : ''}${carte.invention ? ' pointv--invention carte-r--invention' : ''}`}
      aria-expanded={ouvert}
      aria-controls={ouvert ? `carte-${carte.id}` : undefined}
      onClick={() => onBasculer(carte.id)}
    >
      <span className="carte-r__image" aria-hidden="true">
        {image && <img src={image.src} alt="" loading="lazy" decoding="async" onLoad={() => setChargee(true)} className={chargee ? 'carte-r__img--chargee' : ''} />}
      </span>
      <span className="carte-r__corps">
        {carte.invention && <span className="carte-r__type">◆ Invention</span>}
        <span className="carte-r__titre">{carte.titre}</span>
        <span className="carte-r__date">{carte.dateCourte}</span>
        {resume && <span className="carte-r__resume">{resume}</span>}
        {couleurLieu && carte.lieux && (
          <span className="pointv__lieux">
            {carte.lieux.filter((l) => couleurLieu[l]).map((l) => (
              <span key={l} className="lieu-pastille" style={{ '--lieu': couleurLieu[l].couleur }}>{couleurLieu[l].court}</span>
            ))}
          </span>
        )}
      </span>
    </button>
  );
}

function resumeDe(carte) {
  if (carte.resume) return carte.resume;
  const texte = carte.texte || TEXTES[carte.id]?.[0];
  if (!texte) return null;
  const fin = texte.search(/[.!?](\s|$)/);
  const phrase = fin > 0 ? texte.slice(0, fin + 1) : texte;
  return phrase.length > 120 ? `${phrase.slice(0, 117).replace(/\s+\S*$/, '')}…` : phrase;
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
