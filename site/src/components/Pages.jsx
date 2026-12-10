import ObjetCache from './ObjetCache.jsx';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import Etage from './Etage.jsx';
import ChoixLieux from './ChoixLieux.jsx';
import ChoixCivilisation from './ChoixCivilisation.jsx';
import { CIVILISATION_PAR_ID } from '../data/civilisations.js';
import ArbreDeroulant from './ArbreDeroulant.jsx';
import ArbreZoom from './ArbreZoom.jsx';
import RechercheEspece from './RechercheEspece.jsx';
import ArbreParente from './ArbreParente.jsx';
import { prendreDemandeArbre } from '../lib/arbreCible.js';
import ArbreHumain from './ArbreHumain.jsx';
import ImageWiki from './ImageWiki.jsx';
import { ETAGES, evenementsPage, inventionsPage, idAnimal } from '../data/index.js';
import { NOUVELLES_INVENTIONS } from '../data/inventions.js';
import { prendreDemandeInvention } from '../lib/inventionCible.js';

const mouvementReduit = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
import { LIEUX, BORNES_HISTOIRE } from '../data/histoireMonde.js';
import { PERIODES } from '../data/periodes.js';
import { ERES } from '../data/eres.js';
import { BESTIAIRE, GROUPES_ANIMAUX } from '../data/bestiaire.js';
import FicheAnimal from './FicheAnimal.jsx';
import AideEtage from './AideEtage.jsx';
import { GROUPES_VIVANT } from '../data/vivant.js';
import { ESPECES, GROUPES_HUMAINS } from '../data/especes.js';
import { WIKI_ANIMAUX, WIKI_ESPECES } from '../data/wiki.js';
import { lienEtage, lienPeriode } from '../lib/route.js';
import { texteAge, plageAges } from '../lib/ages.js';
import { signaler } from '../lib/badges.js';
import { SEO_ACCUEIL, avecNom, titreOngletEtage, seoPeriode } from '../data/seo.js';

// L'étage tel qu'il apparaît sur sa page : l'Histoire y reçoit ses événements « monde »
// et des bornes communes, pour que toutes les lignes de lieux soient à la même échelle.
function versionPage(etage, avecInventions = false) {
  // Sur sa page, l'étage Humains reçoit les grandes inventions (cachées tant que le bouton est éteint).
  if (etage.id === 'humains' && avecInventions) {
    return { ...etage, categories: etage.categories.map((c) => ({ ...c, evenements: inventionsPage(c) })) };
  }
  if (etage.id !== 'histoire') return etage;
  return {
    ...etage,
    categories: etage.categories.map((c) => ({ ...c, evenements: evenementsPage(c), ...(BORNES_HISTOIRE[c.id] || {}) })),
  };
}

// Les lieux choisis (Histoire) : voies et filtre.
function useLieux(cible, parId) {
  // Si la recherche vise un événement d'un autre lieu, on affiche aussi ce lieu.
  const [lieux, setLieux] = useState(() => {
    // Une seule ligne pour tout le monde : au départ, tous les continents sont affichés.
    return LIEUX.map((l) => l.id);
  });
  const voies = useMemo(
    () => LIEUX.filter((l) => lieux.includes(l.id)).map((l) => ({ ...l, filtre: (carte) => carte.lieux?.includes(l.id) })),
    [lieux]
  );
  // Une civilisation choisie : seuls ses événements restent sur la ligne (les lieux sont ignorés).
  const [civ, setCivBrut] = useState(null);
  // En choisissant une civilisation, la ligne glisse jusqu'à son premier événement.
  const [cibleCiv, setCibleCiv] = useState(null);
  const setCiv = (id) => {
    setCivBrut(id);
    if (id) signaler('civ-filtre', id); // badge « Cartographe »
    if (!id) return setCibleCiv(null);
    const premier = CIVILISATION_PAR_ID[id].evenements
      .map((e) => parId[e])
      .filter((e) => e && e.etage === 'histoire')
      .sort((a, b) => b.ans - a.ans)[0];
    setCibleCiv(premier ? { type: 'carte', id: premier.id, etage: 'histoire', n: Date.now() } : null);
  };
  const filtre = useMemo(() => {
    if (civ) {
      const ids = new Set(CIVILISATION_PAR_ID[civ].evenements);
      return (e) => ids.has(e.id);
    }
    return (e) => !e.lieux || e.lieux.some((l) => lieux.includes(l));
  }, [lieux, civ]);
  return { lieux, setLieux, voies, filtre, civ, setCiv, cibleCiv };
}

// titre : le titre complet de l'onglet (le même que celui de la page pré-rendue).
function useTitreDocument(titre) {
  // Avant tout le reste : on remonte en haut de la nouvelle page.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [titre]);
  useEffect(() => {
    document.title = titre;
    requestAnimationFrame(() => document.querySelector('main h1')?.focus({ preventScroll: true }));
    return () => {
      document.title = SEO_ACCUEIL.titre;
    };
  }, [titre]);
}

function Fil({ elements }) {
  return (
    <nav className="fil" aria-label="Fil d’Ariane">
      <ol>
        {elements.map((e, i) => (
          <li key={i}>{e.lien ? <a href={e.lien}>{e.nom}</a> : <span aria-current="page">{e.nom}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

// ---------- La page d'un étage ----------
export function PageEtage({ idEtage, communs }) {
  const etageBase = ETAGES.find((e) => e.id === idEtage);
  const etage = useMemo(() => etageBase && versionPage(etageBase, true), [etageBase]);
  const { lieux, setLieux, voies, filtre, civ, setCiv, cibleCiv } = useLieux(communs.cible, communs.parId);
  // L'arbre du vivant (étage Vie) : l'espèce choisie vient de la frise (animal ouvert) ou de l'arbre.
  const [choixArbre, setChoixArbre] = useState(null);
  const [groupeVise, setGroupeVise] = useState(null);
  // Demandes venues de la recherche (« baleine », « mammifères »…).
  useEffect(() => {
    if (etage.id !== 'vie') return undefined;
    const traiter = (d) => {
      if (!d) return;
      if (d.feuille) {
        setGroupeVise(null);
        setChoixArbre({ id: d.feuille, n: d.n });
      } else if (d.groupe) {
        setChoixArbre(null);
        setGroupeVise({ id: d.groupe, n: d.n });
      }
    };
    traiter(prendreDemandeArbre());
    const ecouter = () => traiter(prendreDemandeArbre());
    window.addEventListener('chronos-arbre', ecouter);
    return () => window.removeEventListener('chronos-arbre', ecouter);
  }, [etage.id]);
  const ouvert = communs.carteOuverte?.startsWith('animal-') ? communs.carteOuverte.slice('animal-'.length) : null;
  // Ce que l'arbre doit montrer (recherche) — un objet stable, recréé seulement quand la demande change.
  // Arbre linéaire (sous les bulles) : sa propre sélection d'espèce.
  const [choixLineaire, setChoixLineaire] = useState(null);
  const choisirDansLineaire = (id) => {
    setChoixLineaire(id && id.startsWith('v-') ? id : null);
    if (!id || id.startsWith('v-')) {
      if (ouvert) communs.refermer();
    } else if (communs.carteOuverte !== `animal-${id}`) {
      communs.basculer(`animal-${id}`);
    }
  };

  const cibleArbre = useMemo(
    () => (groupeVise ? { groupe: groupeVise.id, n: groupeVise.n } : choixArbre ? { feuille: choixArbre.id, n: choixArbre.n } : null),
    [groupeVise, choixArbre]
  );

  const [especeChoisie, setEspeceChoisieBrut] = useState(null);
  useTitreDocument((etageBase && titreOngletEtage(etageBase.id)) || avecNom('Page introuvable'));

  // ---- Les grandes inventions (étage Humains) ----
  // Le bouton les montre sur la frise (losanges turquoise) et dans l'arbre des espèces humaines.
  const [inventionsVisibles, setInventionsVisibles] = useState(false);
  // L'invention choisie dans l'arbre (ses auteurs s'éclairent). Une espèce OU une invention à la fois.
  const [inventionArbre, setInventionArbreBrut] = useState(null);
  const setEspeceChoisie = (id) => {
    setEspeceChoisieBrut(id);
    if (id) setInventionArbreBrut(null);
  };
  const setInventionArbre = (id) => {
    setInventionArbreBrut(id);
    if (id) setEspeceChoisieBrut(null);
  };
  // Bouton éteint : les nouvelles inventions sont retirées de la ligne.
  const filtreInventions = useMemo(
    () => (inventionsVisibles ? null : (e) => !NOUVELLES_INVENTIONS.has(e.id)),
    [inventionsVisibles]
  );
  // « Voir sur la frise » (depuis l'arbre) : on ouvre la carte et la ligne glisse jusqu'au losange.
  const [cibleInvention, setCibleInvention] = useState(null);
  const voirSurLaFrise = (id) => {
    setInventionsVisibles(true);
    if (communs.carteOuverte !== id) communs.basculer(id);
    setCibleInvention({ type: 'carte', id, etage: 'humains', n: Date.now() });
    setTimeout(
      () => document.getElementById(`point-${id}`)?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: mouvementReduit() ? 'auto' : 'smooth' }),
      60
    );
  };
  // « Voir dans l'arbre » (depuis une carte) : on allume les inventions et on descend jusqu'à l'arbre.
  useEffect(() => {
    if (idEtage !== 'humains') return undefined;
    const traiter = (d) => {
      if (!d) return;
      setInventionsVisibles(true);
      setInventionArbre(d.id);
      setTimeout(
        () => document.getElementById('arbre-humain')?.scrollIntoView({ block: 'start', behavior: mouvementReduit() ? 'auto' : 'smooth' }),
        60
      );
    };
    traiter(prendreDemandeInvention());
    const ecouter = () => traiter(prendreDemandeInvention());
    window.addEventListener('chronos-invention', ecouter);
    return () => window.removeEventListener('chronos-invention', ecouter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idEtage]);
  // Une invention cachée est demandée (recherche, carte ouverte) : on allume le bouton.
  useEffect(() => {
    const id = communs.cible?.type === 'carte' ? communs.cible.id : communs.carteOuverte;
    if (idEtage === 'humains' && id && NOUVELLES_INVENTIONS.has(id)) setInventionsVisibles(true);
  }, [communs.cible, communs.carteOuverte, idEtage]);

  // La recherche peut demander une espèce humaine.
  useEffect(() => {
    if (communs.cible?.type === 'espece' && communs.cible.etage === idEtage) {
      setEspeceChoisie(communs.cible.id);
      setTimeout(() => document.getElementById('arbre-humain')?.scrollIntoView({ block: 'start' }), 60);
    }
  }, [communs.cible, idEtage]);

  if (!etage) return <Introuvable />;
  const i = ETAGES.indexOf(etageBase);
  const histoire = etage.id === 'histoire';
  const humains = etage.id === 'humains';

  return (
    <div className={humains && inventionsVisibles ? 'page page--inventions' : 'page'} data-etage={etage.id}>
      <Fil elements={[{ nom: 'Odyssea Temporis', lien: `/#${etage.id}` }, { nom: etage.nom }]} />
      <AideEtage etage={etage.id} nom={etage.nom} />
      {etage.id === 'vie' && (
        <RechercheEspece
          onChoisir={(d) => {
            if (d.feuille) { setGroupeVise(null); setChoixArbre({ id: d.feuille, n: Date.now() }); }
            else { setChoixArbre(null); setGroupeVise({ id: d.groupe, n: Date.now() }); }
          }}
        />
      )}

      <Etage
        mode="page"
        arbreSousFrise={etage.id !== 'vie'}
        repliable={etage.id === 'vie'}
        outils={histoire ? (
          <div className="histoire__outils">
            {!civ && lieux.length === 1 && lieux[0] === 'europe' && <ObjetCache id="amphore" />}
            {!civ && <ChoixLieux choisis={lieux} onChanger={setLieux} />}
            <ChoixCivilisation choisie={civ} onChanger={setCiv} />
          </div>
        ) : humains ? (
          <button
            type="button"
            className="bouton-inventions"
            aria-pressed={inventionsVisibles}
            onClick={() => {
              const nouvel = !inventionsVisibles;
              setInventionsVisibles(nouvel);
              if (!nouvel) {
                setInventionArbre(null);
                // Une invention cachée était ouverte : on referme sa carte.
                if (communs.carteOuverte && NOUVELLES_INVENTIONS.has(communs.carteOuverte)) communs.fermer();
              }
            }}
          >
            <span className="bouton-inventions__losange" aria-hidden="true" />
            Grandes inventions
            <span className="bouton-inventions__etat" aria-hidden="true">{inventionsVisibles ? 'affichées' : 'cachées'}</span>
          </button>
        ) : null}
        etage={etage}
        numero={i + 1}
        total={ETAGES.length}
        parId={communs.parId}
        carteOuverte={communs.carteOuverte}
        onBasculer={communs.basculer}
        onFermer={communs.fermer}
        onRefermer={communs.refermer}
        onRepere={communs.noterRepere}
        cible={cibleInvention || cibleCiv || communs.cible}
        voies={null}
        filtre={histoire ? filtre : humains ? filtreInventions : null}
        lienPeriode={(idCat) => lienPeriode(etage.id, idCat)}
      />

      {etage.id === 'vie' && (
        <div className="page__suite">
          {/* L'arbre du vivant zoomable (façon OneZoom) : canvas + liste accessible, mêmes données. */}
          <ArbreZoom
            idTitre="titre-arbre-vivant"
            cible={cibleArbre}
            idFeuille={ouvert}
          />
          {/* En dessous : l'arbre linéaire (déroulant), lu depuis les mêmes données. */}
          <ArbreParente
            idTitre="titre-arbre-lineaire"
            idFeuille={ouvert || choixLineaire || (choixArbre && choixArbre.id)}
            groupeVise={groupeVise}
            onChoisir={choisirDansLineaire}
            onFermer={() => choisirDansLineaire(null)}
          />
        </div>
      )}

      {etage.id === 'humains' && (
        <div className="page__suite">
          <ArbreDeroulant
            idTitre="titre-familles-humaines"
            titre="Les familles humaines"
            aide="Touchez une famille pour voir ses espèces."
            noeuds={GROUPES_HUMAINS.map((g) => ({
              id: g.id,
              nom: g.nom,
              texte: g.texte,
              wiki: WIKI_ESPECES[g.especes[0]],
              enfants: g.especes.map((idE) => {
                const e = ESPECES.find((x) => x.id === idE);
                return {
                  id: `e-${e.id}`,
                  nom: `${e.nom} (${e.surnom})`,
                  texte: e.texte,
                  wiki: WIKI_ESPECES[e.id],
                  eteint: e.fin > 0,
                  dates: e.fin ? plageAges(e.debut, e.fin) : `depuis ${texteAge(e.debut)}`,
                };
              }),
            }))}
          />
          <ArbreHumain
            choisie={especeChoisie}
            onChoisir={setEspeceChoisie}
            parId={communs.parId}
            inventionsVisibles={inventionsVisibles}
            inventionChoisie={inventionArbre}
            onChoisirInvention={setInventionArbre}
            onVoirSurLaFrise={voirSurLaFrise}
          />
        </div>
      )}

      <NavigationEtages index={i} />
    </div>
  );
}

function NavigationEtages({ index }) {
  const avant = ETAGES[index - 1];
  const apres = ETAGES[index + 1];
  return (
    <nav className="page__navigation" aria-label="Autres étages">
      {avant ? <a href={lienEtage(avant.id)} data-etage={avant.id}><span aria-hidden="true">← </span>{avant.nom}</a> : <span />}
      <a href="/#titre-accueil">Retour à l’accueil</a>
      {apres ? <a href={lienEtage(apres.id)} data-etage={apres.id}>{apres.nom}<span aria-hidden="true"> →</span></a> : <span />}
    </nav>
  );
}

// ---------- La page d'une période ----------
export function PagePeriode({ idEtage, idPeriode, communs }) {
  const etageBase = ETAGES.find((e) => e.id === idEtage);
  const etage = useMemo(() => etageBase && versionPage(etageBase), [etageBase]);
  const cat = etage?.categories.find((c) => c.id === idPeriode);
  const etagePeriode = useMemo(() => (etage && cat ? { ...etage, categories: [cat] } : null), [etage, cat]);
  const { lieux, setLieux, voies, filtre, civ, setCiv, cibleCiv } = useLieux(communs.cible, communs.parId);
  useTitreDocument(cat ? avecNom(seoPeriode(etage, cat, PERIODES[cat.id]).titre) : avecNom('Page introuvable'));
  if (!etagePeriode) return <Introuvable />;

  const fiche = PERIODES[cat.id];
  const ere = cat.ere ? ERES[cat.ere] : null;
  const memeTheme = etage.categories.filter((c) => (c.theme || 'principal') === (cat.theme || 'principal'));
  const k = memeTheme.indexOf(cat);
  const avant = memeTheme[k - 1];
  const apres = memeTheme[k + 1];
  const histoire = etage.id === 'histoire' && cat.theme === 'periodes';
  const animaux = BESTIAIRE[cat.id] || [];
  const evenements = cat.evenements
    .map((id) => communs.parId[id])
    .filter((e) => !histoire || filtre(e))
    .sort((a, b) => (a.ans ?? 0) < (b.ans ?? 0) ? 1 : -1);

  return (
    <div className="page" data-etage={etage.id}>
      <Fil elements={[{ nom: 'Odyssea Temporis', lien: `/#${etage.id}` }, { nom: etage.nom, lien: lienEtage(etage.id) }, { nom: cat.nom }]} />
      {ere && (
        <p className="page__ere" style={{ '--ere': ere.couleur }}>
          {ere.nom} <span className="ere__detail">· {ere.detail}</span>
        </p>
      )}
      <Etage
        mode="page"
        outils={histoire ? (
          <div className="histoire__outils">
            {!civ && <ChoixLieux choisis={lieux} onChanger={setLieux} />}
            <ChoixCivilisation choisie={civ} onChanger={setCiv} />
          </div>
        ) : null}
        sansMenu
        zoomInitial={2}
        titre={{ surTitre: `${etage.nom} · période`, nom: cat.nom, sousTitre: cat.periode || etage.sousTitre }}
        etage={etagePeriode}
        numero={1}
        total={1}
        parId={communs.parId}
        carteOuverte={communs.carteOuverte}
        onBasculer={communs.basculer}
        onFermer={communs.fermer}
        onRefermer={communs.refermer}
        onRepere={communs.noterRepere}
        cible={cibleCiv || communs.cible}
        voies={null}
        filtre={histoire ? filtre : null}
      />

      <div className="page__suite">
        {fiche && (
          <section className="periode-fiche" aria-labelledby="titre-fiche-periode">
            <h2 id="titre-fiche-periode" className="page__titre2">En bref</h2>
            {fiche.resume && <p className="periode-fiche__texte">{fiche.resume}</p>}
            {fiche.points?.length > 0 && (
              <ul className="periode-fiche__points">
                {fiche.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            )}
          </section>
        )}

        {etage.id === 'vie' && <Vivants debut={cat.debut} fin={cat.fin} />}

        {animaux.length > 0 && (
          <section aria-labelledby="titre-bestiaire">
            <h2 id="titre-bestiaire" className="page__titre2">Les animaux du {cat.nom}</h2>
            <ul className="bestiaire-grille">
              {animaux.filter((a) => !a.plus).map((a) => <EspeceCarte key={a.id} animal={a} parId={communs.parId} />)}
            </ul>
            {animaux.some((a) => a.plus) && (
              <>
                <h3 className="page__titre3">Encore plus d’espèces</h3>
                <ul className="bestiaire-grille">
                  {animaux.filter((a) => a.plus).map((a) => <EspeceCarte key={a.id} animal={a} parId={communs.parId} />)}
                </ul>
              </>
            )}
          </section>
        )}

        <section aria-labelledby="titre-liste-evenements">
          <h2 id="titre-liste-evenements" className="page__titre2">Tous les événements</h2>
          <ol className="liste-evenements">
            {evenements.map((e) => (
              <li key={e.id}>
                <button type="button" className="liste-evenements__bouton" onClick={() => communs.basculer(e.id)}>
                  <span className="liste-evenements__date">{e.dateCourte}</span>
                  <span className="liste-evenements__titre">{e.titre}</span>
                  {(e.resume || e.texte) && <span className="liste-evenements__resume">{e.resume || e.texte[0]}</span>}
                </button>
              </li>
            ))}
          </ol>
        </section>

        {/* La Chasse du temps : un ptérosaure égaré tout en bas du récit biblique. */}
        {cat.id === 'bible' && <p className="page__intrus"><ObjetCache id="pterosaure" /></p>}
        <nav className="page__navigation" aria-label="Autres périodes">
          {avant ? <a href={lienPeriode(etage.id, avant.id)}><span aria-hidden="true">← </span>{avant.nom}</a> : <span />}
          <a href={lienEtage(etage.id)}>Tout l’étage {etage.nom}</a>
          {apres ? <a href={lienPeriode(etage.id, apres.id)}>{apres.nom}<span aria-hidden="true"> →</span></a> : <span />}
        </nav>
      </div>
    </div>
  );
}

// Une fiche d'animal de la page de période. « Infos complémentaires » la déplie sur toute la largeur.
function EspeceCarte({ animal: a, parId }) {
  const [large, setLarge] = useState(false);
  return (
    <li className={large ? 'espece-carte espece-carte--large' : 'espece-carte'}>
      <ImageWiki titre={WIKI_ANIMAUX[a.id]} alt={a.nom} />
      <div className="espece-carte__corps">
        <p className="espece-carte__nom">{a.nom}</p>
        <p className="espece-carte__dates">{parId[idAnimal(a.id)]?.dateCourte} · {a.taille}</p>
        <p className="espece-carte__groupe">{GROUPES_ANIMAUX[a.groupe]}</p>
        <p className="espece-carte__texte">{a.texte}</p>
        <FicheAnimal id={a.id} onBasculer={setLarge} />
      </div>
    </li>
  );
}

function Vivants({ debut, fin }) {
  if (debut === undefined) return null;
  const vivants = GROUPES_VIVANT.filter((g) => g.depuis > fin && g.jusqua < debut);
  const nouveaux = vivants.filter((g) => g.depuis <= debut);
  const derniers = vivants.filter((g) => g.jusqua > 0 && g.jusqua >= fin);
  return (
    <section aria-labelledby="titre-vivants">
      <h2 id="titre-vivants" className="page__titre2">Les grands groupes du vivant</h2>
      <ul className="vivants__liste vivants__liste--page">
        {vivants.map((g) => (
          <li key={g.id} className={nouveaux.includes(g) ? 'vivants__groupe vivants__groupe--nouveau' : derniers.includes(g) ? 'vivants__groupe vivants__groupe--fin' : 'vivants__groupe'}>
            {g.nom}
            {nouveaux.includes(g) && <span className="vivants__mention"> · apparaissent</span>}
            {derniers.includes(g) && <span className="vivants__mention vivants__mention--fin"> · disparaissent</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Introuvable() {
  return (
    <div className="page">
      <h1 className="etage__titre" tabIndex={-1}>Page introuvable</h1>
      <p><a href="/#titre-accueil">Revenir à l’accueil</a></p>
    </div>
  );
}
