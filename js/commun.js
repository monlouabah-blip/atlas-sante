// Données, thèmes (classes et couleurs ColorBrewer) et petits outils
const D = DATA.districts;
const E = { theme: 'inc', an: '24', sel: null };
const $ = s => document.querySelector(s);
const fr = (v, dec = 0) => v.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/\u202f/g, ' ');
const signe = v => (v > 0 ? '+' : '') + fr(v, 1) + ' %';
const deNom = n => (/^(?!Oua)[AEIOUÉ]/.test(n) ? 'd’' : 'de ') + n;
const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// mêmes classes en 2020 et en 2024, pour que les deux cartes soient comparables
const THEMES = {
  inc: { nom: 'Incidence', annuel: true, dec: 0, unite: 'cas pour 1 000 hab.', seuils: [150, 225, 300, 400], c: ['#f2f0f7', '#cbc9e2', '#9e9ac8', '#756bb1', '#54278f'],
    titre: a => `Incidence du paludisme par district sanitaire en Côte d'Ivoire en ${a}` },
  evo: { nom: 'Évolution des cas', annuel: false, dec: 0, unite: 'hausse du nombre de cas', seuils: [50, 100, 150, 200], c: ['#f2f0f7', '#cbc9e2', '#9e9ac8', '#756bb1', '#54278f'],
    libelles: ['moins de 50 %', '50 à 100 %', '100 à 150 % (plus que doublé)', '150 à 200 %', '200 % et plus (triplé ou plus)'],
    titre: () => `Évolution du nombre de cas confirmés de paludisme par district sanitaire en Côte d'Ivoire entre 2020 et 2024` },
  cas: { nom: 'Nombre de cas', annuel: true, dec: 0, unite: 'cas confirmés', rond: true, tailles: [10000, 50000, 200000],
    titre: a => `Cas confirmés de paludisme par district sanitaire en Côte d'Ivoire en ${a}` },
  sp: { nom: 'Prévention chez la femme enceinte', annuel: true, dec: 0, unite: '% des femmes suivies avec 3 doses de SP', seuils: [40, 47, 54, 60], c: ['#eff3ff', '#bdd7e7', '#6baed6', '#3182bd', '#08519c'],
    titre: a => `Femmes vues en consultation prénatale ayant reçu 3 doses de traitement préventif du paludisme (SP3), par district sanitaire en Côte d'Ivoire en ${a}` },
};
const FOND = '#f4f1e8', ROND = '#6a51a3';
const cleDe = (t = E.theme, a = E.an) => t === 'evo' ? 'evc' : t + a;
const val = (i, t = E.theme, a = E.an) => D[i].v[cleDe(t, a)];
const couleur = (v, t = E.theme) => THEMES[t].rond ? FOND : THEMES[t].c[THEMES[t].seuils.filter(s => v >= s).length];
function libelles(t = E.theme) {
  const T = THEMES[t]; if (T.libelles) return T.libelles;
  const b = T.seuils;
  return [`moins de ${b[0]}`, ...b.slice(1).map((x, i) => `${b[i]} à ${x}`), `${b[b.length - 1]} et plus`];
}
const rayon = (v, max) => Math.sqrt(v / 270000) * max;
const trie = (t = E.theme, a = E.an) => D.map((d, i) => i).sort((x, y) => val(y, t, a) - val(x, t, a));
const rang = (i, t, a) => 1 + D.filter((d, n) => val(n, t, a) > val(i, t, a)).length;
const ecrire = (v, t = E.theme) => t === 'evo' ? signe(v) : fr(v, THEMES[t].dec) + (t === 'sp' ? ' %' : '');
// la population officielle a changé de base entre les deux rapports : +11 % attendus en 4 ans, on signale tout ce qui sort de 0 à 25 %
const varPop = v => 100 * (v.pop24 / v.pop20 - 1), popDouteuse = v => varPop(v) < 0 || varPop(v) > 25;
// incidence d'une région : tous ses cas divisés par toute sa population
function region(r, a) {
  const l = D.filter(d => d.r === r), s = k => l.reduce((n, d) => n + d.v[k + a], 0);
  return 1000 * s('cas') / s('pop');
}
function anneaux(g) { return g.type === 'Polygon' ? g.coordinates : g.coordinates.flat(); }
function dansAnneau(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }
function dans([lat, lon], g) { return (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).some(p => p.reduce((c, r) => dansAnneau(lon, lat, r) ? !c : c, false)); }
const PAYS_NOMS = [['LIBERIA', 6.0, -9.0], ['GUINÉE', 9.3, -9.0], ['MALI', 11.0, -7.0], ['BURKINA FASO', 10.9, -3.9], ['GHANA', 7.6, -1.9]];
function dire(t) { const e = $('#etat'); e.textContent = t; e.classList.add('vu'); clearTimeout(dire.t); dire.t = setTimeout(() => e.classList.remove('vu'), 2600); }
