// Niveau de détail de la frise (étage Vie) : trois boutons, un seul allumé à la fois.
//   « Ères »          : quatre grands blocs (Précambrien, Paléozoïque, Mésozoïque, Cénozoïque) ;
//   « Périodes »      : toutes les périodes repliées, côte à côte (la vue d'ensemble) ;
//   « Tout le détail » : toutes les périodes dépliées, avec leurs événements et leurs animaux.
// valeur vaut null quand on a replié ou déplié à la main un mélange de périodes : aucun bouton n'est allumé.
const NIVEAUX = [
  { id: 'eres', nom: 'Ères' },
  { id: 'periodes', nom: 'Périodes' },
  { id: 'detail', nom: 'Tout le détail' },
];

export default function ChoixRepli({ valeur, onChanger }) {
  return (
    <div className="repli" role="group" aria-label="Niveau de détail de la frise">
      <span className="repli__libelle" aria-hidden="true">Afficher</span>
      {NIVEAUX.map((n) => (
        <button
          key={n.id}
          type="button"
          className="repli__bouton"
          aria-pressed={valeur === n.id}
          onClick={() => onChanger(n.id)}
        >
          {n.nom}
        </button>
      ))}
    </div>
  );
}
