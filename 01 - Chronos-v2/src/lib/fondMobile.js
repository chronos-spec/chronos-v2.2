// Téléphone : deux effets de défilement, branchés une seule fois au démarrage.
// 1. Le fond de la page prend la couleur de l'étage à l'écran (body[data-fond]).
// 2. Dès qu’on fait défiler, la page se dézoome de 25 % (75 % de la taille) pour voir
//    plus loin et repérer l'étape voulue ; elle revient à 100 % dès qu'on ralentit.

const ECHELLE_DEZOOM = 0.75;
const VITESSE_DEZOOM = 0.02; // dézoom dès qu’on fait défiler, quelle que soit la vitesse
const ATTENTE_RETOUR = 220; // ms sans défilement rapide avant de revenir à 100 %

import { imageDe } from './images.js';

// Images de fond par étage (Wikipédia) : la Terre qui se forme pour l'étage Terre.
const IMAGES_FOND = { terre: 'Formation et évolution du Système solaire' };

export function brancherFondMobile() {
  Object.entries(IMAGES_FOND).forEach(([, titre]) => {
    imageDe(titre, 1280).then((r) => { if (r) document.body.style.setProperty('--fond-image', `url("${r.src}")`); });
  });
  const mobile = window.matchMedia('(max-width: 699px)');
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  // La position de défilement, quel que soit l'élément qui défile (iPhone : parfois le body).
  const hauteurDefilee = () => Math.max(window.scrollY, document.scrollingElement?.scrollTop || 0, document.body.scrollTop || 0);
  let precedent = hauteurDefilee();
  let instant = performance.now();
  let image = 0;
  let minuterie = 0;
  let dezoome = false;

  const etageCourant = () => {
    const milieu = window.innerHeight * 0.4;
    for (const s of document.querySelectorAll('section.etage[data-etage]')) {
      const r = s.getBoundingClientRect();
      if (r.top <= milieu && r.bottom > milieu) return s.dataset.etage;
    }
    return null;
  };

  const tour = () => {
    image = 0;
    // On cherche le contenu à chaque fois : il peut apparaître après le démarrage.
    const contenu = document.getElementById('contenu');
    // Le fond prend la couleur de l'étage à l'écran (téléphone et ordinateur).
    const id = etageCourant();
    if (id) document.body.dataset.etage = id;
    else delete document.body.dataset.etage;
    // Le dézoom : téléphone seulement, et jamais sur la page Récit (la vidéo doit remplir l'écran).
    // …ni sur le chemin du téléphone (il a déjà son propre mouvement).
    const chemin = document.querySelector('.chemin-m');
    const surChemin = chemin && chemin.getBoundingClientRect().bottom > window.innerHeight * 0.5;
    if (!mobile.matches || document.querySelector('.recit-defil') || surChemin) {
      contenu?.classList.remove('contenu--dezoom');
      return;
    }

    const y = hauteurDefilee();
    const maintenant = performance.now();
    const vitesse = Math.abs(y - precedent) / Math.max(1, maintenant - instant);
    precedent = y;
    instant = maintenant;
    if (contenu && !calme.matches) {
      // Le zoom se fait autour du milieu de l'écran : ce qu'on regarde reste en place.
      contenu.style.transformOrigin = `50% ${y + window.innerHeight / 2}px`;
      if (vitesse > VITESSE_DEZOOM && !dezoome) {
        dezoome = true;
        contenu.classList.add('contenu--dezoom');
      }
      if (dezoome) {
        clearTimeout(minuterie);
        minuterie = setTimeout(() => {
          dezoome = false;
          document.getElementById('contenu')?.classList.remove('contenu--dezoom');
        }, ATTENTE_RETOUR);
      }
    }
  };
  const demander = () => { if (!image) image = requestAnimationFrame(tour); };
  // « capture » : on entend aussi le défilement du body ou d'un autre conteneur.
  document.addEventListener('scroll', demander, { passive: true, capture: true });
  window.addEventListener('touchmove', demander, { passive: true });
  window.addEventListener('resize', demander);
  demander();
}

export { ECHELLE_DEZOOM };
