import { useEffect, useRef } from 'react';
import { VAISSEAU } from './CheminTemps.jsx';
import { useEstMobile } from '../lib/mobile.js';

// Téléphone : le vaisseau des deux enfants descend le long de la ligne du temps.
// Il reste au milieu de l'écran, posé sur la ligne ; son moteur s'allume quand on défile.
// Il n'apparaît que lorsqu'une ligne du temps est à l'écran. Pur décor : caché aux lecteurs d'écran.
export default function VaisseauMobile() {
  const mobile = useEstMobile();
  const ref = useRef(null);
  useEffect(() => {
    if (!mobile) return undefined;
    const el = ref.current;
    let image = 0; let minuterie = 0;
    const tour = () => {
      image = 0;
      const milieu = window.innerHeight / 2;
      const surLigne = [...document.querySelectorAll('.lignev')].some((l) => {
        const r = l.getBoundingClientRect();
        return r.top < milieu && r.bottom > milieu;
      });
      el.classList.toggle('vaisseau-m--vu', surLigne);
    };
    const surDefil = () => {
      el.classList.add('vaisseau-m--avance');
      clearTimeout(minuterie);
      minuterie = setTimeout(() => el.classList.remove('vaisseau-m--avance'), 200);
      if (!image) image = requestAnimationFrame(tour);
    };
    window.addEventListener('scroll', surDefil, { passive: true });
    tour();
    return () => { window.removeEventListener('scroll', surDefil); cancelAnimationFrame(image); clearTimeout(minuterie); };
  }, [mobile]);
  if (!mobile) return null;
  return <svg ref={ref} className="vaisseau-m" viewBox="0 0 160 130" aria-hidden="true" dangerouslySetInnerHTML={{ __html: VAISSEAU }} />;
}
