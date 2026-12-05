# Contribuer

Ce document décrit le workflow Git du projet, la validation en local, la CI, le processus de release et la configuration du dépôt GitHub. Pour installer le projet et lancer le serveur de développement, voir le [README](README.md).

## Workflow Git

### Branches

| Branche                  | Rôle                                                               | Arrive par                                      |
| ------------------------ | ------------------------------------------------------------------ | ----------------------------------------------- |
| `master`                 | Code en production : les releases sont créées depuis cette branche | PR depuis `dev`, en **merge commit**            |
| `dev`                    | Intégration des fonctionnalités terminées                          | PR depuis une branche de travail, en **squash** |
| `<type>/<issue>/<sujet>` | Travail sur une issue, créée depuis `dev`                          | —                                               |

Aucune de ces deux branches n'accepte de push direct, de force push ou de suppression (voir [Rulesets](#rulesets)).

Une branche de travail est nommée d'après l'issue qu'elle traite : `<type>/<numéro d'issue>/<sujet-court>`, par exemple `infra/7/deploy` ou `infra/3/stack-arborescence`. Le type reprend celui du commit (`feature`, `fix`, `infra`, `maintenance`, `docs`…).

### Commits et pull requests

Les messages de commit s'inspirent de [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/) : un type en tête, qui dit la nature du changement, puis une description courte à l'impératif, **en anglais** (titre, corps et pied du commit comme titre de la PR). La portée, entre parenthèses, est le numéro de l'issue, et un tiret la sépare de la description. Le titre de la PR devient le message du commit squashé sur `dev` : c'est lui qui doit respecter le format, les commits intermédiaires de la branche disparaissent au squash.

```text
<type>(#<issue>)[!] - <description>

[corps facultatif : le pourquoi du changement]

[pied facultatif : BREAKING CHANGE: …, Refs #…]
```

Par exemple : `infra(#7) - implement deploy and rollback workflow` ou `feature(#12) - Add projects page`.

| Type          | Usage                                                                        |
| ------------- | ---------------------------------------------------------------------------- |
| `feature`     | Nouvelle fonctionnalité, nouvelle page ou nouveau contenu visible            |
| `fix`         | Correction d'un bug, y compris d'un défaut d'accessibilité                   |
| `docs`        | Documentation seule : README, CONTRIBUTING, ADR, commentaires                |
| `style`       | Mise en forme du code sans effet sur le rendu (Prettier, ordre des imports…) |
| `refactor`    | Restructuration du code sans changement de comportement ni de rendu          |
| `perf`        | Amélioration des performances (poids des images, chargement…)                |
| `test`        | Ajout ou modification de tests et de leur configuration (pa11y, Lighthouse…) |
| `ci`          | Workflows GitHub Actions                                                     |
| `infra`       | Outillage et configuration du projet ou du dépôt (lint, build, déploiement…) |
| `maintenance` | Maintenance sans impact sur le site : dépendances, fichiers ignorés…         |
| `revert`      | Annulation d'un commit précédent                                             |

Un `!` après la portée (`feature(#24)! - …`) signale un changement qui casse l'existant, par exemple une URL publique qui change. Les PR sans issue (Dependabot, `Sync dev`) remplacent le numéro par un mot : `maintenance(deps): …`, `maintenance(sync) - …`.

Le workflow `Titre de PR` (`.github/workflows/pr-title.yml`) vérifie ce format sur chaque PR vers `dev` et pose un label de type, utilisé pour classer les notes de release : `type: feature`, `type: fix`, `type: docs`, ou `type: maintenance` pour tous les autres types, plus `breaking` si le titre porte un `!`. Corriger le titre suffit : le label suit.

### Issues et pull requests

Les issues passent par des formulaires (`.github/ISSUE_TEMPLATE/`) : **Bug**, **Amélioration** et **Problème d'accessibilité**. Les issues vierges sont désactivées (`config.yml`), pour que chaque issue arrive avec les informations nécessaires : page concernée, étapes pour reproduire, navigateur ou technologie d'assistance, critères d'acceptation. Chaque formulaire pose ses labels (`bug`, `enhancement`, `a11y`) ; la priorité et le domaine sont ajoutés au tri.

Une PR ouverte vers le dépôt est pré-remplie avec `.github/pull_request_template.md` : description, ligne `Closes #` à compléter avec le numéro de l'issue, captures avant / après et checklist (lint, build, tests, accessibilité vérifiée au clavier, traductions, documentation). La ligne `Closes #<issue>` est nécessaire : elle lie la PR à l'issue, ferme l'issue à la fusion et permet au workflow `Project status` de déplacer la carte dans le GitHub Project.

GitHub lit les formulaires d'issue et le template de PR sur la branche par défaut (`master`) : une modification de ces fichiers ne prend effet qu'une fois livrée dans `master`.

`.github/CODEOWNERS` désigne les propriétaires du code : leur revue est demandée automatiquement sur chaque PR qui touche leurs fichiers. La revue d'un propriétaire n'est pas exigée par les rulesets (0 approbation requise), car l'auteur d'une PR ne peut pas l'approuver lui-même.

Pour livrer une issue :

1. Créer la branche depuis `dev` à jour : `git checkout dev && git pull && git checkout -b feature/12/page-projets`.
2. Valider en local (voir ci-dessous), pousser, ouvrir la PR vers `dev`, compléter le template et lier l'issue avec `Closes #<issue>`.
3. Attendre que tous les checks de la CI passent et résoudre toutes les conversations.
4. Fusionner en squash. La branche est supprimée automatiquement.

Pour préparer une mise en production, ouvrir une PR de `dev` vers `master` et la fusionner en merge commit, puis [publier une release](#publier-une-release).

## Valider en local

Les commandes ci-dessous reproduisent les jobs de la CI. Le W3C, pa11y et Lighthouse travaillent sur `dist/` et lisent la liste des pages dans le sitemap généré par Astro (`scripts/sitemap-urls.cjs`) : il faut donc construire le site d'abord, et reconstruire après chaque modification.

```sh
npm ci                 # installation (Node 22.23.4 ou plus récent)
npm run build          # génère dist/ et le sitemap

npm run lint           # Prettier, Stylelint, ESLint, markdownlint, astro check, html-validate (reconstruit dist/)
npm run lint:fix       # corrige automatiquement ce qui peut l'être
npm run validate       # validateur W3C vnu (HTML et CSS), Java 21 requis
npm run lighthouse     # Lighthouse sur toutes les pages, sert dist/ lui-même

npm run preview &      # pa11y a besoin du site servi sur http://localhost:8080
npm run rgaa           # pa11y-ci avec axe, standard WCAG2AA, toutes les pages
```

Les rapports Lighthouse sont écrits dans `.lighthouseci/` (ignoré par Git). Les seuils sont dans `lighthouserc.cjs` : l'accessibilité doit atteindre 90 (bloquant), la performance 80, les bonnes pratiques et le SEO 90 (avertissements). La configuration de pa11y est dans `.pa11yci.cjs`.

### Lint et formatage

| Outil         | Fichiers                           | Configuration                                                                |
| ------------- | ---------------------------------- | ---------------------------------------------------------------------------- |
| EditorConfig  | tous                               | `.editorconfig` (UTF-8, LF, 2 espaces, retour à la ligne final)              |
| Prettier      | Astro, TS, JS, CSS, JSON, MD, YAML | `.prettierrc.json`, `.prettierignore` (plugin `prettier-plugin-astro`)       |
| ESLint        | TS, JS, Astro                      | `eslint.config.js` (règles de style désactivées au profit de Prettier)       |
| Stylelint     | CSS, `<style>` des `.astro`        | `.stylelintrc.json` (`stylelint-config-standard`, classes en BEM kebab-case) |
| markdownlint  | Markdown                           | `.markdownlint-cli2.jsonc` (pas de limite de longueur de ligne)              |
| html-validate | HTML généré dans `dist/`           | `.htmlvalidate.json` (`html-validate:recommended`, règles a11y comprises)    |

Le hook pre-commit, géré par [lefthook](https://lefthook.dev) (`lefthook.yml`), est installé par `npm ci` / `npm install`. À chaque commit, il formate les fichiers indexés avec Prettier, applique les corrections automatiques d'ESLint, Stylelint et markdownlint, puis ré-indexe les fichiers modifiés. Le commit échoue si une erreur ne peut pas être corrigée automatiquement. En cas d'urgence, `LEFTHOOK=0 git commit …` le désactive ponctuellement ; la CI reste bloquante.

## Intégration continue

Le workflow `Tests` (`.github/workflows/test.yml`) tourne sur chaque pull request, et peut être lancé à la main depuis l'onglet Actions. Ses jobs partagent l'action composite `.github/actions/setup` (Node 22, cache npm, `npm ci`, build optionnel).

| Job                | Vérifie                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| Lint               | Les étapes de `npm run lint` : Prettier, Stylelint, ESLint, markdownlint, `astro check`, html-validate |
| W3C (HTML + CSS)   | `npm run validate` (vnu) sur le build                                                                  |
| RGAA (axe)         | `npm run rgaa` sur le build servi en local                                                             |
| Lighthouse         | `npm run lighthouse`, rapports publiés en artefact `lighthouse-reports`                                |
| Preview Cloudflare | Déploie le build en preview et commente la PR avec son lien                                            |
| Titre et label     | Workflow `Titre de PR` : format du titre et label de type (PR vers `dev` uniquement)                   |

### Previews Cloudflare

Chaque PR ouverte depuis une branche du dépôt est déployée sur le projet Cloudflare Pages `portfolio-delamotte-pierrick`, sur une branche de preview `pr-<numéro>`. Un commentaire sur la PR donne l'adresse stable de la preview et celle du dernier commit ; il est mis à jour à chaque push. Les PR venant d'un fork et celles de Dependabot n'ont pas accès aux secrets : le job est alors ignoré.

À la fermeture de la PR, fusionnée ou non, le workflow `Preview cleanup` supprime tous les déploiements de la branche `pr-<numéro>`.

### Dependabot

`.github/dependabot.yml` vérifie chaque lundi les dépendances `npm` et les actions GitHub (workflows et action composite `.github/actions/setup`). Les mises à jour mineures et correctifs sont regroupés en une PR par écosystème ; chaque version majeure a sa propre PR. Les PR visent `dev` et passent par la même CI que les autres ; leur titre (`maintenance(deps): …`, `maintenance(actions): …`) n'a pas de numéro d'issue.

Les exécutions déclenchées par Dependabot n'ont pas accès aux secrets Actions : les jobs `Preview Cloudflare`, `Preview cleanup` et `Project status` sont ignorés pour elles.

### Report de master dans dev

Le workflow `Sync dev` (`.github/workflows/sync-dev.yml`) tourne à chaque push sur `master`. Si `master` contient des changements absents de `dev` (un correctif de sécurité Dependabot fusionné dans `master`, par exemple), il pousse `master` sur la branche `sync/master-to-dev` et ouvre la PR `maintenance(sync) - Report de master dans dev` vers `dev`, ou met à jour celle déjà ouverte. Le merge `dev` → `master` d'une release n'apporte rien à `dev` : aucune PR n'est alors ouverte.

La PR est créée avec le secret `SYNC_TOKEN`, pour que le workflow `Tests` se déclenche dessus : une PR créée avec le `GITHUB_TOKEN` ne lance aucun workflow. L'auto-merge est activé sur la PR : elle est fusionnée dès que les checks requis passent, en **merge commit** et non en squash, pour que `master` devienne un ancêtre de `dev` et que ses commits n'apparaissent pas en double dans l'historique. C'est la seule PR vers `dev` qui n'est pas squashée. Si `dev` a avancé entre-temps, la règle « branches à jour » la bloque jusqu'à un clic sur _Update branch_.

## Releases et mise en production

Le site de production est servi par GitHub Pages. Rien n'est déployé sur un push : seule la publication d'une release déclenche une mise en production.

### Versionnement

Les versions suivent un CalVer `<année>.<version>.<correctif>` :

- `<année>` : l'année de la release, sur quatre chiffres ;
- `<version>` : incrémentée à chaque nouvelle version de l'année, en repartant de 1 au changement d'année ;
- `<correctif>` : incrémenté pour une correction de la version en cours, remis à 0 à chaque nouvelle version.

Exemples : `2026.1.0`, puis `2026.1.1` pour un correctif, puis `2026.2.0`. Le tag ne prend pas de préfixe `v` : l'environnement `github-pages` n'accepte que les tags de la forme `[0-9][0-9][0-9][0-9].*`, et un tag mal formé fait échouer le déploiement.

### Publier une release

1. Faire la recette sur la preview de la PR `dev` → `master`, avant de la fusionner : comparer le site à la maquette en desktop, tablette et mobile, dans les deux thèmes et les deux langues, puis vérifier ce que la maquette ne montre pas (largeurs intermédiaires, contenu réel, navigation au clavier et au lecteur d'écran, zoom à 200 %, vitesse). Chaque écart est corrigé ou accepté explicitement. La recette est obligatoire : pas de release sans elle.
2. Vérifier que `master` contient ce qu'on veut livrer (PR `dev` → `master` fusionnée).
3. Sur GitHub, **Releases → Draft a new release** : créer le tag (par exemple `2026.1.0`) sur `master`, générer les notes avec le bouton _Generate release notes_ (les PR sont classées par label de type selon `.github/release.yml`) et les relire, puis **Publish release**.
4. Le workflow `Release` construit le site, joint l'archive `portfolio-<tag>.zip` à la release, puis déploie `dist/` sur GitHub Pages. Le suivi se fait dans l'onglet Actions.

L'archive jointe est ce qui permet le rollback : ne pas la supprimer de la release.

### Rollback

Pour remettre en ligne une version précédente, sans rebuild :

1. Onglet **Actions → Rollback → Run workflow**, sur la branche `master`.
2. Saisir le tag de la release à redéployer, par exemple `2026.1.0`.

Le workflow télécharge `portfolio-<tag>.zip` depuis la release et le déploie tel quel sur GitHub Pages. Seules les releases publiées depuis la mise en place du workflow `Release` ont cette archive.

## Configuration du dépôt GitHub

Ces réglages sont faits dans l'interface de GitHub et ne sont pas versionnés : ils sont décrits ici pour pouvoir les vérifier ou les refaire.

### Général

À régler dans **Settings → General** :

- Description, site (`https://portfolio.pierrick-delamotte.space`) et topics (`portfolio`, `accessibility`, `rgaa`, `wcag`, `astro`, `static-site`) renseignés dans le bloc _About_ de la page d'accueil.
- _Pull Requests_ : **Allow merge commits** et **Allow squash merging** activés (le titre de la PR sert de message au squash), **Allow rebase merging** désactivé. Le mode réellement autorisé sur chaque branche est fixé par les rulesets.
- **Automatically delete head branches** activé.
- **Allow auto-merge** activé, pour la PR du workflow `Sync dev`.

### Rulesets

**Settings → Rules → Rulesets** : deux rulesets actifs, sans aucun contournement autorisé (_bypass list_ vide).

| Réglage                               | `Master` (cible `master`)  | `Dev` (cible `dev`)        |
| ------------------------------------- | -------------------------- | -------------------------- |
| Restrict deletions                    | oui                        | oui                        |
| Block force pushes                    | oui                        | oui                        |
| Require a pull request before merging | oui, 0 approbation requise | oui, 0 approbation requise |
| Require conversation resolution       | oui                        | oui                        |
| Allowed merge methods                 | Merge                      | Squash, Merge (\*)         |
| Require status checks to pass         | oui                        | oui                        |
| Require branches to be up to date     | oui                        | oui                        |

(\*) _Merge_ est réservé à la PR `master` → `dev` du workflow `Sync dev` ; toute autre PR vers `dev` se fusionne en squash. Le ruleset ne peut pas l'imposer : c'est une convention.

Les status checks requis sont les jobs du workflow `Tests` : `Lint`, `W3C (HTML + CSS)`, `RGAA (axe)` et `Lighthouse`, ainsi que `Titre et label` du workflow `Titre de PR`. La liste est à compléter quand un nouveau job de CI est ajouté (vérification des liens, par exemple). Le job `Preview Cloudflare` n'en fait pas partie, car il est ignoré sur les PR de fork.

Un ruleset s'applique à tous, administrateur compris, contrairement à l'ancienne _branch protection_ qu'un administrateur pouvait contourner par défaut. Il peut aussi cibler plusieurs branches par motif et être exporté en JSON.

### GitHub Pages

À régler dans **Settings → Pages** :

- _Source_ : **GitHub Actions** (pas de branche `gh-pages`).
- _Custom domain_ : `portfolio.pierrick-delamotte.space`, avec _Enforce HTTPS_. Le fichier `public/CNAME` est copié dans chaque build.

### Environnement `github-pages`

**Settings → Environments → github-pages → Deployment branches and tags** : **Selected branches and tags**, avec deux règles :

- le tag `[0-9][0-9][0-9][0-9].*`, pour les déploiements du workflow `Release` ;
- la branche `master`, pour le workflow `Rollback` lancé à la main depuis `master`.

Tout autre déploiement sur Pages, depuis une branche de travail par exemple, est refusé.

### Sécurité du code

À régler dans **Settings → Advanced Security** (_Dependabot_) :

- **Dependabot alerts** activé, avec les règles d'auto-triage par défaut.
- **Dependabot malware alerts** activé.
- **Dependabot security updates** activé : une PR de correctif est ouverte pour chaque alerte. GitHub l'ouvre toujours vers la branche par défaut (`master`) et ignore `target-branch` : la fusionner dans `master`, le workflow `Sync dev` reporte ensuite le correctif dans `dev`.
- **Grouped security updates** activé.
- Les _version updates_ sont pilotées par `.github/dependabot.yml`.

### Secrets

À régler dans **Settings → Secrets and variables → Actions → Repository secrets** :

| Secret                  | Utilisé par                          | Contenu                                                                                                                                                                                               |
| ----------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | `Tests` (preview), `Preview cleanup` | Jeton d'API Cloudflare (_My Profile → API Tokens_) avec la permission de compte **Cloudflare Pages : Edit**                                                                                           |
| `CLOUDFLARE_ACCOUNT_ID` | `Tests` (preview), `Preview cleanup` | Identifiant du compte Cloudflare (tableau de bord, _Account ID_)                                                                                                                                      |
| `PROJECT_TOKEN`         | `Project status`                     | PAT classique avec le seul scope `project`, qui met à jour la colonne _Status_ du GitHub Project selon l'état des PR                                                                                  |
| `SYNC_TOKEN`            | `Sync dev`                           | PAT _fine-grained_ limité à ce dépôt, permissions **Contents**, **Pull requests** et **Workflows** en lecture/écriture : pousse `sync/master-to-dev`, ouvre la PR vers `dev` et active son auto-merge |

Le `GITHUB_TOKEN` fourni par Actions suffit pour le reste (commentaire de preview, archive de release, déploiement Pages).
