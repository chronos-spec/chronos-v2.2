// D'où viennent les images : le titre de l'article Wikipédia (en français) de chaque espèce.
// « en:Titre » : article de Wikipédia en anglais. null : pas d'image libre trouvée.
// L'image affichée est celle de l'article (Wikimedia Commons, licences libres), avec un lien vers la page.

export const WIKI_ANIMAUX = {
  dickinsonia: 'Dickinsonia', charnia: 'Charnia', kimberella: 'Kimberella',
  trilobite: 'Trilobita', anomalocaris: 'Anomalocaris', opabinia: 'Opabinia', hallucigenia: 'Hallucigenia',
  pikaia: 'Pikaia', haikouichthys: 'Haikouichthys',
  cameroceras: 'Cameroceras', isotelus: 'Isotelus', pentecopterus: 'Pentecopterus', arandaspis: 'Arandaspis',
  pterygotus: 'Pterygotus', entelognathus: 'Entelognathus', eurypterus: 'Eurypterus', birkenia: 'en:Birkenia',
  dunkleosteus: 'Dunkleosteus', jaekelopterus: 'Jaekelopterus', acanthostega: 'Acanthostega', ichthyostega: 'Ichthyostega',
  cladoselache: 'Cladoselache',
  meganeura: 'Meganeura', arthropleura: 'Arthropleura', hylonomus: 'Hylonomus', pulmonoscorpius: 'Pulmonoscorpius',
  akmonistion: 'Akmonistion',
  dimetrodon: 'Dimetrodon', helicoprion: 'Helicoprion', inostrancevia: 'Inostrancevia', scutosaurus: 'Scutosaurus',
  edaphosaurus: 'Edaphosaurus',
  lystrosaurus: 'Lystrosaurus', eoraptor: 'Eoraptor', coelophysis: 'Coelophysis', plateosaurus: 'Plateosaurus',
  shonisaurus: 'Shonisaurus', eudimorphodon: 'Eudimorphodon', morganucodon: 'Morganucodon',
  brachiosaurus: 'Brachiosaurus', diplodocus: 'Diplodocus', stegosaurus: 'Stegosaurus', allosaurus: 'Allosaurus',
  liopleurodon: null, ammonites: 'Ammonoidea', juramaia: 'Juramaia',
  tyrannosaurus: 'Tyrannosaurus', triceratops: 'Triceratops', velociraptor: 'Velociraptor', spinosaurus: 'Spinosaurus',
  iguanodon: 'Iguanodon', argentinosaurus: 'Argentinosaurus', quetzalcoatlus: 'Quetzalcoatlus', mosasaurus: 'Mosasaurus',
  titanoboa: 'Titanoboa', gastornis: 'Gastornis', eohippus: 'Eohippus', pakicetus: 'Pakicetus', basilosaurus: 'Basilosaurus',
  paraceratherium: 'Paraceratherium',
  megalodon: 'Otodus megalodon', livyatan: 'Livyatan melvillei', deinotherium: 'Deinotherium', platybelodon: 'Platybelodon',
  phorusrhacos: 'Phorusrhacos', hipparion: 'Hipparion',
  mammouth: 'Mammouth laineux', smilodon: 'Smilodon', megatherium: 'Megatherium', 'rhinoceros-laineux': 'Rhinocéros laineux',
  'ours-cavernes': 'Ours des cavernes', megaloceros: 'Megaloceros giganteus', dodo: 'Dronte de Maurice',
  // « Plus d'espèces » (déc. 2026) : articles en anglais pour les genres peu connus.
  mesosaurus: 'Mesosaurus', eryops: 'en:Eryops', diplocaulus: 'en:Diplocaulus', moschops: 'en:Moschops',
  coelurosauravus: 'en:Coelurosauravus',
  cynognathus: 'Cynognathus', nothosaurus: 'Nothosaurus', tanystropheus: 'Tanystropheus', herrerasaurus: 'Herrerasaurus',
  postosuchus: 'en:Postosuchus', placerias: 'en:Placerias',
  ichthyosaurus: 'Ichthyosaurus', plesiosaurus: 'Plesiosaurus', dilophosaurus: 'Dilophosaurus', megalosaurus: 'Megalosaurus',
  archaeopteryx: 'Archaeopteryx', rhamphorhynchus: 'Rhamphorhynchus', compsognathus: 'Compsognathus',
  sarcosuchus: 'Sarcosuchus', microraptor: 'Microraptor', deinonychus: 'Deinonychus', pteranodon: 'Pteranodon',
  elasmosaurus: 'Elasmosaurus', parasaurolophus: 'Parasaurolophus', pachycephalosaurus: 'Pachycephalosaurus', ankylosaurus: 'Ankylosaurus',
  icaronycteris: 'en:Icaronycteris', ambulocetus: 'Ambulocetus', darwinius: 'en:Darwinius', uintatherium: 'en:Uintatherium',
  purussaurus: 'en:Purussaurus', thylacosmilus: 'en:Thylacosmilus', argentavis: 'Argentavis',
  glyptodon: 'Glyptodon', gigantopithecus: 'Gigantopithecus', diprotodon: 'Diprotodon', 'lion-cavernes': 'Lion des cavernes',
  moa: 'en:Dinornis',
};

export const WIKI_ESPECES = {
  sahelanthropus: 'Sahelanthropus tchadensis', orrorin: 'Orrorin tugenensis', ardipithecus: 'Ardipithecus',
  anamensis: 'Australopithecus anamensis', afarensis: 'Australopithecus afarensis', africanus: 'Australopithecus africanus',
  paranthropus: 'Paranthropus', habilis: 'Homo habilis', rudolfensis: 'Homo rudolfensis', erectus: 'Homo erectus',
  antecessor: 'Homo antecessor', floresiensis: 'Homo floresiensis', luzonensis: 'Homo luzonensis', naledi: 'Homo naledi',
  heidelbergensis: 'Homo heidelbergensis', neandertal: 'Homme de Néandertal', denisova: 'Homme de Denisova', sapiens: 'Homo sapiens',
};

// Les images des événements et des périodes : l'image principale de l'article Wikipédia (en français
// sauf « en: »). Photos réelles quand elles existent (fossiles, monuments, fusées…), sinon vues
// d'artiste et illustrations scientifiques de Wikimedia Commons (licences libres).
// Si un article n'a pas d'image, la fiche affiche simplement « Pas encore d'image ».
import { ROIS } from './rois.js';

export const WIKI_EVENEMENTS = {
  ...Object.fromEntries(ROIS.map((r) => [r.id, r.wiki])),
  // Grandes inventions (étage Humains) : articles en anglais, mieux illustrés.
  'inv-oldowayen': 'en:Oldowan', 'inv-mer': 'en:Flores', 'inv-emmanchement': 'en:Hafting',
  'inv-bois': 'en:Kalambo Falls', 'inv-levallois': 'en:Levallois technique', 'inv-lances': 'en:Schöningen spears',
  'inv-colle': 'en:Birch bark tar', 'inv-bruniquel': 'en:Bruniquel Cave',
  // Univers
  'big-bang': 'Big Bang', noyaux: 'Nucléosynthèse primordiale', lumiere: 'Fond diffus cosmologique',
  // Dynasties des rois de France (onglet « Rois de France »)
  'periode-merovingiens': 'Mérovingiens', 'periode-carolingiens': 'Carolingiens', 'periode-capetiens': 'Capétiens directs',
  'periode-valois': 'Valois', 'periode-bourbons': 'Maison de Bourbon', 'periode-restauration': 'Restauration (histoire de France)',
  'periode-premiers-instants': 'Chronologie du Big Bang', etoiles: 'Étoile de population III', 'a-supernovae': 'Supernova',
  galaxies: 'Champ ultra-profond de Hubble', 'a-voie-lactee': 'Voie lactée', 'a-reionisation': 'Réionisation',
  acceleration: 'Énergie noire', 'periode-etoiles-galaxies': 'Galaxie',
  // Terre et planètes
  soleil: 'Soleil', 'terre-forme': 'Terre', lune: 'Lune', oceans: 'Zircon', 'a-bombardement': 'Grand bombardement tardif',
  'periode-hadeen': 'Hadéen', acasta: 'Gneiss d\'Acasta', 'a-continents': 'Craton', 'fer-rubane': 'Fer rubané',
  'a-tectonique': 'Tectonique des plaques', 'fin-archeen': 'Archéen', 'periode-archeen': 'Archéen',
  'a-huronienne': 'Glaciation huronienne', 'periode-terre-proterozoique': 'Protérozoïque', 'a-pangee': 'Pangée',
  'a-pangee-fin': 'Pangée', 'a-himalaya': 'Himalaya', 'periode-terre-phanerozoique': 'Dérive des continents',
  // Vie
  'a-molecules': 'Expérience de Miller-Urey', 'premiere-vie': 'Stromatolithe', 'a-cyanobacteries': 'Cyanobacteria',
  'periode-vie-archeen': 'Stromatolithe', oxygene: 'Grande Oxydation', 'noyau-cellule': 'Eukaryota', 'a-sexe': 'Reproduction sexuée',
  'boule-neige': 'Terre boule de neige', ediacara: 'Faune de l\'Ediacara', 'periode-vie-proterozoique': 'Protérozoïque',
  cambrien: 'Explosion cambrienne', 'a-poissons': 'Haikouichthys', 'periode-cambrien': 'Cambrien',
  plantes: 'Cooksonia', 'a-ext-ordovicien': 'Extinction de l\'Ordovicien-Silurien', 'periode-ordovicien': 'Ordovicien',
  'a-machoires': 'Placodermi', 'periode-silurien': 'Silurien', 'a-insectes': 'Rhyniognatha', tiktaalik: 'Tiktaalik',
  'a-ext-devonien': 'Extinction du Dévonien', 'periode-devonien': 'Dévonien', 'a-forets': 'Lepidodendron',
  'a-reptiles': 'Hylonomus', 'periode-carbonifere': 'Carbonifère', permien: 'Extinction Permien-Trias', 'periode-permien': 'Permien',
  'premiers-dinos': 'Eoraptor', 'a-mammiferes': 'Morganucodon', 'a-ext-trias': 'Extinction du Trias-Jurassique',
  'periode-trias': 'Trias', archaeopteryx: 'Archaeopteryx', 'periode-jurassique': 'Jurassique', fleurs: 'Archaefructus',
  dinosaures: 'Extinction du Crétacé-Paléogène', 'periode-cretace': 'Crétacé', primates: 'Purgatorius',
  antarctique: 'Inlandsis de l\'Antarctique', 'periode-paleogene': 'Paléogène', 'a-grands-singes': 'Proconsul (primate)',
  'periode-neogene': 'Néogène', 'a-glaciations': 'Glaciation', 'periode-quaternaire': 'Mammouth laineux',
  // Humains
  toumai: 'Sahelanthropus tchadensis', 'a-australopitheques': 'Australopithèque', outils: 'Lomekwien', lucy: 'Lucy (australopithèque)',
  'periode-ancetres': 'Hominina', homo: 'Homo', 'a-habilis': 'Homo habilis', erectus: 'Homo erectus', 'a-biface': 'Biface',
  dmanissi: 'Hominidés de Dmanissi', feu: 'Maîtrise du feu', 'periode-premiers-homo': 'Homo ergaster',
  neandertal: 'Homme de Néandertal', flores: 'Homo floresiensis', denisova: 'Homme de Denisova', 'fin-neandertal': 'Homme de Néandertal',
  'periode-cousins': 'Homme de Néandertal', sapiens: 'Djebel Irhoud', 'a-parures': 'Grotte de Blombos', afrique: 'Origine africaine de l\'homme moderne',
  'a-australie': 'Lac Mungo', chauvet: 'Grotte Chauvet', 'a-venus': 'Vénus de Willendorf', 'a-ameriques': 'Peuplement de l\'Amérique',
  'periode-sapiens': 'Homo sapiens', agriculture: 'Croissant fertile', 'a-domestication': 'Domestication', 'a-catal': 'Çatal Höyük',
  'a-megalithes': 'Stonehenge', 'a-roue': 'Roue', 'periode-neolithique': 'Néolithique',
  // Histoire
  ecriture: 'Cunéiforme', 'a-egypte': 'Palette de Narmer', kheops: 'Pyramide de Khéops', 'a-akkad': 'Empire d\'Akkad',
  'a-hammurabi': 'Code de Hammurabi', 'a-troie': 'Troie', 'a-alphabet': 'Alphabet phénicien', 'a-rome': 'Fondation de Rome',
  athenes: 'Démocratie athénienne', 'a-mediques': 'Guerres médiques', 'a-bouddha': 'Siddhartha Gautama', 'a-alexandre': 'Alexandre le Grand',
  'a-qin': 'Qin Shi Huang', 'a-cesar': 'Assassinat de Jules César', auguste: 'Auguste', 'chute-rome': 'Chute de l\'Empire romain d\'Occident',
  'periode-antiquite': 'Antiquité', 'a-islam': 'Mahomet', charlemagne: 'Charlemagne', 'a-croisades': 'Croisades',
  'a-magna-carta': 'Magna Carta', peste: 'Peste noire', imprimerie: 'Imprimerie', 'a-constantinople': 'Chute de Constantinople',
  'periode-moyen-age': 'Moyen Âge', colomb: 'Christophe Colomb', 'a-copernic': 'Nicolas Copernic', galilee: 'Galilée (savant)',
  newton: 'Isaac Newton', 'a-industrie': 'Révolution industrielle', 'a-usa': 'Déclaration d\'indépendance des États-Unis',
  'periode-modernes': 'Temps modernes', revolution: 'Prise de la Bastille', 'a-napoleon': 'Sacre de Napoléon', 'a-waterloo': 'Bataille de Waterloo',
  'a-darwin': 'Charles Darwin', 'a-allemagne': 'Unification allemande', 'a-eiffel': 'Tour Eiffel', 'a-einstein': 'Albert Einstein',
  'guerre-14': 'Première Guerre mondiale', 'a-russie': 'Révolution russe', 'a-crise-1929': 'Krach de 1929', 'guerre-39': 'Seconde Guerre mondiale',
  'a-bombe': 'Bombardements atomiques d\'Hiroshima et Nagasaki', 'periode-contemporaine': 'Époque contemporaine',
  creation: 'La Création d\'Adam', deluge: 'Arche de Noé', abraham: 'Abraham', moise: 'Moïse', david: 'David (roi d\'Israël)',
  'periode-bible': 'Bible', 'tel-dan': 'Stèle de Tel Dan', exil: 'Exil à Babylone', 'second-temple': 'Second Temple',
  'temple-detruit': 'Siège de Jérusalem (70)', 'periode-israel': 'Royaume d\'Israël', 'naissance-jesus': 'Nativité',
  'mort-jesus': 'Crucifixion de Jésus', paul: 'Paul de Tarse', constantin: 'Constantin Ier (empereur romain)', 'periode-jesus': 'Jésus de Nazareth',
  nicee: 'Premier concile de Nicée', schisme: 'Schisme de 1054', reforme: 'Martin Luther', 'vatican-2': 'IIe concile œcuménique du Vatican',
  'periode-eglise': 'Basilique Saint-Pierre',
  // France
  'fr-alesia': 'Siège d\'Alésia', 'fr-clovis': 'Clovis Ier', 'fr-bapteme': 'Baptême de Clovis', 'fr-poitiers': 'Bataille de Poitiers (732)',
  'fr-pepin': 'Pépin le Bref', 'fr-verdun': 'Traité de Verdun', 'fr-capet': 'Hugues Capet', 'fr-bouvines': 'Bataille de Bouvines',
  'fr-saint-louis': 'Louis IX', 'fr-valois': 'Philippe VI de France', 'fr-cent-ans': 'Guerre de Cent Ans', 'fr-jeanne': 'Jeanne d\'Arc',
  'fr-castillon': 'Bataille de Castillon', 'fr-marignan': 'Bataille de Marignan', 'fr-villers': 'Ordonnance de Villers-Cotterêts',
  'fr-religion': 'Guerres de Religion (France)', 'fr-barthelemy': 'Massacre de la Saint-Barthélemy', 'fr-henri4': 'Henri IV (roi de France)',
  'fr-nantes': 'Édit de Nantes', 'fr-louis14': 'Louis XIV', 'fr-versailles': 'Château de Versailles', 'fr-republique': 'Première République (France)',
  'fr-restauration': 'Restauration (histoire de France)', 'fr-1830': 'Trois Glorieuses', 'fr-1848': 'Deuxième République (France)',
  'fr-empire2': 'Second Empire', 'fr-1870': 'Guerre franco-allemande de 1870', 'fr-ferry': 'Lois Jules Ferry',
  'fr-1905': 'Loi de séparation des Églises et de l\'État', 'fr-appel': 'Appel du 18 Juin', 'fr-liberation': 'Libération de Paris',
  // Monde
  'm-caral': 'Caral', 'm-indus': 'Mohenjo-daro', 'm-shang': 'Écriture ossécaille', 'm-olmeques': 'Olmèques', 'm-lapita': 'Culture Lapita',
  'm-carthage': 'Carthage', 'm-koush': 'Royaume de Koush', 'm-cyrus': 'Cyrus II', 'm-confucius': 'Confucius', 'm-ashoka': 'Ashoka',
  'm-muraille': 'Grande Muraille', 'm-soie': 'Route de la soie', 'm-teotihuacan': 'Teotihuacan', 'm-papier': 'Papier',
  'm-aksoum': 'Royaume d\'Aksoum', 'm-maya': 'Civilisation maya', 'm-gupta': 'Empire Gupta', 'm-tang': 'Dynastie Tang',
  'm-ghana': 'Empire du Ghana', 'm-sagesse': 'Maison de la sagesse', 'm-sutra': 'Sūtra du diamant', 'm-vikings': 'L\'Anse aux Meadows',
  'm-cahokia': 'Cahokia', 'm-zimbabwe': 'Grand Zimbabwe', 'm-angkor': 'Angkor Vat', 'm-gengis': 'Gengis Khan',
  'm-paques': 'Moaï', 'm-maoris': 'Maoris', 'm-marco-polo': 'Marco Polo', 'm-mansa': 'Mansa Moussa', 'm-tenochtitlan': 'Tenochtitlan',
  'm-ibn-battuta': 'Ibn Battûta', 'm-zheng-he': 'Zheng He', 'm-incas': 'Machu Picchu', 'm-dias': 'Cap de Bonne-Espérance',
  'm-gama': 'Vasco de Gama', 'm-magellan': 'Expédition de Magellan', 'm-cortes': 'Conquête de l\'Empire aztèque', 'm-traite': 'Traite atlantique',
  'm-moghols': 'Empire moghol', 'm-pizarro': 'Conquête de l\'Empire inca', 'm-edo': 'Époque d\'Edo', 'm-taj': 'Taj Mahal',
  'm-cook': 'James Cook', 'm-australie': 'Première flotte (Australie)', 'm-haiti': 'Révolution haïtienne', 'm-bolivar': 'Simón Bolívar',
  'm-opium': 'Première guerre de l\'opium', 'm-secession': 'Guerre de Sécession', 'm-meiji': 'Ère Meiji', 'm-suez': 'Canal de Suez',
  'm-berlin': 'Conférence de Berlin', 'm-adoua': 'Bataille d\'Adoua', 'm-chine-1911': 'Révolution chinoise de 1911',
  'm-amundsen': 'Roald Amundsen', 'm-lindbergh': 'Spirit of St. Louis', 'm-gandhi': 'Marche du sel',
  // Aujourd'hui
  spoutnik: 'Spoutnik 1', 't-laika': 'Laïka', gagarine: 'Youri Gagarine', 't-terechkova': 'Valentina Terechkova', apollo: 'Apollo 11',
  't-voyager': 'Programme Voyager', 't-hubble': 'Télescope spatial Hubble', iss: 'Station spatiale internationale',
  't-curiosity': 'Curiosity (rover)', 't-falcon': 'Falcon 9', webb: 'Télescope spatial James-Webb', 't-artemis': 'Artemis I',
  'periode-espace': 'Saturn V', 't-eniac': 'ENIAC', 't-transistor': 'Transistor', 't-puce': 'Circuit intégré', 't-arpanet': 'ARPANET',
  't-microprocesseur': 'Intel 4004', 't-pc': 'Ordinateur personnel', web: 'World Wide Web', 't-google': 'Google', 't-wikipedia': 'Wikipédia',
  't-reseaux': 'Réseau social', 'a-iphone': 'Smartphone', 'a-ia': 'Intelligence artificielle générative', 'periode-numerique': 'Ordinateur',
  adn: 'Acide désoxyribonucléique', 't-polio': 'Vaccin contre la poliomyélite', 't-pilule': 'Pilule contraceptive',
  't-greffe': 'Transplantation cardiaque', 't-scanner': 'Tomodensitométrie', 't-fiv': 'Fécondation in vitro', 't-variole': 'Variole',
  't-vih': 'Virus de l\'immunodéficience humaine', genome: 'Projet génome humain', 't-crispr': 'CRISPR', 't-arnm': 'Vaccin à ARN',
  'periode-sante': 'Médecine', 't-nucleaire': 'Centrale nucléaire d\'Obninsk', 't-petrole': 'Premier choc pétrolier',
  't-tchernobyl': 'Catastrophe nucléaire de Tchernobyl', 't-giec': 'Groupe d\'experts intergouvernemental sur l\'évolution du climat',
  't-kyoto': 'Protocole de Kyoto', 't-fukushima': 'Accident nucléaire de Fukushima', 't-paris': 'Accord de Paris sur le climat',
  'periode-energie': 'Énergie renouvelable', 't-boeing707': 'Boeing 707', 't-shinkansen': 'Shinkansen', 't-concorde': 'Concorde (avion)',
  't-boeing747': 'Boeing 747', 't-tgv': 'TGV', 't-tunnel': 'Tunnel sous la Manche', 'periode-transports': 'Transport',
  onu: 'Organisation des Nations unies', droits: 'Déclaration universelle des droits de l\'homme', 'rome-1957': 'Traité de Rome (1957)',
  mur: 'Chute du mur de Berlin', 'a-11-septembre': 'Attentats du 11 septembre 2001', 'a-covid': 'Pandémie de Covid-19',
  'periode-monde': 'Organisation des Nations unies',
};

// L'image d'une carte, quelle qu'elle soit : événement, période, ou animal du bestiaire (« animal-… »).
// À utiliser partout où l'on montre l'image d'une fiche (visites, mode classe, jeu, chemin…).
export function imageCarte(id) {
  if (!id) return undefined;
  if (WIKI_EVENEMENTS[id] !== undefined) return WIKI_EVENEMENTS[id];
  if (id.startsWith('animal-')) return WIKI_ANIMAUX[id.slice('animal-'.length)];
  return undefined;
}
