/**
 * Traductions de l'interface et du contenu.
 * Le français est la référence : `en` doit avoir exactement les mêmes clés,
 * sinon `astro check` (TypeScript) échoue.
 */
export const languages = {
  fr: "Français",
  en: "English",
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = "fr";

export const fr = {
  "meta.title": "Pierrick Delamotte · Site en maintenance",
  "meta.description":
    "Le portfolio de Pierrick Delamotte est en cours de refonte.",
  "maintenance.title": "Site en maintenance",
  "maintenance.text": "Le portfolio est en cours de refonte. Revenez bientôt !",
} as const;

export type TranslationKey = keyof typeof fr;

export const en = {
  "meta.title": "Pierrick Delamotte · Under maintenance",
  "meta.description": "Pierrick Delamotte's portfolio is being redesigned.",
  "maintenance.title": "Under maintenance",
  "maintenance.text": "The portfolio is being redesigned. Come back soon!",
} satisfies Record<TranslationKey, string>;

export const ui: Record<Lang, Record<TranslationKey, string>> = { fr, en };
