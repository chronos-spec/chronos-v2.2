import { useEffect, useRef } from 'react';
import { signaler } from '../lib/badges.js';
import { SEO_PAGES, avecNom } from '../data/seo.js';

// Le récit : la vidéo « 13,8 milliards d'années en une minute », faite dans Blender.
// Elle ne démarre jamais seule. Sous-titres affichés par défaut (fichier .vtt),
// transcription complète sous la vidéo pour qui ne peut pas (ou ne veut pas) l'écouter.
// Fichiers dans public/video/ : recit.webm (plus léger), recit.mp4 (pour Safari), recit.fr.vtt, recit-poster.webp.

// Le texte de la voix off, phrase par phrase (le même que les sous-titres).
const TRANSCRIPTION = [
  'Il y a environ 13,8 milliards d’années, l’Univers naît et commence à s’étendre. Les premières étoiles s’allument.',
  'Les étoiles se rassemblent en galaxies. Dans la nôtre, parmi des centaines de milliards d’étoiles : le Soleil.',
  'Il y a environ 4,6 milliards d’années, le Soleil et ses planètes se forment.',
  'La jeune Terre est percutée par Théia. Les débris donnent naissance à la Lune.',
  'La pluie remplit les océans. Il y a au moins 3,5 milliards d’années, la vie apparaît.',
  'Il y a environ 540 millions d’années, la vie explose dans les mers. Puis elle sort des eaux.',
  'Les dinosaures règnent… jusqu’à l’astéroïde, il y a 66 millions d’années.',
  'Les petits mammifères survivent, puis se diversifient.',
  'En Afrique, nos ancêtres se dressent. Ils maîtrisent le feu et peignent les grottes.',
  'Il y a environ 11 000 ans, l’agriculture naît. Puis viennent les villes et l’écriture.',
  'Aujourd’hui, plus de huit milliards d’humains partagent cette planète.',
  'Le 16 juillet 1969, la fusée Saturn V s’élance vers la Lune.',
  'Quatre jours plus tard, des humains marchent sur la Lune. Leurs traces y sont toujours.',
  'L’histoire continue.',
];

// Le moment de la vidéo où commence chaque phrase (en secondes, d'après recit.fr.vtt).
const DEBUTS = [0.3, 6.6, 12.5, 17.4, 22.8, 29.0, 35.0, 40.1, 44.8, 50.1, 55.9, 60.6, 65.4, 70.5, 72.5];

// Le récit « en défilant » : la vidéo est le fond de l'écran, et c'est le défilement qui la fait
// avancer (ou reculer). Chaque phrase passe par-dessus, au bon moment.
// Vidéo dédiée, légère et sans son (recit-defil.mp4 : une image-clé toutes les 4 images, pour que
// l'avance au doigt soit fluide). Si l'appareil demande moins d'animations : image fixe et texte.
export function RecitDefilant() {
  const bloc = useRef(null);
  const video = useRef(null);
  useEffect(() => {
    const el = bloc.current; const v = video.current;
    if (!el || !v) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let image = 0; let vise = 0; let affiche = 0;
    const calculer = () => {
      const r = el.getBoundingClientRect();
      const parPhrase = window.innerHeight;
      const f = Math.max(0, Math.min(TRANSCRIPTION.length, (-r.top + window.innerHeight * 0.5) / parPhrase));
      const i = Math.min(TRANSCRIPTION.length - 1, Math.floor(f));
      vise = DEBUTS[i] + (DEBUTS[i + 1] - DEBUTS[i]) * (f - i);
    };
    const tour = () => {
      // On rejoint le temps visé en douceur (sans saccade), et on ne déplace la vidéo que si besoin.
      affiche += (vise - affiche) * 0.25;
      if (Math.abs(v.currentTime - affiche) > 0.04 && !v.seeking) v.currentTime = affiche;
      image = requestAnimationFrame(tour);
    };
    const surDefil = () => calculer();
    calculer();
    window.addEventListener('scroll', surDefil, { passive: true });
    image = requestAnimationFrame(tour);
    return () => { window.removeEventListener('scroll', surDefil); cancelAnimationFrame(image); };
  }, []);

  return (
    <section ref={bloc} className="recit-defil" aria-label="Le récit, à faire défiler">
      <div className="recit-defil__fond" aria-hidden="true">
        <video ref={video} className="recit-defil__video" muted playsInline preload="auto" poster="/video/recit-poster.webp">
          <source src="/video/recit-defil.mp4" type="video/mp4" />
        </video>
      </div>
      <ol className="recit-defil__phrases">
        {TRANSCRIPTION.map((phrase, i) => (
          <li key={phrase} className="recit-defil__phrase">
            <p><span className="recit-defil__num" aria-hidden="true">{i + 1}</span>{phrase}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Recit() {
  const titre = useRef(null);

  useEffect(() => {
    document.title = avecNom(SEO_PAGES.recit.titre);
    window.scrollTo(0, 0);
    titre.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article className="recit-video">
      <header className="recit-video__tete">
        <p className="recit-video__sur-titre">Le récit</p>
        <h1 ref={titre} tabIndex={-1}>13,8 milliards d’années en une minute</h1>
        <p className="recit-video__chapo">
          Du Big Bang à nos jours, en un peu plus d’une minute. Avec le son, ou avec les sous-titres.
        </p>
        <p className="recit-video__chapo">Faites défiler : c’est vous qui faites avancer le temps. La vidéo avec le son est juste après.</p>
      </header>

      <RecitDefilant />

      <h2 className="recit-video__titre-lecteur">Regarder la vidéo avec le son</h2>
      <div className="recit-video__cadre">
        {/* preload="metadata" : seule la durée est chargée tant qu'on n'appuie pas sur lecture. */}
        <video
          className="recit-video__lecteur"
          controls
          playsInline
          preload="metadata"
          poster="/video/recit-poster.webp"
          aria-describedby="recit-transcription"
          onEnded={() => signaler('recit')}
        >
          <source src="/video/recit.webm" type="video/webm" />
          <source src="/video/recit.mp4" type="video/mp4" />
          <track kind="subtitles" src="/video/recit.fr.vtt" srcLang="fr" label="Français" default />
          <p>
            Votre navigateur ne peut pas lire cette vidéo.{' '}
            <a href="/video/recit.mp4" download>Télécharger la vidéo (MP4, 19 Mo)</a>
          </p>
        </video>
      </div>

      <div className="recit-video__actions">
        <a className="bouton-principal" href="/#univers">Explorer la frise</a>
        <a className="verre bouton-secondaire recit-video__lien" href="/ensemble">Voir la vue d’ensemble</a>
      </div>

      <details className="recit-video__transcription" id="recit-transcription">
        <summary>Lire la transcription</summary>
        {TRANSCRIPTION.map((phrase) => <p key={phrase}>{phrase}</p>)}
      </details>

      <section className="recit-video__notes" aria-labelledby="recit-notes">
        <h2 id="recit-notes">Bon à savoir</h2>
        <ul>
          <li>
            Les images sont des reconstitutions en 3D, pas des films réels. Le temps y est très accéléré : la vraie fusée
            a mis environ 12 secondes à dépasser sa tour de lancement, contre à peine 2 dans la vidéo.
          </li>
          <li>
            Les dates précédées de « environ » sont arrondies. L’âge des plus anciennes traces de vie est encore
            discuté : au moins 3,5 milliards d’années, peut-être davantage.
          </li>
          <li>
            Sur la Lune, la Terre est placée là où les astronautes d’Apollo 11 la voyaient : haute dans le ciel.
            Le module visible est l’étage resté sur place après leur départ.
          </li>
        </ul>
        <h2>Crédits</h2>
        <p>
          Vidéo réalisée avec Blender. Cartes de la Terre et de la Lune : NASA (Blue Marble, Black Marble, CGI Moon
          Kit / LRO). Modèles 3D (Sketchfab, licence{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>, modifiés : couleurs,
          orientation, animation) : Anomalocaris par armageddom, Tiktaalik par RickStikkelorum, Alamosaurus par
          budiastuti1271, musaraigne par Robert_the_whale, Tyrannosaure animé par LasquetiSpice. Voix : ElevenLabs.
        </p>
      </section>
    </article>
  );
}
