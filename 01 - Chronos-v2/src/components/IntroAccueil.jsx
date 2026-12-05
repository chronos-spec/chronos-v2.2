import { useEffect, useRef } from 'react';
import { RecitDefilant } from './Recit.jsx';
import { TEXTE_ACCUEIL, SEO_ACCUEIL } from '../data/seo.js';

// Page d'accueil : d'abord l'animation qui défile (du Big Bang à aujourd'hui, au doigt ou à la molette),
// puis le choix entre deux chemins : « Explorer » (le chemin du temps et la frise) ou
// « Apprendre » (visites guidées, mode classe…).
// « Passer l'intro » reste visible pendant l'animation. Qui est déjà venu arrive directement au choix.

const CLE = 'odyssea-intro-vue';

export default function IntroAccueil() {
  const choix = useRef(null);
  const titre = useRef(null);

  const allerAuChoix = (doux = true) => {
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    choix.current?.scrollIntoView({ behavior: doux && !calme ? 'smooth' : 'auto', block: 'start' });
    titre.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    document.title = SEO_ACCUEIL.titre;
    let dejaVu = false;
    try { dejaVu = localStorage.getItem(CLE) === '1'; } catch { /* stockage indisponible */ }
    if (dejaVu) requestAnimationFrame(() => allerAuChoix(false));
    else window.scrollTo(0, 0);
    // Arrivé au choix une fois : la prochaine visite commence directement là.
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { try { localStorage.setItem(CLE, '1'); } catch { /* rien */ } }
    }, { threshold: 0.5 });
    if (choix.current) obs.observe(choix.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="intro-acc">
      <button type="button" className="intro-acc__passer verre" onClick={() => allerAuChoix()}>
        Passer l’intro ↓
      </button>

      <RecitDefilant />

      <section ref={choix} className="intro-acc__choix" aria-labelledby="titre-accueil">
        <p className="intro-acc__sur-titre">13,8 milliards d’années vous attendent</p>
        <h1 id="titre-accueil" ref={titre} tabIndex={-1}>Odyssea Temporis</h1>
        <p className="intro-acc__question">Comment voulez-vous voyager ?</p>

        <div className="intro-acc__cartes">
          <a className="intro-acc__carte intro-acc__carte--explorer" href="/explorer">
            <span className="intro-acc__icone" aria-hidden="true">🧭</span>
            <span className="intro-acc__nom">Explorer</span>
            <span className="intro-acc__texte">Voyager librement dans toute l’histoire, du Big Bang à aujourd’hui.</span>
          </a>
          <a className="intro-acc__carte intro-acc__carte--apprendre" href="/apprendre">
            <span className="intro-acc__icone" aria-hidden="true">🎓</span>
            <span className="intro-acc__nom">Apprendre</span>
            <span className="intro-acc__texte">Visites guidées, mode classe, récit : l’histoire racontée pas à pas.</span>
          </a>
        </div>

        {/* Texte de présentation (référencement) : le même que sur la page pré-rendue. */}
        <p className="intro-acc__seo">{TEXTE_ACCUEIL}</p>
      </section>
    </div>
  );
}
