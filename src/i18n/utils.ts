import {
  defaultLang,
  languages,
  ui,
  type Lang,
  type TranslationKey,
} from "./ui";

export const locales = Object.keys(languages) as Lang[];

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && value in languages;
}

/** Langue de la page courante, à partir de `Astro.currentLocale`. */
export function getLang(currentLocale: string | undefined): Lang {
  return isLang(currentLocale) ? currentLocale : defaultLang;
}

export function useTranslations(lang: Lang) {
  return (key: TranslationKey): string => ui[lang][key];
}

/**
 * Chemin de la page sans préfixe de langue, à passer à `getRelativeLocaleUrl`.
 * "/en/projets/" → "projets/" ; "/" → ""
 */
export function pathWithoutLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  const segments =
    isLang(first) && first !== defaultLang ? rest : [first, ...rest];
  return segments.join("/");
}
