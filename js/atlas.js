// Écran : la carte, la légende, les thèmes, l'année et la fiche du district
const carte = L.map('carte', { zoomControl: false, attributionControl: false, zoomSnap: .25, minZoom: 4, maxZoom: 13, maxBounds: [[-12, -24], [26, 14]] });
const BORNES = [[4.3, -8.65], [10.75, -2.45]];
['voisins', 'districts', 'regions', 'net', 'points', 'noms'].forEach((n, i) => { carte.createPane(n).style.zIndex = 200 + i * 60; });
const feat = g => ({ type: 'Feature', geometry: g }), libre = { interactive: false }, tel = () => matchMedia('(max-width:820px)').matches;
L.geoJSON(Object.values(DATA.geo.voisins).map(feat), { pane: 'voisins', ...libre, style: { color: '#c4c4cc', weight: 1, fillColor: '#f1f1f1', fillOpacity: 1 } }).addTo(carte);
const etiquette = (pane, lat, lon, html, cl) => L.marker([lat, lon], { ...libre, pane, icon: L.divIcon({ className: cl, html, iconSize: [160, 16] }) });
PAYS_NOMS.forEach(([n, a, o]) => etiquette('noms', a, o, n, 'pays-nom').addTo(carte));
etiquette('noms', 4.3, -5.7, 'OCÉAN ATLANTIQUE', 'mer-nom').addTo(carte);
const polys = D.map((d, i) => L.geoJSON(feat(DATA.geo.districts[i]), { pane: 'districts', style: { color: '#94949f', weight: .5, fillOpacity: 1 } }).on('click', () => choisir(i)).addTo(carte));
L.geoJSON(DATA.geo.regions.map(feat), { pane: 'regions', ...libre, style: { color: '#62626e', weight: 1, fill: false } }).addTo(carte);
L.geoJSON(feat(DATA.geo.pays), { pane: 'regions', ...libre, style: { color: '#33333d', weight: 1.7, fill: false } }).addTo(carte);
const net = L.geoJSON(null, { pane: 'net', ...libre }).addTo(carte);
const ronds = L.layerGroup().addTo(carte), noms = L.layerGroup().addTo(carte), toile = L.svg({ pane: 'points' });
L.control.scale({ imperial: false, position: 'bottomright', maxWidth: 90 }).addTo(carte);
const maxRond = () => (tel() ? 11 : 24) * (E.sel === null ? 1 : 1.6);

function peindre() {
  const t = E.theme, T = THEMES[t], flou = E.sel !== null;
  D.forEach((d, i) => polys[i].setStyle({ fillColor: couleur(val(i)) }));
  ronds.clearLayers(); noms.clearLayers(); net.clearLayers();
  ['voisins', 'districts', 'regions', 'points'].forEach(p => carte.getPane(p).classList.toggle('pane-flou', flou));
  const rond = (i, pane) => L.circleMarker(D[i].c, { renderer: pane, ...libre, radius: rayon(val(i), maxRond()), color: '#fff', weight: 1, fillColor: ROND, fillOpacity: .7 });
  if (T.rond) D.forEach((d, i) => { if (i !== E.sel) ronds.addLayer(rond(i, toile)); });
  if (flou) {
    net.addData(feat(DATA.geo.districts[E.sel])); net.setStyle({ color: '#1a1a2e', weight: 3, fillColor: couleur(val(E.sel)), fillOpacity: 1 });
    if (T.rond) noms.addLayer(L.circleMarker(D[E.sel].c, { pane: 'noms', ...libre, radius: rayon(val(E.sel), maxRond()), color: '#fff', weight: 1, fillColor: ROND, fillOpacity: .7 }));
    noms.addLayer(etiquette('noms', D[E.sel].c[0], D[E.sel].c[1], D[E.sel].n, 'etiquette'));
  }
  $('#titre').textContent = T.titre('20' + E.an);
  document.querySelectorAll('#themes button').forEach(b => b.classList.toggle('actif', b.dataset.t === t));
  document.querySelectorAll('#annees button').forEach(b => b.classList.toggle('actif', b.dataset.a === E.an));
  $('#annees').classList.toggle('cache', !T.annuel);
  legende();
}
function legende() {
  const t = E.theme, T = THEMES[t], l = (sym, nom) => `<div class="leg">${sym}${nom}</div>`;
  const cercles = () => T.tailles.map(v => { const r = rayon(v, maxRond()); return l(`<span class="boite"><i class="cercle" style="width:${2 * r}px;height:${2 * r}px"></i></span>`, `${fr(v)} cas`); }).join('');
  $('#legende').innerHTML = `<b>${T.unite}</b>` + (T.rond ? cercles() : '')
    + l('<i class="trait" style="border-top-width:2px;border-color:#33333d"></i>', "Limite d'État") + l('<i class="trait" style="border-color:#62626e"></i>', 'Région sanitaire') + l('<i class="trait" style="border-color:#94949f;border-top-width:1px"></i>', 'District sanitaire')
    + (E.sel !== null ? l('<i style="border:2.5px solid #1a1a2e"></i>', 'District choisi') : '')
    + (T.rond ? l(`<i style="background:${FOND}"></i>`, 'Territoire national') : T.c.map((c, k) => l(`<i style="background:${c}"></i>`, libelles()[k])).join(''))
    + l('<i style="background:#f1f1f1;border:1px solid #c4c4cc"></i>', 'Pays voisins') + l('<i style="background:#e4eff6;border:1px solid #cddbe6"></i>', 'Océan');
}
function fiche() {
  const i = E.sel, d = D[i], v = d.v, max = Math.max(v.inc20, v.inc24, 281.9);
  const barre = (nom, x, c) => `<div class="ligne"><span>${nom}</span><span><i style="width:${x / max * 100}%;background:${c}"></i></span><span>${fr(x, 1)}</span></div>`;
  const bloc = (an, x, nat) => `<p class="an">${an}</p>${barre('District', x, '#54278f')}${barre('Région', region(d.r, an.slice(2)), '#9e9ac8')}${barre('Pays', nat, '#b5b5bf')}`;
  $('#fiche').innerHTML = `<button class="x" aria-label="Fermer">✕</button><h2>${d.n}</h2><p class="gris">District sanitaire, région ${d.r}</p>
    <p class="grand">${fr(v.inc24, 1)}</p><p>cas confirmés pour 1 000 habitants en 2024<br><span class="gris">${rang(i, 'inc', '24')}<sup>e</sup> sur 113. En 2020 : ${fr(v.inc20, 1)}.</span></p>
    <p><b>Cas confirmés : ${signe(v.evc)}</b> entre 2020 et 2024 (pays : +94,9 %).</p>
    ${popDouteuse(v) ? `<p class="alerte">Ne compare pas directement les deux incidences de ce district : sa population officielle change de ${signe(varPop(v))}, car la base de calcul n’est plus la même.</p>` : ''}
    <h3>Incidence pour 1 000 habitants</h3>${bloc('2020', v.inc20, 173.4)}${bloc('2024', v.inc24, 281.9)}
    <h3>Les chiffres</h3><table><tr><th></th><th>2020</th><th>2024</th></tr><tr><td>Population</td><td>${fr(v.pop20)}</td><td>${fr(v.pop24)}</td></tr><tr><td>Cas confirmés</td><td>${fr(v.cas20)}</td><td>${fr(v.cas24)}</td></tr><tr><td>SP3 (femmes vues en CPN)</td><td>${fr(v.sp20, 1)} %</td><td>${fr(v.sp24, 1)} %</td></tr></table>
    <button class="plein" id="b-rapport">Télécharger le rapport (PDF)</button>
    <p class="note">Ces chiffres sont des cas enregistrés. <button class="lien" data-page="methode">Lire les limites</button></p>`;
}
function cadrer() {
  carte.invalidateSize();
  const t = tel(), bas = $('#bas').offsetHeight, lg = $('#legende');
  // le menu passe sur plusieurs lignes au téléphone : titre et nord se placent juste dessous
  const haut = $('header').offsetHeight; $('#titre').style.top = haut + 6 + 'px'; $('#nord').style.top = haut + (t ? 52 : 6) + 'px';
  lg.style.bottom = t ? bas + 16 + 'px' : '';
  document.querySelector('.leaflet-bottom.leaflet-right').style.bottom = (t ? bas + 16 : 8) + 'px';
  // petit écran : les marges ne prennent jamais plus de 70 % de la hauteur, sinon la carte zoome trop
  const m = (h, b) => { const k = Math.min(1, innerHeight * .7 / (h + b)); return [h * k, b * k]; };
  const [mh, mb] = t ? m(haut + 75, bas + lg.offsetHeight + 20) : m(130, bas + 20);
  if (E.sel === null) carte.fitBounds(BORNES, { paddingTopLeft: [t ? 4 : 250, mh], paddingBottomRight: [t ? 4 : 30, mb], animate: false });
  else carte.fitBounds(polys[E.sel].getBounds(), { maxZoom: 10, paddingTopLeft: t ? [40, 120] : [260, 140], paddingBottomRight: t ? [40, Math.round(innerHeight * .52) + 60] : [430, bas + 40], animate: false });
}
function choisir(i) {
  E.sel = i;
  document.body.classList.toggle('avec-fiche', i !== null);
  $('#fiche').hidden = i === null;
  $('#s-district').value = i === null ? '' : D[i].n;
  if (i !== null) fiche();
  cadrer(); peindre();
}
const liste = () => {
  const t = E.theme, T = THEMES[t];
  return `<p class="gris">${T.titre('20' + E.an)}. Touche un district pour le voir sur la carte.</p><table><tr><th>Rang</th><th>District</th><th>Région</th><th>${T.unite}</th></tr>${trie().map((i, n) => `<tr data-i="${i}" class="clic"><td>${n + 1}</td><td>${D[i].n}</td><td>${D[i].r}</td><td>${ecrire(val(i))}</td></tr>`).join('')}</table>`;
};
const bouton = (k, n, d) => `<button data-f="${k}"><b>${n}</b><span>${d}</span></button>`;
const PAGES = {
  liste: ['Les 113 districts', liste],
  telecharger: ['Télécharger', () => `<h3>La carte affichée</h3><div class="menu">${bouton('pdf', 'PDF', 'Page A4 à imprimer')}${bouton('png', 'Image PNG', 'Pour un rapport ou un exposé')}</div>
    <h3>Les données 2020 et 2024</h3><div class="menu">${bouton('csv', 'CSV', 'Jointure sur code_ds')}${bouton('xlsx', 'Excel', 'Avec la notice')}${bouton('shp', 'Shapefile (zip)', 'Pour QGIS ou ArcGIS')}${bouton('geojson', 'GeoJSON (zip)', 'Pour le web')}</div>`],
  methode: ['Méthode et sources', () => `<h3>Ce que montre l’atlas</h3><p>Seulement des valeurs publiées par le ministère de la Santé, ou calculées directement à partir d’elles. Aucun indice, aucun poids.</p>
    <p>Incidence = cas confirmés × 1 000 ÷ population. Évolution = (cas 2024 ÷ cas 2020 − 1) × 100. Les classes sont les mêmes pour 2020 et 2024.</p>
    <h3>Limites</h3><ul>${LIMITES.map(s => `<li>${s}</li>`).join('')}</ul>
    <h3>Contrôles faits</h3><p>Pour les 113 districts et les deux années, l’incidence publiée égale cas ÷ population (écart de 0,1 au plus). En 2020, la somme des districts redonne la population publiée, et les cas publiés à 1 470 près (hôpitaux parapublics, sans district). En 2024, l’écart est de 4 902 cas (CHU, sans district).</p>
    <h3>Ce que disent les études (Côte d’Ivoire)</h3><ul>${ETUDES.map(([s, a, u]) => `<li>${s} <a href="${u}" target="_blank" rel="noopener">${a}</a></li>`).join('')}</ul>
    <h3>Sources des données</h3><ul>${REFERENCES.map(s => `<li>${s}</li>`).join('')}</ul>
    <p class="note">Réalisation : BAH Oulai Hénoc Monloua, géomaticien junior, GéoTik, janvier 2027.</p>`],
};
function ouvrir(p) { const [titre, html] = PAGES[p]; $('#fenetre b').textContent = titre; $('#fenetre .corps').innerHTML = html(); $('#fenetre').showModal(); $('#fenetre .corps').scrollTop = 0; }
document.addEventListener('click', async e => {
  const b = e.target.closest('button, tr.clic'); if (!b) return;
  if (b.dataset.t) { E.theme = b.dataset.t; peindre(); cadrer(); }
  else if (b.dataset.a) { E.an = b.dataset.a; peindre(); }
  else if (b.dataset.page) ouvrir(b.dataset.page);
  else if (b.dataset.f) { dire('Préparation…'); b.dataset.f === 'pdf' || b.dataset.f === 'png' ? carteFichier(b.dataset.f) : DONNEES[b.dataset.f](); }
  else if (b.id === 'b-rapport') { dire('Préparation du rapport…'); setTimeout(() => rapport(E.sel), 30); }
  else if (b.dataset.i) { $('#fenetre').close(); choisir(+b.dataset.i); }
  else if (b.matches('#fenetre .x')) $('#fenetre').close();
  else if (b.matches('#fiche .x')) choisir(null);
});
$('#liste-districts').innerHTML = D.map(d => d.n).sort().map(n => `<option value="${n}">`).join('');
$('#s-district').addEventListener('change', e => {
  const v = sansAccent(e.target.value.trim()), i = D.findIndex(d => sansAccent(d.n) === v);
  if (i >= 0) { e.target.blur(); choisir(i); } else if (!v) choisir(null); else dire('District introuvable');
});
$('#logo').src = X.logo;
window.addEventListener('resize', () => cadrer());
cadrer(); peindre(); cadrer();
document.fonts.ready.then(cadrer);
