import { useEffect, useId, useRef, useState } from 'react';
import { COULEURS_UNIES, lireFond, enregistrerFond } from '../lib/fond.js';

// Le bouton « Fond » de l'en-tête : choisir le fond d'écran (ambiance de l'étage, nuit étoilée,
// couleur unie, image de la période). Un petit menu (non bloquant) avec de vrais boutons radio.
const MODES = [
  { id: 'etage', nom: 'Ambiance de l’étage', texte: 'Une couleur par étage (par défaut).' },
  { id: 'etoiles', nom: 'Nuit étoilée', texte: 'Le ciel étoilé, partout.' },
  { id: 'nebuleuse', nom: 'Nébuleuse', texte: 'Des nuages de gaz roses et bleus, comme vus par un télescope.' },
  { id: 'aurore', nom: 'Aurore boréale', texte: 'Des voiles verts et violets qui ondulent lentement.' },
  { id: 'crepuscule', nom: 'Crépuscule', texte: 'Le ciel juste après le coucher du soleil.' },
  { id: 'abysses', nom: 'Abysses', texte: 'Le bleu profond de l’océan, traversé de rayons de lumière.' },
  { id: 'periode', nom: 'Image de la période', texte: 'Une image de l’époque que vous regardez, assombrie pour rester lisible.' },
  { id: 'espace', nom: 'Photo de l’espace', texte: 'Les « Piliers de la création », photographiés par le télescope James Webb.' },
  { id: 'uni', nom: 'Couleur unie', texte: 'Un fond calme, sans décor.' },
];

export default function ChoixFond({ integre = false }) {
  const [ouvert, setOuvert] = useState(false);
  const [fond, setFond] = useState(lireFond);
  const idMenu = useId();
  const idNoms = useId();
  const racine = useRef(null);
  const bouton = useRef(null);

  const choisir = (f) => {
    setFond(f);
    enregistrerFond(f);
  };

  // Clic à côté ou Échap : on referme (et le focus revient au bouton avec Échap).
  useEffect(() => {
    if (!ouvert) return undefined;
    const clic = (e) => { if (!racine.current?.contains(e.target)) setOuvert(false); };
    const touche = (e) => {
      if (e.key === 'Escape') { setOuvert(false); bouton.current?.focus(); }
    };
    document.addEventListener('pointerdown', clic);
    document.addEventListener('keydown', touche);
    return () => { document.removeEventListener('pointerdown', clic); document.removeEventListener('keydown', touche); };
  }, [ouvert]);

  const options = (
    <>
          <fieldset className="fond-choix__groupe">
            <legend className="fond-choix__titre">Fond d’écran</legend>
            {MODES.map((m) => (
              <label key={m.id} className="fond-choix__option">
                <input
                  type="radio"
                  name={`${idNoms}-mode`}
                  value={m.id}
                  checked={fond.mode === m.id}
                  onChange={() => choisir({ ...fond, mode: m.id })}
                />
                <span className={`fond-choix__apercu fond-apercu--${m.id}`} aria-hidden="true" />
                <span>
                  <span className="fond-choix__nom">{m.nom}</span>
                  <span className="fond-choix__texte">{m.texte}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {fond.mode === 'uni' && (
            <fieldset className="fond-choix__groupe">
              <legend className="fond-choix__titre">Couleur</legend>
              <p className="fond-choix__texte">Sombres, ou claires (le site passe alors en mode clair).</p>
              <div className="fond-choix__couleurs">
                {COULEURS_UNIES.map((c) => (
                  <label key={c.id} className="fond-choix__couleur" style={{ '--c': c.valeur }}>
                    <input
                      type="radio"
                      name={`${idNoms}-couleur`}
                      value={c.id}
                      checked={fond.couleur === c.id}
                      onChange={() => choisir({ ...fond, couleur: c.id })}
                    />
                    <span className="fond-choix__pastille" aria-hidden="true" />
                    <span className="fond-choix__couleur-nom">{c.nom}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
    </>
  );

  // Dans le menu du téléphone : les choix directement, sans bouton.
  if (integre) return <div className="fond-choix fond-choix--integre">{options}</div>;

  return (
    <div className="fond-choix fond-choix--entete" ref={racine}>
      <button
        ref={bouton}
        type="button"
        className="fond-choix__bouton"
        aria-expanded={ouvert}
        aria-controls={idMenu}
        onClick={() => setOuvert((o) => !o)}
      >
        <span className="fond-choix__icone" aria-hidden="true" />
        <span className="fond-choix__mot">Fond</span>
        <span className="sr-only"> d’écran</span>
      </button>
      {ouvert && (
        <div id={idMenu} className="fond-choix__menu">
          {options}
        </div>
      )}
    </div>
  );
}
