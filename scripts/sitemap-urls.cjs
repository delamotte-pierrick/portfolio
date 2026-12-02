/**
 * Liste les chemins des pages du site (/, /en/, …) à partir des sitemaps
 * générés par Astro dans dist/. Utilisé par .pa11yci.cjs et lighthouserc.cjs :
 * chaque nouvelle page est testée sans toucher à la configuration.
 * Nécessite un build préalable (npm run build).
 */
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const DIST_DIR = "dist";

function readDist(pathname) {
  try {
    return readFileSync(join(DIST_DIR, pathname), "utf8");
  } catch {
    throw new Error(
      `${join(DIST_DIR, pathname)} introuvable : lancer \`npm run build\` d'abord.`,
    );
  }
}

function locs(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1].trim()).pathname,
  );
}

/** Chemins de toutes les pages, par exemple ["/", "/en/"]. */
function sitemapPaths() {
  return locs(readDist("sitemap-index.xml")).flatMap((sitemap) =>
    locs(readDist(sitemap)),
  );
}

module.exports = { sitemapPaths };
