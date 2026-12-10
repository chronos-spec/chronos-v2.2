// Pré-rendu pour Google (et pour les visiteurs sans JavaScript).
// Lancé après « vite build » (voir package.json). Pour chaque adresse du site, il écrit
// une page HTML toute prête dans dist/ : titre, description, adresse canonique, balises de
// partage (Open Graph) et le VRAI texte de la page (h1, « En bref », liste des événements).
// Quand le JavaScript démarre, React remplace ce contenu par le site interactif habituel.
// Règle d'or : uniquement du texte que le visiteur lit aussi sur le site. Aucun mot caché.
// Il écrit aussi dist/sitemap.xml (la liste de toutes les pages, pour Google).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ETAGES, PAR_ID, evenementsPage } from '../src/data/index.js';
import { PERIODES } from '../src/data/periodes.js';
import { BESTIAIRE, GROUPES_ANIMAUX } from '../src/data/bestiaire.js';
import { FICHES_ANIMAUX } from '../src/data/fichesAnimaux.js';
import { ESPECES, ESPECES_PLUS } from '../src/data/especes.js';
import { VISITES } from '../src/data/visites.js';
import { PARCOURS } from '../src/data/parcours.js';
import { texteAge, plageAges } from '../src/lib/ages.js';
import {
  SITE, TEXTE_ACCUEIL, SEO_ACCUEIL, SEO_ETAGES, SEO_PAGES, avecNom, seoPeriode, couper,
} from '../src/data/seo.js';

const ICI = dirname(fileURLToPath(import.meta.url));
const DIST = join(ICI, '..', 'dist');
const MODELE = readFileSync(join(DIST, 'index.html'), 'utf8')
  // Les balises de partage par défaut sont remplacées par celles de chaque page.
  .replace(/\s*<meta property="og:[^>]*>/g, '');
// Une copie « vide » du site, pour les adresses non pré-rendues (ex. /ma-vie/1990) : voir vercel.json.
writeFileSync(join(DIST, 'app.html'), readFileSync(join(DIST, 'index.html'), 'utf8'));

// ---------- Petits outils ----------
const esc = (t) =>
  String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lien = (href, texte) => `<a href="${esc(href)}">${esc(texte)}</a>`;
const resumeDe = (e) => e.resume || (typeof e.texte === 'string' ? e.texte : Array.isArray(e.texte) ? e.texte[0] : '') || '';
const quand = (e) => e.dateCourte || e.date || '';

// Une liste d'événements : date, titre, court résumé.
function listeEvenements(evenements) {
  if (!evenements.length) return '';
  return `<ol class="liste-evenements">${evenements
    .map((e) => {
      const r = resumeDe(e);
      return `<li><p><span class="liste-evenements__date">${esc(quand(e))}</span> · <strong class="liste-evenements__titre">${esc(e.titre)}</strong></p>${
        r ? `<p class="liste-evenements__resume">${esc(r)}</p>` : ''
      }</li>`;
    })
    .join('')}</ol>`;
}

const parAns = (a, b) => ((a.ans ?? 0) < (b.ans ?? 0) ? 1 : -1);
const evenementsDe = (etage, cat) =>
  (etage.id === 'histoire' ? evenementsPage(cat) : cat.evenements).map((id) => PAR_ID[id]).filter(Boolean).sort(parAns);

// L'en-tête et le pied de page communs (de vrais liens, pour que Google trouve toutes les pages).
const ENTETE = `<header class="prerendu__entete">
<p class="prerendu__marque">${lien('/', SITE.nom)} · <span>${esc(SITE.signature)}</span></p>
<nav aria-label="Les six étages"><ul class="prerendu__nav">${ETAGES.map((e) => `<li>${lien(`/${e.id}`, e.nom)}</li>`).join('')}</ul></nav>
</header>`;
const PIED = `<footer class="prerendu__pied"><ul class="prerendu__nav">${[
  ['/ensemble', 'Tout voir'], ['/recit', 'Le récit'], ['/visites', 'Visites guidées'], ['/classe', 'Mode Classe'],
  ['/ma-vie', 'Ta vie sur la frise'], ['/carte', 'Planisphère'], ['/methodes', 'Comment on le sait ?'],
  ['/historivision', 'Historivision'], ['/mentions-legales', 'Mentions légales'],
].map(([h, t]) => `<li>${lien(h, t)}</li>`).join('')}</ul>
<p>${esc(SITE.nom)} · site personnel et gratuit · images : Wikipédia / Wikimedia Commons (licences libres)</p></footer>`;

const fil = (elements) =>
  `<nav class="fil" aria-label="Fil d’Ariane"><ol>${elements
    .map((e) => `<li>${e.lien ? lien(e.lien, e.nom) : `<span aria-current="page">${esc(e.nom)}</span>`}</li>`)
    .join('')}</ol></nav>`;

// ---------- Fabrication d'une page ----------
const pages = []; // { chemin, titre, description, corps }

function ecrire({ chemin, titre, description, corps, image: imagePage, imageAlt, noindex }) {
  const url = SITE.url + (chemin === '/' ? '/' : chemin);
  const image = SITE.url + (imagePage || SITE.image);
  const tete = `<title>${esc(titre)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${esc(url)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(SITE.nom)}" />
    <meta property="og:locale" content="fr_FR" />
    ${noindex ? '<meta name="robots" content="noindex, nofollow" />\n    ' : ''}<meta property="og:title" content="${esc(titre)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${esc(url)}" />
    <meta property="og:image" content="${esc(image)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(imageAlt || `${SITE.nom} — ${SITE.signature}`)}" />
    <meta name="twitter:card" content="summary_large_image" />`;
  let html = MODELE
    // Le titre et la description par défaut du modèle sont remplacés par ceux de la page.
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('<!-- SEO -->', tete)
    .replace('<div id="root"></div>', `<div id="root"><div class="prerendu">${ENTETE}<main id="contenu">${corps}</main>${PIED}</div></div>`);
  const fichier = chemin === '/' ? join(DIST, 'index.html') : join(DIST, `${chemin.slice(1)}.html`);
  mkdirSync(dirname(fichier), { recursive: true });
  writeFileSync(fichier, html);
}

function ajouter(page) {
  pages.push(page);
}

// ---------- L'accueil ----------
ajouter({
  chemin: '/',
  titre: SEO_ACCUEIL.titre,
  description: SEO_ACCUEIL.description,
  corps: `<h1>${esc(SITE.nom)}</h1>
<p class="accueil__intro">${esc(TEXTE_ACCUEIL)}</p>
${ETAGES.map((e) => {
  const evts = e.categories
    .filter((c) => !c.theme || c.theme === e.categories[0].theme)
    .flatMap((c) => c.evenements.map((id) => PAR_ID[id]).filter((x) => x && x.principal));
  return `<section id="${esc(e.id)}"><h2>${lien(`/${e.id}`, e.nom)}</h2><p>${esc(e.sousTitre)}</p>${listeEvenements(evts)}</section>`;
}).join('\n')}`,
});

// ---------- Les 6 étages et leurs périodes ----------
ETAGES.forEach((etage) => {
  const seo = SEO_ETAGES[etage.id];
  const especes =
    etage.id === 'humains'
      ? `<section><h2>L’arbre des espèces humaines</h2><ul>${[...ESPECES, ...ESPECES_PLUS].map(
          (s) => `<li><p><strong><em>${esc(s.nom)}</em></strong> (${esc(s.surnom)}) · ${esc(
            s.fin ? plageAges(s.debut, s.fin) : `depuis ${texteAge(s.debut)}`
          )} · ${esc(s.lieu)}</p><p>${esc(s.texte)}</p></li>`
        ).join('')}</ul></section>`
      : '';
  ajouter({
    chemin: `/${etage.id}`,
    titre: avecNom(seo.titre),
    description: seo.description,
    corps: `${fil([{ nom: SITE.nom, lien: `/#${etage.id}` }, { nom: etage.nom }])}
<h1>${esc(etage.nom)}</h1>
<p>${esc(etage.sousTitre)}</p>
${etage.categories
  .map((cat) => `<section><h2>${lien(`/${etage.id}/${cat.id}`, cat.nom)}</h2>${cat.periode ? `<p>${esc(cat.periode)}</p>` : ''}${listeEvenements(evenementsDe(etage, cat))}</section>`)
  .join('\n')}
${especes}`,
  });

  etage.categories.forEach((cat, k) => {
    const fiche = PERIODES[cat.id];
    const evts = evenementsDe(etage, cat);
    const { titre, description } = seoPeriode(etage, cat, fiche, evts);
    const memeTheme = etage.categories.filter((c) => (c.theme || 'principal') === (cat.theme || 'principal'));
    const i = memeTheme.indexOf(cat);
    const avant = memeTheme[i - 1];
    const apres = memeTheme[i + 1];
    const animaux = BESTIAIRE[cat.id] || [];
    ajouter({
      chemin: `/${etage.id}/${cat.id}`,
      titre: avecNom(titre),
      description,
      corps: `${fil([{ nom: SITE.nom, lien: `/#${etage.id}` }, { nom: etage.nom, lien: `/${etage.id}` }, { nom: cat.nom }])}
<p>${esc(etage.nom)} · période</p>
<h1>${esc(cat.nom)}</h1>
<p>${esc(cat.periode || etage.sousTitre)}</p>
${fiche ? `<section><h2>En bref</h2>${fiche.resume ? `<p>${esc(fiche.resume)}</p>` : ''}${
        fiche.points?.length ? `<ul>${fiche.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''
      }</section>` : ''}
${animaux.length ? `<section><h2>Les animaux du ${esc(cat.nom)}</h2><ul>${animaux
        .map((a) => `<li><p><strong>${esc(a.nom)}</strong> · ${esc(PAR_ID[`animal-${a.id}`]?.dateCourte || '')} · ${esc(a.taille)} · ${esc(GROUPES_ANIMAUX[a.groupe])}</p><p>${esc(a.texte)}</p>${FICHES_ANIMAUX[a.id]?.vie ? `<p>${esc(FICHES_ANIMAUX[a.id].vie)}</p>` : ''}${FICHES_ANIMAUX[a.id]?.saviez ? `<p>Le saviez-vous ? ${esc(FICHES_ANIMAUX[a.id].saviez)}</p>` : ''}</li>`)
        .join('')}</ul></section>` : ''}
<section><h2>Tous les événements</h2>${listeEvenements(evts)}</section>
<nav aria-label="Autres périodes"><ul class="prerendu__nav">${avant ? `<li>${lien(`/${etage.id}/${avant.id}`, `← ${avant.nom}`)}</li>` : ''}<li>${lien(
        `/${etage.id}`,
        `Tout l’étage ${etage.nom}`
      )}</li>${apres ? `<li>${lien(`/${etage.id}/${apres.id}`, `${apres.nom} →`)}</li>` : ''}</ul></nav>`,
    });
  });
});

// ---------- Les autres pages (même titre h1 et même introduction que sur le site) ----------
const special = (id, h1, intro, suite = '') =>
  ajouter({
    chemin: `/${id}`,
    titre: avecNom(SEO_PAGES[id].titre),
    description: SEO_PAGES[id].description,
    corps: `<h1>${esc(h1)}</h1><p>${esc(intro)}</p>${suite}`,
  });

special('explorer', 'Explorer toute l’histoire', 'Le chemin du temps et la frise en six étages, du Big Bang à aujourd’hui.',
  `<ul>${ETAGES.map((e) => `<li>${lien(`/${e.id}`, e.nom)}</li>`).join('')}</ul>`);
special('apprendre', 'Apprendre', 'Des visites guidées, un mode classe pour les enseignants, le récit en vidéo : apprendre l’histoire pas à pas.',
  `<ul><li>${lien('/visites', 'Visites guidées')}</li><li>${lien('/classe', 'Mode Classe')}</li><li>${lien('/recit', 'Le récit')}</li><li>${lien('/methodes', 'Comment on le sait ?')}</li></ul>`);
special('visites', 'Visites guidées',
  'Laissez-vous raconter l’histoire en 3 minutes environ, étape par étape. Vous pouvez faire une pause, revenir en arrière ou quitter pour explorer librement.',
  `<ul>${VISITES.map((v) => `<li><h2>${lien(`/visites/${v.id}`, v.titre)}</h2><p>${esc(v.accroche)}</p></li>`).join('')}</ul>`);
VISITES.forEach((v) =>
  ajouter({
    chemin: `/visites/${v.id}`,
    titre: avecNom(`${v.titre} · Visite guidée`),
    description: couper(`${v.accroche} ${v.etapes.map((e) => PAR_ID[e.fiche]?.titre).filter(Boolean).join(', ')}.`),
    corps: `${fil([{ nom: SITE.nom, lien: '/' }, { nom: 'Visites guidées', lien: '/visites' }, { nom: v.titre }])}
<h1>${esc(v.titre)}</h1><p>${esc(v.accroche)}</p>
<ol>${v.etapes.map((e) => { const f = PAR_ID[e.fiche]; return `<li>${f ? `<h2>${esc(f.titre)} · ${esc(quand(f))}</h2>` : ''}<p>${esc(e.narration)}</p></li>`; }).join('')}</ol>`,
  })
);

special('classe', 'Mode Classe',
  'Des parcours prêts à l’emploi, rangés dans l’ordre, pour projeter Odyssea Temporis en classe.',
  `<ul>${PARCOURS.map((p) => `<li><h2>${lien(`/classe/${p.id}`, p.titre)}</h2><p>${esc(p.niveau)} · ${esc(p.duree || '')}</p><p>${esc(p.intro)}</p></li>`).join('')}</ul>`);
PARCOURS.forEach((p) =>
  ajouter({
    chemin: `/classe/${p.id}`,
    titre: avecNom(`${p.titre} · Mode Classe`),
    description: couper(`${p.niveau}. ${p.intro}`),
    corps: `${fil([{ nom: SITE.nom, lien: '/' }, { nom: 'Mode Classe', lien: '/classe' }, { nom: p.titre }])}
<h1>${esc(p.titre)}</h1><p>${esc(p.niveau)}</p><p>${esc(p.intro)}</p>
<ol>${p.etapes.map((id) => { const f = PAR_ID[id]; return f ? `<li><strong>${esc(f.titre)}</strong> · ${esc(quand(f))}${resumeDe(f) ? ` — ${esc(resumeDe(f))}` : ''}</li>` : ''; }).join('')}</ol>`,
  })
);

special('methodes', 'Comment on le sait ?',
  'Personne n’était là pour voir le Big Bang ou les dinosaures. Pourtant, on connaît leur date. Voici les méthodes qu’utilisent les scientifiques et les historiens, expliquées simplement.');
special('historivision', 'Historivision', 'Bientôt sur place, avec ton téléphone.');
special('ma-vie', 'Ta vie sur la frise',
  'Donne ton année de naissance (ou ta date exacte) : on place ta vie dans les 13,8 milliards d’années de l’Univers. Le calcul se fait sur ton appareil, rien n’est envoyé.');
special('recit', '13,8 milliards d’années en une minute',
  'Du Big Bang à nos jours, en un peu plus d’une minute. Avec le son, ou avec les sous-titres.');
special('mentions-legales', 'Mentions légales', SEO_PAGES['mentions-legales'].description);
special('ensemble', 'Tout voir', SEO_PAGES.ensemble.description);
special('carte', 'Le planisphère qui remonte le temps',
  'Les continents bougent de quelques centimètres par an. En des millions d’années, cela redessine toute la Terre. Choisis une époque pour voir où étaient les terres et les océans.');
special('spirale', 'La spirale du temps', SEO_PAGES.spirale.description);
// Le tableau des joueurs de la Chasse du temps (réservé à Pierre) : page pré-rendue, jamais indexée.
ajouter({
  chemin: '/tableau',
  horsPlan: true,
  noindex: true,
  titre: avecNom('Tableau des joueurs'),
  description: 'Page réservée.',
  corps: '<h1>Tableau des joueurs</h1><p>Page réservée.</p>',
});

// L'invitation à la Chasse du temps : une vraie page (sans elle, Vercel répond « 404 »),
// mais hors du plan du site (elle n'a pas à apparaître dans Google).
ajouter({
  chemin: '/invitation',
  horsPlan: true,
  // Son image d'aperçu (messages, réseaux) : une enveloppe « Invitation spéciale ».
  image: '/og-invitation.jpg',
  imageAlt: 'Invitation spéciale : la Chasse du temps, une lettre de Pierre dans une enveloppe scellée',
  titre: '✉️ Pierre t’invite à la Chasse du temps',
  description: 'Une invitation spéciale : 8 objets cachés dans toute l’histoire de l’univers, un code secret à percer et un diplôme d’explorateur à gagner.',
  corps: '<h1>Tu es invité à la Chasse du temps !</h1><p>8 objets sont cachés dans le site. Chaque objet trouvé donne un chiffre : à la fin, ils forment une date. Retrouve l’événement pour gagner ton diplôme d’explorateur.</p>',
});

// ---------- Écriture ----------
const chemins = new Set();
pages.forEach((p) => {
  if (chemins.has(p.chemin)) throw new Error(`Adresse en double : ${p.chemin}`);
  chemins.add(p.chemin);
  ecrire(p);
});
const titres = new Set(pages.map((p) => p.titre));
if (titres.size !== pages.length) console.warn('⚠ Attention : certains titres de page sont en double.');

// Le plan du site pour Google.
const jour = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((p) => !p.horsPlan).map((p) => `  <url><loc>${SITE.url}${p.chemin === '/' ? '/' : p.chemin}</loc><lastmod>${jour}</lastmod></url>`).join('\n')}
</urlset>
`
);

console.log(`Pré-rendu : ${pages.length} pages écrites, et sitemap.xml.`);
