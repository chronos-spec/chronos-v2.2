import ObjetCache from './ObjetCache.jsx';
import { TEXTES, SOURCES } from '../data/textes.js';
import { imageCarte } from '../data/wiki.js';
import ImageWiki from './ImageWiki.jsx';
import { lienPeriode } from '../lib/route.js';
import { useEffect, useRef } from 'react';
import { dateCosmique } from '../lib/calendrier.js';
import PendantCeTemps from './PendantCeTemps.jsx';
import CommentOnLeSait from './CommentOnLeSait.jsx';
import { preuveDe } from '../data/preuves.js';
import Vue3D from './Vue3D.jsx';
import FicheAnimal from './FicheAnimal.jsx';
import { ESPECES, ESPECES_PLUS } from '../data/especes.js';
import { demanderInvention } from '../lib/inventionCible.js';
import { lienEtage, allerVers } from '../lib/route.js';

const NOM_ESPECE = Object.fromEntries([...ESPECES, ...ESPECES_PLUS].map((e) => [e.id, e.nom]));

const ETIQUETTES = { bible: 'Selon la Bible', histoire: 'Fait historique' };

export default function Carte({ carte, etage, onFermer }) {
  const titreRef = useRef(null);
  const complete = Boolean(carte.texte);
  const periode = carte.type === 'periode';
  const cosmique = carte.cosmique || dateCosmique(carte.ans);
  const preuve = preuveDe(carte); // null si la fiche n'a pas encore de preuve renseignée

  // À l'ouverture, le focus va sur le titre : le lecteur d'écran lit la carte.
  useEffect(() => {
    titreRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section id={`carte-${carte.id}`} className={carte.invention ? 'carte carte--invention' : 'carte'} aria-labelledby={`titre-carte-${carte.id}`}>
      <span className="carte__poignee" aria-hidden="true" />
      <div className="carte__haut">
        <div>
          <p className="carte__etage">{periode ? `${etage.nom} · Période` : carte.type === 'animal' ? `${etage.nom} · Bestiaire` : carte.invention ? `${etage.nom} · ◆ Invention` : etage.nom}</p>
          <h3 id={`titre-carte-${carte.id}`} className="carte__titre" tabIndex={-1} ref={titreRef}>
            {carte.titre}
          </h3>
        </div>
        <button type="button" className="carte__fermer" aria-label="Fermer la carte" onClick={onFermer}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M3 3l12 12M15 3L3 15" />
          </svg>
        </button>
      </div>

      {carte.nature && (
        <p className={`carte__nature carte__nature--${carte.nature}`}>{ETIQUETTES[carte.nature]}</p>
      )}

      <p className="carte__date">{carte.date || carte.dateCourte}</p>

      {complete ? (
        <>
          <ImageWiki titre={imageCarte(carte.id)} alt={carte.image?.description || carte.titre} taille="carte" />
          <p className="carte__texte">{carte.texte}</p>
        </>
      ) : carte.type === 'animal' ? (
        <>
          <ImageWiki titre={carte.wiki} alt={carte.titre} taille="carte" />
          <p className="carte__texte">{carte.resume}</p>
          <dl className="carte__fiche">
            <div><dt>Groupe</dt><dd>{carte.groupeNom}</dd></div>
            <div><dt>Taille</dt><dd>{carte.taille}</dd></div>
            <div><dt>Période</dt><dd>{carte.nomPeriode}</dd></div>
          </dl>
          <FicheAnimal key={carte.id} id={carte.id.slice('animal-'.length)} ouvertDepart />
          <p className="carte__a-venir">Dates et tailles arrondies, d’après les fossiles connus. Image : reconstitution ou fossile (Wikimedia Commons).</p>
        </>
      ) : periode ? (
        <>
          <ImageWiki titre={imageCarte(carte.id)} alt={carte.titre} taille="carte" />
          {carte.resume && <p className="carte__texte">{sansDates(carte.resume)}</p>}
          {carte.points.length > 0 && (
            <>
              <p className="carte__sous-titre">À retenir</p>
              <ul className="carte__points">
                {carte.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </>
          )}
          <a className="carte__lien-page" href={lienPeriode(carte.etage, carte.categorie)}>
            Ouvrir la page de la période <span aria-hidden="true">→</span>
          </a>
        </>
      ) : (
        <>
          <ImageWiki titre={imageCarte(carte.id)} alt={carte.titre} taille="carte" />
          {carte.resume && <p className="carte__texte">{carte.resume}</p>}
          {TEXTES[carte.id] && (
            <>
              <p className="carte__texte">{TEXTES[carte.id][0]}</p>
              <p className="carte__source">
                Sources :{' '}
                {TEXTES[carte.id][1].map((k, i) => (
                  <span key={k}>
                    {i > 0 && ' ; '}
                    <a href={SOURCES[k].url} target="_blank" rel="noreferrer">
                      {SOURCES[k].nom}<span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
                    </a>
                  </span>
                ))}
              </p>
            </>
          )}
        </>
      )}

      {carte.invention && <QuiLaInvente carte={carte} />}
      {/* La Chasse du temps : la couronne (Louis XIV) et le trésor final (les premiers pas sur la Lune). */}
      {(carte.id === 'roi-louis14' || carte.id === 'fr-louis14') && <ObjetCache id="couronne" />}
      {carte.id === 'apollo' && <ObjetCache id="tresor" />}

      <PendantCeTemps carte={carte} />
      {/* Monuments : bouton « Voir en 3D » (seulement si un modèle 3D existe) */}
      <Vue3D idCarte={carte.id} titre={carte.titre} />

      {cosmique && (
        <p className="carte__repere">
          Si l'univers tenait en un an : <span className="carte__repere-date">{cosmique}</span>
        </p>
      )}

      {/* Volet « Comment on le sait ? » : la source des fiches complètes y est rangée. */}
      {preuve && (
        <CommentOnLeSait idCarte={carte.id} preuve={preuve} source={complete ? carte.source : null} sourcesPlusHaut={Boolean(TEXTES[carte.id])} />
      )}

      {complete && !preuve && (
        <p className="carte__source">
          Source :{' '}
          {carte.source.url ? (
            <a href={carte.source.url} target="_blank" rel="noreferrer">{carte.source.texte}</a>
          ) : (
            carte.source.texte
          )}
        </p>
      )}
    </section>
  );
}

// La date de la période est déjà affichée : on l'enlève du début du résumé.
function sansDates(texte) {
  const t = texte.replace(/^(De|Depuis) [^:]{1,60} : /, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// « Qui l'a inventé ? » : les espèces à qui on attribue l'invention, et un lien vers l'arbre humain.
function QuiLaInvente({ carte }) {
  const voirDansLArbre = () => {
    demanderInvention(carte.id);
    // Depuis l'accueil, on va sur la page Humains (elle lira la demande en s'ouvrant).
    if (!document.getElementById('arbre-humain')) allerVers(lienEtage('humains'));
  };
  return (
    <div className="carte__invention">
      <p className="carte__sous-titre">Qui l’a inventé ?</p>
      <ul className="carte__auteurs">
        {carte.auteurs.map((a) => (
          <li key={a.espece}>
            <em>{NOM_ESPECE[a.espece]}</em>
            {' · '}
            {a.lien === 'probable' ? 'hypothèse la plus courante' : 'possible, mais discuté'}
          </li>
        ))}
      </ul>
      {carte.note && <p className="carte__texte carte__note">{carte.note}</p>}
      {carte.sources && (
        <p className="carte__source">
          Sources :{' '}
          {carte.sources.map((k, i) => (
            <span key={k}>
              {i > 0 && ' ; '}
              <a href={SOURCES[k].url} target="_blank" rel="noreferrer">
                {SOURCES[k].nom}<span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
              </a>
            </span>
          ))}
          {carte.ref && <> ; étude : {carte.ref}</>}.
        </p>
      )}
      <button type="button" className="carte__bouton-invention" onClick={voirDansLArbre}>
        <span className="bouton-inventions__losange" aria-hidden="true" /> Voir dans l’arbre des espèces humaines
      </button>
    </div>
  );
}
