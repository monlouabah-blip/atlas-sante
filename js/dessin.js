// Dessin des cartes à télécharger : une seule fonction, utilisée pour l'image, le PDF et le rapport
function texte(x, s, px, py, taille = 24, o = {}) {
  x.font = `${o.it ? 'italic ' : ''}${o.g ? 700 : 400} ${taille}px SS, Arial`; x.fillStyle = o.c || '#1a1a2e'; x.textAlign = o.a || 'left'; x.fillText(s, px, py);
}
function para(x, s, px, py, large, taille = 24, o = {}) {
  x.font = `${o.g ? 700 : 400} ${taille}px SS, Arial`;
  let l = '';
  const lignes = [];
  for (const m of s.split(' ')) { const t = l ? l + ' ' + m : m; if (l && x.measureText(t).width > large) { lignes.push(l); l = m; } else l = t; }
  lignes.push(l);
  lignes.forEach(t => { texte(x, t, px, py, taille, o); py += taille * 1.35; });
  return py;
}
const PAYS_ENTIER = [-9.4, -1.5, 3.9, 11.35];
function vueDistrict(i) {
  const p = anneaux(DATA.geo.districts[i]).flat(), lon = p.map(c => c[0]), lat = p.map(c => c[1]);
  const O = Math.min(...lon), E_ = Math.max(...lon), S = Math.min(...lat), N = Math.max(...lat), m = Math.max(E_ - O, N - S, .12) * .45;
  return [O - m, E_ + m, S - m, N + m];
}
// cad = {x,y,l,h} ; renvoie ce qu'il faut pour placer l'échelle
function dessinerCarte(x, cad, o) {
  const { theme, an, sel = null } = o, zoom = sel !== null && o.zoom !== false, T = THEMES[theme];
  let [O, Es, S, N] = zoom ? vueDistrict(sel) : PAYS_ENTIER;
  const cos = Math.cos((S + N) / 2 * Math.PI / 180), k = Math.min(cad.l / ((Es - O) * cos), cad.h / (N - S)), cx = (O + Es) / 2, cy = (S + N) / 2;
  O = cx - cad.l / (2 * k * cos); Es = cx + cad.l / (2 * k * cos); S = cy - cad.h / (2 * k); N = cy + cad.h / (2 * k);
  const px = lon => cad.x + (lon - O) * k * cos, py = lat => cad.y + (N - lat) * k;
  let c = x;
  const chemin = g => { c.beginPath(); anneaux(g).forEach(r => { r.forEach(([a, b], n) => n ? c.lineTo(px(a), py(b)) : c.moveTo(px(a), py(b))); c.closePath(); }); };
  const dessine = (g, fond, trait, ep) => { chemin(g); if (fond) { c.fillStyle = fond; c.fill('evenodd'); } if (ep) { c.strokeStyle = trait; c.lineWidth = ep; c.stroke(); } };
  const rond = (i, max) => { const v = val(i, theme, an); c.beginPath(); c.arc(px(D[i].c[1]), py(D[i].c[0]), rayon(v, max), 0, 7); c.fillStyle = ROND + 'b0'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); };
  const maxRond = Math.min(cad.l, cad.h) * (zoom ? .07 : .045);
  x.save(); x.beginPath(); x.rect(cad.x, cad.y, cad.l, cad.h); x.clip();
  // district choisi : tout le reste est dessiné en petit puis agrandi (flou léger, marche aussi sur iPhone)
  let petite = null; const F = 3;
  if (sel !== null) {
    petite = document.createElement('canvas'); petite.width = Math.ceil(cad.l / F); petite.height = Math.ceil(cad.h / F);
    c = petite.getContext('2d'); c.scale(1 / F, 1 / F); c.translate(-cad.x, -cad.y);
  }
  c.fillStyle = '#e4eff6'; c.fillRect(cad.x, cad.y, cad.l, cad.h);
  Object.values(DATA.geo.voisins).forEach(g => dessine(g, '#f1f1f1', '#c4c4cc', 1.5));
  D.forEach((d, i) => dessine(DATA.geo.districts[i], couleur(val(i, theme, an), theme), '#94949f', .8));
  DATA.geo.regions.forEach(g => dessine(g, null, '#62626e', 1.6));
  dessine(DATA.geo.pays, null, '#33333d', 3);
  if (T.rond) D.forEach((d, i) => { if (i !== sel) rond(i, maxRond); });
  if (petite) {
    c = x; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(petite, cad.x, cad.y, petite.width * F, petite.height * F);
    x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(cad.x, cad.y, cad.l, cad.h);
    dessine(DATA.geo.districts[sel], couleur(val(sel, theme, an), theme), '#1a1a2e', 6);
    if (T.rond) rond(sel, maxRond);
  }
  // noms : pays voisins, océan, district choisi
  const nom = (s, a, b, t, opt = {}) => {
    x.font = `${opt.it ? 'italic ' : ''}${opt.g ? 700 : 400} ${t}px SS, Arial`;
    const l = x.measureText(s).width / 2, xx = Math.min(Math.max(px(b), cad.x + l + 8), cad.x + cad.l - l - 8), yy = Math.min(Math.max(py(a), cad.y + t + 4), cad.y + cad.h - 8);
    x.lineWidth = 4; x.strokeStyle = '#ffffffdd'; x.textAlign = 'center'; x.strokeText(s, xx, yy); texte(x, s, xx, yy, t, { ...opt, a: 'center' });
  };
  // un nom de pays ou d'océan n'est écrit que si ce pays est visible dans le cadre
  const vus = {};
  for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) {
    const p = [S + (N - S) * a / 40, O + (Es - O) * b / 40];
    if (dans(p, DATA.geo.pays)) continue;
    const n = Object.keys(DATA.geo.voisins).find(n => dans(p, DATA.geo.voisins[n]));
    (vus[n || 'mer'] ||= []).push(p);
  }
  if (!zoom) {
    PAYS_NOMS.forEach(([n, a, o_]) => nom(n, a, o_, o.petit ? 17 : 22, { c: '#55555f' }));
    nom('OCÉAN ATLANTIQUE', 4.45, -6.3, o.petit ? 19 : 26, { it: 1, c: '#2b6a94' });
  } else {
    const centre = l => l.reduce((s, p) => [s[0] + p[0] / l.length, s[1] + p[1] / l.length], [0, 0]);
    for (const [cle, l] of Object.entries(vus)) {
      if (l.length < 25) continue;
      const [a, b] = l[Math.floor(l.length / 2)];
      if (cle === 'mer') nom('OCÉAN ATLANTIQUE', a, b, 24, { it: 1, c: '#2b6a94' });
      else { const n = PAYS_NOMS.find(p => sansAccent(cle).includes(sansAccent(p[0]).split(' ')[0])); if (n) nom(n[0], a, b, 22, { c: '#55555f' }); }
    }
  }
  if (sel !== null) nom(D[sel].n, D[sel].c[0], D[sel].c[1], o.petit ? 22 : 30, { g: 1 });
  x.restore();
  x.lineWidth = 1.5; x.strokeStyle = '#1a1a2e'; x.strokeRect(cad.x, cad.y, cad.l, cad.h);
  // médaillon de situation : ni coordonnées, ni nord, ni échelle (une seule échelle par page)
  if (o.petit) return { maxRond, zoom };
  // coordonnées jusqu'aux bords du cadre
  const pas = [.05, .1, .2, .5, 1, 2].find(p => (Es - O) / p <= 6) || 2, dec = pas < .1 ? 2 : pas < 1 ? 1 : 0;
  const dms = (v, a, b) => `${fr(Math.abs(v), dec)}° ${v < 0 ? b : a}`, t = o.petit ? 15 : 18;
  for (let lon = Math.ceil(O / pas) * pas; lon <= Es; lon += pas) for (const [y0, s, ty] of [[cad.y, -8, -13], [cad.y + cad.h, 8, t + 11]]) { x.beginPath(); x.moveTo(px(lon), y0); x.lineTo(px(lon), y0 + s); x.stroke(); texte(x, dms(lon, 'E', 'O'), px(lon), y0 + ty, t, { a: 'center' }); }
  for (let lat = Math.ceil(S / pas) * pas; lat <= N; lat += pas) for (const [x0, s, a] of [[cad.x, -8, 'right'], [cad.x + cad.l, 8, 'left']]) { x.beginPath(); x.moveTo(x0, py(lat)); x.lineTo(x0 + s, py(lat)); x.stroke(); texte(x, dms(lat, 'N', 'S'), x0 + s * 1.6, py(lat) + 6, t, { a }); }
  // nord en haut à droite, une seule échelle en bas, dans le cadre
  const nx = cad.x + cad.l - 55, ny = cad.y + 110;
  x.fillStyle = '#ffffffd0'; x.fillRect(nx - 26, ny - 10, 52, 100);
  x.fillStyle = '#1a1a2e'; x.beginPath(); x.moveTo(nx, ny); x.lineTo(nx - 16, ny + 46); x.lineTo(nx, ny + 34); x.lineTo(nx + 16, ny + 46); x.fill(); texte(x, 'N', nx, ny + 80, 30, { g: 1, a: 'center' });
  const kmPx = k / 111.32, cible = cad.l * .22 / kmPx, L = [500, 200, 100, 50, 20, 10, 5, 2, 1].find(v => v <= cible) || 1, ex = cad.x + 30, ey = cad.y + cad.h - 35;
  x.fillStyle = '#ffffffd0'; x.fillRect(ex - 18, ey - 42, L * kmPx + 85, 68);
  for (let n = 0; n < 4; n++) { x.fillStyle = n % 2 ? '#fff' : '#1a1a2e'; x.fillRect(ex + n * L * kmPx / 4, ey, L * kmPx / 4, 10); x.lineWidth = 1.2; x.strokeRect(ex + n * L * kmPx / 4, ey, L * kmPx / 4, 10); }
  [0, L / 2, L].forEach(v => texte(x, v === L ? `${L} km` : fr(v, v % 1 ? 1 : 0), ex + v * kmPx, ey - 9, 18, { a: 'center' }));
  return { maxRond, zoom };
}
// légende : points, puis lignes, puis polygones
function dessinerLegende(x, lx, ly, o, maxRond) {
  const T = THEMES[o.theme];
  texte(x, `Légende (${T.unite})`, lx, ly, 28, { g: 1 }); ly += 45;
  const grand = T.rond ? rayon(T.tailles[T.tailles.length - 1], maxRond) : 0;
  if (T.rond) for (const v of T.tailles) { const r = rayon(v, maxRond), h = Math.max(r, 14); x.beginPath(); x.arc(lx + Math.max(grand, 26), ly + h - 10, r, 0, 7); x.fillStyle = ROND + 'b0'; x.fill(); texte(x, `${fr(v)} cas`, lx + 2 * Math.max(grand, 26) + 20, ly + h - 3, 22); ly += 2 * h + 10; }
  const ligne = (ep, col, nom) => { x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + 52, ly); x.lineWidth = ep; x.strokeStyle = col; x.stroke(); texte(x, nom, lx + 72, ly + 7, 22); ly += 36; };
  const poly = (f, nom, bord = '#8d8d99', ep = 1) => { x.fillStyle = f; x.fillRect(lx, ly - 13, 52, 26); x.lineWidth = ep; x.strokeStyle = bord; x.strokeRect(lx, ly - 13, 52, 26); texte(x, nom, lx + 72, ly + 7, 22); ly += 36; };
  ligne(3, '#33333d', "Limite d'État"); ligne(2, '#62626e', 'Région sanitaire'); ligne(1, '#94949f', 'District sanitaire');
  if (o.sel !== null && o.sel !== undefined) poly('#fff', 'District choisi', '#1a1a2e', 4);
  if (T.rond) poly(FOND, 'Territoire national'); else T.c.forEach((c, i) => poly(c, libelles(o.theme)[i]));
  poly('#f1f1f1', 'Pays voisins', '#c4c4cc'); poly('#e4eff6', 'Océan', '#cddbe6');
  return ly;
}
function barres(x, lx, ly, o) {
  const t = o.theme, ordre = trie(t, o.an).slice(0, 10), max = val(ordre[0], t, o.an) || 1;
  texte(x, 'Les 10 districts les plus élevés', lx, ly, 24, { g: 1 }); ly += 18;
  for (const i of ordre) {
    const v = val(i, t, o.an), w = Math.max(v, 0) / max * 260;
    texte(x, D[i].n, lx + 225, ly + 18, 19, { a: 'right' });
    x.fillStyle = THEMES[t].rond ? ROND : couleur(v, t); x.fillRect(lx + 237, ly + 3, w, 19);
    texte(x, ecrire(v, t), lx + 245 + w, ly + 19, 19); ly += 30;
  }
  return ly;
}
const SOURCES = {
  inc: a => `RASS ${a}, ministère de la Santé (cas confirmés et population)`, cas: a => `RASS ${a}, ministère de la Santé`,
  sp: a => `RASS ${a}, ministère de la Santé (consultations prénatales)`, evo: () => 'RASS 2020 et RASS 2024, ministère de la Santé',
};
async function preparer() {
  const logo = new Image(); logo.src = X.logo;
  await Promise.all([logo.decode(), document.fonts.load('700 40px SS'), document.fonts.load('400 20px SS'), document.fonts.load('italic 20px SS')]);
  return logo;
}
// page A4 paysage
async function miseEnPage(o) {
  const logo = await preparer(), W = 2339, H = 1654, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = W; c.height = H;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.lineWidth = 2; x.strokeStyle = '#1a1a2e'; x.strokeRect(28, 28, W - 56, H - 56);
  const titre = THEMES[o.theme].titre('20' + o.an);
  let tt = 46; x.font = `700 ${tt}px SS`; while (x.measureText(titre).width > W - 140) x.font = `700 ${--tt}px SS`;
  texte(x, titre, W / 2, 106, tt, { g: 1, a: 'center' });
  if (o.sel !== null) texte(x, `District sanitaire ${deNom(D[o.sel].n)}, région ${D[o.sel].r}`, W / 2, 150, 28, { a: 'center' });
  const cad = { x: 110, y: 205, l: 1450, h: 1300 };
  const { maxRond } = dessinerCarte(x, cad, o);
  const ly = dessinerLegende(x, 1660, 230, o, maxRond);
  barres(x, 1660, Math.max(ly + 40, 1010), o);
  x.drawImage(logo, W - 60 - 250, H - 60 - 67, 250, 67);
  texte(x, `Sources : ${SOURCES[o.theme]('20' + o.an)} ; limites sanitaires 2023, ONUSIDA (CC BY 3.0 IGO) ; pays voisins, Natural Earth.`, cad.x, H - 86, 19);
  texte(x, 'WGS 84. Réalisation : BAH Oulai Hénoc Monloua, géomaticien junior, GéoTik, janvier 2027.', cad.x, H - 56, 19);
  return c;
}
