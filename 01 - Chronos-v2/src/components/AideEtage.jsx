import { useEffect, useState } from 'react';
import { lancerVisiteEtage } from './VisiteEtage.jsx';

// En haut de chaque page d'étage : « Comment lire cet étage ? » lance la visite automatique de l'étage
// (VisiteEtage.jsx), qui ouvre elle-même les pages et les outils.
// À la première arrivée sur un étage, une petite bulle propose la visite (mémorisé, une fois par étage).
export default function AideEtage({ etage, nom }) {
  const cle = `chronos-aide-${etage}`;
  const [bulle, setBulle] = useState(false);
  useEffect(() => {
    try { setBulle(!localStorage.getItem(cle)); } catch { /* rien */ }
  }, [cle]);
  const vu = () => {
    setBulle(false);
    try { localStorage.setItem(cle, '1'); } catch { /* rien */ }
  };
  return (
    <div className="aide-etage__rappel">
      <button type="button" className="aide-etage__bouton" onClick={() => { vu(); lancerVisiteEtage(etage); }}>
        <span aria-hidden="true">?</span> Comment lire cet étage ?
      </button>
      {bulle && (
        <div className="aide-etage__bulle verre" role="note">
          <p><strong>Première fois dans l’étage {nom} ?</strong> Une visite d’une minute vous montre comment le lire.</p>
          <div className="decouvrir__actions">
            <button type="button" className="decouvrir__petit" onClick={() => { vu(); lancerVisiteEtage(etage); }}>C’est parti</button>
            <button type="button" className="decouvrir__petit decouvrir__petit--discret" onClick={vu}>Plus tard</button>
          </div>
        </div>
      )}
    </div>
  );
}
