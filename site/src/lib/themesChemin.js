// Les « matières » du chemin du temps : une par période.
// Univers : lumière dans la nuit · Terre : aquarelle rouge sombre · Vie : aquarelle verte ·
// Humains : aquarelle ocre · Antiquité (début) : carte ancienne · Antiquité (fin) : mosaïque ·
// Moyen Âge : vitrail · Temps modernes : carte ancienne · XIXᵉ, XXᵉ siècles et aujourd'hui : craie.
//
// Chaque thème sait :
//   fond(ctx, W, H)          dessiner le décor de l'écran (mis en cache : il ne bouge pas) ;
//   chemin(ctx, a1, b1, a2, b2, loin, m)  dessiner une bande du chemin (a = bord gauche, b = bord droit) ;
//   point, bord, texte, pastille, police : l'apparence des étapes et de leurs noms.

// Un hasard « fixe » : le décor est le même à chaque visite.
const hasard = (graine) => { let s = graine; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const quad = (c, a1, b1, a2, b2) => { c.beginPath(); c.moveTo(a1.x, a1.y); c.lineTo(b1.x, b1.y); c.lineTo(b2.x, b2.y); c.lineTo(a2.x, a2.y); c.closePath(); };

// ---------- Lumière dans la nuit ----------
const lumiere = {
  fond(c, W, H) {
    const r = hasard(7);
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05061A'); g.addColorStop(1, '#14103A'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(220,220,255,${r() * 0.8})`; c.beginPath(); c.arc(r() * W, r() * H, r() * 1.5, 0, 7); c.fill(); }
    g = c.createRadialGradient(W * 0.5, H * 0.3, 0, W * 0.5, H * 0.3, W * 0.55); g.addColorStop(0, 'rgba(160,130,255,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { const x = r() * W; const y = r() * H; const rr = 4 + r() * 8; g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(200,180,255,.8)'); g.addColorStop(1, 'rgba(200,180,255,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  },
  chemin(c, a1, b1, a2, b2, loin) {
    quad(c, a1, b1, a2, b2); c.fillStyle = `rgba(190,170,255,${0.07 * (1 - loin)})`; c.fill();
    const m1 = { x: (a1.x + b1.x) / 2, y: a1.y }; const m2 = { x: (a2.x + b2.x) / 2, y: a2.y };
    c.save(); c.shadowColor = '#B9A6FF'; c.shadowBlur = 14; c.strokeStyle = `rgba(225,215,255,${0.95 - 0.6 * loin})`;
    c.lineWidth = Math.max(1, a1.s * 18); c.lineCap = 'round'; c.beginPath(); c.moveTo(m1.x, m1.y); c.lineTo(m2.x, m2.y); c.stroke(); c.restore();
  },
  point: '#CBB8FF', bord: '#FFFFFF', texte: '#F4F0FF', pastille: 'rgba(10,8,30,.55)', police: 'Inter, sans-serif', lueur: true,
};

// ---------- Aquarelle (une palette par période) ----------
function aquarelle({ papier, taches, chemin, point, texte, pastille, graine }) {
  return {
    fond(c, W, H) {
      const r = hasard(graine);
      c.fillStyle = papier; c.fillRect(0, 0, W, H);
      for (let k = 0; k < 14; k++) {
        const x = r() * W; const y = r() * H; const R = W * (0.12 + r() * 0.22); const coul = taches[k % taches.length];
        for (let i = 0; i < 6; i++) {
          c.globalAlpha = 0.11; c.fillStyle = coul; c.beginPath();
          for (let q = 0; q < 6.3; q += 0.3) { const rr = R * (0.75 + 0.25 * Math.sin(q * 3 + i * 1.7 + k) + 0.08 * Math.sin(q * 11 + i)); c.lineTo(x + Math.cos(q) * rr + i * 4, y + Math.sin(q) * rr * 0.7); }
          c.fill();
        }
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(60,40,20,${r() * 0.06})`; c.fillRect(r() * W, r() * H, 1.5, 1.5); }
    },
    chemin(c, a1, b1, a2, b2, loin, m) {
      quad(c, a1, b1, a2, b2); c.fillStyle = chemin.replace('A', String(0.55 - 0.35 * loin)); c.fill();
      if (m % 3 === 0) { quad(c, a1, b1, a2, b2); c.fillStyle = chemin.replace('A', String(0.12)); c.fill(); }
    },
    point, bord: papier, texte, pastille, police: 'Fraunces, Georgia, serif',
  };
}

// ---------- Carte ancienne ----------
const carte = {
  fond(c, W, H) {
    const r = hasard(11);
    let g = c.createRadialGradient(W / 2, H / 2, W * 0.1, W / 2, H / 2, W * 0.75); g.addColorStop(0, '#F3E4C2'); g.addColorStop(1, '#CDAE72'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(90,60,30,.35)'; c.lineWidth = 1.2;
    for (let k = 0; k < 18; k++) {
      const X = r() * W; const Y = H * 0.2 + r() * H * 0.8; const s = 18 + r() * 30;
      c.beginPath(); c.moveTo(X - s, Y); c.lineTo(X, Y - s); c.lineTo(X + s, Y); c.stroke();
      for (let j = 1; j < 6; j++) { c.beginPath(); c.moveTo(X + (j * s) / 6, Y - s + (j * s) / 6); c.lineTo(X + (j * s) / 6 - 4, Y); c.stroke(); }
    }
    for (let k = 0; k < 6; k++) { c.beginPath(); const y = r() * H; c.moveTo(0, y); for (let x = 0; x < W; x += 30) c.lineTo(x, y + Math.sin(x / 80 + k) * 8); c.stroke(); }
    const rx = W * 0.9; const ry = H * 0.2; c.strokeStyle = 'rgba(90,60,30,.6)'; c.beginPath(); c.arc(rx, ry, 34, 0, 7); c.stroke();
    c.fillStyle = 'rgba(122,60,30,.7)'; c.beginPath(); c.moveTo(rx, ry - 50); c.lineTo(rx + 8, ry); c.lineTo(rx, ry + 50); c.lineTo(rx - 8, ry); c.fill();
    c.strokeStyle = 'rgba(90,60,30,.45)'; c.lineWidth = 8; c.strokeRect(12, 12, W - 24, H - 24); c.lineWidth = 1.5; c.strokeRect(26, 26, W - 52, H - 52);
  },
  chemin(c, a1, b1, a2, b2, loin, m) {
    quad(c, a1, b1, a2, b2); c.fillStyle = `rgba(230,205,150,${0.5 - 0.3 * loin})`; c.fill();
    if (m % 2 === 0) { c.strokeStyle = `rgba(122,40,20,${0.85 - 0.5 * loin})`; c.lineWidth = Math.max(1, a1.s * 10); c.beginPath(); c.moveTo((a1.x + b1.x) / 2, a1.y); c.lineTo((a2.x + b2.x) / 2, a2.y); c.stroke(); }
  },
  point: '#7A2814', bord: '#F3E4C2', texte: '#4A2A14', pastille: 'rgba(243,228,194,.85)', police: 'Fraunces, Georgia, serif',
};

// ---------- Mosaïque romaine ----------
const mosaique = {
  fond(c, W, H) {
    const r = hasard(23); const t = 14;
    const couleurs = ['#D9C4A0', '#E6D5B5', '#CDB38A', '#E9DDC5'];
    for (let y = 0; y < H; y += t) for (let x = 0; x < W; x += t) { c.fillStyle = couleurs[Math.floor(r() * couleurs.length)]; c.fillRect(x + 1, y + 1, t - 2, t - 2); }
    // une frise de vagues et de carrés, comme au bord des sols romains
    const bord = (y) => { for (let x = 0; x < W; x += t) { c.fillStyle = (Math.floor(x / t) % 4 < 2) ? '#8E3B26' : '#2E3B4E'; c.fillRect(x + 1, y + 1, t - 2, t - 2); } };
    bord(t * 2); bord(H - t * 3);
    for (let k = 0; k < 9; k++) { const cx = r() * W; const cy = H * 0.25 + r() * H * 0.6; const R = 30 + r() * 40; const coul = ['#8E3B26', '#2E5E4E', '#C9902E'][k % 3];
      for (let y = -R; y < R; y += t) for (let x = -R; x < R; x += t) if (x * x + y * y < R * R) { c.fillStyle = coul; c.globalAlpha = 0.5 + r() * 0.3; c.fillRect(Math.round((cx + x) / t) * t + 1, Math.round((cy + y) / t) * t + 1, t - 2, t - 2); } }
    c.globalAlpha = 1;
  },
  chemin(c, a1, b1, a2, b2, loin, m) {
    quad(c, a1, b1, a2, b2); c.fillStyle = m % 2 ? `rgba(120,110,100,${0.75 - 0.4 * loin})` : `rgba(150,140,128,${0.75 - 0.4 * loin})`; c.fill();
    c.strokeStyle = `rgba(60,50,40,${0.5 - 0.3 * loin})`; c.lineWidth = 1; c.stroke();
  },
  point: '#8E3B26', bord: '#F4ECDD', texte: '#2B1E14', pastille: 'rgba(244,236,221,.92)', police: 'Fraunces, Georgia, serif',
};

// ---------- Vitrail ----------
const vitrail = {
  fond(c, W, H) {
    const r = hasard(31); const couleurs = ['#1E3A8A', '#9B1C1C', '#B7791F', '#166534', '#5B21B6', '#1D4ED8', '#BE123C'];
    const pas = 70; const pts = [];
    for (let y = -pas; y <= H + pas; y += pas) { const ligne = []; for (let x = -pas; x <= W + pas; x += pas) ligne.push({ x: x + (r() - 0.5) * pas * 0.7, y: y + (r() - 0.5) * pas * 0.7 }); pts.push(ligne); }
    for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < pts[j].length - 1; i++) {
      const p = pts[j][i]; const q = pts[j][i + 1]; const s = pts[j + 1][i]; const u = pts[j + 1][i + 1];
      [[p, q, u], [p, u, s]].forEach((tri) => {
        c.beginPath(); c.moveTo(tri[0].x, tri[0].y); tri.slice(1).forEach((v) => c.lineTo(v.x, v.y)); c.closePath();
        c.fillStyle = couleurs[Math.floor(r() * couleurs.length)]; c.globalAlpha = 0.35 + r() * 0.25; c.fill(); c.globalAlpha = 1; // verre plus doux : la frise reste lisible
        c.strokeStyle = '#111'; c.lineWidth = 4; c.stroke();
      });
    }
    const g = c.createRadialGradient(W / 2, H * 0.25, 0, W / 2, H * 0.25, W * 0.6); g.addColorStop(0, 'rgba(255,240,200,.25)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  },
  chemin(c, a1, b1, a2, b2, loin, m) {
    quad(c, a1, b1, a2, b2); c.fillStyle = m % 2 ? `rgba(226,170,60,${0.85 - 0.4 * loin})` : `rgba(245,200,90,${0.85 - 0.4 * loin})`; c.fill();
    c.strokeStyle = `rgba(17,17,17,${0.9 - 0.4 * loin})`; c.lineWidth = Math.max(1, a1.s * 8); c.stroke();
  },
  point: '#F5C85A', bord: '#111111', texte: '#FFFFFF', pastille: 'rgba(17,17,17,.75)', police: 'Fraunces, Georgia, serif',
};

// ---------- Craie sur tableau noir ----------
const craie = {
  fond(c, W, H) {
    const r = hasard(41);
    c.fillStyle = '#2C3A34'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const x = r() * W; const y = r() * H; const R = 60 + r() * 140; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.lineCap = 'round';
    // petits croquis à la craie : engrenage, ampoule, avion, formule
    const engrenage = (x, y, R) => { c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a) * (R + 8), y + Math.sin(a) * (R + 8)); c.stroke(); } };
    engrenage(W * 0.12, H * 0.3, 26); engrenage(W * 0.86, H * 0.62, 22);
    c.font = '28px "JetBrains Mono", monospace'; c.fillStyle = 'rgba(255,255,255,.3)'; c.fillText('E = mc²', W * 0.78, H * 0.28); c.fillText('1789', W * 0.08, H * 0.75); c.fillText('1945', W * 0.84, H * 0.86);
    c.beginPath(); c.moveTo(W * 0.2, H * 0.5); c.lineTo(W * 0.28, H * 0.46); c.moveTo(W * 0.24, H * 0.42); c.lineTo(W * 0.24, H * 0.54); c.stroke();
    c.strokeStyle = 'rgba(160,82,45,.8)'; c.lineWidth = 18; c.strokeRect(0, 0, W, H);
  },
  chemin(c, a1, b1, a2, b2, loin, m) {
    c.strokeStyle = `rgba(250,250,240,${0.85 - 0.5 * loin})`; c.lineWidth = Math.max(1, a1.s * 6); c.lineCap = 'round';
    c.beginPath(); c.moveTo(a1.x, a1.y); c.lineTo(a2.x, a2.y); c.moveTo(b1.x, b1.y); c.lineTo(b2.x, b2.y); c.stroke();
    if (m % 3 === 0) { c.beginPath(); c.moveTo(a1.x, a1.y); c.lineTo(b1.x, b1.y); c.lineWidth = Math.max(0.5, a1.s * 3); c.stroke(); }
  },
  point: '#F6E27A', bord: '#2C3A34', texte: '#FAFAF0', pastille: 'rgba(44,58,52,.8)', police: 'Inter, sans-serif',
};

export const THEMES = {
  lumiere,
  terre: aquarelle({ papier: '#4A1410', taches: ['#8E2A1E', '#B8442C', '#6B1610', '#D9703C'], chemin: 'rgba(240,190,150,A)', point: '#FFB089', texte: '#FFF2EA', pastille: 'rgba(40,10,8,.6)', graine: 3 }),
  vie: aquarelle({ papier: '#EEF4E4', taches: ['#7FB77E', '#A7C957', '#3E8E5E', '#CDE6B8', '#9FD3C7'], chemin: 'rgba(176,128,80,A)', point: '#2F6B2A', texte: '#1E3A1A', pastille: 'rgba(238,244,228,.85)', graine: 5 }),
  humains: aquarelle({ papier: '#F5E8CC', taches: ['#D9A441', '#C47A2C', '#E8C77A', '#A86A2E'], chemin: 'rgba(150,100,50,A)', point: '#7A5000', texte: '#3A2A0E', pastille: 'rgba(245,232,204,.85)', graine: 9 }),
  carte,
  mosaique,
  vitrail,
  craie,
};

// Quel thème pour quelle étape (étage + période + date).
export function themeDe(etageId, carte_) {
  if (etageId === 'univers') return 'lumiere';
  if (etageId === 'terre') return 'terre';
  if (etageId === 'vie') return 'vie';
  if (etageId === 'humains') return 'humains';
  if (etageId === 'aujourdhui') return 'craie';
  // Histoire, découpée par périodes
  if (carte_.categorie === 'antiquite') return carte_.ans > 2600 ? 'carte' : 'mosaique'; // vers 600 av. J.-C.
  if (carte_.categorie === 'moyen-age') return 'vitrail';
  if (carte_.categorie === 'modernes') return 'carte';
  return 'craie'; // XIXᵉ et XXᵉ siècles
}
