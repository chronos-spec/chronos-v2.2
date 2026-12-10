import { useCallback, useEffect, useState } from 'react';
import { OBJETS, FINALE, OBJET_PAR_ID } from '../data/chasse.js';
import { IconeObjet } from './ObjetCache.jsx';

// /tableau : le tableau de bord de Pierre pour la Chasse du temps.
// Protégé par un mot de passe (variable TABLEAU_MOT_DE_PASSE sur Vercel), gardé le temps de l'onglet.
const CLE = 'chronos-tableau-mdp';
const ORDRE = [...OBJETS.map((o) => o.id), FINALE.id];

const dateCourte = (t) => (t ? new Date(Number(t)).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');
const duree = (a, b) => {
  if (!a || !b) return null;
  const min = Math.max(1, Math.round((Number(b) - Number(a)) / 60000));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
};

export default function TableauJoueurs() {
  const [mdp, setMdp] = useState(() => { try { return sessionStorage.getItem(CLE) || ''; } catch { return ''; } });
  const [saisie, setSaisie] = useState('');
  const [joueurs, setJoueurs] = useState(null);
  const [erreur, setErreur] = useState('');
  const [charge, setCharge] = useState(false);

  useEffect(() => { document.title = 'Tableau des joueurs · Odyssea Temporis'; }, []);

  const charger = useCallback(async (motDePasse) => {
    setCharge(true);
    setErreur('');
    try {
      const r = await fetch('/api/tableau', { headers: { 'x-mot-de-passe': motDePasse }, cache: 'no-store' });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) { setErreur('Mot de passe incorrect.'); setMdp(''); try { sessionStorage.removeItem(CLE); } catch { /* rien */ } return; }
      if (!r.ok) {
        setErreur(d.erreur === 'base non branchée'
          ? 'La base de données n’est pas encore branchée (Vercel → Storage → Upstash Redis).'
          : d.erreur === 'mot de passe non défini'
            ? 'Le mot de passe n’est pas encore défini (Vercel → Settings → Environment Variables → TABLEAU_MOT_DE_PASSE).'
            : 'Impossible de charger les joueurs pour l’instant.');
        return;
      }
      setJoueurs(d.joueurs || []);
      setMdp(motDePasse);
      try { sessionStorage.setItem(CLE, motDePasse); } catch { /* rien */ }
    } catch {
      setErreur('Pas de connexion au serveur.');
    } finally {
      setCharge(false);
    }
  }, []);

  useEffect(() => { if (mdp) charger(mdp); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const supprimer = async (j) => {
    if (!window.confirm(`Effacer la partie de ${j.prenom} ? (Demande d’effacement, par exemple.)`)) return;
    await fetch(`/api/tableau?id=${encodeURIComponent(j.id)}`, { method: 'DELETE', headers: { 'x-mot-de-passe': mdp } });
    charger(mdp);
  };

  if (!joueurs) {
    return (
      <main id="contenu" className="tableau">
        <h1 className="tableau__titre">Tableau des joueurs</h1>
        <p className="tableau__intro">La Chasse du temps : qui joue, où chacun en est. Page réservée à Pierre.</p>
        <form className="tableau__connexion" onSubmit={(e) => { e.preventDefault(); if (saisie) charger(saisie); }}>
          <label>
            Mot de passe
            <input type="password" value={saisie} onChange={(e) => setSaisie(e.target.value)} autoComplete="current-password" />
          </label>
          <button type="submit" className="bouton-principal" disabled={charge || !saisie}>{charge ? 'Ouverture…' : 'Ouvrir'}</button>
        </form>
        <p role="alert" className="tableau__erreur">{erreur}</p>
      </main>
    );
  }

  const finis = joueurs.filter((j) => j.fin);
  // Où l'on bloque : le prochain objet de chaque joueur en cours.
  const blocages = {};
  joueurs.filter((j) => !j.fin).forEach((j) => {
    const prochain = ORDRE.find((o) => !j.trouves[o]);
    if (prochain) blocages[prochain] = (blocages[prochain] || 0) + 1;
  });
  const pire = Object.entries(blocages).sort((a, b) => b[1] - a[1])[0];
  const classement = [...finis].sort((a, b) => (a.fin - a.debut) - (b.fin - b.debut));

  return (
    <main id="contenu" className="tableau">
      <div className="tableau__tete">
        <h1 className="tableau__titre">Tableau des joueurs</h1>
        <button type="button" className="verre bouton-secondaire" onClick={() => charger(mdp)} disabled={charge}>
          {charge ? 'Mise à jour…' : 'Actualiser'}
        </button>
      </div>
      <p role="alert" className="tableau__erreur">{erreur}</p>

      <ul className="tableau__chiffres">
        <li><strong className="tableau__nombre">{joueurs.length}</strong> joueur{joueurs.length > 1 ? 's' : ''}</li>
        <li><strong className="tableau__nombre">{finis.length}</strong> diplôme{finis.length > 1 ? 's' : ''}</li>
        <li><strong className="tableau__nombre">{joueurs.length - finis.length}</strong> en cours</li>
        {pire && <li>On bloque surtout sur : <strong>{OBJET_PAR_ID[pire[0]].nom}</strong> ({pire[1]})</li>}
      </ul>

      {classement.length > 0 && (
        <section aria-labelledby="tableau-classement">
          <h2 id="tableau-classement" className="tableau__sous-titre">Les plus rapides</h2>
          <ol className="tableau__podium">
            {classement.slice(0, 5).map((j) => (
              <li key={j.id}><span>{j.prenom}</span> <span>{duree(j.debut, j.fin)}</span>{Number(j.indices) > 0 && <span> · {j.indices} indice{j.indices > 1 ? 's' : ''}</span>}</li>
            ))}
          </ol>
        </section>
      )}

      <h2 className="tableau__sous-titre">Toutes les parties</h2>
      {joueurs.length === 0 ? (
        <p>Personne n’a encore commencé. Envoie le lien d’invitation !</p>
      ) : (
        <div className="tableau__defile">
          <table className="tableau__table">
            <thead>
              <tr><th scope="col">Joueur</th><th scope="col">Commencé</th><th scope="col">Objets</th><th scope="col">Indices</th><th scope="col">Terminé</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {joueurs.map((j) => (
                <tr key={j.id}>
                  <th scope="row">{j.prenom}</th>
                  <td>{dateCourte(j.debut)}</td>
                  <td>
                    <span className="tableau__objets" aria-label={`${Object.keys(j.trouves).length} objets sur ${ORDRE.length}`}>
                      {ORDRE.map((o) => (
                        <span key={o} className={j.trouves[o] ? 'tableau__objet tableau__objet--ok' : 'tableau__objet'} title={OBJET_PAR_ID[o].nom}>
                          {j.trouves[o] ? <IconeObjet objet={OBJET_PAR_ID[o]} taille={18} /> : '·'}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td>{j.indices || 0}</td>
                  <td>{j.fin ? `✓ ${duree(j.debut, j.fin)}` : `dernière action ${dateCourte(j.maj || j.debut)}`}</td>
                  <td><button type="button" className="tableau__effacer" onClick={() => supprimer(j)} aria-label={`Effacer la partie de ${j.prenom}`}>Effacer</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="tableau__note">Les parties sont effacées automatiquement 12 mois après la dernière action (voir les mentions légales).</p>
    </main>
  );
}
