import { useChasse, objetCherche, trouver } from '../lib/chasse.js';
import { OBJET_PAR_ID } from '../data/chasse.js';

// Un objet caché de la Chasse du temps. Posé à un endroit précis du site, il n'apparaît que
// pendant une chasse, et seulement quand c'est lui qu'on cherche (enquête en chaîne).
// C'est un vrai bouton (clavier, lecteur d'écran) qui scintille doucement.
export default function ObjetCache({ id, className = '' }) {
  const etat = useChasse();
  const cherche = objetCherche(etat);
  if (!cherche || cherche.id !== id) return null;
  const o = OBJET_PAR_ID[id];
  return (
    <button type="button" className={`objet-cache ${className}`} onClick={() => trouver(id)}>
      <span className="objet-cache__halo" aria-hidden="true" />
      <IconeObjet objet={o} />
      <span className="sr-only">Objet caché trouvé : {o.nom}. Le ramasser</span>
    </button>
  );
}

// Le dessin de l'objet : un émoji, sauf le ptérosaure (aucun émoji n'existe) dessiné en silhouette.
export function IconeObjet({ objet, taille = 34 }) {
  if (objet.id === 'pterosaure') {
    return (
      <svg className="objet-cache__icone" width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true">
        <path
          fill="#E0B15A"
          d="M2 30c10-2 18-6 24-12 2 3 3 6 6 8l6-6 2 2-3 6c6 0 12-3 18-8l7 1c-6 8-14 13-23 15l-4 7-3-1 2-6c-6 1-11 0-15-3-6 1-12 0-17-3z"
        />
        <circle cx="45" cy="26" r="1.6" fill="#1A1A1A" />
      </svg>
    );
  }
  return <span className="objet-cache__icone" aria-hidden="true" style={{ fontSize: taille }}>{objet.emoji}</span>;
}
