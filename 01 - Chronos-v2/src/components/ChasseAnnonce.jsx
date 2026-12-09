import { useEffect, useRef, useState } from 'react';
import { ecouterChasse, lireChasse, objetCherche, chiffres, ouvrirCarnet, lienInvitation, brancherApresVisite } from '../lib/chasse.js';
import { OBJET_PAR_ID, OBJETS, FINALE } from '../data/chasse.js';
import { allerVers } from '../lib/route.js';
import { IconeObjet } from './ObjetCache.jsx';

// L'annonce « Objet trouvé ! » : au centre de l'écran, avec le chiffre gagné et la devinette suivante.
// À la fin : le diplôme d'explorateur du temps.
export default function ChasseAnnonce() {
  const [annonce, setAnnonce] = useState(null); // { id }
  const titre = useRef(null);
  const retour = useRef(null);

  useEffect(() => brancherApresVisite(), []);
  useEffect(() => ecouterChasse((e) => {
    if (e.detail?.type === 'trouve') {
      retour.current = document.activeElement;
      setAnnonce({ id: e.detail.id });
    }
  }), []);
  useEffect(() => {
    if (!annonce) return undefined;
    titre.current?.focus();
    const echap = (e) => { if (e.key === 'Escape') fermer(); };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annonce]);

  if (!annonce) return null;
  const etat = lireChasse();
  const o = OBJET_PAR_ID[annonce.id];
  const finale = annonce.id === FINALE.id;
  const suivant = objetCherche(etat);
  const rang = OBJETS.findIndex((x) => x.id === annonce.id) + 1;

  function fermer() {
    setAnnonce(null);
    requestAnimationFrame(() => retour.current?.focus?.());
  }

  return (
    <div className="chasse-annonce" role="dialog" aria-modal="true" aria-labelledby="chasse-annonce-titre">
      <div className="chasse-annonce__voile" aria-hidden="true" onClick={fermer} />
      <div className={`chasse-annonce__boite${finale ? ' chasse-annonce__boite--diplome' : ''}`}>
        <div className="chasse-annonce__objet"><IconeObjet objet={o} taille={56} /></div>
        {finale ? (
          <Diplome etat={etat} titreRef={titre} onFermer={fermer} />
        ) : (
          <>
            <p className="chasse-annonce__sur">Objet {rang} sur {OBJETS.length}</p>
            <h2 id="chasse-annonce-titre" ref={titre} tabIndex={-1} className="chasse-annonce__titre">
              Tu as trouvé {o.nom} !
            </h2>
            <p className="chasse-annonce__texte">{o.trouve}</p>
            <p className="chasse-annonce__chiffre">
              Chiffre n° {rang} : <strong>{o.chiffre}</strong>
            </p>
            <Code valeurs={chiffres(etat)} />
            {suivant && (
              <div className="chasse-annonce__suite">
                <p className="chasse-annonce__sous">{suivant.id === FINALE.id ? 'Le code est complet !' : 'Prochain objet'}</p>
                <p>{suivant.devinette}</p>
              </div>
            )}
            <div className="chasse-annonce__boutons">
              <button type="button" className="chasse-bouton" onClick={fermer}>Continuer l’exploration</button>
              <button type="button" className="chasse-bouton chasse-bouton--leger" onClick={() => { fermer(); ouvrirCarnet(); }}>Mon carnet</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Les 8 cases du code : JJ / MM / AAAA.
export function Code({ valeurs }) {
  const c = (k) => (
    <span key={k} className={valeurs[k] !== null ? 'code__case code__case--plein' : 'code__case'}>
      {valeurs[k] ?? '?'}
    </span>
  );
  const lu = valeurs.map((v) => v ?? 'inconnu').join(' ');
  return (
    <p className="code" aria-label={`Le code : ${lu}`}>
      <span aria-hidden="true" className="code__cases">
        {c(0)}{c(1)}<span className="code__sep">/</span>{c(2)}{c(3)}<span className="code__sep">/</span>{c(4)}{c(5)}{c(6)}{c(7)}
      </span>
    </p>
  );
}

function Diplome({ etat, titreRef, onFermer }) {
  const [copie, setCopie] = useState('');
  const date = new Date(etat?.fin || Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const duree = etat?.debut && etat?.fin ? Math.max(1, Math.round((etat.fin - etat.debut) / 60000)) : null;
  const partager = async () => {
    const texte = `J’ai terminé la Chasse du temps sur Odyssea Temporis${duree ? ` en ${duree} minutes` : ''} ! À ton tour :`;
    const lien = lienInvitation('', etat?.pour || '');
    try {
      if (navigator.share) await navigator.share({ title: 'La Chasse du temps', text: texte, url: lien });
      else { await navigator.clipboard.writeText(`${texte} ${lien}`); setCopie('Lien copié !'); }
    } catch { /* partage annulé */ }
  };
  return (
    <>
      <p className="chasse-annonce__sur">La Chasse du temps · terminée</p>
      <h2 id="chasse-annonce-titre" ref={titreRef} tabIndex={-1} className="chasse-annonce__titre">Diplôme d’explorateur du temps</h2>
      <p className="diplome__nom">{etat?.pour || 'Explorateur anonyme'}</p>
      <p className="chasse-annonce__texte">
        a retrouvé les 8 objets cachés et percé le secret du code <strong>{FINALE.code}</strong> : {FINALE.trouve}
      </p>
      <p className="diplome__signature">
        {`Invité par ${etat?.de || 'Pierre'} · ${date}${duree ? ` · en ${duree} min` : ''}`}
      </p>
      <div className="chasse-annonce__boutons">
        <button type="button" className="chasse-bouton" onClick={partager}>Inviter quelqu’un à son tour</button>
        <button type="button" className="chasse-bouton chasse-bouton--leger" onClick={() => { onFermer(); allerVers('/'); }}>Continuer d’explorer</button>
      </div>
      <p className="sr-only" role="status">{copie}</p>
      {copie && <p className="chasse-annonce__copie" aria-hidden="true">{copie}</p>}
    </>
  );
}
