// Limites et références affichées sur le site et dans le rapport
const LIMITES = [
  'L’incidence compte les cas confirmés et enregistrés pour 1 000 habitants, sur un an. Ce ne sont pas tous les malades : une personne non testée n’est pas comptée.',
  'Une hausse ne veut donc pas dire à coup sûr qu’il y a plus de paludisme : plus de tests, de consultations ou de déclarations font aussi monter le chiffre.',
  '2020 est une année basse : l’incidence nationale publiée est de 229,8 pour 1 000 en 2019, 173,4 en 2020, 267,6 en 2023 et 281,9 en 2024. Partir de 2020 (année de la Covid-19) grossit donc la hausse : par rapport à 2019, elle est d’environ 23 %.',
  'La base de population a changé : projections du recensement de 2014 pour 2020, du recensement de 2021 pour 2024. D’un rapport à l’autre, la population passe de −23 % à +128 % selon les districts. L’évolution est donc montrée en nombre de cas, qui ne dépend pas de la population. Une partie de la hausse vient quand même de la croissance de la population (environ 11 % en 4 ans).',
  'Deux années ne font pas une tendance.',
];
const REFERENCES = [
  'Ministère de la Santé, Rapport annuel sur la situation sanitaire (RASS) 2020, tableaux 24 et 56. https://www.snisdiis.com/wp-content/uploads/2022/03/Rapport-Annuel-sur-la-Situation-Sanitaire-RASS-2020-VF.pdf',
  'Ministère de la Santé, Rapport annuel sur la situation sanitaire (RASS) 2024, tableaux 22 et 30. https://www.sante.gouv.ci/uploads/publications/177082455329.pdf',
  'Limites sanitaires 2023, ONUSIDA (CC BY 3.0 IGO) ; pays voisins, Natural Earth.',
];
const ETUDES = [
  ['De 2015 à 2019, l’incidence moyenne par district est passée de 155,5 à 229,8 pour 1 000, avec les plus fortes valeurs à l’ouest (résumé seul consulté).', 'Azongnibo et al., 2022', 'https://doi.org/10.1093/trstmh/trac112'],
  ['À Korhogo (2004-2013), les cas augmentent un à deux mois après les pluies. Ce résultat vaut pour une ville, pas pour tout le pays.', 'M’Bra et al., 2018', 'https://doi.org/10.1371/journal.pone.0182304'],
  ['Dans des districts étudiés (dont Nassian et Sakassou), les données de routine peuvent différer nettement de celles des registres des centres de santé.', 'Selinger et al., 2026', 'https://doi.org/10.3389/ijph.2026.1608766'],
  ['La pulvérisation dans les maisons à Nassian et Sakassou (2020 et 2021) a été suivie d’une baisse des cas enregistrés ; en 2020, des ruptures de tests rapides ont été notées.', 'Hilton et al., 2024', 'https://doi.org/10.1136/bmjgh-2023-013324'],
];
