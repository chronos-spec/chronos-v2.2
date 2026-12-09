// Les rois de France, de Clovis à Louis-Philippe (onglet « Rois de France » de l'étage Histoire).
// Chaque roi est placé à la date du début de son règne. annee : année de début ; fin : année de fin.
// Sources : Larousse ; Encyclopædia Universalis ; Archives nationales ; « Histoire de France » (Belin).
// Mérovingiens : le royaume est souvent partagé entre plusieurs rois à la fois. On suit ici une liste
// simplifiée (le roi principal, puis la lignée de Neustrie) ; les dates de cette époque sont parfois débattues.

const R = (id, annee, fin, titre, resume, wiki) => ({
  id: `roi-${id}`, annee, fin, titre, resume, wiki, ans: 2026 - annee,
  dateCourte: annee === fin ? `${annee}` : `${annee}–${fin}`, type: 'roi',
});

export const DYNASTIES = [
  { id: 'merovingiens', nom: 'Les Mérovingiens', periode: '481 à 751', debutAn: 481, finAn: 751, rois: [
    R('clovis1', 481, 511, 'Clovis Ier', 'Roi des Francs, il unit une grande partie de la Gaule et se fait baptiser à Reims.', 'Clovis Ier'),
    R('clotaire1', 511, 561, 'Clotaire Ier', 'Fils de Clovis. Le royaume est partagé entre les frères ; il le réunit seul à la fin de sa vie (558).', 'Clotaire Ier'),
    R('chilperic1', 561, 584, 'Chilpéric Ier', 'Roi de Neustrie, l’ouest du royaume franc. Son règne est marqué par la guerre contre son frère Sigebert.', 'Chilpéric Ier'),
    R('clotaire2', 584, 629, 'Clotaire II', 'Roi de Neustrie, il réunit tout le royaume franc à partir de 613.', 'Clotaire II'),
    R('dagobert1', 629, 639, 'Dagobert Ier', 'Le dernier grand roi mérovingien. Il est enterré à Saint-Denis, qui deviendra la nécropole des rois.', 'Dagobert Ier'),
    R('clovis2', 639, 657, 'Clovis II', 'Fils de Dagobert, devenu roi enfant : le pouvoir passe peu à peu aux maires du palais.', 'Clovis II'),
    R('clotaire3', 657, 673, 'Clotaire III', 'Roi de Neustrie, encore enfant à son avènement.', 'Clotaire III'),
    R('childeric2', 673, 675, 'Childéric II', 'Roi d’Austrasie puis de tout le royaume franc ; il est assassiné en 675.', 'Childéric II'),
    R('thierry3', 675, 691, 'Thierry III', 'Sous son règne, Pépin de Herstal, maire du palais, devient le vrai maître du royaume.', 'Thierry III'),
    R('clovis4', 691, 695, 'Clovis IV', 'Roi enfant, sous l’autorité du maire du palais.', 'Clovis IV'),
    R('childebert3', 695, 711, 'Childebert III', 'Roi des Francs, sous l’autorité de Pépin de Herstal.', 'Childebert III'),
    R('dagobert3', 711, 715, 'Dagobert III', 'Roi des Francs, mort jeune.', 'Dagobert III'),
    R('chilperic2', 715, 721, 'Chilpéric II', 'Roi des Francs pendant les luttes qui voient monter Charles Martel.', 'Chilpéric II'),
    R('thierry4', 721, 737, 'Thierry IV', 'Roi sans pouvoir : c’est Charles Martel qui gouverne. Après lui, le trône reste vide jusqu’en 743.', 'Thierry IV'),
    R('childeric3', 743, 751, 'Childéric III', 'Le dernier roi mérovingien. Pépin le Bref le dépose et l’enferme dans un monastère.', 'Childéric III'),
  ] },
  { id: 'carolingiens', nom: 'Les Carolingiens', periode: '751 à 987', debutAn: 751, finAn: 987, rois: [
    R('pepin', 751, 768, 'Pépin le Bref', 'Fils de Charles Martel, il devient roi des Francs et fonde la dynastie des Carolingiens.', 'Pépin le Bref'),
    R('charlemagne', 768, 814, 'Charlemagne', 'Roi des Francs, couronné empereur à Rome en l’an 800. Il règne sur une grande partie de l’Europe.', 'Charlemagne'),
    R('carloman1', 768, 771, 'Carloman Ier', 'Frère de Charlemagne, il partage le royaume avec lui jusqu’à sa mort.', 'Carloman Ier'),
    R('louis1', 814, 840, 'Louis le Pieux', 'Fils de Charlemagne, empereur. Après sa mort, ses fils se partagent l’empire (traité de Verdun, 843).', 'Louis le Pieux'),
    R('charles2', 843, 877, 'Charles le Chauve', 'Roi de la Francie occidentale, la partie de l’empire qui deviendra la France.', 'Charles II le Chauve'),
    R('louis2', 877, 879, 'Louis II le Bègue', 'Fils de Charles le Chauve. Il règne moins de deux ans.', 'Louis II le Bègue'),
    R('louis3', 879, 882, 'Louis III', 'Il règne avec son frère Carloman II et bat les Vikings à Saucourt en 881.', 'Louis III (roi de France)'),
    R('carloman2', 879, 884, 'Carloman II', 'Frère de Louis III, il règne seul après sa mort.', 'Carloman II'),
    R('charles-gros', 884, 887, 'Charles le Gros', 'Empereur, il réunit pour la dernière fois tout l’empire de Charlemagne, puis est déposé.', 'Charles III le Gros'),
    R('eudes', 888, 898, 'Eudes', 'Comte de Paris, héros de la défense de la ville contre les Vikings. Il est élu roi : c’est un Robertien, ancêtre des Capétiens.', 'Eudes (roi des Francs)'),
    R('charles3', 898, 922, 'Charles le Simple', 'En 911, il cède aux Vikings la région qui deviendra la Normandie.', 'Charles III le Simple'),
    R('robert1', 922, 923, 'Robert Ier', 'Frère d’Eudes, élu roi contre Charles le Simple. Il meurt au combat un an plus tard.', 'Robert Ier (roi des Francs)'),
    R('raoul', 923, 936, 'Raoul', 'Duc de Bourgogne, gendre de Robert Ier, élu roi.', 'Raoul (roi des Francs)'),
    R('louis4', 936, 954, 'Louis IV d’Outremer', 'Élevé en Angleterre, d’où son surnom, il est rappelé pour devenir roi.', 'Louis IV d\'Outremer'),
    R('lothaire', 954, 986, 'Lothaire', 'Roi des Francs pendant plus de trente ans.', 'Lothaire (roi de France)'),
    R('louis5', 986, 987, 'Louis V', 'Le dernier roi carolingien, mort sans enfant après un an de règne.', 'Louis V (roi de France)'),
  ] },
  { id: 'capetiens', nom: 'Les Capétiens directs', periode: '987 à 1328', debutAn: 987, finAn: 1328, rois: [
    R('hugues', 987, 996, 'Hugues Capet', 'Élu roi en 987, il fonde la dynastie des Capétiens. Ses descendants régneront jusqu’en 1848.', 'Hugues Capet'),
    R('robert2', 996, 1031, 'Robert II le Pieux', 'Fils d’Hugues Capet, réputé très religieux.', 'Robert II (roi des Francs)'),
    R('henri1', 1031, 1060, 'Henri Ier', 'Il épouse Anne de Kiev, une princesse venue de l’actuelle Ukraine.', 'Henri Ier (roi des Francs)'),
    R('philippe1', 1060, 1108, 'Philippe Ier', 'Un des plus longs règnes du Moyen Âge, près d’un demi-siècle.', 'Philippe Ier (roi des Francs)'),
    R('louis6', 1108, 1137, 'Louis VI le Gros', 'Il impose son autorité aux seigneurs d’Île-de-France, aidé de l’abbé Suger.', 'Louis VI le Gros'),
    R('louis7', 1137, 1180, 'Louis VII le Jeune', 'Il part à la deuxième croisade. Son ex-épouse, Aliénor d’Aquitaine, épouse ensuite le futur roi d’Angleterre.', 'Louis VII le Jeune'),
    R('philippe2', 1180, 1223, 'Philippe II Auguste', 'Vainqueur à Bouvines en 1214, il agrandit beaucoup le domaine royal.', 'Philippe II Auguste'),
    R('louis8', 1223, 1226, 'Louis VIII le Lion', 'Règne court, marqué par la guerre dans le Midi.', 'Louis VIII le Lion'),
    R('louis9', 1226, 1270, 'Louis IX (Saint Louis)', 'Roi justicier et croisé, mort à Tunis. Il est déclaré saint en 1297.', 'Louis IX'),
    R('philippe3', 1270, 1285, 'Philippe III le Hardi', 'Fils de Saint Louis, devenu roi pendant la croisade de Tunis.', 'Philippe III le Hardi'),
    R('philippe4', 1285, 1314, 'Philippe IV le Bel', 'Il renforce l’État royal et s’oppose au pape ; il fait arrêter les Templiers en 1307.', 'Philippe IV le Bel'),
    R('louis10', 1314, 1316, 'Louis X le Hutin', 'Règne de deux ans seulement.', 'Louis X le Hutin'),
    R('jean1', 1316, 1316, 'Jean Ier le Posthume', 'Né roi, après la mort de son père, il ne vit que quelques jours.', 'Jean Ier le Posthume'),
    R('philippe5', 1316, 1322, 'Philippe V le Long', 'Frère de Louis X. Les femmes sont alors écartées de la succession au trône.', 'Philippe V le Long'),
    R('charles4', 1322, 1328, 'Charles IV le Bel', 'Le dernier Capétien direct, mort sans fils. La couronne passe à ses cousins Valois.', 'Charles IV le Bel'),
  ] },
  { id: 'valois', nom: 'Les Valois', periode: '1328 à 1589', debutAn: 1328, finAn: 1589, rois: [
    R('philippe6', 1328, 1350, 'Philippe VI de Valois', 'Premier roi Valois. Le roi d’Angleterre lui conteste la couronne : la guerre de Cent Ans commence.', 'Philippe VI de Valois'),
    R('jean2', 1350, 1364, 'Jean II le Bon', 'Fait prisonnier par les Anglais à Poitiers en 1356.', 'Jean II le Bon'),
    R('charles5', 1364, 1380, 'Charles V le Sage', 'Avec Du Guesclin, il reprend aux Anglais une grande partie du royaume.', 'Charles V le Sage'),
    R('charles6', 1380, 1422, 'Charles VI', 'Atteint de crises de folie. Le royaume se déchire et les Anglais l’emportent à Azincourt (1415).', 'Charles VI'),
    R('charles7', 1422, 1461, 'Charles VII', 'Aidé de Jeanne d’Arc, il est sacré à Reims en 1429 et termine la guerre de Cent Ans.', 'Charles VII'),
    R('louis11', 1461, 1483, 'Louis XI', 'Rusé et patient, il agrandit le royaume (Bourgogne, Provence…).', 'Louis XI'),
    R('charles8', 1483, 1498, 'Charles VIII', 'Il lance les guerres d’Italie.', 'Charles VIII'),
    R('louis12', 1498, 1515, 'Louis XII', 'Surnommé le « Père du peuple ».', 'Louis XII'),
    R('francois1', 1515, 1547, 'François Ier', 'Roi de la Renaissance, vainqueur à Marignan. Il impose le français dans les actes officiels (1539).', 'François Ier'),
    R('henri2', 1547, 1559, 'Henri II', 'Il meurt blessé à l’œil lors d’un tournoi.', 'Henri II'),
    R('francois2', 1559, 1560, 'François II', 'Roi à 15 ans, il meurt l’année suivante.', 'François II'),
    R('charles9', 1560, 1574, 'Charles IX', 'Roi pendant les guerres de Religion ; la Saint-Barthélemy a lieu en 1572.', 'Charles IX'),
    R('henri3', 1574, 1589, 'Henri III', 'Le dernier Valois, assassiné en 1589. Son cousin Henri de Navarre lui succède.', 'Henri III'),
  ] },
  { id: 'bourbons', nom: 'Les Bourbons', periode: '1589 à 1792', debutAn: 1589, finAn: 1792, rois: [
    R('henri4', 1589, 1610, 'Henri IV', 'Premier Bourbon. Avec l’édit de Nantes (1598), il met fin aux guerres de Religion. Assassiné en 1610.', 'Henri IV'),
    R('louis13', 1610, 1643, 'Louis XIII', 'Roi enfant, il gouverne ensuite avec le cardinal de Richelieu.', 'Louis XIII'),
    R('louis14', 1643, 1715, 'Louis XIV', 'Le Roi-Soleil : 72 ans de règne, le plus long de l’histoire de France. Il installe la cour à Versailles.', 'Louis XIV'),
    R('louis15', 1715, 1774, 'Louis XV', 'Arrière-petit-fils de Louis XIV, roi à 5 ans.', 'Louis XV'),
    R('louis16', 1774, 1792, 'Louis XVI', 'Roi pendant la Révolution. La royauté est abolie en 1792 et il est exécuté en janvier 1793.', 'Louis XVI'),
  ] },
  { id: 'restauration', nom: 'Le retour des rois', periode: '1814 à 1848', debutAn: 1814, finAn: 1848, rois: [
    R('louis18', 1814, 1824, 'Louis XVIII', 'Frère de Louis XVI, il revient sur le trône après Napoléon (la Restauration).', 'Louis XVIII'),
    R('charles10', 1824, 1830, 'Charles X', 'Dernier frère de Louis XVI. Les Trois Glorieuses de 1830 le chassent du trône.', 'Charles X'),
    R('louis-philippe', 1830, 1848, 'Louis-Philippe Ier', '« Roi des Français », de la branche d’Orléans. La révolution de 1848 met fin à la monarchie en France.', 'Louis-Philippe Ier'),
  ] },
];

export const ROIS = DYNASTIES.flatMap((d) => d.rois);
