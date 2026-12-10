// /api/tableau : le tableau de bord de Pierre (page /tableau), protégé par un mot de passe.
// Le mot de passe est une variable d'environnement Vercel : TABLEAU_MOT_DE_PASSE.
//   GET               → la liste des joueurs et leur progression
//   DELETE ?id=…      → effacer un joueur (droit à l'effacement, RGPD)
import { timingSafeEqual } from 'node:crypto';
import { redis, cleJoueur, cleObjets, INDEX } from './_commun.js';

function autorise(req) {
  const attendu = process.env.TABLEAU_MOT_DE_PASSE || '';
  const recu = String(req.headers['x-mot-de-passe'] || '');
  if (!attendu || attendu.length !== recu.length) return false;
  return timingSafeEqual(Buffer.from(attendu), Buffer.from(recu));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.TABLEAU_MOT_DE_PASSE) return res.status(503).json({ erreur: 'mot de passe non défini' });
  if (!autorise(req)) {
    await new Promise((r) => setTimeout(r, 600)); // ralentit les essais au hasard
    return res.status(401).json({ erreur: 'mot de passe incorrect' });
  }
  const db = redis();
  if (!db) return res.status(503).json({ erreur: 'base non branchée' });

  if (req.method === 'DELETE') {
    const id = String(req.query?.id || '');
    await db.del(cleJoueur(id), cleObjets(id));
    await db.zrem(INDEX, id);
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'GET') return res.status(405).json({ erreur: 'méthode non permise' });

  const ids = await db.zrange(INDEX, 0, 499, { rev: true });
  const joueurs = [];
  for (const id of ids) {
    const [j, objets] = await Promise.all([db.hgetall(cleJoueur(id)), db.hgetall(cleObjets(id))]);
    if (!j) { await db.zrem(INDEX, id); continue; } // expiré (plus de 12 mois)
    joueurs.push({ id, ...j, trouves: objets || {} });
  }
  return res.status(200).json({ joueurs });
}
