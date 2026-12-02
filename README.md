# Portfolio

Site personnel de Pierrick Delamotte, construit avec [Astro](https://astro.build) : HTML statique, CSS natif, TypeScript, en français et en anglais.
Les choix techniques sont décrits dans [docs/adr/0001-choix-stack.md](docs/adr/0001-choix-stack.md).

## Démarrer

Prérequis : Node 22.23.4 ou plus récent (et Java 21 pour `npm run validate`).

```sh
npm ci
npm run dev        # serveur de développement : http://localhost:4321
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm run build` | Construit le site statique dans `dist/` |
| `npm run preview` | Sert `dist/` sur http://localhost:8080 |
| `npm run lint` | Stylelint, ESLint et `astro check` (types et traductions) |
| `npm run validate` | html-validate et validation W3C (vnu) de `dist/` |
| `npm run rgaa` | Tests d'accessibilité (pa11y + axe), avec `preview` lancé |
| `npm run lighthouse` | Audit Lighthouse sur `dist/` |

## Arborescence

```
src/pages/       routes (src/pages/projets/index.astro → /projets/, src/pages/en/projets/index.astro → /en/projets/)
src/views/       contenu des pages, partagé par les langues
src/layouts/     gabarit HTML commun
src/components/  header, footer…
src/i18n/        traductions (ui.ts) et helpers (utils.ts)
src/styles/      CSS global
public/          fichiers copiés tels quels (images, CNAME, robots.txt)
```

## Ajouter une page

1. Écrire le contenu dans `src/views/MaPage.astro`, en utilisant `<Base>` et `t("…")`.
2. Créer les routes `src/pages/ma-page/index.astro` et `src/pages/en/ma-page/index.astro`, qui affichent `<MaPage />`.
3. Ajouter les clés de traduction dans `fr` et `en` (`src/i18n/ui.ts`). `npm run typecheck` signale toute clé manquante.
