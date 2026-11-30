// Les grandes inventions d'avant Homo sapiens (étage Humains).
// On les fait apparaître sur la frise avec le bouton « Grandes inventions »,
// et l'arbre des espèces humaines montre qui les a faites.
//
// auteurs : les espèces de l'arbre (identifiants de especes.js) à qui on attribue l'invention.
//   lien 'probable'  : c'est l'hypothèse la plus courante.
//   lien 'incertain' : c'est possible, mais discuté.
//   ans (facultatif) : quand cette espèce s'en sert (sinon : la date de l'invention).
// note : ce qu'il faut savoir sur l'auteur (par exemple une espèce absente de l'arbre).
// certitude / preuve : « Comment on le sait ? » (voir preuves.js).
// sources : clés de SOURCES (textes.js) ; ref : l'étude de référence, en clair.

// 1) Les inventions qui n'étaient pas encore sur la frise.
//    Elles n'apparaissent que sur la page Humains, quand le bouton est allumé.
export const INVENTIONS = [
  {
    id: 'inv-oldowayen',
    categorie: 'premiers-homo',
    titre: 'Les galets taillés',
    dateCourte: '~2,6 millions d’années',
    date: 'il y a environ 2,6 millions d’années (peut-être 2,9)',
    ans: 2.6e6,
    resume: 'On frappe un galet avec un autre pour en détacher des éclats coupants. Ces outils servent à découper la viande et à casser les os pour manger la moelle. On appelle cette façon de faire l’« Oldowayen », du nom des gorges d’Olduvai, en Tanzanie.',
    auteurs: [
      { espece: 'habilis', lien: 'incertain' },
      { espece: 'paranthropus', lien: 'incertain' },
    ],
    note: 'Les plus vieux galets taillés sont plus anciens que les plus vieux fossiles d’Homo habilis. Au Kenya, à Nyayanga, on les a trouvés à côté de dents de Paranthropus.',
    certitude: 'approximatif',
    preuve: ['archeologie', 'datation-radiometrique'],
    sources: ['homme', 'mnhn'],
    ref: 'Plummer et al., Science, 2023 (site de Nyayanga, Kenya)',
  },
  {
    id: 'inv-mer',
    categorie: 'premiers-homo',
    titre: 'Traverser la mer',
    dateCourte: '~1 million d’années',
    date: 'il y a au moins 1 million d’années',
    ans: 1.02e6,
    resume: 'Des outils en pierre vieux d’un million d’années ont été trouvés sur les îles de Florès et de Sulawesi, en Indonésie. Pour y arriver, il fallait traverser un bras de mer, même quand le niveau des océans était au plus bas. On ignore comment : radeau, ou dérive accidentelle sur de la végétation après une tempête ?',
    auteurs: [{ espece: 'erectus', lien: 'incertain' }],
    note: 'Aucun fossile n’a été trouvé avec ces outils : on pense à Homo erectus, ou à un proche parent.',
    certitude: 'debattu',
    preuve: ['archeologie', 'datation-radiometrique'],
    sources: ['homme'],
    ref: 'Brumm et al., Nature, 2010 (Wolo Sege, Florès) ; Hakim et al., Nature, 2025 (Calio, Sulawesi)',
  },
  {
    id: 'inv-emmanchement',
    categorie: 'premiers-homo',
    titre: 'Des pointes sur un manche',
    dateCourte: '~500 000 ans',
    date: 'il y a environ 500 000 ans',
    ans: 5.0e5,
    resume: 'Une pointe de pierre fixée au bout d’un bâton : c’est le premier outil fait de plusieurs pièces. Il faut prévoir la forme de la pointe, préparer le manche et attacher le tout.',
    auteurs: [{ espece: 'heidelbergensis', lien: 'incertain' }],
    note: 'Indices trouvés à Kathu Pan, en Afrique du Sud : des pointes abîmées comme si elles avaient été lancées ou plantées au bout d’un manche. L’interprétation est discutée.',
    certitude: 'debattu',
    preuve: ['archeologie'],
    sources: ['homme'],
    ref: 'Wilkins et al., Science, 2012 (Kathu Pan, Afrique du Sud)',
  },
  {
    id: 'inv-bois',
    categorie: 'premiers-homo',
    titre: 'La première construction en bois',
    dateCourte: '~476 000 ans',
    date: 'il y a environ 476 000 ans',
    ans: 4.76e5,
    resume: 'Au bord d’une rivière de Zambie, deux troncs ont été taillés pour s’emboîter l’un dans l’autre, en croix. C’est la plus ancienne construction en bois connue : peut-être une plateforme ou la base d’un abri.',
    auteurs: [{ espece: 'heidelbergensis', lien: 'incertain' }],
    note: 'Aucun fossile humain sur place : on ne sait pas quelle espèce l’a construite. Homo heidelbergensis vivait en Afrique à cette époque.',
    certitude: 'approximatif',
    preuve: ['archeologie', 'luminescence'],
    sources: ['homme'],
    ref: 'Barham et al., Nature, 2023 (Kalambo Falls, Zambie)',
  },
  {
    id: 'inv-levallois',
    categorie: 'cousins',
    titre: 'La méthode Levallois',
    dateCourte: '~300 000 ans',
    date: 'il y a environ 300 000 ans',
    ans: 3.0e5,
    resume: 'Le tailleur prépare d’abord un bloc de pierre, puis en détache d’un seul coup un éclat dont il a prévu la forme. C’est une façon de penser plusieurs étapes à l’avance. Le nom vient de Levallois-Perret, près de Paris, où ces éclats ont été décrits.',
    auteurs: [
      { espece: 'heidelbergensis', lien: 'probable' },
      { espece: 'neandertal', lien: 'probable' },
      { espece: 'sapiens', lien: 'probable' },
    ],
    note: 'Plusieurs espèces s’en servaient, en Afrique comme en Europe. Elle est peut-être apparue plusieurs fois, de façon indépendante.',
    certitude: 'approximatif',
    preuve: ['archeologie'],
    sources: ['inrap', 'homme'],
    ref: 'Musée de l’Homme ; Inrap',
  },
  {
    id: 'inv-lances',
    categorie: 'cousins',
    titre: 'Les lances de chasse',
    dateCourte: '~200 000 ans',
    date: 'il y a environ 200 000 ans (on disait autrefois 400 000, puis 300 000)',
    ans: 2.0e5,
    resume: 'À Schöningen, en Allemagne, une dizaine de lances en bois d’épicéa et de pin ont été retrouvées avec des os de chevaux chassés. Ce sont les plus anciennes armes de chasse complètes connues. Pour chasser ainsi, il fallait s’organiser à plusieurs.',
    auteurs: [
      { espece: 'neandertal', lien: 'probable' },
      { espece: 'heidelbergensis', lien: 'incertain' },
    ],
    note: 'Une nouvelle datation, publiée en 2025, les rajeunit d’environ 100 000 ans : elles seraient l’œuvre des premiers Néandertaliens. Cette date est encore discutée.',
    certitude: 'debattu',
    preuve: ['archeologie'],
    sources: ['homme'],
    ref: 'Hutson et al., Science Advances, 2025 (Schöningen, Allemagne)',
  },
  {
    id: 'inv-colle',
    categorie: 'cousins',
    titre: 'La première colle',
    dateCourte: '~200 000 ans',
    date: 'il y a environ 200 000 ans',
    ans: 1.99e5,
    resume: 'Les Néandertaliens chauffent de l’écorce de bouleau pour en tirer une pâte noire et collante, le brai. Elle sert à fixer une pierre sur un manche. Pour l’obtenir, il faut contrôler la chaleur du feu.',
    auteurs: [{ espece: 'neandertal', lien: 'probable' }],
    note: 'Les plus vieux morceaux de brai, trouvés en Italie (Campitello), ont plus de 200 000 ans ; on en a aussi trouvé en Allemagne et aux Pays-Bas.',
    certitude: 'approximatif',
    preuve: ['archeologie', 'datation-radiometrique'],
    sources: ['homme', 'cnrs'],
    ref: 'Mazza et al., Journal of Archaeological Science, 2006 (Campitello, Italie)',
  },
  {
    id: 'inv-bruniquel',
    categorie: 'cousins',
    titre: 'Les cercles de Bruniquel',
    dateCourte: '~176 000 ans',
    date: 'il y a environ 176 000 ans',
    ans: 1.76e5,
    resume: 'À plus de 300 mètres de l’entrée d’une grotte du Tarn-et-Garonne, des Néandertaliens ont cassé environ 400 stalagmites et les ont rangées en grands cercles, avec des traces de feu. À quoi servaient-ils ? On ne le sait pas.',
    auteurs: [{ espece: 'neandertal', lien: 'probable' }],
    note: 'C’est la seule espèce humaine connue en Europe à cette époque.',
    certitude: 'etabli',
    preuve: ['archeologie', 'datation-radiometrique'],
    sources: ['cnrs', 'culture'],
    ref: 'Jaubert et al., Nature, 2016 (grotte de Bruniquel)',
  },
];

// 2) Les inventions déjà présentes sur la frise : elles prennent la couleur des inventions
//    quand le bouton est allumé, et reçoivent la mention « Qui l'a inventé ? ».
export const INVENTIONS_EXISTANTES = {
  outils: {
    auteurs: [{ espece: 'afarensis', lien: 'incertain' }, { espece: 'kenyanthropus', lien: 'incertain' }],
    note: 'Ces outils (Lomekwi, Kenya) sont plus anciens que le genre Homo. On pense à l’espèce de Lucy, ou à Kenyanthropus, un autre cousin (bouton « Plus d’espèces » de l’arbre).',
  },
  'a-biface': {
    auteurs: [{ espece: 'erectus', lien: 'probable' }],
    note: 'Les plus anciens bifaces connus viennent de Kokiselei, au Kenya. Les bifaces seront fabriqués pendant plus d’un million d’années, aussi par Homo heidelbergensis.',
  },
  feu: {
    auteurs: [
      { espece: 'erectus', lien: 'incertain', ans: 1.0e6 },
      { espece: 'heidelbergensis', lien: 'probable', ans: 4.0e5 },
    ],
    note: 'Les traces vieilles d’un million d’années (grotte de Wonderwerk) seraient dues à Homo erectus, mais elles sont discutées. Vers 400 000 ans, le feu devient courant.',
  },
};

// Toutes les inventions (nouvelles et déjà présentes), avec leurs auteurs, dans un seul tableau.
// La date et le titre des inventions déjà présentes sont lus dans la fiche de l'événement (parId).
export function toutesLesInventions(parId) {
  const existantes = Object.entries(INVENTIONS_EXISTANTES)
    .filter(([id]) => parId[id])
    .map(([id, inv]) => ({ ...parId[id], ...inv, id }));
  return [...existantes, ...INVENTIONS.map((inv) => parId[inv.id] || inv)].sort((a, b) => b.ans - a.ans);
}

// Les inventions d'une espèce (pour la fiche de l'arbre).
export function inventionsDe(idEspece, parId) {
  return toutesLesInventions(parId).filter((inv) => inv.auteurs.some((a) => a.espece === idEspece));
}

export const IDS_INVENTIONS = new Set([...INVENTIONS.map((i) => i.id), ...Object.keys(INVENTIONS_EXISTANTES)]);
export const NOUVELLES_INVENTIONS = new Set(INVENTIONS.map((i) => i.id));
