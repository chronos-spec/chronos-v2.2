import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { allerVers } from '../lib/route.js';

// « Découvrir le site » : une visite automatique d'environ une minute.
// Le site se montre tout seul, étape par étape, avec une légende qui explique chaque geste.
// - Bouton dans l'en-tête ; à la première visite, une bulle avec une flèche invite à cliquer.
// - Pause / Reprendre, Précédent / Suivant, Quitter (ou Échap) à tout moment.
// - Si l'appareil demande moins d'animations, on passe d'une étape à l'autre sans défilement animé.

const CLE_VU = 'odyssea-decouvrir-vu'; // la bulle d'invitation ne s'affiche qu'une fois
const DUREE = 7500; // durée d'une étape (ms) : 8 étapes ≈ 1 minute

const doux = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const defiler = (el, bloc = 'start') => el?.scrollIntoView({ behavior: doux() ? 'smooth' : 'auto', block: bloc });
// Attend qu'un élément existe (la page vient peut-être de changer), puis agit.
function quand(selecteur, action, essais = 20) {
  const el = document.querySelector(selecteur);
  if (el) action(el);
  else if (essais > 0) setTimeout(() => quand(selecteur, action, essais - 1), 150);
}

// Les étapes : un texte, une action, et l'élément à mettre en lumière.
const ETAPES = [
  {
    texte: 'Bienvenue ! Odyssea Temporis est une frise du temps géante : six étages, du Big Bang à aujourd’hui.',
    action: () => { allerVers('/'); window.scrollTo({ top: 0, behavior: doux() ? 'smooth' : 'auto' }); },
    cible: '#titre-accueil',
  },
  {
    texte: 'Faites défiler la page : chaque étage est une grande époque. Ici, l’Univers.',
    action: () => quand('#univers', (el) => defiler(el)),
    cible: '#univers',
  },
  {
    texte: 'Touchez un point de la frise : sa carte s’ouvre, avec une image, une date et une explication.',
    action: () => quand('#univers .point', (el) => { if (el.getAttribute('aria-expanded') !== 'true') el.click(); defiler(el, 'center'); }),
    cible: '#univers .point',
  },
  {
    texte: 'Chaque étage a sa propre page, avec une frise plus détaillée que l’on peut zoomer. Voici la Vie.',
    action: () => allerVers('/vie'),
    cible: 'main h1',
  },
  {
    texte: 'Chaque période a aussi sa page : « En bref », les animaux de l’époque et toutes les dates. Ici, le Jurassique.',
    action: () => { allerVers('/vie/jurassique'); setTimeout(() => quand('#titre-bestiaire', (el) => defiler(el)), 600); },
    cible: '#titre-bestiaire',
  },
  {
    texte: 'L’arbre généalogique des humains : qui descend de qui, de Toumaï à nous.',
    action: () => { allerVers('/humains'); setTimeout(() => quand('#arbre-humain', (el) => defiler(el)), 600); },
    cible: '#arbre-humain',
  },
  {
    texte: 'La loupe, en haut à gauche, retrouve n’importe quel événement, période ou espèce.',
    action: () => window.scrollTo({ top: 0, behavior: doux() ? 'smooth' : 'auto' }),
    cible: '.loupe-recherche',
  },
  {
    texte: 'À vous de jouer ! Le bouton Jeu cache des quiz et des badges partout sur le site. Bon voyage dans le temps.',
    action: () => { allerVers('/'); window.scrollTo({ top: 0, behavior: 'auto' }); },
    cible: '.jeu__bouton',
  },
];

export default function Decouvrir() {
  const [etape, setEtape] = useState(-1); // -1 = visite fermée
  const [pause, setPause] = useState(false);
  const [invitation, setInvitation] = useState(false);
  const bouton = useRef(null);
  const legende = useRef(null);
  const enCours = etape >= 0;

  // Première visite : la bulle d'invitation (une seule fois, mémorisée dans le navigateur).
  useEffect(() => {
    try {
      if (!localStorage.getItem(CLE_VU)) setInvitation(true);
    } catch { /* stockage indisponible : pas de bulle */ }
  }, []);
  const fermerInvitation = () => {
    setInvitation(false);
    try { localStorage.setItem(CLE_VU, '1'); } catch { /* rien */ }
  };

  const commencer = () => {
    fermerInvitation();
    setPause(false);
    setEtape(0);
  };
  const quitter = () => {
    setEtape(-1);
    requestAnimationFrame(() => bouton.current?.focus());
  };

  // Chaque étape : on joue son action et on met son élément en lumière.
  useEffect(() => {
    if (!enCours) return undefined;
    const e = ETAPES[etape];
    e.action();
    let el = null;
    const t = setTimeout(() => {
      el = document.querySelector(e.cible);
      el?.classList.add('decouvrir-cible');
    }, 500);
    return () => {
      clearTimeout(t);
      document.querySelectorAll('.decouvrir-cible').forEach((x) => x.classList.remove('decouvrir-cible'));
    };
  }, [etape, enCours]);

  // Avance automatique (sauf en pause).
  useEffect(() => {
    if (!enCours || pause) return undefined;
    const t = setTimeout(() => {
      if (etape < ETAPES.length - 1) setEtape(etape + 1);
      else quitter();
    }, DUREE);
    return () => clearTimeout(t);
  }, [etape, pause, enCours]);

  // Échap : quitter la visite (ou fermer la bulle).
  useEffect(() => {
    const touche = (ev) => {
      if (ev.key !== 'Escape') return;
      if (enCours) quitter();
      else if (invitation) fermerInvitation();
    };
    document.addEventListener('keydown', touche);
    return () => document.removeEventListener('keydown', touche);
  }, [enCours, invitation]);

  // Au départ, le focus va sur la légende (le lecteur d'écran la lit).
  useEffect(() => {
    if (enCours && etape === 0) legende.current?.focus({ preventScroll: true });
  }, [enCours, etape]);

  return (
    <div className="decouvrir">
      <button
        type="button"
        ref={bouton}
        className="decouvrir__bouton"
        aria-pressed={enCours}
        aria-label={enCours ? 'Arrêter la visite du site' : 'Découvrir le site en une minute'}
        onClick={enCours ? quitter : commencer}
      >
        <span className="decouvrir__icone" aria-hidden="true">{enCours ? '■' : '▶'}</span>
        {enCours ? <span className="decouvrir__mot">Arrêter<span className="sr-only"> la visite</span></span> : <span className="decouvrir__mot">Découvrir<span className="decouvrir__suite"> le site</span></span>}
      </button>

      {invitation && !enCours && (
        <div className="decouvrir__bulle verre" role="note">
          <span className="decouvrir__fleche" aria-hidden="true" />
          <p>
            <strong>Première visite ?</strong> Découvrez le site en 1 minute : il se montre tout seul.
          </p>
          <div className="decouvrir__actions">
            <button type="button" className="decouvrir__petit" onClick={commencer}>C’est parti</button>
            <button type="button" className="decouvrir__petit decouvrir__petit--discret" onClick={fermerInvitation} aria-label="Fermer l’invitation">
              Plus tard
            </button>
          </div>
        </div>
      )}

      {/* La légende est posée directement dans la page (portail) : l'en-tête, en verre flouté,
          empêcherait sinon de la fixer en bas de l'écran. */}
      {enCours && createPortal(
        <section className="decouvrir__legende verre" aria-label="Visite du site" tabIndex={-1} ref={legende}>
          <p className="decouvrir__etape">Étape {etape + 1} sur {ETAPES.length}</p>
          <p className="decouvrir__texte" aria-live="polite">{ETAPES[etape].texte}</p>
          <div className="decouvrir__progres" aria-hidden="true">
            <span key={`${etape}-${pause}`} className={pause ? 'decouvrir__barre decouvrir__barre--pause' : 'decouvrir__barre'} style={{ animationDuration: `${DUREE}ms` }} />
          </div>
          <div className="decouvrir__actions">
            <button type="button" className="decouvrir__petit" onClick={() => setEtape(Math.max(0, etape - 1))} disabled={etape === 0}>
              ← Précédent
            </button>
            <button type="button" className="decouvrir__petit" onClick={() => setPause(!pause)} aria-pressed={pause}>
              {pause ? 'Reprendre' : 'Pause'}
            </button>
            <button
              type="button"
              className="decouvrir__petit"
              onClick={() => (etape < ETAPES.length - 1 ? setEtape(etape + 1) : quitter())}
            >
              {etape < ETAPES.length - 1 ? 'Suivant →' : 'Terminer'}
            </button>
            <button type="button" className="decouvrir__petit decouvrir__petit--discret" onClick={quitter}>
              Quitter (Échap)
            </button>
          </div>
        </section>,
        document.body
      )}
    </div>
  );
}
