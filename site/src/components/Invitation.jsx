import { useEffect, useRef, useState } from 'react';
import { commencerChasse, lireChasse, objetCherche, ouvrirCarnet } from '../lib/chasse.js';
import { OBJETS } from '../data/chasse.js';
import { allerVers } from '../lib/route.js';
import ChoixFond from './ChoixFond.jsx';

// L'invitation à la Chasse du temps : un seul lien pour tout le monde (/?invitation).
// Une enveloppe qui s'ouvre, la lettre de Pierre ; le joueur entre son prénom, choisit son fond, puis joue.
// Sans animation si l'appareil le demande.
const DE = 'Pierre';
const nettoyer = (t) => (t || '').replace(/[<>]/g, '').trim().slice(0, 30);

export default function Invitation() {
  const de = DE;
  const [ouverte, setOuverte] = useState(false);
  const [etape, setEtape] = useState('lettre'); // « lettre », puis « prenom », puis « fond »
  const [prenom, setPrenom] = useState('');
  const pour = nettoyer(prenom);
  const titre = useRef(null);
  const deja = lireChasse();

  useEffect(() => {
    document.title = 'Invitation · La Chasse du temps · Odyssea Temporis';
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (ouverte) setTimeout(() => titre.current?.focus({ preventScroll: true }), 50);
  }, [ouverte]);

  // Après « J'accepte » : le prénom, puis le fond d'écran, puis la visite du site (2 min), puis la chasse.
  const allerA = (e) => {
    setEtape(e);
    setTimeout(() => titre.current?.focus({ preventScroll: true }), 50);
  };
  const accepter = () => allerA('prenom');
  const lancerTutoriel = () => {
    commencerChasse(pour, de, true);
    allerVers('/');
    setTimeout(() => window.dispatchEvent(new CustomEvent('chronos-decouvrir-lancer')), 500);
  };
  const sansTutoriel = () => {
    commencerChasse(pour, de);
    const premier = objetCherche();
    allerVers(premier?.indice?.lien || '/vie');
    setTimeout(ouvrirCarnet, 400);
  };

  return (
    <section className="invitation" aria-label="Invitation à la Chasse du temps">
      <div className={ouverte ? 'enveloppe enveloppe--ouverte' : 'enveloppe'}>
        <div className="enveloppe__dos" aria-hidden="true" />
        {/* Enveloppe fermée : une feuille blanche, sans texte. Le texte n'apparaît qu'à l'ouverture,
            dans un élément tout neuf (key) : certains navigateurs (Safari) laissaient sinon une « image
            fantôme » du titre de la lettre fermée par-dessus la lettre ouverte (prénom en double). */}
        {!ouverte && <div key="fermee" className="lettre lettre--fermee" aria-hidden="true" />}
        {ouverte && (
        <div key="ouverte" className="lettre">
          <p className="lettre__sur">Odyssea Temporis</p>
          {etape === 'prenom' ? (
            <form onSubmit={(e) => { e.preventDefault(); if (pour) allerA('fond'); }}>
              <h1 ref={titre} tabIndex={-1} className="lettre__titre">Comment t’appelles-tu ?</h1>
              <p>Ton prénom ou ton surnom sera inscrit sur ton diplôme d’explorateur, à la fin de la chasse.</p>
              <label className="lettre__champ">
                Prénom ou surnom
                <input
                  type="text" value={prenom} onChange={(e) => setPrenom(e.target.value)}
                  maxLength={30} autoComplete="given-name" autoCapitalize="words" required
                />
              </label>
              <p className="lettre__conseil">
                Pour suivre les parties, ce prénom ou surnom et ta progression (objets trouvés, indices, temps) sont
                envoyés à Pierre, et à personne d’autre. Rien d’autre n’est enregistré.{' '}
                <a href="/mentions-legales#legal-chasse">En savoir plus</a>
              </p>
              <div className="lettre__boutons">
                <button type="submit" className="chasse-bouton" disabled={!pour}>Continuer</button>
              </div>
            </form>
          ) : etape === 'fond' ? (
            <>
              <h1 ref={titre} tabIndex={-1} className="lettre__titre">{`${pour}, choisis ton fond d’écran`}</h1>
              <p>Le site sera à tes couleurs pendant toute l’aventure. Tu pourras en changer à tout moment avec le bouton « Fond ».</p>
              <ChoixFond integre />
              <p className="lettre__conseil">Ensuite : une visite du site en 2 minutes, pour apprendre à t’y repérer. Puis la chasse commence !</p>
              <div className="lettre__boutons">
                <button type="button" className="chasse-bouton" onClick={lancerTutoriel}>Lancer la visite du site</button>
                <button type="button" className="chasse-bouton chasse-bouton--leger" onClick={sansTutoriel}>Passer, je connais le site</button>
              </div>
            </>
          ) : (
            <>
            <h1 ref={titre} tabIndex={-1} className="lettre__titre">
              {/* Une seule chaîne de texte (et non trois morceaux) : les outils de traduction ou de
                  correction du navigateur ne peuvent plus mélanger les morceaux (prénom en double). */}
              {`${de} t’invite à jouer !`}
            </h1>
            <p>
              Bienvenue dans <strong>la Chasse du temps</strong>. {OBJETS.length} objets sont cachés dans le site,
              du Big Bang à aujourd’hui : un silex, un trilobite, une couronne… et même un ptérosaure égaré.
            </p>
            <p>
              Chaque objet trouvé te donne un chiffre et la devinette du suivant. À la fin, les chiffres forment
              une date : retrouve l’événement qui s’est passé ce jour-là pour décrocher ton diplôme d’explorateur.
            </p>
            <p className="lettre__conseil">
              Ton carnet est dans le bouton <strong>🧭 Jeu</strong>, en haut de l’écran. Si tu bloques, il y a des indices.
            </p>
            {deja && !deja.fin && <p className="lettre__conseil">Tu as déjà une chasse en cours : accepter la relancera depuis le début.</p>}
            <div className="lettre__boutons">
              <button type="button" className="chasse-bouton" onClick={accepter}>
                J’accepte l’invitation
              </button>
              <a className="chasse-bouton chasse-bouton--leger" href="/">Plus tard</a>
            </div>
            </>
          )}
          <p className="lettre__signature" translate="no">{`— ${de}`}</p>
        </div>
        )}
        <div className="enveloppe__face" aria-hidden="true" />
        <div className="enveloppe__rabat" aria-hidden="true" />
        {!ouverte && (
          <button type="button" className="enveloppe__cachet" onClick={() => setOuverte(true)}>
            <span aria-hidden="true">⌛</span>
            <span className="enveloppe__ouvrir">Ouvrir la lettre</span>
          </button>
        )}
      </div>
      {!ouverte && <p className="invitation__de">{`Une lettre de ${de}`}</p>}
    </section>
  );
}
