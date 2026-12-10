import { useEffect, useMemo, useRef, useState } from 'react';
import { ESPECES as ESPECES_BASE, ESPECES_PLUS, METISSAGES } from '../data/especes.js';

// Toutes les espèces connues de l'arbre (de base + « Plus d'espèces »).
const TOUTES = [...ESPECES_BASE, ...ESPECES_PLUS];
import { texteAge } from '../lib/ages.js';
import { toutesLesInventions } from '../data/inventions.js';
import { CERTITUDES } from '../data/preuves.js';
import { TEXTES } from '../data/textes.js';

// L'arbre généalogique des espèces humaines.
// Le temps va de gauche (7 millions d'années) à droite (aujourd'hui).
// L'échelle est « resserrée » vers le présent : sinon les 300 000 dernières années tiendraient dans un trait.
// (logarithme de l'âge + 120 000 ans : les millions d'années gardent de la place, le présent aussi.)

const PLUS_ANCIEN = 7.5e6;
const DECALAGE = 1.2e5;
const LARGEUR_MIN = 640;
const MARGE_G = 16;
const MARGE_D = 64;
const RANG_SIMPLE = 46;
const RANG_INVENTIONS = 76; // plus de place sous chaque espèce pour ses losanges
const HAUT_AXE = 34;
const LOSANGE = 44; // zone tactile d'un losange (44 × 44 px)
const SOUS_BARRE = 24; // les losanges sont posés sous la barre de l'espèce
const LIENS = { probable: 'hypothèse la plus courante', incertain: 'possible, mais discuté' };

const lg = Math.log10;
function fabriquerX(LARGEUR) {
  return (ans) => {
  const a = Math.max(0, Math.min(PLUS_ANCIEN, ans || 0));
  const f = (lg(PLUS_ANCIEN + DECALAGE) - lg(a + DECALAGE)) / (lg(PLUS_ANCIEN + DECALAGE) - lg(DECALAGE));
  return MARGE_G + f * (LARGEUR - MARGE_G - MARGE_D);
  };
}

const GRADUATIONS = [
  [7e6, '7 Ma'], [5e6, '5 Ma'], [3e6, '3 Ma'], [2e6, '2 Ma'], [1e6, '1 Ma'],
  [5e5, '500 000'], [2e5, '200 000'], [5e4, '50 000'],
];


export default function ArbreHumain({
  choisie,
  onChoisir,
  parId = {},
  inventionsVisibles = false,
  inventionChoisie = null,
  onChoisirInvention = () => {},
  onVoirSurLaFrise = () => {},
}) {
  const RANG = inventionsVisibles ? RANG_INVENTIONS : RANG_SIMPLE;
  // Bouton « Plus d'espèces » : ajoute les espèces discutées ou moins connues (en pointillés).
  const [plusEspeces, setPlusEspeces] = useState(false);
  const ESPECES = useMemo(() => (plusEspeces ? TOUTES : ESPECES_BASE), [plusEspeces]);
  // L'arbre prend toute la largeur disponible (au moins 640 px : sinon on le fait glisser).
  const cadre = useRef(null);
  const [LARGEUR, setLargeur] = useState(940);
  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    const mesurer = () => setLargeur(Math.max(LARGEUR_MIN, Math.floor(el.clientWidth)));
    mesurer();
    const obs = new ResizeObserver(mesurer);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const xDe = useMemo(() => fabriquerX(LARGEUR), [LARGEUR]);

  // Ordre des rangs : on parcourt l'arbre en profondeur, pour que les enfants suivent leur parent.
  const rangs = useMemo(() => {
    const ordre = [];
    const visiter = (parent) => {
      ESPECES.filter((e) => e.parent === parent).forEach((e) => {
        ordre.push(e);
        visiter(e.id);
      });
    };
    visiter(null);
    return Object.fromEntries(ordre.map((e, i) => [e.id, i]));
  }, [ESPECES]);

  // Toutes les espèces (même cachées), pour retrouver un nom.
  const parEspece = useMemo(() => Object.fromEntries(TOUTES.map((e) => [e.id, e])), []);
  const especes = useMemo(() => [...ESPECES].sort((a, b) => rangs[a.id] - rangs[b.id]), [ESPECES, rangs]);
  // Une espèce « en plus » demandée alors qu'elle est cachée : on coche le bouton.
  useEffect(() => {
    if (choisie && rangs[choisie] === undefined && parEspece[choisie]?.plus) setPlusEspeces(true);
  }, [choisie, rangs, parEspece]);
  const hauteur = HAUT_AXE + especes.length * RANG + 12;
  const y = (id) => HAUT_AXE + rangs[id] * RANG + 30;
  const actuelle = choisie ? parEspece[choisie] : null;

  // ---- Les grandes inventions ----
  const inventions = useMemo(() => toutesLesInventions(parId), [parId]);
  const invention = inventionChoisie ? inventions.find((i) => i.id === inventionChoisie) : null;
  const auteursChoisis = new Set(invention ? invention.auteurs.map((a) => a.espece) : []);
  // Un losange par invention et par auteur, sous la barre de l'espèce, à la date de l'invention.
  // Sur une même ligne, les losanges trop proches sont écartés (l'ordre reste juste) : un trait
  // relie chacun à sa vraie date sur la barre.
  const losanges = useMemo(() => {
    if (!inventionsVisibles) return [];
    const parLigne = {};
    inventions.forEach((inv) =>
      inv.auteurs.forEach((a) => {
        if (rangs[a.espece] === undefined) return; // espèce cachée (« Plus d'espèces » décoché)
        const x0 = xDe(a.ans ?? inv.ans);
        (parLigne[a.espece] ||= []).push({ inv, auteur: a, x0, x: x0 });
      })
    );
    const tous = [];
    Object.values(parLigne).forEach((liste) => {
      liste.sort((p, q) => p.x0 - q.x0);
      liste.forEach((p, k) => {
        if (k > 0) p.x = Math.max(p.x, liste[k - 1].x + LOSANGE + 2);
      });
      // Si on dépasse à droite, on repousse tout vers la gauche.
      const debord = liste[liste.length - 1].x - (LARGEUR - LOSANGE / 2);
      if (debord > 0) liste.forEach((p) => (p.x -= debord));
      tous.push(...liste);
    });
    return tous;
  }, [inventions, inventionsVisibles, xDe, LARGEUR, rangs]);
  const inventionsDeLEspece = actuelle ? inventions.filter((inv) => inv.auteurs.some((a) => a.espece === actuelle.id)) : [];

  return (
    <section className="arbre" aria-labelledby="titre-arbre" id="arbre-humain">
      <div className="arbre__tete">
        <h3 id="titre-arbre" className="arbre__titre">L’arbre des espèces humaines</h3>
        <button
          type="button"
          className="bouton-plus-especes"
          aria-pressed={plusEspeces}
          onClick={() => setPlusEspeces((v) => !v)}
        >
          <span className="bouton-plus-especes__case" aria-hidden="true">{plusEspeces ? '✓' : ''}</span>
          Plus d’espèces
          <span className="bouton-plus-especes__nombre">(+{ESPECES_PLUS.length})</span>
        </button>
        <p className="arbre__aide">
          Touchez une espèce pour la découvrir. Trait plein : parenté probable. Pointillés : parenté incertaine.
          L’échelle se resserre vers le présent.
          {plusEspeces && ' Les espèces ajoutées par « Plus d’espèces » ont un trait en tirets.'}
          {inventionsVisibles && (
            <>
              {' '}
              <span className="arbre__aide-invention">
                <span className="bouton-inventions__losange" aria-hidden="true" /> Losanges : les grandes inventions.
              </span>{' '}
              Touchez-en un pour voir qui l’a faite.
            </>
          )}
        </p>
      </div>

      <div className="arbre__defilement" ref={cadre}>
        <div className="arbre__plan" style={{ width: LARGEUR, height: hauteur }}>
          <svg className="arbre__traits" width={LARGEUR} height={hauteur} aria-hidden="true">
            {GRADUATIONS.map(([ans, txt]) => (
              <g key={ans}>
                <line x1={xDe(ans)} x2={xDe(ans)} y1={HAUT_AXE - 6} y2={hauteur} className="arbre__grille" />
                <text x={xDe(ans)} y={HAUT_AXE - 14} className="arbre__graduation">{txt}</text>
              </g>
            ))}
            <text x={xDe(0)} y={HAUT_AXE - 14} className="arbre__graduation arbre__graduation--fin">Auj.</text>

            {especes.filter((e) => e.parent).map((e) => {
              const p = parEspece[e.parent];
              const xe = xDe(e.debut);
              const xp = Math.max(xDe(p.debut), Math.min(xDe(p.fin), xe));
              const cls = e.lien === 'probable' ? 'arbre__lien' : 'arbre__lien arbre__lien--incertain';
              return (
                <g key={`l-${e.id}`}>
                  {xe > xDe(p.fin) && (
                    <line x1={xDe(p.fin)} x2={xe} y1={y(p.id)} y2={y(p.id)} className="arbre__lien arbre__lien--incertain" />
                  )}
                  <path d={`M${xp} ${y(p.id)} L${xe} ${y(p.id)} L${xe} ${y(e.id)}`} className={cls} />
                </g>
              );
            })}

            {especes.map((e) => {
              const x1 = xDe(e.debut);
              const x2 = xDe(e.fin);
              const vivante = e.fin === 0;
              return (
                <g
                  key={`b-${e.id}`}
                  className={`arbre__espece${choisie === e.id ? ' arbre__espece--choisie' : ''}${auteursChoisis.has(e.id) ? ' arbre__espece--auteur' : ''}${e.plus ? ' arbre__espece--plus' : ''}`}
                >
                  <line x1={x1} x2={vivante ? x2 + 20 : x2} y1={y(e.id)} y2={y(e.id)} className="arbre__barre" />
                  {vivante ? (
                    <path d={`M${x2 + 20} ${y(e.id) - 6} L${x2 + 30} ${y(e.id)} L${x2 + 20} ${y(e.id) + 6}`} className="arbre__fleche" />
                  ) : (
                    <>
                      <circle cx={x2} cy={y(e.id)} r="4" className="arbre__fin" />
                      <circle cx={x2} cy={y(e.id)} r="8" className="arbre__fin arbre__fin--halo" />
                    </>
                  )}
                </g>
              );
            })}

            {/* Le trait qui relie chaque losange à sa vraie date sur la barre de l'espèce. */}
            {losanges.map(({ inv, auteur, x0, x }) => (
              <path
                key={`t-${inv.id}-${auteur.espece}`}
                d={`M${x0} ${y(auteur.espece)} L${x0} ${y(auteur.espece) + 8} L${x} ${y(auteur.espece) + SOUS_BARRE - 6}`}
                className={`arbre__tige-invention${auteur.lien === 'incertain' ? ' arbre__tige-invention--incertain' : ''}${
                  invention && invention.id !== inv.id ? ' arbre__tige-invention--attenuee' : ''
                }`}
              />
            ))}
          </svg>

          <ol className="arbre__liste">
            {especes.map((e) => {
              const parent = e.parent ? parEspece[e.parent] : null;
              const x1 = xDe(e.debut);
              // Les étiquettes trop proches du bord droit passent à gauche du trait.
              const aGauche = x1 > LARGEUR - 220;
              return (
                <li key={e.id} style={{ top: y(e.id) - 30, left: aGauche ? undefined : Math.max(0, x1 - 4), right: aGauche ? LARGEUR - xDe(e.fin) - 4 : undefined }}>
                  <button
                    type="button"
                    className={`espece${choisie === e.id ? ' espece--choisie' : ''}${auteursChoisis.has(e.id) ? ' espece--auteur' : ''}`}
                    aria-pressed={choisie === e.id}
                    aria-controls="fiche-espece"
                    onClick={() => onChoisir(choisie === e.id ? null : e.id)}
                  >
                    <span className="espece__nom">{e.nom}</span>
                    <span className="sr-only">
                      {`, ${e.surnom}, de ${texteAge(e.debut)} à ${e.fin ? texteAge(e.fin) : 'aujourd’hui'}`}
                      {parent ? `, descend ${e.lien === 'probable' ? 'probablement' : 'peut-être'} de ${parent.nom}` : ''}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {losanges.length > 0 && (
            <ul className="arbre__inventions" aria-label="Grandes inventions, rangées par espèce">
              {losanges.map(({ inv, auteur, x }) => {
                const choisi = inventionChoisie === inv.id;
                const actif = choisi || choisie === auteur.espece;
                const attenue = (invention && !choisi) || (choisie && choisie !== auteur.espece);
                return (
                  <li key={`${inv.id}-${auteur.espece}`} style={{ left: x - LOSANGE / 2, top: y(auteur.espece) + SOUS_BARRE - LOSANGE / 2 }}>
                    <button
                      type="button"
                      className={`losange${actif ? ' losange--actif' : ''}${attenue ? ' losange--attenue' : ''}${
                        auteur.lien === 'incertain' ? ' losange--incertain' : ''
                      }`}
                      aria-pressed={choisi}
                      aria-controls="fiche-espece"
                      title={`${inv.titre} (${inv.dateCourte})`}
                      onClick={() => onChoisirInvention(choisi ? null : inv.id)}
                    >
                      <span className="losange__forme" aria-hidden="true" />
                      <span className="sr-only">
                        {`Invention : ${inv.titre}, ${inv.dateCourte}. Attribuée à ${parEspece[auteur.espece].nom} (${LIENS[auteur.lien]}).`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="arbre__fiche" id="fiche-espece" aria-live="polite">
        {invention ? (
          <>
            <p className="arbre__fiche-titre arbre__fiche-titre--invention">
              <span className="bouton-inventions__losange" aria-hidden="true" /> <strong>{invention.titre}</strong>
              <span className="sr-only"> (invention)</span>
            </p>
            <p className="arbre__fiche-dates arbre__fiche-dates--invention">
              {invention.date || invention.dateCourte}
              {CERTITUDES[invention.certitude] && (
                <>
                  {' · '}
                  <span aria-hidden="true">{CERTITUDES[invention.certitude].symbole} </span>
                  {CERTITUDES[invention.certitude].libelle}
                </>
              )}
            </p>
            {(invention.resume || TEXTES[invention.id]?.[0]) && (
              <p className="arbre__fiche-texte">{invention.resume || TEXTES[invention.id][0]}</p>
            )}
            <p className="arbre__fiche-parent">
              Qui l’a inventé ?{' '}
              {invention.auteurs.map((a, k) => (
                <span key={a.espece}>
                  {k > 0 && ', '}
                  <button type="button" className="arbre__lien-bouton" onClick={() => onChoisir(a.espece)}>
                    {parEspece[a.espece].nom}
                  </button>{' '}
                  ({LIENS[a.lien]})
                </span>
              ))}
            </p>
            {invention.note && <p className="arbre__fiche-parent">{invention.note}</p>}
            <p className="arbre__fiche-actions">
              <button type="button" className="arbre__bouton-frise" onClick={() => onVoirSurLaFrise(invention.id)}>
                Voir sur la frise <span aria-hidden="true">↑</span>
              </button>
              <button type="button" className="arbre__lien-bouton" onClick={() => onChoisirInvention(null)}>
                Fermer
              </button>
            </p>
          </>
        ) : actuelle ? (
          <>
            <p className="arbre__fiche-titre">
              <strong>{actuelle.nom}</strong> · {actuelle.surnom}
            </p>
            <p className="arbre__fiche-dates">
              {texteAge(actuelle.debut)} → {actuelle.fin ? texteAge(actuelle.fin) : 'aujourd’hui'} · {actuelle.lieu}
            </p>
            <p className="arbre__fiche-texte">{actuelle.texte}</p>
            {actuelle.parent && (
              <p className="arbre__fiche-parent">
                Descend {actuelle.lien === 'probable' ? 'probablement' : 'peut-être'} de{' '}
                <button type="button" className="arbre__lien-bouton" onClick={() => onChoisir(actuelle.parent)}>
                  {parEspece[actuelle.parent].nom}
                </button>
              </p>
            )}
            {METISSAGES.some((m) => m.includes(actuelle.id)) && (
              <p className="arbre__fiche-parent">
                A eu des enfants avec :{' '}
                {METISSAGES.filter((m) => m.includes(actuelle.id))
                  .map((m) => parEspece[m[0] === actuelle.id ? m[1] : m[0]].nom)
                  .join(', ')}
                {' '}(on le sait grâce à l’ADN).
              </p>
            )}
            {inventionsVisibles && (
              <p className="arbre__fiche-parent">
                {inventionsDeLEspece.length ? (
                  <>
                    Ses grandes inventions :{' '}
                    {inventionsDeLEspece.map((inv, k) => (
                      <span key={inv.id}>
                        {k > 0 && ', '}
                        <button type="button" className="arbre__lien-bouton arbre__lien-bouton--invention" onClick={() => onChoisirInvention(inv.id)}>
                          <span aria-hidden="true">◆ </span>{inv.titre}
                        </button>
                      </span>
                    ))}
                    .
                  </>
                ) : (
                  'Aucune des grandes inventions de cette liste ne lui est attribuée.'
                )}
              </p>
            )}
          </>
        ) : (
          <p className="arbre__fiche-vide">
            Aujourd’hui, Homo sapiens est seul. Pendant des millions d’années, plusieurs espèces humaines ont vécu en même temps.
          </p>
        )}
      </div>
      <p className="arbre__source">
        Source : Smithsonian, <a href="https://humanorigins.si.edu/evidence/human-fossils/species" target="_blank" rel="noreferrer">Human Origins</a>.
        Dates arrondies ; la parenté entre fossiles reste discutée.
      </p>
    </section>
  );
}
