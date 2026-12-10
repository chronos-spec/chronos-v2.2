import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { allerVers } from '../lib/route.js';
import { usePlacementLegende } from '../lib/placerLegende.js';
import { ETAGES, PAR_ID } from '../data/index.js';
import { preuveDe } from '../data/preuves.js';
import { BESTIAIRE } from '../data/bestiaire.js';
import { ESPECES } from '../data/especes.js';
import { LIEUX } from '../data/histoireMonde.js';
import { pendantCeTemps } from '../lib/pendantCeTemps.js';

const DONNEES_PCT = {
  parId: PAR_ID, bestiaire: BESTIAIRE, especes: ESPECES,
  nomsLieux: Object.fromEntries(LIEUX.map((l) => [l.id, l.court])),
  nomsEtages: Object.fromEntries(ETAGES.map((e) => [e.id, e.nom])),
};

// « Comment lire cet étage ? » : une visite automatique d'environ une minute, comme « Découvrir le site ».
// Elle ouvre elle-même les pages et les outils (frise, fiches, « Pendant ce temps… », « Comment on le sait ? »,
// recherche, arbres…) et les met en lumière, avec une légende en bas de l'écran.
// Montée une seule fois dans App (elle survit aux changements de page) ; on la lance avec
// lancerVisiteEtage('vie') depuis le bouton de chaque page d'étage.

const DUREE = 7000;
const EVENEMENT = 'chronos-visite-etage';
export const lancerVisiteEtage = (etage) => window.dispatchEvent(new CustomEvent(EVENEMENT, { detail: { etage } }));

const doux = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const defiler = (el, bloc = 'center') => el?.scrollIntoView({ behavior: doux() ? 'smooth' : 'auto', block: bloc, inline: 'nearest' });
function quand(selecteur, action, essais = 25) {
  const el = document.querySelector(selecteur);
  if (el) action(el);
  else if (essais > 0) setTimeout(() => quand(selecteur, action, essais - 1), 150);
}
// Aller sur une page (si on n'y est pas déjà), puis montrer un élément.
const page = (chemin, selecteur, bloc) => () => {
  if (window.location.pathname + window.location.hash !== chemin) allerVers(chemin);
  if (selecteur) setTimeout(() => quand(selecteur, (el) => defiler(el, bloc)), 450);
};
const fermerCarte = () => document.querySelector('.carte .carte__fermer')?.click();
const telephone = () => window.matchMedia('(max-width: 699px)').matches;

function etapes(id) {
  const etage = ETAGES.find((e) => e.id === id);
  // Le point à ouvrir : une fiche complète de l'étage qui a un volet « Comment on le sait ? ».
  const fiches = Object.values(PAR_ID).filter((c) => c.etage === id && c.texte && c.surAccueil !== false && !c.type && preuveDe(c));
  const modele = fiches.find((c) => pendantCeTemps(c, DONNEES_PCT).length > 0) || fiches[0];
  const point = modele ? `#point-${modele.id}` : `#${id} .point, #${id} .pointv`;
  const base = [
    {
      texte: `Bienvenue dans l’étage ${etage.nom} : ${etage.sousTitre.charAt(0).toLowerCase()}${etage.sousTitre.slice(1)} Voici comment le lire, en une minute.`,
      action: page(`/${id}`, `#${id}`, 'start'),
      cible: `#${id} .etage__titre, #${id} h2`,
    },
    {
      texte: telephone()
        ? 'La frise se lit de haut en bas, du plus ancien au plus récent. Faites défiler avec le doigt.'
        : 'La frise se lit de gauche à droite, du plus ancien au plus récent. Faites glisser la ligne de côté, ou zoomez avec − et +.',
      action: () => quand(`#${id} .etage__outils, #${id}`, (el) => defiler(el)),
      cible: `#${id} .etage__outils`,
    },
    {
      texte: 'Le menu vous emmène directement à une période (ou à un thème).',
      action: () => quand(`#${id} .choix`, (el) => defiler(el)),
      cible: `#${id} .choix`,
    },
    {
      texte: 'Le nom d’une période suivi d’une flèche → ouvre sa page : « En bref », ses animaux ou ses personnages, et toutes ses dates.',
      action: () => quand(`#${id} .troncon__titre--lien`, (el) => defiler(el)),
      cible: `#${id} .troncon__titre--lien`,
    },
    {
      texte: 'Touchez un point de la frise : sa fiche s’ouvre, avec une image, une date et une explication.',
      action: () => quand(point, (el) => { if (el.getAttribute('aria-expanded') !== 'true') el.click(); defiler(el); }),
      cible: '.carte',
    },
    {
      texte: '« Pendant ce temps… » montre ce qui se passait ailleurs, à la même époque.',
      action: () => quand('.carte .pendant__bouton', (el) => { if (el.getAttribute('aria-expanded') !== 'true') el.click(); defiler(el); }),
      cible: '.carte .pendant',
    },
    {
      texte: '« Comment on le sait ? » explique la preuve (fossile, datation, archives…) et si la date est sûre, approximative ou débattue.',
      action: () => quand('.carte .preuve', (el) => { el.open = true; defiler(el); }),
      cible: '.carte .preuve',
    },
    {
      texte: 'Sur l’accueil (menu Explorer), chaque nom de période porte un « i » : touchez-le pour ouvrir sa fiche, l’essentiel à retenir.',
      action: () => { fermerCarte(); allerVers(`/explorer#${id}`); setTimeout(() => quand(`#${id} button.troncon__titre`, (el) => { if (el.getAttribute('aria-expanded') !== 'true') el.click(); defiler(el); }), 1500); },
      cible: `#${id} button.troncon__titre`,
      delai: 1900,
    },
    {
      texte: 'La loupe, en haut à gauche, cherche partout : un événement, une période, un animal, un lieu… sans se soucier des accents.',
      action: () => { fermerCarte(); page(`/${id}`, `#${id}`, 'start')(); },
      cible: '.loupe-recherche',
    },
  ];

  const propres = {
    univers: [
      { texte: 'À droite, l’année cosmique : si toute l’histoire de l’univers tenait en un an, où en serions-nous ? Faites glisser son point pour voyager.', action: () => {}, cible: '.cosmique' },
    ],
    terre: [
      { texte: 'Les bandes de couleur sont les grandes ères de la Terre, aux couleurs officielles des géologues.', action: () => quand(`#${id} .troncon--ere, #${id}`, (el) => defiler(el)), cible: `#${id} .troncon--ere` },
      { texte: 'L’année cosmique, à droite, donne l’échelle : la Terre naît début septembre !', action: () => {}, cible: '.cosmique' },
    ],
    vie: [
      { texte: 'Cherchez une espèce par son nom (« baleine », « T. rex », « mammifères ») : la page vous emmène dans l’arbre.', action: () => quand('.recherche-espece', (el) => defiler(el)), cible: '.recherche-espece' },
      { texte: 'L’arbre du vivant : chaque branche est un groupe, chaque feuille ronde une espèce. Touchez une branche pour vous en approcher, une feuille pour sa fiche. † ambre : disparu.', action: () => quand('.az', (el) => defiler(el, 'start')), cible: '.az__scene' },
      { texte: 'À côté, la liste de l’arbre se parcourt aussi au clavier, groupe par groupe.', action: () => quand('.az__liste, .az', (el) => defiler(el)), cible: '.az__liste' },
      { texte: '« Qui est parent de qui ? » : choisissez une espèce, son chemin depuis les premières cellules s’affiche, avec ses plus proches cousins.', action: () => quand('.parente', (el) => defiler(el, 'start')), cible: '.parente' },
    ],
    humains: [
      { texte: '« Grandes inventions » ajoute sur la frise les inventions d’avant Homo sapiens, en turquoise : le feu, les lances, la colle…', action: () => quand('.bouton-inventions', (el) => { if (el.getAttribute('aria-pressed') !== 'true') el.click(); defiler(el); }), cible: '.bouton-inventions' },
      { texte: 'L’arbre des espèces humaines : qui descend de qui, qui a vécu en même temps, et qui a inventé quoi (les losanges).', action: () => quand('#arbre-humain', (el) => defiler(el, 'start')), cible: '#arbre-humain' },
    ],
    histoire: [
      { texte: 'Choisissez les lieux du monde à afficher : une ligne par continent, toutes à la même échelle.', action: () => quand('.lieux', (el) => defiler(el)), cible: '.lieux' },
      { texte: 'Ou choisissez une civilisation : seuls ses événements restent sur la ligne, avec son récit.', action: () => quand('.civ', (el) => defiler(el)), cible: '.civ' },
    ],
    aujourdhui: [
      { texte: 'Choisissez un thème (conquête spatiale, numérique, santé, climat…) : chacun a sa propre ligne.', action: () => quand(`#${id} .choix`, (el) => defiler(el)), cible: `#${id} .choix` },
    ],
  };

  return [
    ...base,
    ...(propres[id] || []),
    { texte: 'À vous de jouer ! Vous pouvez relancer cette visite à tout moment avec « Comment lire cet étage ? ».', action: () => window.scrollTo({ top: 0, behavior: doux() ? 'smooth' : 'auto' }), cible: '.aide-etage__bouton' },
  ];
}

export default function VisiteEtage() {
  const [visite, setVisite] = useState(null); // { etage, liste }
  const [etape, setEtape] = useState(0);
  const [pause, setPause] = useState(false);
  const legende = useRef(null);
  usePlacementLegende(!!visite, legende);
  const liste = visite?.liste || [];

  useEffect(() => {
    const lancer = (e) => {
      const id = e.detail?.etage;
      if (!ETAGES.some((x) => x.id === id)) return;
      setVisite({ etage: id, liste: etapes(id) });
      setEtape(0);
      setPause(false);
      requestAnimationFrame(() => legende.current?.focus({ preventScroll: true }));
    };
    window.addEventListener(EVENEMENT, lancer);
    return () => window.removeEventListener(EVENEMENT, lancer);
  }, []);

  const quitter = () => {
    setVisite(null);
    requestAnimationFrame(() => document.querySelector('.aide-etage__bouton')?.focus());
  };

  // Chaque étape : son action, puis son élément mis en lumière.
  useEffect(() => {
    if (!visite) return undefined;
    const e = liste[etape];
    e.action();
    const t = setTimeout(() => {
      quand(e.cible, (el) => el.classList.add('decouvrir-cible'), 30);
    }, e.delai || 600);
    return () => {
      clearTimeout(t);
      document.querySelectorAll('.decouvrir-cible').forEach((x) => x.classList.remove('decouvrir-cible'));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etape, visite]);

  useEffect(() => {
    if (!visite || pause) return undefined;
    const t = setTimeout(() => (etape < liste.length - 1 ? setEtape(etape + 1) : quitter()), DUREE);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etape, pause, visite]);

  useEffect(() => {
    if (!visite) return undefined;
    const touche = (ev) => { if (ev.key === 'Escape') quitter(); };
    document.addEventListener('keydown', touche);
    return () => document.removeEventListener('keydown', touche);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visite]);

  if (!visite) return null;
  const nom = ETAGES.find((x) => x.id === visite.etage)?.nom;
  return createPortal(
    <section className="decouvrir__legende verre" aria-label={`Visite de l’étage ${nom}`} tabIndex={-1} ref={legende} data-etage={visite.etage}>
      <p className="decouvrir__etape">Étage {nom} · étape {etape + 1} sur {liste.length}</p>
      <p className="decouvrir__texte" aria-live="polite">{liste[etape].texte}</p>
      <div className="decouvrir__progres" aria-hidden="true">
        <span key={`${etape}-${pause}`} className={pause ? 'decouvrir__barre decouvrir__barre--pause' : 'decouvrir__barre'} style={{ animationDuration: `${DUREE}ms` }} />
      </div>
      <div className="decouvrir__actions">
        <button type="button" className="decouvrir__petit" onClick={() => setEtape(Math.max(0, etape - 1))} disabled={etape === 0} aria-label="Précédent">
          <span aria-hidden="true">←</span><span className="decouvrir__libelle" aria-hidden="true"> Précédent</span>
        </button>
        <button type="button" className="decouvrir__petit" onClick={() => setPause(!pause)} aria-pressed={pause} aria-label={pause ? 'Reprendre' : 'Pause'}>
          <span aria-hidden="true">{pause ? '▶' : '❚❚'}</span><span className="decouvrir__libelle" aria-hidden="true">{pause ? ' Reprendre' : ' Pause'}</span>
        </button>
        <button type="button" className="decouvrir__petit" onClick={() => (etape < liste.length - 1 ? setEtape(etape + 1) : quitter())} aria-label={etape < liste.length - 1 ? 'Suivant' : 'Terminer'}>
          <span className="decouvrir__libelle" aria-hidden="true">{etape < liste.length - 1 ? 'Suivant ' : 'Terminer '}</span><span aria-hidden="true">{etape < liste.length - 1 ? '→' : '✓'}</span>
        </button>
        <button type="button" className="decouvrir__petit decouvrir__petit--discret" onClick={quitter} aria-label="Quitter la visite">
          <span aria-hidden="true">✕</span><span className="decouvrir__libelle" aria-hidden="true"> Quitter (Échap)</span>
        </button>
      </div>
    </section>,
    document.body
  );
}
