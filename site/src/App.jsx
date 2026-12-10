import TableauJoueurs from './components/TableauJoueurs.jsx';
import VisiteEtage from './components/VisiteEtage.jsx';
import Invitation from './components/Invitation.jsx';
import ChasseAnnonce from './components/ChasseAnnonce.jsx';
import { useCallback, useEffect, useMemo, useRef, useState, lazy, Suspense } from 'react';
import { ETAGES, PAR_ID } from './data/index.js';
import Ciel from './components/Ciel.jsx';
import { brancherFondMobile } from './lib/fondMobile.js';
import { brancherFond } from './lib/fond.js';
import Entete from './components/Entete.jsx';
import Etage from './components/Etage.jsx';
import CheminTemps from './components/CheminTemps.jsx';
import CheminMobile from './components/CheminMobile.jsx';
import VaisseauMobile from './components/VaisseauMobile.jsx';
import { useEstMobile } from './lib/mobile.js';
import AnneeCosmique from './components/AnneeCosmique.jsx';
import { construireIndex } from './lib/recherche.js';
import { useRoute, lienEtage, allerVers } from './lib/route.js';
import { xPourAns } from './lib/echelle.js';
import { PageEtage, PagePeriode } from './components/Pages.jsx';
import Spirale from './components/Spirale.jsx';
import VueEnsemble from './components/VueEnsemble.jsx';
// Le planisphère (et sa carte du monde) n'est chargé que si on ouvre sa page.
const Planisphere = lazy(() => import('./components/Planisphere.jsx'));
// Le Mode Classe (enseignants) n'est chargé que si on ouvre sa page.
const ModeClasse = lazy(() => import('./components/ModeClasse.jsx'));
// « Ta vie sur la frise » (#/ma-vie) : chargée seulement si on ouvre la page.
const MaVie = lazy(() => import('./components/MaVie.jsx'));
import LigneInfinie from './components/LigneInfinie.jsx';
import Recit from './components/Recit.jsx';
import Visites from './components/Visites.jsx';
import IntroAccueil from './components/IntroAccueil.jsx';
import Apprendre from './components/Apprendre.jsx';
import MentionsLegales from './components/MentionsLegales.jsx';
import Methodes from './components/Methodes.jsx';
import Historivision from './components/Historivision.jsx';
import { demanderArbre } from './lib/arbreCible.js';
import { signaler, noterVisite } from './lib/badges.js';
import AnnonceBadge from './components/AnnonceBadge.jsx';
import { TEXTE_ACCUEIL, SEO_ACCUEIL } from './data/seo.js';

// Quel étage pour une époque donnée ? (quand on fait glisser le point de l'année cosmique)
function etagePourAns(ans) {
  if (ans > 4.6e9) return 'univers';
  if (ans > 4.0e9) return 'terre';
  if (ans > 7e6) return 'vie';
  if (ans > 5300) return 'humains';
  if (ans > 81) return 'histoire';
  return 'aujourdhui';
}

export default function App() {
  const route = useRoute();
  // L'invitation à la Chasse du temps : /invitation, ou /?invitation&pour=…&de=… (adresse qui marche partout).
  const invitationDemandee = route.etage === 'invitation' || new URLSearchParams(window.location.search).has('invitation');
  const accueil = route.page === 'accueil';
  const estMobile = useEstMobile();
  const [etageVu, setEtageActif] = useState(null); // null = écran d'accueil
  const spirale = route.page === 'etage' && route.etage === 'spirale';
  const [etageSpirale, setEtageSpirale] = useState('univers');
  const pageSpeciale = !accueil && ['ensemble', 'recit', 'mentions-legales', 'carte', 'visites', 'classe', 'ma-vie', 'methodes', 'historivision', 'apprendre'].includes(route.etage);
  const etageActif = accueil ? etageVu : spirale ? etageSpirale : pageSpeciale ? (route.etage === 'ensemble' ? route.periode || null : null) : route.etage;
  const [carteOuverte, setCarteOuverte] = useState(null); // id de la seule carte ouverte
  // Accueil : tout replier pour ne voir que les titres des six étages.
  const [replie, setReplie] = useState(false);

  // Changer de page ferme la carte ; en revenant à l'accueil, on retrouve l'étage d'où l'on vient.
  const carteApresNavigation = useRef(null);
  useEffect(() => {
    setCarteOuverte(carteApresNavigation.current);
    carteApresNavigation.current = null;
    if (accueil) {
      document.title = SEO_ACCUEIL.titre;
      if (route.ancre) requestAnimationFrame(() => document.getElementById(route.ancre)?.scrollIntoView({ block: 'start' }));
    }
  }, [route.page, route.etage, route.periode, accueil, route.ancre]);

  // Badges : pages visitées, fiches ouvertes, une visite par jour.
  useEffect(() => { noterVisite(); }, []);
  useEffect(() => { brancherFondMobile(); brancherFond(); }, []); // téléphone : fond par étage, dézoom en défilant vite
  useEffect(() => {
    if (route.etage === 'ensemble' && route.page === 'periode') signaler('page', 'vue-ensemble');
    else if (route.etage) signaler('page', route.etage);
  }, [route.etage, route.page]);
  useEffect(() => {
    if (!carteOuverte || !PAR_ID[carteOuverte]) return;
    signaler('carte', carteOuverte);
    signaler('carte-etage', PAR_ID[carteOuverte].etage);
  }, [carteOuverte]);

  // Quel étage est à l'écran ? (on observe chaque section)
  useEffect(() => {
    const sections = document.querySelectorAll('[data-section]');
    const observateur = new IntersectionObserver(
      (entrees) => {
        entrees.forEach((e) => {
          if (e.isIntersecting) {
            const id = e.target.getAttribute('data-section');
            setEtageActif(id === 'accueil' ? null : id);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    sections.forEach((s) => observateur.observe(s));
    return () => observateur.disconnect();
  }, [accueil]);

  // Si on change d'étage, la carte d'un autre étage se ferme.
  // (Sauf pendant un saut demandé par la recherche : on traverse alors d'autres étages.)
  const etageVise = useRef(null);
  useEffect(() => {
    if (etageVise.current) {
      if (etageVise.current === etageActif) etageVise.current = null;
      return;
    }
    setCarteOuverte((id) => (id && PAR_ID[id] && PAR_ID[id].etage !== etageActif ? null : id));
  }, [etageActif]);

  // La recherche : on va à l'étage, on fait glisser sa ligne, on ouvre la carte.
  const index = useMemo(() => construireIndex(ETAGES, PAR_ID), []);
  const [cible, setCible] = useState(null);
  const etageActifRef = useRef(etageActif);
  etageActifRef.current = etageActif;
  const routeRef = useRef(route);
  routeRef.current = route;
  const aller = useCallback((r) => {
    const rt = routeRef.current;
    // Une espèce ou un groupe de l'arbre du vivant : on ouvre la page Vie, sur l'arbre.
    if (r.arbre) {
      demanderArbre(r.arbre);
      if (!(rt.page === 'etage' && rt.etage === 'vie')) allerVers(lienEtage('vie'));
      return;
    }
    const fiche = r.carte ? PAR_ID[r.carte] : null;
    const surUnePage = rt.page !== 'accueil';
    // Ce qui n'existe que sur la page d'un étage (Histoire du monde, espèces humaines),
    // ou une recherche faite depuis une page : on va sur la page de l'étage.
    if (surUnePage || (fiche && fiche.surAccueil === false) || r.type === 'Espèce humaine') {
      setCible({ ...r.cible, etage: r.etage, n: Date.now() });
      if (rt.page === 'etage' && rt.etage === r.etage) setCarteOuverte(r.carte || null);
      else {
        carteApresNavigation.current = r.carte || null;
        allerVers(lienEtage(r.etage));
      }
      return;
    }
    if (r.etage !== etageActifRef.current) etageVise.current = r.etage;
    const section = document.getElementById(r.etage);
    const doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (r.type === 'Espèce humaine') {
      document.getElementById('arbre-humain')?.scrollIntoView({ behavior: doux ? 'smooth' : 'auto', block: 'start' });
    } else {
      section?.scrollIntoView({ behavior: doux ? 'smooth' : 'auto', block: 'start' });
    }
    setCarteOuverte(r.carte || null);
    setCible({ ...r.cible, etage: r.etage, n: Date.now() });
    // Une carte ouverte reçoit le focus d'elle-même ; sinon on le pose sur le titre de l'étage.
    if (!r.carte && r.type !== 'Espèce humaine') {
      setTimeout(() => document.getElementById(`titre-${r.etage}`)?.focus({ preventScroll: true }), 50);
    }
  }, []);

  // « Pendant ce temps… » (sur une carte) demande d'ouvrir une autre carte : même chemin que la recherche.
  useEffect(() => {
    const ouvrir = (ev) => {
      const r = index.find((x) => x.cle === ev.detail?.cle);
      if (r) aller(r);
    };
    window.addEventListener('chronos-ouvrir', ouvrir);
    return () => window.removeEventListener('chronos-ouvrir', ouvrir);
  }, [index, aller]);

  // Faire glisser le point de l'année cosmique : on voyage jusqu'à l'époque choisie.
  const voyager = useCallback((ans) => {
    const rt = routeRef.current;
    const idEtage = rt.page === 'accueil' ? etagePourAns(ans) : rt.etage;
    if (rt.page === 'accueil' && idEtage !== etageActifRef.current) {
      etageVise.current = idEtage;
      document.getElementById(idEtage)?.scrollIntoView({ block: 'start' });
    }
    setCible({ type: 'x', ans, x: (ligne) => xPourAns(ligne, ans), etage: idEtage, instant: true, n: Date.now() });
  }, []);

  const fermer = useCallback(() => {
    setCarteOuverte((id) => {
      if (id) {
        // On rend le focus au point qui avait ouvert la carte.
        requestAnimationFrame(() => document.getElementById(`point-${id}`)?.focus());
      }
      return null;
    });
  }, []);

  const basculer = useCallback((id) => {
    setCarteOuverte((actuelle) => (actuelle === id ? null : id));
  }, []);

  // L'époque regardée dans chaque étage (pour l'année cosmique, à droite).
  const [reperes, setReperes] = useState({});
  const noterRepere = useCallback((idEtage, ans) => {
    if (ans === null || ans === undefined) return; // récit biblique : on garde la dernière date
    setReperes((r) => (r[idEtage] === ans ? r : { ...r, [idEtage]: ans }));
  }, []);
  const refermer = useCallback(() => setCarteOuverte(null), []);

  // Échap ferme la carte.
  const fermerRef = useRef(fermer);
  fermerRef.current = fermer;
  useEffect(() => {
    const touche = (e) => {
      if (e.key === 'Escape') fermerRef.current();
    };
    document.addEventListener('keydown', touche);
    return () => document.removeEventListener('keydown', touche);
  }, []);

  // La spirale dit quel étage on regarde (couleur du ciel, année cosmique).
  const suivreSpirale = useCallback((idEtage, ans) => {
    setEtageSpirale((e) => (e === idEtage ? e : idEtage));
    noterRepere(idEtage, ans);
  }, [noterRepere]);

  const communs = { parId: PAR_ID, carteOuverte, basculer, fermer, refermer, noterRepere, cible };

  return (
    <div className="app" data-etage={etageActif || 'univers'}>
      <a className="lien-evitement" href={accueil ? '#univers' : '#contenu'}>{accueil ? 'Aller à la frise' : 'Aller au contenu'}</a>
      <Ciel />
      <ChasseAnnonce />
      <VisiteEtage />
      <VaisseauMobile />
      <Entete etages={ETAGES} etageActif={etageActif} index={index} onAller={aller} accueil={accueil} />

      {invitationDemandee ? (
        <Invitation />
      ) : route.page === 'intro' ? (
        <main id="contenu">
          <IntroAccueil />
        </main>
      ) : accueil ? (
        <main id="contenu" className={replie ? 'accueil-replie' : undefined}>
          {/* Ordinateur : le chemin du temps ouvre l'accueil ; les six étages suivent en dessous. */}
          {!estMobile && <CheminTemps />}
          {/* Téléphone : le chemin vu d'en haut ; « Développer l'étage » descend à l'étage en détail. */}
          {estMobile && (
            <CheminMobile
              onDevelopper={(id) => {
                const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                document.getElementById(id)?.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
              }}
            />
          )}
          <section className="accueil" data-section="accueil" aria-labelledby="titre-accueil">
            <p className="accueil__sur-titre">Une frise de toute l'histoire</p>
            <h1 id="titre-accueil" className="accueil__titre">Odyssea Temporis</h1>
            {/* Texte d'accueil (référencement) : visible par tous, même texte que la page pré-rendue. */}
            <p className="accueil__texte accueil__intro">{TEXTE_ACCUEIL}</p>
            <p className="accueil__texte">
              Du Big Bang à aujourd'hui, en six étages.
              <br />
              Une étape à la fois.
            </p>
            <div className="accueil__actions">
              <a className="bouton-principal" href="#univers">Commencer</a>
              <button
                type="button"
                className="verre bouton-secondaire"
                aria-pressed={replie}
                onClick={() => { setReplie((r) => !r); setCarteOuverte(null); }}
              >
                {replie ? 'Tout déplier' : 'Tout replier'}
              </button>
            </div>
          </section>

          {ETAGES.map((etage, i) => (
            <Etage
              key={etage.id}
              etage={etage}
              numero={i + 1}
              total={ETAGES.length}
              suivant={ETAGES[i + 1]}
              parId={PAR_ID}
              carteOuverte={carteOuverte}
              onBasculer={basculer}
              onFermer={fermer}
              onRefermer={refermer}
              onRepere={noterRepere}
              cible={cible}
            />
          ))}
        </main>
      ) : (
        <main id="contenu">
          {route.etage === 'ensemble' && route.page !== 'periode' ? (
            <LigneInfinie parId={PAR_ID} carteOuverte={carteOuverte} onBasculer={basculer} onFermer={fermer} />
          ) : route.etage === 'ensemble' ? (
            <VueEnsemble focus={route.periode} />
          ) : route.etage === 'carte' ? (
            <Suspense fallback={<p className="planisphere__etat">Chargement du planisphère…</p>}>
              <Planisphere />
            </Suspense>
          ) : route.etage === 'classe' ? (
            <Suspense fallback={<p className="planisphere__etat">Chargement du Mode Classe…</p>}>
              <ModeClasse idParcours={route.periode || null} />
            </Suspense>
          ) : route.etage === 'ma-vie' ? (
            <Suspense fallback={null}>
              <MaVie naissance={route.periode || ''} />
            </Suspense>
          ) : route.etage === 'tableau' ? (
            <TableauJoueurs />
          ) : route.etage === 'invitation' ? (
            <Invitation />
          ) : route.etage === 'recit' ? (
            <Recit />
          ) : route.etage === 'apprendre' ? (
            <Apprendre />
          ) : route.etage === 'visites' ? (
            <Visites idVisite={route.periode} />
          ) : route.etage === 'mentions-legales' ? (
            <MentionsLegales />
          ) : route.etage === 'methodes' ? (
            <Methodes />
          ) : route.etage === 'historivision' ? (
            <Historivision />
          ) : spirale ? (
            <Spirale
              parId={PAR_ID}
              carteOuverte={carteOuverte}
              onBasculer={basculer}
              onFermer={fermer}
              onEtage={suivreSpirale}
            />
          ) : route.page === 'etage' ? (
            <PageEtage key={route.etage} idEtage={route.etage} communs={communs} />
          ) : (
            <PagePeriode key={`${route.etage}/${route.periode}`} idEtage={route.etage} idPeriode={route.periode} communs={communs} />
          )}
        </main>
      )}

      {/* Pied de page présent partout : mentions obligatoires. */}
      {(
        <footer className="pied">
          <p>Odyssea Temporis · site personnel et gratuit · images : Wikipédia / Wikimedia Commons (licences libres)</p>
          <a href="/mentions-legales">Mentions légales, confidentialité et crédits</a>
          {' · '}<a href="/methodes">Comment on le sait ?</a>
          {' · '}<a href="/historivision">Historivision</a>
        </footer>
      )}
      {/* L'annonce « Badge débloqué ! » (visible sur toutes les pages) */}
      <AnnonceBadge />

      {!pageSpeciale && <AnneeCosmique ans={etageActif ? reperes[etageActif] ?? null : 13.8e9} onGlisser={voyager} />}
    </div>
  );
}
