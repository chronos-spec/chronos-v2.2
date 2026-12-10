// L'arbre de parenté des animaux du bestiaire.
// Chaque groupe a un parent : on remonte ainsi d'une espèce jusqu'aux premiers animaux,
// et l'on trouve l'ancêtre commun de deux espèces (le premier groupe qu'elles partagent).
//
// depuis : premières traces connues du groupe, en années avant aujourd'hui (ordres de grandeur).
// eteint : groupe entièrement disparu (marqueur ✝).
// debat : la place de ce groupe dans l'arbre est encore discutée par les chercheurs.
// Sources : Tree of Life Web Project ; Muséum national d'Histoire naturelle ;
// Lecointre & Le Guyader, « Classification phylogénétique du vivant » (4e éd., 2016) ;
// Brusatte, « The Rise and Fall of the Dinosaurs » (2018) pour les archosaures.

import { ARBRE_VIVANT } from './arbreVivant.js';
import { ESPECES } from './especes.js';
import { WIKI_ESPECES } from './wiki.js';

const GROUPES_ANIMAUX = [
  { id: 'animaux', parent: 'eucaryotes', nom: 'Animaux', depuis: 6.0e8, texte: 'Des êtres faits de nombreuses cellules, qui se nourrissent d’autres êtres vivants.' },

  { id: 'ediacara', parent: 'animaux', nom: 'Faune d’Édiacara', depuis: 5.75e8, eteint: true, debat: true,
    texte: 'Les premiers grands animaux, aux formes étranges. On ne sait pas encore bien où les placer.' },

  { id: 'eponges', parent: 'animaux', nom: 'Éponges', depuis: 5.4e8,
    texte: 'Des animaux sans organes, fixés au fond de l’eau, qui filtrent l’eau de mer.' },
  { id: 'cnidaires', parent: 'animaux', nom: 'Méduses et coraux (Cnidaires)', depuis: 5.6e8,
    texte: 'Des animaux à tentacules qui piquent.' },
  { id: 'bilateriens', parent: 'animaux', nom: 'Bilatériens', depuis: 5.55e8,
    texte: 'Les animaux avec un côté gauche et un côté droit, un avant et un arrière.' },

  { id: 'protostomiens', parent: 'bilateriens', nom: 'Protostomiens', depuis: 5.5e8,
    texte: 'Une des deux grandes branches : insectes, crustacés, mollusques, vers…' },
  { id: 'ecdysozoaires', parent: 'protostomiens', nom: 'Ecdysozoaires', depuis: 5.4e8,
    texte: 'Les animaux qui grandissent en changeant de peau (la mue).' },
  { id: 'lobopodiens', parent: 'ecdysozoaires', nom: 'Lobopodiens', depuis: 5.2e8, eteint: true,
    texte: 'Des « vers à pattes », lointains cousins des arthropodes.' },
  { id: 'arthropodes-souche', parent: 'ecdysozoaires', nom: 'Premiers cousins des arthropodes', depuis: 5.2e8, eteint: true,
    texte: 'Des animaux du Cambrien proches des arthropodes, mais sans leurs pattes articulées complètes.' },
  { id: 'arthropodes', parent: 'ecdysozoaires', nom: 'Arthropodes', depuis: 5.21e8,
    texte: 'Une carapace et des pattes articulées : insectes, araignées, crustacés…' },
  { id: 'trilobites', parent: 'arthropodes', nom: 'Trilobites', depuis: 5.21e8, eteint: true,
    texte: 'Des arthropodes marins à carapace en trois lobes. Disparus il y a 252 millions d’années.' },
  { id: 'chelicerates', parent: 'arthropodes', nom: 'Chélicérates', depuis: 5.0e8,
    texte: 'Les arthropodes à pinces près de la bouche : araignées, scorpions, limules.' },
  { id: 'euripterides', parent: 'chelicerates', nom: 'Euryptérides (scorpions de mer)', depuis: 4.67e8, eteint: true,
    texte: 'De grands chasseurs aquatiques. Certains dépassaient 2 mètres.' },
  { id: 'scorpions', parent: 'chelicerates', nom: 'Scorpions', depuis: 4.35e8,
    texte: 'Parmi les premiers animaux à vivre sur la terre ferme.' },
  { id: 'mandibulates', parent: 'arthropodes', nom: 'Mandibulates', depuis: 5.0e8,
    texte: 'Les arthropodes à mâchoires : mille-pattes, crustacés, insectes.' },
  { id: 'myriapodes', parent: 'mandibulates', nom: 'Myriapodes (mille-pattes)', depuis: 4.25e8,
    texte: 'Des arthropodes au corps long et aux très nombreuses pattes.' },
  { id: 'crustaces', parent: 'mandibulates', nom: 'Crustacés', depuis: 5.1e8,
    texte: 'Crabes, crevettes, homards, cloportes.' },
  { id: 'insectes', parent: 'mandibulates', nom: 'Insectes', depuis: 4.0e8,
    texte: 'Six pattes, et souvent des ailes. Les premiers animaux à voler.' },

  { id: 'mollusques', parent: 'protostomiens', nom: 'Mollusques', depuis: 5.3e8,
    texte: 'Un corps mou, souvent protégé par une coquille : escargots, huîtres, pieuvres.' },
  { id: 'cephalopodes', parent: 'mollusques', nom: 'Céphalopodes', depuis: 5.0e8,
    texte: 'Les mollusques à tentacules : pieuvres, calmars, nautiles.' },
  { id: 'ammonoides', parent: 'cephalopodes', nom: 'Ammonites', depuis: 4.0e8, eteint: true,
    texte: 'Des céphalopodes à coquille enroulée, disparus avec les dinosaures.' },

  { id: 'deuterostomiens', parent: 'bilateriens', nom: 'Deutérostomiens', depuis: 5.4e8,
    texte: 'L’autre grande branche : étoiles de mer, oursins… et nous.' },
  { id: 'echinodermes', parent: 'deuterostomiens', nom: 'Étoiles de mer et oursins', depuis: 5.2e8,
    texte: 'Des animaux marins à symétrie en cinq branches. Ce sont des cousins (lointains) des vertébrés.' },
  { id: 'cordes', parent: 'deuterostomiens', nom: 'Cordés', depuis: 5.3e8,
    texte: 'Les animaux avec une corde dans le dos, l’ébauche d’une colonne vertébrale.' },
  { id: 'vertebres', parent: 'cordes', nom: 'Vertébrés', depuis: 5.18e8,
    texte: 'Les animaux avec un squelette interne et un crâne.' },
  { id: 'agnathes', parent: 'vertebres', nom: 'Poissons sans mâchoires', depuis: 5.18e8, debat: true,
    texte: 'Les premiers poissons, sans mâchoires. Aujourd’hui, il en reste les lamproies.' },
  { id: 'gnathostomes', parent: 'vertebres', nom: 'Vertébrés à mâchoires', depuis: 4.4e8,
    texte: 'L’invention de la mâchoire a fait d’eux de grands chasseurs.' },
  { id: 'placodermes', parent: 'gnathostomes', nom: 'Placodermes', depuis: 4.3e8, eteint: true, debat: true,
    texte: 'Des poissons cuirassés de plaques d’os. Disparus il y a 359 millions d’années.' },
  { id: 'chondrichtyens', parent: 'gnathostomes', nom: 'Requins et raies', depuis: 4.4e8,
    texte: 'Des poissons au squelette de cartilage.' },
  { id: 'osteichtyens', parent: 'gnathostomes', nom: 'Poissons osseux', depuis: 4.25e8,
    texte: 'Un squelette d’os. Ce groupe comprend la plupart des poissons… et nous.' },
  { id: 'sarcopterygiens', parent: 'osteichtyens', nom: 'Poissons à nageoires charnues', depuis: 4.2e8,
    texte: 'Leurs nageoires ont des os, comme nos bras. Le cœlacanthe en fait partie.' },
  { id: 'tetrapodes', parent: 'sarcopterygiens', nom: 'Tétrapodes (animaux à quatre membres)', depuis: 3.75e8,
    texte: 'Les vertébrés à quatre pattes, sortis de l’eau.' },
  { id: 'tetrapodes-souche', parent: 'tetrapodes', nom: 'Premiers tétrapodes', depuis: 3.75e8, eteint: true,
    texte: 'Mi-poissons, mi-amphibiens, ils vivaient encore surtout dans l’eau.' },
  { id: 'amphibiens', parent: 'tetrapodes', nom: 'Amphibiens', depuis: 3.3e8,
    texte: 'Grenouilles, salamandres : ils pondent dans l’eau.' },
  { id: 'amniotes', parent: 'tetrapodes', nom: 'Amniotes', depuis: 3.18e8,
    texte: 'Leurs œufs ont une coquille ou une enveloppe : ils peuvent pondre loin de l’eau.' },

  // La lignée des mammifères
  { id: 'synapsides', parent: 'amniotes', nom: 'Synapsides', depuis: 3.12e8,
    texte: 'La lignée qui mène aux mammifères. Ce ne sont pas des dinosaures !' },
  { id: 'pelycosaures', parent: 'synapsides', nom: 'Premiers synapsides (« pélycosaures »)', depuis: 3.1e8, eteint: true,
    texte: 'Souvent avec une voile sur le dos. Disparus avant les dinosaures.' },
  { id: 'therapsides', parent: 'synapsides', nom: 'Thérapsides', depuis: 2.75e8,
    texte: 'Des synapsides aux pattes plus droites, de plus en plus proches des mammifères.' },
  { id: 'gorgonopsiens', parent: 'therapsides', nom: 'Gorgonopsiens', depuis: 2.65e8, eteint: true,
    texte: 'Des chasseurs à dents de sabre, disparus il y a 252 millions d’années.' },
  { id: 'dicynodontes', parent: 'therapsides', nom: 'Dicynodontes', depuis: 2.7e8, eteint: true,
    texte: 'Des herbivores à bec et à deux défenses.' },
  { id: 'cynodontes', parent: 'therapsides', nom: 'Cynodontes', depuis: 2.6e8,
    texte: 'Les plus proches cousins des mammifères ; certains avaient sans doute des poils.' },
  { id: 'mammaliaformes', parent: 'cynodontes', nom: 'Mammaliaformes', depuis: 2.25e8,
    texte: 'Les mammifères et leurs tout premiers parents, petits et nocturnes.' },
  { id: 'mammiferes', parent: 'mammaliaformes', nom: 'Mammifères', depuis: 1.8e8,
    texte: 'Des poils, et du lait pour nourrir les petits.' },
  { id: 'placentaires', parent: 'mammiferes', nom: 'Placentaires et leurs ancêtres', depuis: 1.6e8,
    texte: 'Le bébé grandit longtemps dans le ventre de sa mère, nourri par le placenta.' },
  { id: 'xenarthres', parent: 'placentaires', nom: 'Xénarthres', depuis: 6.0e7,
    texte: 'Paresseux, tatous, fourmiliers.' },
  { id: 'proboscidiens', parent: 'placentaires', nom: 'Proboscidiens (éléphants)', depuis: 6.0e7,
    texte: 'Les animaux à trompe.' },
  { id: 'primates', parent: 'placentaires', nom: 'Primates', depuis: 5.6e7,
    texte: 'Lémuriens, singes, grands singes… et les humains.' },
  { id: 'hominides', parent: 'primates', nom: 'Grands singes (Hominidés)', depuis: 1.5e7,
    texte: 'Orangs-outans, gorilles, chimpanzés… et la lignée humaine. Pas de queue, un grand cerveau.' },
  { id: 'lignee-humaine', parent: 'hominides', nom: 'Lignée humaine (Homininés)', depuis: 7.0e6, debat: true,
    texte: 'Tous les parents plus proches de nous que des chimpanzés. Les liens entre fossiles restent très discutés.' },
  { id: 'australopitheques', parent: 'lignee-humaine', nom: 'Australopithèques', depuis: 4.2e6, eteint: true,
    texte: 'Des homininés qui marchaient debout mais grimpaient encore, comme Lucy.' },
  { id: 'homo', parent: 'lignee-humaine', nom: 'Genre Homo', depuis: 2.4e6,
    texte: 'Les humains au sens large. Il n’en reste qu’une espèce : nous.' },
  { id: 'carnivores', parent: 'placentaires', nom: 'Carnivores', depuis: 5.5e7,
    texte: 'Félins, chiens, ours, phoques…' },
  { id: 'perissodactyles', parent: 'placentaires', nom: 'Périssodactyles', depuis: 5.6e7,
    texte: 'Les sabots en nombre impair : chevaux, rhinocéros, tapirs.' },
  { id: 'cetartiodactyles', parent: 'placentaires', nom: 'Cétartiodactyles', depuis: 5.5e7,
    texte: 'Cerfs, vaches, hippopotames… et les baleines, qui sont leurs cousines !' },
  { id: 'cetaces', parent: 'cetartiodactyles', nom: 'Cétacés (baleines, dauphins)', depuis: 5.0e7,
    texte: 'Des mammifères à quatre pattes retournés à la mer.' },

  // La lignée des reptiles et des oiseaux
  { id: 'sauropsides', parent: 'amniotes', nom: 'Sauropsides (reptiles et oiseaux)', depuis: 3.18e8,
    texte: 'La lignée des reptiles, qui comprend aussi les oiseaux.' },
  { id: 'parareptiles', parent: 'sauropsides', nom: 'Parareptiles', depuis: 3.05e8, eteint: true, debat: true,
    texte: 'Des reptiles anciens, souvent trapus et cuirassés.' },
  { id: 'diapsides', parent: 'sauropsides', nom: 'Diapsides', depuis: 3.0e8,
    texte: 'Deux ouvertures de chaque côté du crâne : lézards, serpents, crocodiles, oiseaux.' },
  { id: 'ichthyosaures', parent: 'diapsides', nom: 'Ichthyosaures', depuis: 2.48e8, eteint: true, debat: true,
    texte: 'Des reptiles marins en forme de dauphin. Ce ne sont pas des dinosaures.' },
  { id: 'plesiosaures', parent: 'diapsides', nom: 'Plésiosaures', depuis: 2.03e8, eteint: true, debat: true,
    texte: 'Des reptiles marins à quatre nageoires. Ce ne sont pas des dinosaures.' },
  { id: 'squamates', parent: 'diapsides', nom: 'Squamates (lézards et serpents)', depuis: 2.4e8,
    texte: 'Les reptiles à écailles qui muent.' },
  { id: 'mosasaures', parent: 'squamates', nom: 'Mosasaures', depuis: 9.8e7, eteint: true,
    texte: 'Des lézards géants retournés à la mer, cousins des varans.' },
  { id: 'serpents', parent: 'squamates', nom: 'Serpents', depuis: 1.4e8,
    texte: 'Des lézards qui ont perdu leurs pattes.' },
  { id: 'archosaures', parent: 'diapsides', nom: 'Archosaures', depuis: 2.5e8,
    texte: 'Les « reptiles dominants » : crocodiles d’un côté, ptérosaures, dinosaures et oiseaux de l’autre.' },
  { id: 'pseudosuchiens', parent: 'archosaures', nom: 'Lignée des crocodiles', depuis: 2.45e8,
    texte: 'Les crocodiles et leurs nombreux cousins disparus.' },
  { id: 'avemetatarsaliens', parent: 'archosaures', nom: 'Lignée des oiseaux (Avémétatarsaliens)', depuis: 2.45e8,
    texte: 'L’ancêtre commun des ptérosaures et des dinosaures (et donc des oiseaux).' },
  { id: 'pterosaures', parent: 'avemetatarsaliens', nom: 'Ptérosaures', depuis: 2.28e8, eteint: true,
    texte: 'Les premiers vertébrés à voler. Cousins des dinosaures, mais pas des dinosaures.' },
  { id: 'dinosaures', parent: 'avemetatarsaliens', nom: 'Dinosaures', depuis: 2.33e8,
    texte: 'Des reptiles aux pattes bien droites sous le corps. Les oiseaux en sont les derniers survivants.' },
  { id: 'ornithischiens', parent: 'dinosaures', nom: 'Ornithischiens', depuis: 2.0e8, eteint: true,
    texte: 'Des dinosaures herbivores à bec : tricératops, stégosaures, iguanodons…' },
  { id: 'saurischiens', parent: 'dinosaures', nom: 'Saurischiens', depuis: 2.31e8,
    texte: 'Les grands herbivores à long cou et les théropodes.' },
  { id: 'sauropodomorphes', parent: 'saurischiens', nom: 'Sauropodomorphes', depuis: 2.31e8, eteint: true,
    texte: 'Les herbivores à long cou, dont les plus grands animaux terrestres.' },
  { id: 'theropodes', parent: 'saurischiens', nom: 'Théropodes', depuis: 2.31e8,
    texte: 'Les dinosaures bipèdes, souvent carnivores. Les oiseaux en descendent.' },
  { id: 'oiseaux', parent: 'theropodes', nom: 'Oiseaux', depuis: 1.5e8,
    texte: 'Des dinosaures à plumes qui volent (le plus souvent).' },
];

// La place de chaque animal du bestiaire (id du bestiaire → groupe le plus précis).
export const PLACE_ANIMAL = {
  dickinsonia: 'ediacara', charnia: 'ediacara', kimberella: 'ediacara',
  hallucigenia: 'lobopodiens',
  anomalocaris: 'arthropodes-souche', opabinia: 'arthropodes-souche',
  trilobite: 'trilobites', isotelus: 'trilobites',
  pentecopterus: 'euripterides', pterygotus: 'euripterides', eurypterus: 'euripterides', jaekelopterus: 'euripterides',
  pulmonoscorpius: 'scorpions',
  arthropleura: 'myriapodes', meganeura: 'insectes',
  cameroceras: 'cephalopodes', ammonites: 'ammonoides',
  pikaia: 'cordes',
  haikouichthys: 'agnathes', arandaspis: 'agnathes', birkenia: 'agnathes',
  dunkleosteus: 'placodermes', entelognathus: 'placodermes',
  cladoselache: 'chondrichtyens', akmonistion: 'chondrichtyens', helicoprion: 'chondrichtyens', megalodon: 'chondrichtyens',
  acanthostega: 'tetrapodes-souche', ichthyostega: 'tetrapodes-souche',
  dimetrodon: 'pelycosaures', edaphosaurus: 'pelycosaures',
  inostrancevia: 'gorgonopsiens', lystrosaurus: 'dicynodontes',
  morganucodon: 'mammaliaformes',
  juramaia: 'placentaires',
  megatherium: 'xenarthres',
  deinotherium: 'proboscidiens', platybelodon: 'proboscidiens', mammouth: 'proboscidiens',
  smilodon: 'carnivores', 'ours-cavernes': 'carnivores',
  eohippus: 'perissodactyles', hipparion: 'perissodactyles', paraceratherium: 'perissodactyles', 'rhinoceros-laineux': 'perissodactyles',
  megaloceros: 'cetartiodactyles',
  pakicetus: 'cetaces', basilosaurus: 'cetaces', livyatan: 'cetaces',
  hylonomus: 'sauropsides',
  scutosaurus: 'parareptiles',
  shonisaurus: 'ichthyosaures', liopleurodon: 'plesiosaures',
  mosasaurus: 'mosasaures', titanoboa: 'serpents',
  eudimorphodon: 'pterosaures', quetzalcoatlus: 'pterosaures',
  stegosaurus: 'ornithischiens', triceratops: 'ornithischiens', iguanodon: 'ornithischiens',
  plateosaurus: 'sauropodomorphes', brachiosaurus: 'sauropodomorphes', diplodocus: 'sauropodomorphes', argentinosaurus: 'sauropodomorphes',
  eoraptor: 'saurischiens',
  coelophysis: 'theropodes', allosaurus: 'theropodes', spinosaurus: 'theropodes', tyrannosaurus: 'theropodes', velociraptor: 'theropodes',
  gastornis: 'oiseaux', phorusrhacos: 'oiseaux', dodo: 'oiseaux',
  // « Plus d'espèces » (déc. 2026)
  mesosaurus: 'sauropsides', eryops: 'amphibiens', diplocaulus: 'tetrapodes', moschops: 'therapsides',
  coelurosauravus: 'diapsides',
  cynognathus: 'cynodontes', nothosaurus: 'diapsides', tanystropheus: 'diapsides', herrerasaurus: 'saurischiens',
  postosuchus: 'pseudosuchiens', placerias: 'dicynodontes',
  ichthyosaurus: 'ichthyosaures', plesiosaurus: 'plesiosaures', dilophosaurus: 'theropodes', megalosaurus: 'theropodes',
  archaeopteryx: 'oiseaux', rhamphorhynchus: 'pterosaures', compsognathus: 'theropodes',
  sarcosuchus: 'pseudosuchiens', microraptor: 'theropodes', deinonychus: 'theropodes', pteranodon: 'pterosaures',
  elasmosaurus: 'plesiosaures', parasaurolophus: 'ornithischiens', pachycephalosaurus: 'ornithischiens', ankylosaurus: 'ornithischiens',
  icaronycteris: 'placentaires', ambulocetus: 'cetaces', darwinius: 'primates', uintatherium: 'placentaires',
  purussaurus: 'pseudosuchiens', thylacosmilus: 'mammiferes', argentavis: 'oiseaux',
  glyptodon: 'xenarthres', gigantopithecus: 'hominides', diprotodon: 'mammiferes', 'lion-cavernes': 'carnivores', moa: 'oiseaux',
};

// L'arbre du vivant (arbreVivant.js) apporte le reste : microbes, plantes, champignons,
// et des espèces d'aujourd'hui. Pour les animaux, on range ses espèces dans les groupes ci-dessus.
const PLACE_VIVANT = {
  'v-eponges': 'eponges', 'v-meduse': 'cnidaires', 'v-corail': 'cnidaires',
  'v-escargot': 'mollusques', 'v-pieuvre': 'cephalopodes',
  'v-abeille': 'insectes', 'v-fourmi': 'insectes', 'v-papillon': 'insectes', 'v-scarabee': 'insectes',
  'v-araignees': 'chelicerates', 'v-crustaces': 'crustaces',
  'v-etoile-mer': 'echinodermes', 'v-oursin': 'echinodermes',
  'v-lamproie': 'agnathes', 'v-requin': 'chondrichtyens', 'v-coelacanthe': 'sarcopterygiens', 'v-saumon': 'osteichtyens',
  'v-grenouille': 'amphibiens', 'v-salamandre': 'amphibiens',
  'v-tortues': 'diapsides', 'v-lezards': 'squamates', 'v-crocodiles': 'pseudosuchiens',
  'v-moineau': 'oiseaux', 'v-aigle': 'oiseaux', 'v-manchot': 'oiseaux', 'v-autruche': 'oiseaux',
  'v-ornithorynque': 'mammiferes', 'v-kangourou': 'mammiferes',
  'v-baleine': 'cetaces', 'v-chauve-souris': 'placentaires', 'v-rongeurs': 'placentaires',
  'v-elephant': 'proboscidiens', 'v-felins': 'carnivores',
  'v-lemurien': 'primates', 'v-gorille': 'hominides', 'v-chimpanze': 'hominides',
  // v-humain : remplacé par l'espèce Homo sapiens des espèces humaines (même espèce, une seule feuille).
};

// Feuilles de arbreVivant.js qui sont en fait des groupes déjà présents ici : on les fusionne
// (elles prêtent seulement leur image au groupe).
const FUSIONS = {
  'v-ammonites': 'ammonoides', 'v-trilobites': 'trilobites', 'v-pterosaures': 'pterosaures',
  'v-ichtyosaures': 'ichthyosaures', 'v-sauropodes': 'sauropodomorphes', 'v-ornithischiens': 'ornithischiens',
  'v-theropodes': 'theropodes',
};

// Les espèces humaines (especes.js) : rangées dans la lignée humaine.
const PLACE_HUMAIN = {
  sahelanthropus: 'lignee-humaine', orrorin: 'lignee-humaine', ardipithecus: 'lignee-humaine', paranthropus: 'lignee-humaine',
  anamensis: 'australopitheques', afarensis: 'australopitheques', africanus: 'australopitheques',
};
const groupeHumain = (id) => PLACE_HUMAIN[id] || 'homo';

const RACINES = [
  { id: 'vivant', nom: 'Le vivant', depuis: 3.7e9, debat: true,
    texte: 'Tous les êtres vivants descendent d’un ancêtre commun, une cellule très simple.' },
  { id: 'eucaryotes', parent: 'vivant', nom: 'Eucaryotes (cellules à noyau)', depuis: 1.8e9,
    texte: 'Des cellules plus grandes, avec un noyau. Elles ont donné les algues, les plantes, les champignons et les animaux.' },
];

// Les groupes et espèces de arbreVivant.js hors animaux (bactéries, plantes, champignons…).
const GROUPES_AUTRES = [];
const WIKI_FUSIONS = {};
const FEUILLES_VIVANT = [];
function parcourir(noeud, parent) {
  if (noeud.id === 'v-animaux') {
    // Animaux : seules les feuilles nous intéressent, rangées par PLACE_VIVANT.
    const feuilles = (n) => (n.enfants ? n.enfants.flatMap(feuilles) : [n]);
    feuilles(noeud).forEach((f) => {
      if (PLACE_VIVANT[f.id]) FEUILLES_VIVANT.push({ ...f, groupe: PLACE_VIVANT[f.id] });
      else if (FUSIONS[f.id]) WIKI_FUSIONS[FUSIONS[f.id]] = f.wiki;
    });
    return;
  }
  if (noeud.enfants) {
    GROUPES_AUTRES.push({ id: noeud.id, parent, nom: noeud.nom, depuis: noeud.depuis, eteint: noeud.eteint, texte: noeud.texte, wiki: noeud.wiki });
    noeud.enfants.forEach((e) => parcourir(e, noeud.id));
  } else {
    FEUILLES_VIVANT.push({ ...noeud, groupe: parent });
  }
}
ARBRE_VIVANT.forEach((n) => parcourir(n, ['v-bacteries', 'v-archees'].includes(n.id) ? 'vivant' : 'eucaryotes'));

export const GROUPES = [...RACINES, ...GROUPES_AUTRES, ...GROUPES_ANIMAUX].map((g) =>
  WIKI_FUSIONS[g.id] && !g.wiki ? { ...g, wiki: WIKI_FUSIONS[g.id] } : g
);

export const GROUPE_PAR_ID = Object.fromEntries(GROUPES.map((g) => [g.id, g]));

// Les enfants de chaque groupe (pour dessiner l'arbre).
export const ENFANTS = GROUPES.reduce((acc, g) => {
  if (g.parent) (acc[g.parent] ||= []).push(g.id);
  return acc;
}, {});

// Toutes les espèces (feuilles) : celles d'aujourd'hui (arbreVivant.js), puis le bestiaire (disparues).
// id → { id, nom, groupe, texte, wiki?, eteint, vivant }
export function construireFeuilles(bestiaire, wikiAnimaux = {}) {
  const liste = [
    ...FEUILLES_VIVANT.map((f) => ({ id: f.id, nom: f.nom, groupe: f.groupe, texte: f.texte, wiki: f.wiki, eteint: !!f.eteint, vivant: !f.eteint })),
    ...Object.entries(bestiaire).flatMap(([periode, animaux]) =>
      animaux.filter((a) => PLACE_ANIMAL[a.id]).map((a) => ({
        id: a.id, nom: a.nom, groupe: PLACE_ANIMAL[a.id], texte: a.texte, wiki: wikiAnimaux[a.id], eteint: true, periode,
      }))
    ),
  ];
  // Les espèces humaines (page Humains). Homo sapiens = nous : vivant.
  ESPECES.forEach((e) => {
    liste.push({
      id: `h-${e.id}`, nom: e.surnom ? `${e.nom} (${e.surnom})` : e.nom, groupe: groupeHumain(e.id),
      texte: e.texte, wiki: WIKI_ESPECES[e.id], eteint: e.fin > 0, vivant: !(e.fin > 0), humain: e.id, debut: e.debut,
    });
  });
  return liste;
}

// Le chemin de la racine (Le vivant) jusqu'au groupe donné.
export function chemin(idGroupe) {
  const ch = [];
  for (let g = GROUPE_PAR_ID[idGroupe]; g; g = GROUPE_PAR_ID[g.parent]) ch.unshift(g.id);
  return ch;
}

// L'ancêtre commun : le dernier groupe partagé par les deux chemins.
export function ancetreCommun(groupeA, groupeB) {
  const a = chemin(groupeA);
  const b = new Set(chemin(groupeB));
  let commun = null;
  a.forEach((id) => { if (b.has(id)) commun = id; });
  return commun;
}
