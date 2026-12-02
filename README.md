# Portfolio

Site personnel de Pierrick Delamotte, en ligne sur **<https://portfolio.pierrick-delamotte.space>**.

Le site est généré avec [Astro](https://astro.build) en HTML statique (CSS natif, TypeScript, aucun JavaScript client imposé), en français à la racine (`/`) et en anglais sous `/en/`. Il vise la conformité **RGAA / WCAG 2.1 niveau AA** : chaque pull request passe par une CI qui contrôle le lint, la validité W3C, l'accessibilité (axe) et les scores Lighthouse avant de pouvoir être fusionnée.

Les choix techniques sont décrits dans [docs/adr/0001-choix-stack.md](docs/adr/0001-choix-stack.md). Le workflow Git, les réglages du dépôt et le processus de release sont dans [CONTRIBUTING.md](CONTRIBUTING.md).

## Démarrage rapide

Prérequis : Node 22.23.4 ou plus récent, et Java 21 pour `npm run validate`.

```sh
npm ci             # installe aussi le hook pre-commit (lefthook)
npm run dev        # serveur de développement : http://localhost:4321
```

Pour vérifier une modification comme le fera la CI, voir [Valider en local](CONTRIBUTING.md#valider-en-local).

## Scripts

| Commande             | Rôle                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`        | Serveur de développement avec rechargement à chaud                                                                   |
| `npm run build`      | Construit le site statique dans `dist/` (avec le sitemap)                                                            |
| `npm run preview`    | Sert `dist/` sur <http://localhost:8080> (alias : `npm run serve`)                                                   |
| `npm run lint`       | Prettier (vérification), Stylelint, ESLint, markdownlint, `astro check` et html-validate sur `dist/` (build compris) |
| `npm run lint:fix`   | Formate avec Prettier et corrige ce que Stylelint, ESLint et markdownlint savent corriger                            |
| `npm run validate`   | Validation W3C (vnu, HTML + CSS) de `dist/`                                                                          |
| `npm run rgaa`       | Tests d'accessibilité (pa11y + axe, WCAG2AA) de toutes les pages, avec `preview` lancé                               |
| `npm run lighthouse` | Audit Lighthouse de toutes les pages de `dist/`                                                                      |

`npm run rgaa` et `npm run lighthouse` lisent la liste des pages dans le sitemap de `dist/` (`scripts/sitemap-urls.cjs`) : une nouvelle page est testée automatiquement, sans toucher à leur configuration, mais il faut avoir lancé `npm run build` avant.

## Arborescence

```text
src/pages/       routes (src/pages/projets/index.astro → /projets/, src/pages/en/projets/index.astro → /en/projets/)
src/views/       contenu des pages, partagé par les langues
src/layouts/     gabarit HTML commun
src/components/  header, footer…
src/i18n/        traductions (ui.ts) et helpers (utils.ts)
src/styles/      CSS global
public/          fichiers copiés tels quels (images, CNAME, robots.txt)
scripts/         outils de build et de test (liste des pages depuis le sitemap)
docs/adr/        décisions d'architecture
.github/         CI (tests, preview, release, rollback)
```

## Ajouter une page

1. Écrire le contenu dans `src/views/MaPage.astro`, en utilisant `<Base>` et `t("…")`.
2. Créer les routes `src/pages/ma-page/index.astro` et `src/pages/en/ma-page/index.astro`, qui affichent `<MaPage />`.
3. Ajouter les clés de traduction dans `fr` et `en` (`src/i18n/ui.ts`). `npm run typecheck` signale toute clé manquante.

## Déploiement

Le site est hébergé sur GitHub Pages. Il n'est pas déployé à chaque push : une mise en production se fait en publiant une release GitHub, et un retour arrière en relançant une release précédente. Chaque pull request obtient aussi une preview sur Cloudflare Pages. Le détail est dans [CONTRIBUTING.md](CONTRIBUTING.md#releases-et-mise-en-production).
