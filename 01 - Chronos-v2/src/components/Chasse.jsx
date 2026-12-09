import { useState } from 'react';
import { useChasse, objetCherche, chiffres, abandonnerChasse, lienInvitation } from '../lib/chasse.js';
import { OBJETS, FINALE } from '../data/chasse.js';
import { Code } from './ChasseAnnonce.jsx';
import { IconeObjet } from './ObjetCache.jsx';

// Le carnet de la Chasse du temps (premier onglet du panneau Jeu) :
// où j'en suis, la devinette en cours, un indice si je bloque, et de quoi inviter quelqu'un.
export default function Chasse() {
  const etat = useChasse();
  const [indice, setIndice] = useState(false);
  const cherche = objetCherche(etat);

  if (!etat) {
    return (
      <div className="chasse">
        <p className="chasse__intro">
          8 objets sont cachés dans tout le site : un silex, un trilobite, une couronne… Chaque objet trouvé
          donne un chiffre. À la fin, les chiffres forment une date : à toi de retrouver l’événement !
        </p>
        <a className="jeu__principal chasse__commencer" href="/invitation">Commencer la Chasse du temps</a>
        <Inviter de="" />
      </div>
    );
  }

  const nbTrouves = etat.trouves.length;
  return (
    <div className="chasse">
      <p className="chasse__progres">
        {etat.fin ? 'Chasse terminée, bravo !' : `${nbTrouves} objet${nbTrouves > 1 ? 's' : ''} sur ${OBJETS.length}`}
      </p>
      <ol className="chasse__objets" aria-label="Les objets">
        {OBJETS.map((o, k) => {
          const ok = etat.trouves.includes(o.id);
          return (
            <li key={o.id} className={ok ? 'chasse__objet chasse__objet--trouve' : 'chasse__objet'}>
              {ok ? <IconeObjet objet={o} taille={24} /> : <span aria-hidden="true">?</span>}
              <span className="sr-only">{ok ? `Objet ${k + 1} : ${o.nom}, chiffre ${o.chiffre}` : `Objet ${k + 1} : pas encore trouvé`}</span>
            </li>
          );
        })}
      </ol>
      <Code valeurs={chiffres(etat)} />

      {cherche && (
        <div className="chasse__devinette">
          <p className="jeu__sous-titre">{cherche.id === FINALE.id ? 'Le dernier mystère' : `Objet ${nbTrouves + 1} à trouver`}</p>
          <p>{cherche.devinette}</p>
          {indice ? (
            <p className="chasse__indice">
              <span aria-hidden="true">💡 </span>{cherche.indice.texte}{' '}
              <a href={cherche.indice.lien}>Y aller</a>
            </p>
          ) : (
            <button type="button" className="jeu__secondaire" onClick={() => setIndice(true)}>Je bloque : un indice</button>
          )}
        </div>
      )}

      <Inviter de={etat.pour} />
      <button
        type="button"
        className="chasse__abandon"
        onClick={() => { if (window.confirm('Effacer cette chasse et repartir de zéro ?')) abandonnerChasse(); }}
      >
        Recommencer la chasse
      </button>
    </div>
  );
}

// Créer un lien d'invitation personnalisé : « Camille, Pierre t'invite… ».
function Inviter({ de }) {
  const [pour, setPour] = useState('');
  const [qui, setQui] = useState(de || 'Pierre');
  const [message, setMessage] = useState('');
  const lien = lienInvitation(pour, qui);
  const envoyer = async () => {
    const texte = `${pour ? `${pour}, ` : ''}${qui || 'Pierre'} t’invite à la Chasse du temps sur Odyssea Temporis !`;
    try {
      if (navigator.share) await navigator.share({ title: 'La Chasse du temps', text: texte, url: lien });
      else { await navigator.clipboard.writeText(`${texte} ${lien}`); setMessage('Lien copié : colle-le dans un message.'); }
    } catch { /* partage annulé */ }
  };
  return (
    <details className="chasse__inviter">
      <summary>Inviter quelqu’un à jouer</summary>
      <label className="chasse__champ">
        Prénom de l’invité
        <input type="text" value={pour} onChange={(e) => setPour(e.target.value)} placeholder="Camille" maxLength={30} />
      </label>
      <label className="chasse__champ">
        De la part de
        <input type="text" value={qui} onChange={(e) => setQui(e.target.value)} maxLength={30} />
      </label>
      <button type="button" className="jeu__principal" onClick={envoyer}>Envoyer l’invitation</button>
      <p className="chasse__lien">{lien}</p>
      <p role="status" className="chasse__message">{message}</p>
    </details>
  );
}
