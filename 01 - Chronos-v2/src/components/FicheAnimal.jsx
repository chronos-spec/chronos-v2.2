import ObjetCache from './ObjetCache.jsx';
import { useId, useState } from 'react';
import { FICHES_ANIMAUX } from '../data/fichesAnimaux.js';
import { PLACE_ANIMAL, GROUPE_PAR_ID, chemin } from '../data/phylogenie.js';

// « Infos complémentaires » d'un animal du bestiaire : un bouton qui déplie la fiche détaillée
// (sens du nom, régime, lieux, découverte, mode de vie, « Le saviez-vous ? », débats, famille).
// Bouton natif + aria-expanded : utilisable au clavier et annoncé par les lecteurs d'écran.
export default function FicheAnimal({ id, ouvertDepart = false, onBasculer }) {
  const [ouvert, setOuvert] = useState(ouvertDepart);
  const idZone = useId();
  const fiche = FICHES_ANIMAUX[id];
  if (!fiche) return null;

  const basculer = () => {
    setOuvert((o) => !o);
    onBasculer?.(!ouvert);
  };

  // La famille : les 4 derniers groupes de son chemin dans l'arbre du vivant (le chemin complet est trop long).
  const toute = PLACE_ANIMAL[id] ? chemin(PLACE_ANIMAL[id]).map((g) => GROUPE_PAR_ID[g]?.nom).filter(Boolean) : [];
  const famille = toute.slice(-4);
  const coupe = toute.length > famille.length;

  const lignes = [
    ['Son nom', fiche.sens],
    ['Il mangeait', fiche.regime],
    ['Fossiles trouvés', fiche.lieux],
    ['Découverte', fiche.decouverte],
  ].filter(([, v]) => v);

  return (
    <div className={ouvert ? 'fiche-animal fiche-animal--ouverte' : 'fiche-animal'}>
      <button type="button" className="fiche-animal__bouton" aria-expanded={ouvert} aria-controls={idZone} onClick={basculer}>
        {ouvert ? 'Masquer les infos' : 'Infos complémentaires'}
        <span className="fiche-animal__chevron" aria-hidden="true" />
      </button>
      <div id={idZone} className="fiche-animal__zone" hidden={!ouvert}>
        {lignes.length > 0 && (
          <dl className="fiche-animal__liste">
            {lignes.map(([t, v]) => (
              <div key={t}><dt>{t}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        )}
        {fiche.vie && (
          <>
            <p className="fiche-animal__titre">Comment il vivait</p>
            <p className="fiche-animal__texte">{fiche.vie}</p>
          </>
        )}
        {fiche.saviez && (
          <div className="fiche-animal__encadre">
            <p className="fiche-animal__titre">Le saviez-vous ?</p>
            <p className="fiche-animal__texte">{fiche.saviez}</p>
          </div>
        )}
        {fiche.debat && (
          <p className="fiche-animal__debat">
            <span aria-hidden="true">? </span><strong>Encore discuté : </strong>{fiche.debat}
          </p>
        )}
        {id === 'hallucigenia' && <ObjetCache id="trilobite" />}
        {famille.length > 0 && (
          <>
            <p className="fiche-animal__titre">Sa famille dans l’arbre du vivant</p>
            <ol className="fiche-animal__famille" aria-label="Du groupe le plus large au plus précis">
              {coupe && <li aria-hidden="true">…</li>}
              {famille.map((n) => <li key={n}>{n}</li>)}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}
