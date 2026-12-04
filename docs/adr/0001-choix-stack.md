# ADR 0001 : Choix de la stack technique et de l'arborescence

- **Statut** : proposé
- **Date** : 2026-12-02
- **Issue** : #3

## Contexte

Le site actuel date de 2018. C'est une page HTML unique qui charge Bootstrap 3.3.7, jQuery 3.3 et le thème Grayscale depuis un CDN. Ces dépendances ne sont plus maintenues et pèsent lourd pour très peu d'usage réel. Avant la refonte (issues #8, #9, #12…), il faut fixer :

- la façon d'écrire le HTML, le CSS et le JS ;
- la façon de gérer le français et l'anglais (#24) ;
- l'arborescence du dépôt, en sachant que les futures sous-pages doivent vivre dans leur propre répertoire.

Critères retenus :

- simplicité, car le projet sert aussi de support de cours ;
- maîtrise du HTML produit ;
- build statique, compatible avec GitHub Pages et Cloudflare Pages ;
- i18n avec les deux langues indexables ;
- pas de code d'outillage maison ;
- compatibilité avec la CI existante (vnu, pa11y/axe, Lighthouse).

## Décision

### Astro, en génération statique

- Les pages sont des fichiers `.astro` : un en-tête TypeScript optionnel (entre `---`), puis du **HTML standard**. Ce n'est pas du JSX : on écrit `class`, des commentaires HTML, etc.
- La sortie (`astro build`) est du HTML statique minifié dans `dist/`, **sans aucun JS envoyé au navigateur** par défaut.
- Le header, le footer et le gabarit de page sont des composants (`src/components/`, `src/layouts/`). C'est ce qui remplace les includes.
- Le TypeScript est natif, dans les composants comme dans les balises script, qui sont compilées par Vite.
- Si un besoin interactif apparaît (formulaire de contact #25, filtre de projets…), on pourra y placer un composant Vue ou React en « île » (`@astrojs/vue` / `@astrojs/react`). Seule cette île chargera du JS.

### CSS moderne, sans framework

- On écrit du CSS natif : custom properties, grid, flex, `clamp()`, `prefers-color-scheme` et `prefers-reduced-motion`.
- Les fichiers CSS (`src/styles/`) sont globaux et importés une fois dans le layout. Vite les regroupe et les minifie.
- Une balise style dans un composant `.astro` est scopée à ce composant. On s'en sert pour les styles propres à un composant.
- **Bootstrap 3, jQuery et le thème Grayscale sont abandonnés.**

### Multilingue : i18n native d'Astro

- La configuration est dans `astro.config.mjs` : `defaultLocale: "fr"`, `locales: ["fr", "en"]`, `prefixDefaultLocale: false`. Le français est servi à la racine (`/`), l'anglais sous `/en/`.
- Les traductions sont dans `src/i18n/ui.ts`. Le dictionnaire `fr` fait référence, et `en` est typé `satisfies Record<TranslationKey, string>` : une clé manquante ou en trop devient une **erreur TypeScript**, détectée par `astro check` en CI.
- Dans les composants, on écrit `const t = useTranslations(getLang(Astro.currentLocale))`, puis `{t("home.about.title")}`.
- Le contenu de chaque page est écrit une seule fois dans `src/views/`. Chaque langue a un fichier de route de 3 lignes qui l'affiche (`src/pages/index.astro`, `src/pages/en/index.astro`).
- Les liens passent par `getRelativeLocaleUrl()` (module `astro:i18n`). Le layout ajoute les `<link rel="alternate" hreflang>` (avec `x-default`), et le header le lien vers l'autre langue.
- `@astrojs/sitemap` (option `i18n`) génère `sitemap-index.xml` avec les alternatives par langue. `robots.txt` y renvoie.

### Arborescence

```text
src/
  pages/              Routes ; une sous-page = un répertoire
    index.astro         → /
    en/index.astro      → /en/
    <page>/index.astro  → /<page>/     (et en/<page>/index.astro → /en/<page>/)
  views/              Contenu des pages, partagé par les langues (Home.astro…)
  layouts/            Gabarit HTML commun (Base.astro : head, hreflang, header, footer)
  components/         Header.astro, Footer.astro…
  i18n/               ui.ts (traductions), utils.ts (helpers)
  styles/             CSS global (main.css importe tokens, base, components/)
public/               Copié tel quel dans dist/ (img, CNAME, robots.txt…)
docs/adr/             Décisions d'architecture
dist/                 Sortie du build (ignorée par git)
```

### Outillage et CI

- `npm run dev` lance le serveur de développement avec rechargement à chaud. `npm run build` construit le site, et `npm run preview` (ou `serve`) sert `dist/` sur le port 8080.
- Le lint regroupe Stylelint (CSS et balises style des `.astro`, via `postcss-html`), ESLint (`typescript-eslint` et `eslint-plugin-astro`) et `astro check` (types et traductions).
- La validation se fait sur le site construit : html-validate et vnu sur `dist/`. pa11y et Lighthouse testent toutes les pages listées dans le sitemap généré (`scripts/sitemap-urls.cjs`), donc une nouvelle page est testée sans toucher à leur configuration.

## Alternatives écartées

| Option                                                                                                   | Pourquoi elle est écartée                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **HTML pur et scripts de build maison** (essayé d'abord : includes, traduction via `data-i18n`, sitemap) | Ça marche, mais on réécrit à la main ce qu'un outil standard fait déjà : includes, i18n, sitemap, serveur de dev. C'est du code à maintenir sans valeur propre.                                                                    |
| **Vite seul, avec plugins**                                                                              | Excellent bundler, mais il ne fait pas d'i18n pour un site statique multi-pages. Il aurait fallu garder un plugin maison pour la traduction.                                                                                       |
| **Traduction côté client** (i18next + `data-i18n`)                                                       | Standard et sans glue, mais seul le français est indexé, l'anglais nécessite du JS et le texte français s'affiche brièvement.                                                                                                      |
| **Eleventy**                                                                                             | Il a une i18n et des partials, mais les traductions passent par Liquid ou Nunjucks, et il faut outiller le TypeScript à côté.                                                                                                      |
| **Next.js (React) / Nuxt (Vue)**                                                                         | Ils hydratent la page : 50 à 100 ko de JS pour un contenu statique, du JSX qui éloigne du HTML écrit, et un outillage lourd (routeur, SSR). C'est surdimensionné ici. On pourra utiliser Vue ou React en île dans Astro si besoin. |
| **Garder Bootstrap / jQuery**                                                                            | Versions obsolètes. Le CSS natif couvre la grille, les variables et le responsive, et le DOM natif remplace jQuery.                                                                                                                |

## Conséquences

### Positives

- Il n'y a aucun code d'outillage maison : i18n, sitemap, bundling et serveur de dev sont standards et documentés.
- Le HTML livré est statique, sans JS. C'est bon pour la performance, l'accessibilité et le SEO.
- Les deux langues sont indexables, avec des URL `/en/…` partageables.
- Les traductions sont vérifiées par le compilateur TypeScript.
- La séparation données / gabarit (parcours, compétences, projets en JSON ou YAML) devient simple grâce aux _content collections_ d'Astro. Ce sera le moment de l'utiliser quand le contenu sera migré (#9).

### Négatives / points d'attention

- Il faut apprendre une syntaxe : l'en-tête `---`, les expressions `{…}`, les composants et le slot. C'est un templating léger.
- Le HTML final passe par le compilateur d'Astro (minification, inlining du CSS de petite taille). Il reste proche de la source, mais ce n'est plus exactement le fichier écrit.
- La validation HTML se fait sur `dist/`, donc après un build, puisque html-validate ne lit pas les `.astro`.
- Astro 7 nécessite Node 22.23.4 ou plus récent.
- `@lhci/cli` (via express) remonte `cookie@0.x` à la racine de `node_modules`, ce qui casse le build d'Astro. On déclare donc `cookie@^2` en devDependency pour que la bonne version soit à la racine. On pourra la retirer quand `@lhci/cli` mettra à jour express.
