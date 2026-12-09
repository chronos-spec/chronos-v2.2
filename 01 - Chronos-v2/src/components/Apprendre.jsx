import { useEffect, useRef } from 'react';
import { VISITES } from '../data/visites.js';
import { SEO_PAGES, avecNom } from '../data/seo.js';

// Page « Apprendre » : tout ce qui raconte l'histoire pas à pas.
// Les grandes entrées (visites, mode classe, récit, méthodes). Les visites elles-mêmes sont listées
// seulement dans la rubrique « Visites guidées » (/visites).

const ENTREES = [
  { lien: '/visites', icone: '🎧', nom: 'Les visites guidées', texte: `${VISITES.length} histoires de 3 minutes environ, racontées étape par étape.` },
  { lien: '/classe', icone: '🏫', nom: 'Le mode classe', texte: 'Pour les enseignants : des parcours à projeter et des fiches d’activité avec corrigé.' },
  { lien: '/recit', icone: '🎬', nom: 'Le récit', texte: '13,8 milliards d’années en une minute de vidéo, avec le son ou les sous-titres.' },
  { lien: '/methodes', icone: '🔬', nom: 'Comment on le sait ?', texte: 'Les méthodes des savants pour dater les roches, les fossiles et les objets.' },
  { lien: '/ma-vie', icone: '🎂', nom: 'Ma vie dans l’histoire', texte: 'Votre date de naissance, placée sur la frise de l’univers.' },
];

export default function Apprendre() {
  const titre = useRef(null);
  useEffect(() => {
    document.title = avecNom(SEO_PAGES.apprendre.titre);
    window.scrollTo(0, 0);
    titre.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article className="apprendre">
      <header className="apprendre__tete">
        <h1 ref={titre} tabIndex={-1}>Apprendre</h1>
        <p>L’histoire de l’univers, racontée pas à pas. Choisissez par où commencer.</p>
      </header>

      <ul className="apprendre__entrees">
        {ENTREES.map((e) => (
          <li key={e.lien}>
            <a href={e.lien} className="apprendre__entree">
              <span className="apprendre__icone" aria-hidden="true">{e.icone}</span>
              <span className="apprendre__nom">{e.nom}</span>
              <span className="apprendre__texte">{e.texte}</span>
            </a>
          </li>
        ))}
      </ul>

    </article>
  );
}
