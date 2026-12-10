// Outils communs aux deux fonctions serveur de la Chasse du temps (api/chasse.js, api/tableau.js).
// La base : Upstash Redis, branchée au projet depuis Vercel (Storage → Upstash Redis).
// Redis.fromEnv() lit KV_REST_API_URL / KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_URL / _TOKEN).
import { Redis } from '@upstash/redis';

export const OBJETS = ['silex', 'trilobite', 'meteorite', 'main', 'amphore', 'pterosaure', 'couronne', 'bougie', 'tresor'];
export const CONSERVATION = 60 * 60 * 24 * 365; // 12 mois (annoncé dans les mentions légales), en secondes

let base = null;
export function redis() {
  if (base) return base;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  base = new Redis({ url, token });
  return base;
}

export const cleJoueur = (id) => `chasse:joueur:${id}`;
export const cleObjets = (id) => `chasse:objets:${id}`;
export const INDEX = 'chasse:joueurs';

export function lireCorps(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}
