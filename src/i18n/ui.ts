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
  "meta.title": "Pierrick Delamotte · Développeur web",
  "meta.description":
    "Portfolio de Pierrick Delamotte, développeur web : parcours, compétences et projets.",
  "nav.skip": "Aller au contenu",
  "nav.label": "Navigation principale",
  "home.hero.tagline": "Développeur web",
  "home.about.title": "À propos",
  "home.about.text": "Ce site est en cours de refonte.",
  "footer.copyright": "© Pierrick Delamotte",
} as const;

export type TranslationKey = keyof typeof fr;

export const en = {
  "meta.title": "Pierrick Delamotte · Web developer",
  "meta.description":
    "Portfolio of Pierrick Delamotte, web developer: background, skills and projects.",
  "nav.skip": "Skip to content",
  "nav.label": "Main navigation",
  "home.hero.tagline": "Web developer",
  "home.about.title": "About",
  "home.about.text": "This website is being redesigned.",
  "footer.copyright": "© Pierrick Delamotte",
} satisfies Record<TranslationKey, string>;

export const ui: Record<Lang, Record<TranslationKey, string>> = { fr, en };
