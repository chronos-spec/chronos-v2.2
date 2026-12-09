import { useEffect, useId, useRef, useState } from 'react';

// L'aide de l'étage Vie : comment lire la page, à la première visite.
// Elle s'ouvre seule la première fois (mémorisé dans le navigateur), puis un bouton
// « Comment lire cet étage ? » permet de la rouvrir. Ce n'est pas une fenêtre bloquante :
// un simple panneau en haut de la page, qu'on referme avec « J'ai compris » ou Échap.
const CLE = 'chronos-aide-vie';

const POINTS = [
  { signe: '⟷', titre: 'Lire la frise', texte: 'Le temps s’écoule du plus ancien au plus récent : de gauche à droite sur ordinateur (faites glisser la ligne de côté), de haut en bas sur téléphone. Les bandes de couleur sont les grandes ères, et chaque période a son nom au-dessus.' },
  { signe: 'i', titre: 'Le « i » : en savoir plus', texte: 'Touchez le nom d’une période marqué « i » pour ouvrir sa fiche : l’essentiel à retenir.' },
  { signe: '→', titre: 'La flèche : ouvrir la période', texte: 'Un nom suivi d’une flèche ouvre la page de la période : « En bref », tous ses animaux et toutes ses dates.' },
  { signe: '●', titre: 'Les animaux et les événements', texte: 'Touchez un point ou un animal sous la frise : sa fiche s’ouvre. « Infos complémentaires » donne le sens de son nom, ce qu’il mangeait, où on l’a trouvé…' },
  { signe: '⧗', titre: '« Pendant ce temps… »', texte: 'Dans une fiche, ce bloc montre ce qui se passait ailleurs à la même époque.' },
  { signe: '?', titre: '« Comment on le sait ? »', texte: 'Dans une fiche, ce volet explique la preuve (fossile, datation…) et si la date est sûre, approximative ou débattue.' },
  { signe: '⌕', titre: 'La recherche', texte: 'Tapez un nom (« baleine », « mammifères », « T. rex ») : la page vous emmène dans l’arbre, jusqu’à l’espèce ou au groupe.' },
  { signe: '❀', titre: 'L’arbre du vivant', texte: 'Plus bas, l’arbre se parcourt en zoomant : touchez une branche pour y entrer, de « tout le vivant » jusqu’à chaque espèce. † marque les espèces disparues.' },
  { signe: '⑂', titre: 'Qui est parent de qui ?', texte: 'Sous l’arbre, choisissez une espèce : son chemin depuis les premières cellules s’affiche, avec ses cousins les plus proches.' },
];

export default function AideVie() {
  const [ouverte, setOuverte] = useState(false);
  const idTitre = useId();
  const titre = useRef(null);
  const bouton = useRef(null);

  // Première visite : l'aide s'ouvre seule.
  useEffect(() => {
    try {
      if (!localStorage.getItem(CLE)) setOuverte(true);
    } catch { /* stockage indisponible : on n'ouvre pas d'office */ }
  }, []);

  const fermer = () => {
    setOuverte(false);
    try { localStorage.setItem(CLE, '1'); } catch { /* rien */ }
    requestAnimationFrame(() => bouton.current?.focus({ preventScroll: true }));
  };
  const ouvrir = () => {
    setOuverte(true);
    requestAnimationFrame(() => titre.current?.focus({ preventScroll: true }));
  };

  if (!ouverte) {
    return (
      <p className="aide-etage__rappel">
        <button ref={bouton} type="button" className="aide-etage__bouton" onClick={ouvrir}>
          <span aria-hidden="true">?</span> Comment lire cet étage ?
        </button>
      </p>
    );
  }

  return (
    <section
      className="aide-etage"
      aria-labelledby={idTitre}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } }}
    >
      <div className="aide-etage__tete">
        <p className="aide-etage__sur-titre">Bienvenue dans l’étage Vie</p>
        <h2 id={idTitre} ref={titre} tabIndex={-1} className="aide-etage__titre">Comment lire cette page</h2>
        <p className="aide-etage__intro">3,7 milliards d’années de vie, des premières cellules à nous. Voici comment explorer.</p>
      </div>
      <ol className="aide-etage__points">
        {POINTS.map((p) => (
          <li key={p.titre}>
            <span className="aide-etage__signe" aria-hidden="true">{p.signe}</span>
            <span>
              <strong>{p.titre}</strong>
              <span className="aide-etage__texte">{p.texte}</span>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className="bouton-principal aide-etage__ok" onClick={fermer}>J’ai compris, j’explore</button>
    </section>
  );
}
