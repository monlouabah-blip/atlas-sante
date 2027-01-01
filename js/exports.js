// Téléchargements : carte (PDF, image), rapport d'un district, données (CSV, Excel, shapefile, GeoJSON)
let service = null;
if (window.claude) window.claude.use('downloads').then(s => { service = s; });
async function sauver(nom, blob) {
  try {
    if (service) await service.save({ filename: nom, data: blob });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    dire(`Fichier prêt : ${nom}`);
  } catch (e) { dire(e.code === 'declined' ? 'Téléchargement annulé' : 'Le téléchargement a échoué ici'); }
}
const slug = s => sansAccent(s).replace(/[^a-z0-9]+/g, '-');
const pdfA4 = sens => new jspdf.jsPDF({ orientation: sens, unit: 'mm', format: 'a4' });
async function carteFichier(type) {
  const nom = `geotik_paludisme_${E.theme}${THEMES[E.theme].annuel ? '_' + E.an : ''}${E.sel === null ? '' : '_' + slug(D[E.sel].n)}`;
  const c = await miseEnPage({ theme: E.theme, an: E.an, sel: E.sel });
  if (type === 'png') return new Promise(ok => c.toBlob(b => ok(sauver(nom + '.png', b))));
  const p = pdfA4('landscape'); p.addImage(c.toDataURL('image/jpeg', .93), 'JPEG', 0, 0, 297, 210); return sauver(nom + '.pdf', p.output('blob'));
}
// Rapport d'un district : 4 pages (chiffres, puis les cartes 2020, 2024 et évolution)
async function rapport(i) {
  const logo = await preparer(), d = D[i], v = d.v, p = pdfA4('portrait'), W = 1654, H = 2339;
  const page = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(logo, W - 390, H - 160, 260, 70); texte(x, 'BAH Oulai Hénoc Monloua, géomaticien junior, GéoTik, janvier 2027. WGS 84.', 130, H - 108, 22); return [c, x]; };
  const ajoute = (c, neuve) => { if (neuve) p.addPage(); p.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', 0, 0, 210, 297); };
  let [c, x] = page(), y = 170;
  texte(x, `Paludisme : district sanitaire ${deNom(d.n)}`, 130, y, 52, { g: 1 }); y += 55;
  texte(x, `Région ${d.r}. Comparaison 2020 et 2024.`, 130, y, 30); y += 90;
  const col = [130, 830, 1110, 1390];
  const ligne = (a, b, c2, e, g) => { [a, b, c2, e].forEach((s, n) => texte(x, s, col[n], y, 28, { g })); y += 22; x.fillStyle = '#d7d7de'; x.fillRect(130, y, W - 260, 2); y += 46; };
  ligne('', '2020', '2024', 'Variation', true);
  ligne('Population', fr(v.pop20), fr(v.pop24), signe(100 * (v.pop24 / v.pop20 - 1)));
  ligne('Cas confirmés', fr(v.cas20), fr(v.cas24), signe(100 * (v.cas24 / v.cas20 - 1)));
  ligne('Incidence du district (pour 1 000)', fr(v.inc20, 1), fr(v.inc24, 1), popDouteuse(v) ? 'non comparable*' : signe(v.evo));
  ligne(`Incidence de la région ${d.r}`, fr(region(d.r, '20'), 1), fr(region(d.r, '24'), 1), signe(100 * (region(d.r, '24') / region(d.r, '20') - 1)));
  ligne('Incidence nationale publiée', '173,4', '281,9', '+62,6 %*');
  ligne('Rang du district (1 = plus forte incidence)', `${rang(i, 'inc', '20')} / 113`, `${rang(i, 'inc', '24')} / 113`, '');
  ligne('SP3, femmes vues en consultation (%)', fr(v.sp20, 1), fr(v.sp24, 1), `${v.sp24 - v.sp20 > 0 ? '+' : ''}${fr(v.sp24 - v.sp20, 1)} points`);
  y = para(x, '* La base de population a changé entre les deux rapports : la variation d’incidence est à lire avec prudence.', 130, y, W - 260, 23);
  y += 40; texte(x, 'Comment lire ces chiffres', 130, y, 34, { g: 1 }); y += 55;
  for (const s of LIMITES) y = para(x, s, 130, y, W - 260, 27) + 18;
  y += 20; texte(x, 'Sources', 130, y, 30, { g: 1 }); y += 45;
  for (const s of REFERENCES) y = para(x, s, 130, y, W - 260, 22) + 8;
  ajoute(c, false);
  for (const [theme, an] of [['inc', '20'], ['inc', '24'], ['evo', '24']]) {
    [c, x] = page();
    const an4 = '20' + an, titre = THEMES[theme].titre(an4);
    let yy = para(x, titre, 130, 130, W - 260, 36, { g: 1 });
    texte(x, `District sanitaire ${deNom(d.n)} : ${theme === 'evo' ? signe(v.evc) + ' de cas confirmés' : fr(v['inc' + an], 1) + ' cas pour 1 000 habitants'}`, 130, yy + 15, 29);
    const o = { theme, an: an4.slice(2), sel: i };
    dessinerCarte(x, { x: 130, y: 320, l: W - 260, h: 1250 }, o);
    dessinerLegende(x, 130, 1660, o, 40);
    texte(x, 'Situation dans le pays', 940, 1660, 28, { g: 1 });
    dessinerCarte(x, { x: 940, y: 1710, l: 560, h: 400 }, { ...o, zoom: false, petit: true });
    para(x, `Sources : ${SOURCES[theme](an4)} ; limites sanitaires 2023, ONUSIDA (CC BY 3.0 IGO) ; pays voisins, Natural Earth.`, 130, H - 190, 800, 20);
    ajoute(c, true);
  }
  return sauver(`geotik_paludisme_rapport_${slug(d.n)}.pdf`, p.output('blob'));
}
const tableau = () => [X.entetes, ...X.lignes];
const DONNEES = {
  csv() { const t = tableau().map(l => l.map(v => typeof v === 'string' && /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v).join(',')).join('\n') + '\n'; return sauver('paludisme_districts_2020_2024.csv', new Blob([t], { type: 'text/csv' })); },
  xlsx() {
    const w = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(w, XLSX.utils.aoa_to_sheet(tableau()), 'districts');
    XLSX.utils.book_append_sheet(w, XLSX.utils.aoa_to_sheet(X.notice.trim().split('\n').map(l => [l])), 'notice');
    return sauver('paludisme_districts_2020_2024.xlsx', new Blob([XLSX.write(w, { type: 'array', bookType: 'xlsx' })]));
  },
  shp() { return sauver('paludisme_districts_shp.zip', new Blob([Uint8Array.from(atob(X.shp), c => c.charCodeAt(0))], { type: 'application/zip' })); },
  async geojson() {
    const z = new JSZip();
    z.file('paludisme_districts.geojson', JSON.stringify({ type: 'FeatureCollection', features: X.lignes.map((l, i) => ({ type: 'Feature', geometry: DATA.geo.districts[i], properties: Object.fromEntries(l.map((v, k) => [X.entetes[k], v])) })) }));
    z.file('LISEZ-MOI.txt', X.notice);
    return sauver('paludisme_districts_geojson.zip', await z.generateAsync({ type: 'blob', compression: 'DEFLATE' }));
  },
};
