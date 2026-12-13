import heroImpactImg from '../assets/images/hero_impact_editorial_1797159719410.jpg'

/**
 * Emplacements visuels de l'interface.
 *
 * Les fichiers livrés sont des visuels au format de la charte.
 * Pour passer à d'autres photographies : déposer le fichier dans `public/images/`
 * ou `src/assets/images/` et remplacer le chemin ci-dessous — aucun autre
 * changement n'est nécessaire, les composants lisent uniquement cette table.
 */
export const MEDIA = {
  heroArch: heroImpactImg,
  ctaBand: '/images/cta-community-funding.jpg',
  authPanel: '/images/cta-community-funding.jpg',
  aboutArch: '/images/impact-city.svg',
} as const

/** Textes alternatifs — à mettre à jour en même temps que les fichiers. */
export const MEDIA_ALT = {
  heroArch: 'Deux porteurs de projet collaborant autour d’un plan d’action dans un atelier lumineux',
  ctaBand: 'Mains entourant des piles de pièces et des figurines représentant la communauté et le financement de projets',
  authPanel: 'Mains protégeant et finançant des figurines communautaires et des projets d’impact',
  aboutArch: 'Réseau de projets financés au crépuscule',
} as const
