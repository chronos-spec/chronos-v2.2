// POST /api/chasse : le site envoie ici les étapes de chaque partie de la Chasse du temps.
// { id, prenom, evenement: 'debut' | 'objet' | 'indice' | 'fin', objet? }
// On ne garde que le strict nécessaire : prénom ou surnom, identifiant au hasard, heures, objets, indices.
import { redis, cleJoueur, cleObjets, INDEX, OBJETS, CONSERVATION, lireCorps } from './_commun.js';

const ID = /^[a-z0-9-]{8,40}$/i;
const nettoyer = (t) => String(t || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 30);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erreur: 'POST seulement' });
  const db = redis();
  if (!db) return res.status(503).json({ erreur: 'base non branchée' });

  const { id, prenom, evenement, objet } = lireCorps(req);
  if (!ID.test(id || '') || !['debut', 'objet', 'indice', 'fin'].includes(evenement)) {
    return res.status(400).json({ erreur: 'requête invalide' });
  }
  if (evenement === 'objet' && !OBJETS.includes(objet)) return res.status(400).json({ erreur: 'objet inconnu' });

  // Garde-fou contre les abus : 60 envois par minute et par adresse au plus.
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'inconnue';
  const compteur = `chasse:limite:${ip}`;
  const n = await db.incr(compteur);
  if (n === 1) await db.expire(compteur, 60);
  if (n > 60) return res.status(429).json({ erreur: 'trop de requêtes' });

  const maintenant = Date.now();
  const cle = cleJoueur(id);
  const existe = await db.exists(cle);
  if (!existe && evenement !== 'debut') {
    // Partie commencée avant la mise en place du suivi : on la crée quand même.
    await db.hset(cle, { prenom: nettoyer(prenom) || 'Anonyme', debut: maintenant, indices: 0, objets: 0 });
    await db.zadd(INDEX, { score: maintenant, member: id });
  }

  if (evenement === 'debut') {
    await db.hset(cle, { prenom: nettoyer(prenom) || 'Anonyme', debut: maintenant, indices: 0, objets: 0, fin: '' });
    await db.del(cleObjets(id));
    await db.zadd(INDEX, { score: maintenant, member: id });
  } else if (evenement === 'objet') {
    const nouveau = await db.hsetnx(cleObjets(id), objet, maintenant);
    if (nouveau) await db.hincrby(cle, 'objets', 1);
    await db.hset(cle, { dernier: objet, maj: maintenant });
    if (objet === 'tresor') await db.hset(cle, { fin: maintenant });
  } else if (evenement === 'indice') {
    await db.hincrby(cle, 'indices', 1);
    await db.hset(cle, { maj: maintenant });
  } else if (evenement === 'fin') {
    await db.hset(cle, { fin: maintenant });
  }
  await db.expire(cle, CONSERVATION);
  await db.expire(cleObjets(id), CONSERVATION);
  return res.status(200).json({ ok: true });
}
