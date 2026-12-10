import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { allerVers } from '../lib/route.js';
import { usePlacementLegende } from '../lib/placerLegende.js';

// « Découvrir le site » : une visite automatique d'environ deux minutes.
// Le site se montre tout seul, étape par étape, avec une légende qui explique chaque geste.
// - Bouton dans l'en-tête ; à la première visite, une bulle avec une flèche invite à cliquer.
// - Pause / Reprendre, Précédent / Suivant, Quitter (ou Échap) à tout moment.
// - Si l'appareil demande moins d'animations, on passe d'une étape à l'autre sans défilement animé.

const CLE_VU = 'odyssea-decouvrir-vu'; // la bulle d'invitation ne s'affiche qu'une fois
const DUREE = 6500; // durée d'une étape (ms) : 22 étapes ≈ 2 min 30

const doux = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const defiler = (el, bloc = 'start') => el?.scrollIntoView({ behavior: doux() ? 'smooth' : 'auto', block: bloc });
// Attend qu'un élément existe (la page vient peut-être de changer), puis agit.
function quand(selecteur, action, essais = 20) {
  const el = document.querySelector(selecteur);
  if (el) action(el);
  else if (essais > 0) setTimeout(() => quand(selecteur, action, essais - 1), 150);
}

// Aller sur une page puis, une fois qu'elle est affichée, montrer un élément.
const page = (chemin, selecteur, bloc = 'start') => () => {
  allerVers(chemin);
  if (selecteur) setTimeout(() => quand(selecteur, (el) => defiler(el, bloc)), 500);
};
// Cliquer sur un bouton s'il n'est pas déjà « appuyé » (ex. afficher les inventions).
const appuyer = (selecteur) => quand(selecteur, (el) => { if (el.getAttribute('aria-pressed') !== 'true') el.click(); });

// Les étapes : un texte, une action, et l'élément à mettre en lumière.
const ETAPES = [
  // 1. L'arrivée : le récit qui défile (scrollytelling), puis le choix Explorer / Apprendre.
  {
    texte: 'Bienvenue ! Le voyage commence par un récit : faites défiler la page, au doigt ou à la molette, et l’histoire avance avec vous, du Big Bang à aujourd’hui.',
    action: () => {
      allerVers('/');
      setTimeout(() => quand('.recit-defil__phrase', (el) => defiler(el, 'center')), 400);
    },
    cible: '.recit-defil__phrase',
  },
  {
    texte: 'Pressé ? « Passer l’intro » vous emmène directement au choix du voyage.',
    action: () => {},
    cible: '.intro-acc__passer',
  },
  {
    texte: 'Puis deux chemins : « Explorer » pour voyager librement dans toute l’histoire, ou « Apprendre » pour les visites guidées, le mode Classe et le récit en vidéo.',
    action: () => quand('.intro-acc__choix', (el) => defiler(el, 'start')),
    cible: '.intro-acc__cartes',
  },
  // 2. « Explorer » : le chemin du temps, avec Louis et Jeanne.
  {
    texte: 'Choisissons « Explorer ». Voici Louis et sa petite sœur Jeanne : ils partent voyager dans le temps. Touchez « Commencer le voyage » pour les suivre.',
    action: () => { allerVers('/explorer'); window.scrollTo({ top: 0, behavior: 'auto' }); },
    cible: '.chemin-t__go, .chemin-m__scene',
  },
  {
    texte: 'Faites défiler : leur chemin traverse les six étages, du Big Bang à aujourd’hui. Le compteur indique l’étage, la date, et le jour correspondant si l’univers tenait en un an.',
    action: () => {
      quand('.chemin-t__go', (el) => el.click(), 3);
      setTimeout(() => window.scrollBy({ top: window.innerHeight * 1.5, behavior: doux() ? 'smooth' : 'auto' }), 500);
    },
    cible: '.chemin-t__compteur, .chemin-m__compteur',
  },
  {
    texte: 'Arrêtez-vous pour voir tout un étage, ou touchez une étape du chemin : sa carte postale s’ouvre. Ces boutons sautent directement à un étage.',
    action: () => {},
    cible: '.chemin-t__etages, .chemin-m__acces',
  },
  {
    texte: 'Sous le chemin, les six étages en détail. Faites glisser la ligne de côté, et touchez un point : sa carte s’ouvre, avec une image, une date et « Comment on le sait ? ».',
    action: () => quand('#univers .point, #univers .pointv', (el) => {
      defiler(document.getElementById('univers'));
      setTimeout(() => { if (el.getAttribute('aria-expanded') !== 'true') el.click(); defiler(el, 'center'); }, 600);
    }),
    // On met en lumière la carte ouverte (le point, lui, change de classe en s'ouvrant).
    cible: '.carte',
    delai: 1400,
  },
  {
    texte: 'À droite, l’année cosmique : si toute l’histoire de l’univers tenait en un an, où en serions-nous ? Faites glisser son point pour voyager.',
    action: () => {},
    cible: '.cosmique',
  },
  {
    texte: 'Chaque étage a sa page, avec une frise détaillée à zoomer (boutons − et +) et un menu pour sauter d’une période à l’autre.',
    action: page('/vie'),
    cible: '.etage__outils',
  },
  {
    texte: 'Plus bas, l’arbre de la vie : zoomez des grands groupes jusqu’à chaque espèce, comme dans une carte.',
    action: () => quand('.az', (el) => defiler(el)),
    cible: '.az',
  },
  {
    texte: 'Chaque période a aussi sa page : « En bref », les animaux de l’époque et toutes les dates. Ici, le Jurassique.',
    action: page('/vie/jurassique', '#titre-bestiaire'),
    cible: '#titre-bestiaire',
  },
  {
    texte: 'Étage Humains : le bouton « Grandes inventions » fait apparaître le feu, le biface ou la première colle… en losanges turquoise.',
    action: () => { allerVers('/humains'); setTimeout(() => appuyer('.bouton-inventions'), 500); },
    cible: '.bouton-inventions',
  },
  {
    texte: 'L’arbre généalogique des humains : qui descend de qui, et qui a inventé quoi. Cochez « Plus d’espèces » pour voir les cousins moins connus.',
    action: () => quand('#arbre-humain', (el) => { defiler(el); appuyer('.bouton-plus-especes'); }),
    cible: '.bouton-plus-especes',
  },
  {
    texte: 'Étage Histoire : choisissez les lieux du monde à afficher, ou suivez une civilisation, de l’Égypte aux Incas.',
    action: page('/histoire'),
    cible: '.histoire__outils',
  },
  {
    texte: 'Étage Aujourd’hui : un thème à la fois (espace, numérique, santé…), ou « Tout » pour tout voir sur une seule ligne.',
    action: page('/aujourdhui'),
    cible: '.etage__outils',
  },
  {
    texte: '« Tout voir » : toute l’histoire à la vraie échelle, sur une seule ligne. Zoomez pour voir les événements apparaître.',
    action: page('/ensemble'),
    cible: '.infinie__titre',
  },
  {
    texte: 'Le récit : 13,8 milliards d’années racontées en une minute de vidéo, avec sous-titres.',
    action: page('/recit'),
    cible: '.recit-video',
  },
  {
    texte: 'Ma vie : donnez votre année de naissance et découvrez où se place votre vie dans l’année cosmique.',
    action: page('/ma-vie'),
    cible: '.ma-vie__formulaire',
  },
  {
    texte: 'Les visites guidées racontent l’histoire en 3 minutes, et le mode Classe propose des parcours prêts à projeter.',
    action: page('/visites'),
    cible: '.visites__titre',
  },
  {
    texte: 'Toutes ces pages sont dans le menu « Explorer », en haut. Le planisphère montre aussi les continents à travers le temps.',
    action: () => { allerVers('/explorer'); window.scrollTo({ top: 0, behavior: 'auto' }); },
    cible: '.explorer__bouton, .menu-mobile__bouton',
  },
  {
    texte: 'La loupe, en haut à gauche, retrouve n’importe quel événement, période ou espèce.',
    action: () => {},
    cible: '.loupe-recherche',
  },
  {
    texte: 'À vous de jouer ! Le bouton Jeu cache des quiz et des dizaines de badges cachés partout sur le site. Bon voyage dans le temps.',
    action: () => {},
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
  usePlacementLegende(enCours, legende);

  // Première visite : la bulle d'invitation (une seule fois, mémorisée dans le navigateur).
  useEffect(() => {
    try {
      if (!localStorage.getItem(CLE_VU) && !/^\/(invitation|tableau)/.test(window.location.pathname) && !new URLSearchParams(window.location.search).has('invitation')) setInvitation(true);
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
    window.dispatchEvent(new CustomEvent('chronos-decouvrir-fini'));
    requestAnimationFrame(() => bouton.current?.focus());
  };

  // Lancement demandé ailleurs (l'invitation à la Chasse du temps commence par cette visite).
  useEffect(() => {
    const lancer = () => commencer();
    window.addEventListener('chronos-decouvrir-lancer', lancer);
    return () => window.removeEventListener('chronos-decouvrir-lancer', lancer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Chaque étape : on joue son action et on met son élément en lumière.
  useEffect(() => {
    if (!enCours) return undefined;
    const e = ETAPES[etape];
    e.action();
    let el = null;
    const t = setTimeout(() => {
      // L'élément peut arriver un peu après (changement de page) : on le guette.
      quand(e.cible, (x) => { el = x; x.classList.add('decouvrir-cible'); }, 15);
    }, e.delai || 500);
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
        aria-label={enCours ? 'Arrêter la visite du site' : 'Découvrir le site en deux minutes'}
        onClick={enCours ? quitter : commencer}
      >
        <span className="decouvrir__icone" aria-hidden="true">{enCours ? '■' : '▶'}</span>
        {enCours ? <span className="decouvrir__mot">Arrêter<span className="sr-only"> la visite</span></span> : <span className="decouvrir__mot">Découvrir<span className="decouvrir__suite"> le site</span></span>}
      </button>

      {invitation && !enCours && (
        <div className="decouvrir__bulle verre" role="note">
          <span className="decouvrir__fleche" aria-hidden="true" />
          <p>
            <strong>Première visite ?</strong> Découvrez le site en 2 minutes : il se montre tout seul.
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
            {/* Sur téléphone, les boutons se réduisent à leur symbole (le nom reste lu par les lecteurs d'écran). */}
            <button type="button" className="decouvrir__petit" onClick={() => setEtape(Math.max(0, etape - 1))} disabled={etape === 0} aria-label="Précédent">
              <span aria-hidden="true">←</span><span className="decouvrir__libelle" aria-hidden="true"> Précédent</span>
            </button>
            <button type="button" className="decouvrir__petit" onClick={() => setPause(!pause)} aria-pressed={pause} aria-label={pause ? 'Reprendre' : 'Pause'}>
              <span aria-hidden="true">{pause ? '▶' : '❚❚'}</span><span className="decouvrir__libelle" aria-hidden="true">{pause ? ' Reprendre' : ' Pause'}</span>
            </button>
            <button
              type="button"
              className="decouvrir__petit"
              onClick={() => (etape < ETAPES.length - 1 ? setEtape(etape + 1) : quitter())}
              aria-label={etape < ETAPES.length - 1 ? 'Suivant' : 'Terminer'}
            >
              <span className="decouvrir__libelle" aria-hidden="true">{etape < ETAPES.length - 1 ? 'Suivant ' : 'Terminer '}</span><span aria-hidden="true">{etape < ETAPES.length - 1 ? '→' : '✓'}</span>
            </button>
            <button type="button" className="decouvrir__petit decouvrir__petit--discret" onClick={quitter} aria-label="Quitter la visite">
              <span aria-hidden="true">✕</span><span className="decouvrir__libelle" aria-hidden="true"> Quitter (Échap)</span>
            </button>
          </div>
        </section>,
        document.body
      )}
    </div>
  );
}
