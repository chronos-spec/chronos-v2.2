// LA CHASSE DU TEMPS : une enquête en chaîne à travers tout le site.
// 8 objets cachés, un seul visible à la fois (celui qu'on cherche). Chaque objet trouvé donne
// un chiffre ; les 8 chiffres forment une date (21 07 1969). Il faut alors retrouver l'événement
// sur le site et ouvrir sa fiche : le trésor s'y cache.
// Pour déplacer un objet : changer l'endroit où <ObjetCache id="…" /> est posé dans le code,
// et mettre à jour sa devinette et son indice ici.

export const OBJETS = [
  {
    id: 'silex', nom: 'un silex taillé', emoji: '🪨', chiffre: 2,
    devinette: 'Ton aventure commence… par toi-même. Dans le grand arbre du vivant, trouve la feuille de l’espèce qui taille la pierre et qui lit ces lignes.',
    indice: { texte: 'Étage Vie, l’arbre du vivant : cherche « Homo sapiens » (la loupe de l’arbre peut t’aider), puis ouvre sa fiche.', lien: '/vie' },
    trouve: 'Nos ancêtres taillent la pierre depuis plus de 3 millions d’années. Ce silex est le premier outil de ton enquête.',
  },
  {
    id: 'trilobite', nom: 'un trilobite', emoji: '🦐', chiffre: 1,
    devinette: 'Recule de 500 millions d’années. Au Cambrien, un petit animal couvert d’épines a d’abord été dessiné à l’envers. Ouvre ses infos complémentaires.',
    indice: { texte: 'Page de la période Cambrien (étage Vie) : l’animal s’appelle Hallucigenia. Bouton « Infos complémentaires ».', lien: '/vie/cambrien' },
    trouve: 'Les trilobites ont vécu près de 270 millions d’années. Leurs yeux étaient faits de cristal de calcite !',
  },
  {
    id: 'meteorite', nom: 'un éclat de météorite', emoji: '☄️', chiffre: 0,
    devinette: 'Il y a 66 millions d’années, un caillou de 10 km a tout changé. Ouvre la fiche de cet événement… et demande-toi : comment le sait-on ?',
    indice: { texte: 'Fiche « La fin des dinosaures » (étage Vie, Crétacé), puis le volet « Comment on le sait ? ».', lien: '/vie/cretace' },
    trouve: 'Une fine couche d’argile riche en iridium, un métal rare sur Terre mais courant dans les astéroïdes, marque cette catastrophe partout dans le monde.',
  },
  {
    id: 'main', nom: 'l’empreinte d’une main', emoji: '🖐️', chiffre: 7,
    devinette: 'Laisse-toi guider. Suis une visite guidée jusqu’au bout et tente le mini-défi : quelqu’un y a laissé sa trace.',
    indice: { texte: 'Rubrique « Visites guidées » : choisis-en une, va jusqu’à la fin, puis valide le mini-défi.', lien: '/visites' },
    trouve: 'Il y a des dizaines de milliers d’années, des humains soufflaient de la couleur autour de leur main sur les parois des grottes.',
  },
  {
    id: 'amphore', nom: 'une amphore', emoji: '🏺', chiffre: 1,
    devinette: 'Direction l’Histoire. Efface tous les continents sauf un : celui des Grecs et des Romains.',
    indice: { texte: 'Page de l’étage Histoire : dans le choix des lieux, ne garde que « Europe et Méditerranée ».', lien: '/histoire' },
    trouve: 'Dans ces jarres, les Grecs et les Romains transportaient le vin, l’huile et même la sauce de poisson, d’un bout à l’autre de la Méditerranée.',
  },
  {
    id: 'pterosaure', nom: 'un ptérosaure égaré', emoji: '🦕', chiffre: 9,
    devinette: 'Un intrus s’est glissé là où personne ne l’attend : tout en bas du récit de la Bible. Descends jusqu’au bout de la page !',
    indice: { texte: 'Étage Histoire, la page « Selon la Bible » : fais défiler jusqu’en bas.', lien: '/histoire/bible' },
    trouve: 'Les ptérosaures ont disparu il y a 66 millions d’années, bien avant les premiers humains : il n’avait rien à faire là !',
  },
  {
    id: 'couronne', nom: 'une couronne', emoji: '👑', chiffre: 6,
    devinette: 'Un roi a régné 72 ans : un record en France. Ouvre sa fiche, il garde une couronne pour toi.',
    indice: { texte: 'Étage Histoire, onglet des Rois de France : la dynastie des Bourbons, Louis XIV.', lien: '/histoire/bourbons' },
    trouve: 'Louis XIV, le Roi-Soleil, devient roi à 4 ans et règne de 1643 à 1715.',
  },
  {
    id: 'bougie', nom: 'une bougie d’anniversaire', emoji: '🕯️', chiffre: 9,
    devinette: 'Dernier objet : il se cache… dans ta propre vie. Place ta date de naissance sur la frise de l’univers.',
    indice: { texte: 'Menu « Explorer » (ou Menu sur téléphone) : « Ma vie dans l’histoire ».', lien: '/ma-vie' },
    trouve: 'Si l’histoire de l’univers tenait en un an, toute ta vie tiendrait dans moins d’une seconde !',
  },
];

// L'étape finale : le code donne une date, il faut trouver l'événement (sa fiche contient le trésor).
export const FINALE = {
  id: 'tresor', nom: 'le trésor', emoji: '👣', carte: 'apollo',
  code: '21 / 07 / 1969',
  devinette: 'Tes 8 chiffres forment une date ! Que s’est-il passé ce jour-là ? Trouve l’événement sur le site et ouvre sa fiche : le trésor t’y attend.',
  indice: { texte: 'Regarde du côté de l’étage Aujourd’hui… et lève les yeux vers le ciel. La recherche (la loupe) peut t’aider.', lien: '/aujourdhui' },
  trouve: 'Le 21 juillet 1969 (heure française), Neil Armstrong pose le pied sur la Lune. Ses traces de pas y sont toujours.',
};

export const OBJET_PAR_ID = Object.fromEntries([...OBJETS, FINALE].map((o) => [o.id, o]));
