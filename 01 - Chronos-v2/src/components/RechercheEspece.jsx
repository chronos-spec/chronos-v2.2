import { useId, useMemo, useState } from 'react';
import { TOUS } from '../data/arbreZoom.js';

// Page Vie : une grande barre pour chercher une espèce ou un groupe du vivant.
// On tape (sans se soucier des accents ni des majuscules), on choisit dans la liste,
// et l'arbre du vivant vole jusqu'à elle. Liste au clavier (flèches, Entrée, Échap).
const simple = (t) => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export default function RechercheEspece({ onChoisir }) {
  const [texte, setTexte] = useState('');
  const [actif, setActif] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  const resultats = useMemo(() => {
    const q = simple(texte);
    if (q.length < 2) return [];
    const trouves = TOUS.filter((n) => n.nom && (simple(n.nom).includes(q) || simple(n.latin).includes(q)));
    // Les noms qui commencent par la recherche d'abord, puis les espèces avant les groupes.
    return trouves
      .sort((a, b) => (simple(b.nom).startsWith(q) - simple(a.nom).startsWith(q)) || ((a.type === 'espece' ? 0 : 1) - (b.type === 'espece' ? 0 : 1)))
      .slice(0, 8);
  }, [texte]);

  const choisir = (n) => {
    if (!n) return;
    onChoisir(n.type === 'espece' ? { feuille: n.idFeuille } : { groupe: n.id });
    setTexte(n.nom);
    setOuvert(false);
    document.getElementById('titre-arbre-vivant')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="recherche-espece" role="search">
      <label htmlFor={`${id}-champ`} className="recherche-espece__label">Chercher une espèce vivante</label>
      <input
        id={`${id}-champ`}
        className="recherche-espece__champ"
        type="search"
        placeholder="Baleine bleue, tyrannosaure, chêne…"
        autoComplete="off"
        role="combobox"
        aria-expanded={ouvert && resultats.length > 0}
        aria-controls={`${id}-liste`}
        aria-activedescendant={ouvert && resultats[actif] ? `${id}-r${actif}` : undefined}
        value={texte}
        onChange={(e) => { setTexte(e.target.value); setActif(0); setOuvert(true); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActif((a) => Math.min(resultats.length - 1, a + 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActif((a) => Math.max(0, a - 1)); }
          if (e.key === 'Enter') { e.preventDefault(); choisir(resultats[actif]); }
          if (e.key === 'Escape') setOuvert(false);
        }}
      />
      {ouvert && texte.length >= 2 && (
        <ul id={`${id}-liste`} className="recherche-espece__liste" role="listbox">
          {resultats.length === 0 && <li className="recherche-espece__vide">Aucune espèce trouvée.</li>}
          {resultats.map((n, i) => (
            <li
              key={n.id}
              id={`${id}-r${i}`}
              role="option"
              aria-selected={i === actif}
              className="recherche-espece__item"
              onMouseDown={(e) => { e.preventDefault(); choisir(n); }}
            >
              <span className="recherche-espece__nom">{n.nom}</span>
              <span className="recherche-espece__type">{n.type === 'espece' ? 'espèce' : 'groupe'}{n.latin ? ` · ${n.latin}` : ''}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
