// Référencement (SEO) : le nom du site, et le titre + la description de chaque page.
// Ce fichier sert à deux endroits :
//   - le site lui-même (titre de l'onglet quand on change de page) ;
//   - le script de build (scripts/prerendu.mjs) qui écrit une page HTML toute prête par adresse.
// Voir docs : 03_Contenus/referencement.md. Règle d'or : aucun mot caché.

export const SITE = {
  nom: 'Odyssea Temporis',
  signature: 'Une odyssée du temps',
  signatureAnglaise: 'Explore time',
  // L'adresse définitive (un seul endroit à changer si le domaine change).
  url: 'https://odyssea-temporis.com',
  image: '/og-image.jpg', // image de partage (1200 × 630)
};

// Texte d'accueil, sous le titre du site (visible par tous).
export const TEXTE_ACCUEIL =
  'Une frise chronologique géante pour voyager dans le temps, du Big Bang à aujourd’hui. Zoomez, explorez, et découvrez où nous sommes dans l’histoire de l’univers.';

export const SEO_ACCUEIL = {
  titre: `${SITE.nom} — Frise chronologique interactive de l’univers`,
  description:
    'Voyagez dans le temps sur une frise chronologique géante : du Big Bang à nos jours, zoomez sur l’histoire de l’univers, de la vie et des humains.',
};

// Ajoute « — Odyssea Temporis » au titre d'une page.
export const avecNom = (titre) => `${titre} — ${SITE.nom}`;

// ---- Les 6 étages ----
export const SEO_ETAGES = {
  univers: {
    titre: 'Frise chronologique de l’univers',
    description: 'Du Big Bang aux premières galaxies : la frise chronologique de l’univers, ses grandes dates et ce qu’elles représentent dans l’année cosmique.',
  },
  terre: {
    titre: 'Frise chronologique de la Terre',
    description: 'La formation de la Terre, du Soleil et de la Lune, puis 4,6 milliards d’années d’histoire : ères géologiques, continents et grandes dates.',
  },
  vie: {
    titre: 'Frise chronologique de la vie',
    description: 'Des premiers microbes aux grands singes : l’évolution des espèces période par période, les animaux de chaque époque et l’arbre de la vie.',
  },
  humains: {
    titre: 'Frise chronologique de la Préhistoire',
    description: 'De Toumaï aux premiers villages : la Préhistoire sur une frise, l’arbre généalogique des humains et les grandes inventions avant Homo sapiens.',
  },
  histoire: {
    titre: 'Frise chronologique de l’Histoire',
    description: 'De l’invention de l’écriture à 1945 : Antiquité, Moyen Âge, Temps modernes et époque contemporaine sur une frise, partout dans le monde.',
  },
  aujourdhui: {
    titre: 'Frise chronologique depuis 1945',
    description: 'Depuis 1945 : conquête spatiale, numérique, médecine, énergie et climat, transports. Les grandes dates du monde d’aujourd’hui sur une frise.',
  },
};

// ---- Les périodes : leur nom avec l'article, pour le titre de la page ----
const NOMS_PERIODES = {
  'premiers-instants': 'Les premiers instants de l’univers',
  'etoiles-galaxies': 'Les premières étoiles et galaxies',
  hadeen: 'L’Hadéen',
  archeen: 'L’Archéen, la jeune Terre',
  'terre-proterozoique': 'Le Protérozoïque, la Terre',
  'terre-phanerozoique': 'La dérive des continents',
  'vie-archeen': 'L’Archéen, l’apparition de la vie',
  'vie-proterozoique': 'Le Protérozoïque, la vie',
  cambrien: 'Le Cambrien',
  ordovicien: 'L’Ordovicien',
  silurien: 'Le Silurien',
  devonien: 'Le Dévonien',
  carbonifere: 'Le Carbonifère',
  permien: 'Le Permien',
  trias: 'Le Trias',
  jurassique: 'Le Jurassique',
  cretace: 'Le Crétacé',
  paleogene: 'Le Paléogène',
  neogene: 'Le Néogène',
  quaternaire: 'Le Quaternaire',
  ancetres: 'Nos premiers ancêtres',
  'premiers-homo': 'Les premiers Homo',
  cousins: 'Néandertal et nos cousins disparus',
  sapiens: 'Homo sapiens',
  neolithique: 'Le Néolithique',
  antiquite: 'L’Antiquité',
  'moyen-age': 'Le Moyen Âge',
  modernes: 'Les Temps modernes',
  contemporaine: 'L’époque contemporaine',
  bible: 'Le récit de la Bible',
  israel: 'Le peuple d’Israël dans l’histoire',
  jesus: 'Jésus et les premiers chrétiens',
  eglise: 'L’Église à travers les siècles',
  espace: 'La conquête spatiale',
  numerique: 'Le numérique',
  sante: 'Médecine et santé',
  energie: 'Énergie et climat',
  transports: 'Les transports',
  monde: 'Le monde depuis 1945',
};

// Coupe un texte à environ 155 caractères, sans couper un mot.
export function couper(texte, max = 155) {
  const t = (texte || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const bout = t.slice(0, max - 1);
  return `${bout.slice(0, bout.lastIndexOf(' '))}…`;
}

// Titre et description d'une page de période.
// fiche : la fiche de la période (periodes.js) ; evenements : ses événements (titres).
export function seoPeriode(etage, cat, fiche, evenements = []) {
  const nom = NOMS_PERIODES[cat.id] || cat.nom;
  // Un titre de 70 caractères au plus : les noms longs ont une suite plus courte.
  const long = nom.length > 24;
  const suite = cat.id === 'bible'
    ? 'récit et repères'
    : long ? 'frise et dates' : etage.id === 'vie' ? 'frise, animaux et dates' : 'frise, événements et dates';
  const quand = cat.periode ? ` (${cat.periode})` : '';
  const grandesDates = evenements.slice(0, 4).map((e) => e.titre).join(', ');
  let description = fiche?.resume || `${nom}${quand} sur une frise chronologique : ${grandesDates}.`;
  // Un résumé trop court est complété par les grandes dates de la période.
  if (fiche?.resume && description.length < 110 && grandesDates) description += ` Grandes dates : ${grandesDates}.`;
  description = couper(description);
  return { titre: `${nom} : ${suite}`, description };
}

// ---- Les autres pages ----
export const SEO_PAGES = {
  explorer: {
    titre: 'Explorer toute l’histoire, du Big Bang à aujourd’hui',
    description: 'Le chemin du temps et la frise en six étages : Univers, Terre, Vie, Humains, Histoire et Aujourd’hui. Zoomez, cliquez, explorez librement.',
  },
  apprendre: {
    titre: 'Apprendre l’histoire : visites guidées et mode classe',
    description: 'Des visites guidées de 3 minutes, un mode classe pour les enseignants, le récit en vidéo et un jeu : apprendre l’histoire de l’univers pas à pas.',
  },
  visites: {
    titre: 'Visites guidées de l’histoire',
    description: 'Se laisser raconter l’histoire en 3 minutes, étape par étape : d’où vient l’oxygène, le grand voyage de Sapiens, des étoiles à nous.',
  },
  classe: {
    titre: 'Mode Classe : frise chronologique pour enseigner',
    description: 'Ressource pédagogique gratuite : des parcours prêts à projeter en classe (6e, SVT collège, seconde) et des fiches d’activité imprimables avec corrigé.',
  },
  methodes: {
    titre: 'Comment on le sait ? Les méthodes de datation',
    description: 'Carbone 14, datation des roches, fossiles, archéologie : comment les scientifiques et les historiens datent le passé, expliqué simplement.',
  },
  historivision: {
    titre: 'Historivision : les monuments en 3D',
    description: 'Historivision, le projet compagnon : voir les monuments du passé en 3D et, bientôt, sur place avec son téléphone.',
  },
  'ma-vie': {
    titre: 'Ta vie sur la frise du temps',
    description: 'Donne ton année de naissance : ta vie placée dans les 13,8 milliards d’années de l’univers, et ce qui s’est passé autour de ta naissance.',
  },
  recit: {
    titre: '13,8 milliards d’années en une minute',
    description: 'Le récit en vidéo : du Big Bang à nos jours en un peu plus d’une minute, avec le son ou les sous-titres.',
  },
  'mentions-legales': {
    titre: 'Mentions légales, confidentialité et crédits',
    description: 'Éditeur, hébergeur, données personnelles (aucun cookie), crédits des images et accessibilité du site Odyssea Temporis.',
  },
  ensemble: {
    titre: 'Tout voir : toute l’histoire sur une seule ligne',
    description: 'Toute l’histoire, du Big Bang à aujourd’hui, à la vraie échelle sur une seule ligne : zoomez pour voir apparaître les événements.',
  },
  carte: {
    titre: 'Le planisphère qui remonte le temps',
    description: 'Les continents bougent de quelques centimètres par an : choisis une époque pour voir où étaient les terres et les océans.',
  },
  spirale: {
    titre: 'La spirale du temps',
    description: 'Le temps enroulé en spirale : les événements récents au centre, l’univers en dézoomant. Un essai pour voir le temps autrement.',
  },
};

// Le titre de l'onglet d'une page d'étage ou de période (même texte que la page pré-rendue).
export function titreOngletEtage(idEtage) {
  return SEO_ETAGES[idEtage] ? avecNom(SEO_ETAGES[idEtage].titre) : null;
}
