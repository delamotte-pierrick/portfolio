# Portfolio

[![Tests](https://github.com/delamotte-pierrick/portfolio/actions/workflows/test.yml/badge.svg?event=pull_request)](https://github.com/delamotte-pierrick/portfolio/actions/workflows/test.yml)
[![Déploiement](https://github.com/delamotte-pierrick/portfolio/actions/workflows/release.yml/badge.svg)](https://github.com/delamotte-pierrick/portfolio/actions/workflows/release.yml)
[![Lint](https://img.shields.io/badge/lint-Prettier%20%C2%B7%20ESLint%20%C2%B7%20Stylelint%20%C2%B7%20markdownlint-blue)](#intégration-continue)
[![W3C](https://img.shields.io/badge/W3C-HTML%20%2B%20CSS%20valid%C3%A9s%20en%20CI-blue)](#intégration-continue)
[![RGAA](https://img.shields.io/badge/RGAA%204.1-niveau%20AA%20vis%C3%A9-blue)](#accessibilité)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-accessibilit%C3%A9%20%E2%89%A5%2090-blue)](#intégration-continue)

Site personnel de Pierrick Delamotte, en ligne sur **<https://portfolio.pierrick-delamotte.space>**.

Le site est généré avec [Astro](https://astro.build) en HTML statique (CSS natif, TypeScript, aucun JavaScript client imposé), en français à la racine (`/`) et en anglais sous `/en/`. Il vise la conformité **RGAA / WCAG 2.1 niveau AA** : chaque pull request passe par une CI qui contrôle le lint, la validité W3C, l'accessibilité (axe) et les scores Lighthouse avant de pouvoir être fusionnée.

Les choix techniques sont décrits dans [docs/adr/0001-choix-stack.md](docs/adr/0001-choix-stack.md). Le workflow Git, les réglages du dépôt et le processus de release sont dans [CONTRIBUTING.md](CONTRIBUTING.md).

## Démarrage rapide

Prérequis : [Git](https://git-scm.com), [Node.js](https://nodejs.org) 22.23.4 ou plus récent (npm est fourni avec), et Java 21 uniquement pour `npm run validate`.

```sh
git clone https://github.com/delamotte-pierrick/portfolio.git
cd portfolio
npm ci             # installe aussi le hook pre-commit (lefthook)
npm run dev        # serveur de développement : http://localhost:4321
```

Le site est alors servi sur <http://localhost:4321> et se recharge à chaque modification. Pour vérifier une modification comme le fera la CI, voir [Valider en local](CONTRIBUTING.md#valider-en-local).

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
.github/         CI (tests, preview, release, rollback), templates d'issue et de PR, CODEOWNERS
```

## Ajouter une page

1. Écrire le contenu dans `src/views/MaPage.astro`, en utilisant `<Base>` et `t("…")`.
2. Créer les routes `src/pages/ma-page/index.astro` et `src/pages/en/ma-page/index.astro`, qui affichent `<MaPage />`.
3. Ajouter les clés de traduction dans `fr` et `en` (`src/i18n/ui.ts`). `npm run typecheck` signale toute clé manquante.

## Intégration continue

Tous les workflows sont dans `.github/workflows/`. Leurs résultats se lisent dans l'onglet [Actions](https://github.com/delamotte-pierrick/portfolio/actions) du dépôt et, pour une pull request, dans la liste des checks en bas de la PR : un job rouge bloque la fusion.

| Workflow          | Déclenchement                        | Ce qu'il fait                                                               |
| ----------------- | ------------------------------------ | --------------------------------------------------------------------------- |
| `Tests`           | Chaque pull request, ou à la main    | Lance les jobs Lint, W3C, RGAA, Lighthouse et Preview décrits ci-dessous    |
| `Preview cleanup` | Fermeture d'une pull request         | Supprime les déploiements de preview Cloudflare de la PR                    |
| `Release`         | Publication d'une release GitHub     | Construit le site, joint l'archive à la release et déploie sur GitHub Pages |
| `Rollback`        | À la main, avec le tag d'une release | Redéploie l'archive d'une release précédente, sans rebuild                  |
| `Project status`  | Activité sur une PR, fin de `Tests`  | Met à jour la colonne Status de la carte de l'issue dans le GitHub Project  |

Les jobs du workflow `Tests`, et comment lire leur rapport :

| Job                | Vérifie                                                                 | Où lire le résultat                                                                                   |
| ------------------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Lint               | Prettier, Stylelint, ESLint, markdownlint, `astro check`, html-validate | Une étape par outil dans le job : l'étape en échec donne le fichier, la ligne et la règle             |
| W3C (HTML + CSS)   | Validité HTML et CSS du site construit (validateur vnu du W3C)          | Le log du job liste chaque erreur avec le fichier de `dist/`, la ligne et le message du validateur    |
| RGAA (axe)         | Accessibilité de toutes les pages avec pa11y et axe, standard WCAG2AA   | Le log liste, page par page, chaque erreur avec le sélecteur de l'élément et la règle WCAG en cause   |
| Lighthouse         | Scores Lighthouse de toutes les pages (accessibilité ≥ 90 bloquant)     | Le log donne les scores ; les rapports HTML complets sont dans l'artefact `lighthouse-reports` du run |
| Preview Cloudflare | Déploie la PR sur une adresse de preview                                | Un commentaire sur la PR donne le lien, mis à jour à chaque push                                      |

Le détail des seuils et des commandes pour reproduire chaque job en local est dans [CONTRIBUTING.md](CONTRIBUTING.md#intégration-continue).

## Déploiement

Le site est hébergé sur GitHub Pages. Il n'est pas déployé à chaque push : une mise en production se fait en publiant une release GitHub, et un retour arrière en relançant une release précédente. Chaque pull request obtient aussi une preview sur Cloudflare Pages. Le détail est dans [CONTRIBUTING.md](CONTRIBUTING.md#releases-et-mise-en-production).

## Contribuer

Le travail se fait sur une branche par issue, nommée `<type>/<issue>/<sujet>` (par exemple `feature/12/page-projets`) et créée depuis `dev`. Les commits et les titres de PR suivent le format `<type>(#<issue>) - <description>`. Chaque PR vise `dev`, doit passer toute la CI et est fusionnée en squash ; `master` ne reçoit que des PR depuis `dev`. Le workflow complet, les règles du dépôt et le processus de release sont dans [CONTRIBUTING.md](CONTRIBUTING.md).

## Accessibilité

Le site vise la conformité au [RGAA 4.1.2](https://accessibilite.numerique.gouv.fr/) **niveau AA**, qui correspond aux WCAG 2.1 AA. La CI le contrôle automatiquement à chaque pull request (html-validate, pa11y avec axe, Lighthouse), mais les outils automatiques ne couvrent qu'une partie des critères : les autres (alternatives des images, ordre de lecture, navigation au clavier, contrastes en contexte…) se vérifient à la main.

Aucun audit RGAA complet n'a encore été réalisé, le site n'a donc pas d'état de conformité officiel. La déclaration d'accessibilité sera publiée sur le site, à l'adresse `/accessibilite/`, après le premier audit ; elle indiquera le taux de conformité, les contenus non accessibles et le moyen de signaler un problème. D'ici là, un défaut d'accessibilité peut être signalé en [ouvrant une issue](https://github.com/delamotte-pierrick/portfolio/issues/new).

## Licence

Le code source et le contenu du site (textes, photos et images de `public/img/` et `public/ressource/`, logo) sont © Pierrick Delamotte, tous droits réservés : voir [LICENSE](LICENSE). Le dépôt est public pour être consulté et servir d'exemple, mais aucune licence de réutilisation n'est accordée. Toute reproduction ou réutilisation, même partielle, demande une autorisation écrite.
