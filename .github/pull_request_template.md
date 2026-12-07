<!-- markdownlint-disable-file first-line-heading -->
<!--
Titre de la PR : <type>(#<issue>) - <description>, en anglais, par exemple « feat(#12) - Add projects page ».
Il devient le message du commit squashé sur dev (voir CONTRIBUTING.md).
-->

## Description

<!-- Ce que change la PR, et pourquoi. -->

Closes #

## Captures avant / après

<!-- Pour tout changement visible. Supprimer la section sinon. -->

| Avant | Après |
| ----- | ----- |
|       |       |

## Checklist

- [ ] La branche suit la convention `<type>/<issue>/<sujet>` et part de `dev` à jour
- [ ] `npm run lint` passe en local
- [ ] Le site a été construit (`npm run build`) et vérifié avec `npm run preview`
- [ ] Les tests passent en local si le changement les concerne (`npm run validate`, `npm run rgaa`, `npm run lighthouse`)
- [ ] Accessibilité vérifiée au clavier : tout est atteignable avec Tab / Maj+Tab, le focus est visible, l'ordre est logique, rien ne bloque le focus
- [ ] Accessibilité vérifiée au lecteur d'écran (NVDA ou VoiceOver) : les éléments interactifs sont annoncés avec leur rôle et leur état
- [ ] Rendu vérifié en desktop (1 440 px), tablette (768 px) et mobile (390 px), y compris aux largeurs intermédiaires, en thème clair et sombre
- [ ] Zoom du texte à 200 % sans perte de contenu ni défilement horizontal
- [ ] Les interactions ajoutées (menu, slider, bouton…) ont leurs tests automatiques
- [ ] Les textes sont traduits en `fr` et en `en` (`src/i18n/ui.ts`)
- [ ] Les captures avant / après sont jointes (changement visible)
- [ ] La documentation (README, CONTRIBUTING, ADR) est à jour si nécessaire
