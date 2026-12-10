import { useEffect, useRef, useState } from 'react';
import { cheminActuel, surChangementDePage } from '../lib/route.js';

// Menu déroulant « Explorer » de l'en-tête (ordinateur) : les pages qui ne sont pas des étages.
// Accessible : bouton avec aria-expanded, Échap referme et rend le focus, un clic ailleurs referme,
// et le menu se ferme quand on change de page.
const LIENS = [
  { lien: '/explorer', nom: 'Le chemin du temps', actif: (c) => c === '/explorer' },
  { lien: '/apprendre', nom: 'Apprendre', actif: (c) => c === '/apprendre' },
  { lien: '/ensemble', nom: 'Tout voir', actif: (c) => c === '/ensemble' },
  { lien: '/ensemble/vie', nom: 'Vue d’ensemble', actif: (c) => c.startsWith('/ensemble/') },
  { lien: '/recit', nom: 'Récit', actif: (c) => c === '/recit' },
  { lien: '/carte', nom: 'Planisphère', essai: 'bêta', actif: (c) => c === '/carte' },
  { lien: '/ma-vie', nom: 'Ma vie', actif: (c) => c.startsWith('/ma-vie') },
  { lien: '/visites', nom: 'Visites', actif: (c) => c.startsWith('/visites') },
  { lien: '/classe', nom: 'Classe', actif: (c) => c.startsWith('/classe') },
  { lien: '/spirale', nom: 'Spirale', essai: 'essai', actif: (c) => c === '/spirale' },
];

export default function MenuExplorer({ accueil }) {
  const [ouvert, setOuvert] = useState(false);
  const boite = useRef(null);
  const bouton = useRef(null);
  const chemin = accueil ? '/explorer' : cheminActuel();
  const courant = LIENS.find((l) => l.actif(chemin));

  useEffect(() => {
    if (!ouvert) return undefined;
    const touche = (e) => {
      if (e.key === 'Escape') { setOuvert(false); bouton.current?.focus(); }
    };
    const clic = (e) => { if (!boite.current?.contains(e.target)) setOuvert(false); };
    const fermer = () => setOuvert(false);
    document.addEventListener('keydown', touche);
    document.addEventListener('pointerdown', clic);
    const arreter = surChangementDePage(fermer);
    return () => {
      document.removeEventListener('keydown', touche);
      document.removeEventListener('pointerdown', clic);
      arreter();
    };
  }, [ouvert]);

  return (
    <div className="explorer" ref={boite}>
      <button
        type="button"
        ref={bouton}
        className="entete__lien explorer__bouton"
        aria-expanded={ouvert}
        aria-controls="menu-explorer"
        aria-current={courant ? 'page' : undefined}
        onClick={() => setOuvert((o) => !o)}
      >
        {courant ? courant.nom : 'Explorer'}
        <span className="explorer__chevron" aria-hidden="true">▾</span>
      </button>
      {ouvert && (
        <ul id="menu-explorer" className="explorer__liste">
          {LIENS.map((l) => (
            <li key={l.lien}>
              <a
                href={l.lien}
                className="entete__lien explorer__lien"
                aria-current={l === courant ? 'page' : undefined}
                onClick={() => setOuvert(false)}
              >
                {l.nom}
                {l.essai && <span className="entete__essai">{l.essai}</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
