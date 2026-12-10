// Adresse d'un fichier de public/ ou d'un écran de l'app, quel que soit le dossier où l'app est
// publiée (M6.1) : sur GitHub Pages, elle vit sous /code-training/, pas à la racine du site.
// Les données gardent des chemins « depuis la racine » (ex. /images/panneaux/Q0002.png) ;
// on y ajoute le dossier de publication au moment de l'afficher.

/** Ex. "/images/panneaux/Q0002.png" → "/code-training/images/panneaux/Q0002.png" en ligne. */
export function toPublicUrl(path: string): string {
  // BASE_URL est fourni par Vite (réglage `base` de vite.config.ts) et finit toujours par « / »
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}
