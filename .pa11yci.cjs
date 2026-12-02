const { sitemapPaths } = require("./scripts/sitemap-urls.cjs");

module.exports = {
  defaults: {
    runners: ["axe"],
    standard: "WCAG2AA",
    timeout: 60000,
    chromeLaunchConfig: {
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    },
  },
  // Toutes les pages du sitemap, servies par `npm run serve`
  urls: sitemapPaths().map((path) => `http://localhost:8080${path}`),
};
