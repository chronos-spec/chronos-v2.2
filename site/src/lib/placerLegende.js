import { useEffect } from 'react';

// La légende des visites (« Découvrir le site », « Comment lire cet étage ? ») ne doit jamais cacher
// l'élément qu'elle montre (.decouvrir-cible) : si celui-ci est dans la moitié basse de l'écran,
// la légende passe en haut ; sinon elle reste en bas. Vérifié toutes les 300 ms pendant la visite
// (la page défile, des cartes s'ouvrent…). Si l'élément reste caché malgré tout, on le fait défiler.
export function usePlacementLegende(actif, refLegende) {
  useEffect(() => {
    if (!actif) return undefined;
    const placer = () => {
      const leg = refLegende.current;
      const cible = document.querySelector('.decouvrir-cible');
      if (!leg) return;
      if (!cible) { leg.dataset.place = 'bas'; return; }
      const r = cible.getBoundingClientRect();
      const h = window.innerHeight;
      const centre = r.top + Math.min(r.height, h) / 2;
      const place = centre > h * 0.55 ? 'haut' : 'bas';
      if (leg.dataset.place !== place) leg.dataset.place = place;
      // Encore caché (élément très grand ou mal placé) : on le fait défiler juste ce qu'il faut.
      const l = leg.getBoundingClientRect();
      const chevauche = r.bottom > l.top && r.top < l.bottom && r.height < h * 0.5;
      if (chevauche) {
        const decalage = place === 'haut' ? r.top - (l.bottom + 16) : r.bottom - (l.top - 16);
        window.scrollBy({ top: decalage, behavior: 'auto' });
      }
    };
    placer();
    const t = setInterval(placer, 300);
    return () => clearInterval(t);
  }, [actif, refLegende]);
}
