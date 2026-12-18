import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

const BASE_URL = "";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/pulse", changefreq: "monthly", priority: "0.8" },
          { path: "/docs", changefreq: "monthly", priority: "0.7" },
          { path: "/aptitude", changefreq: "monthly", priority: "0.6" },
          { path: "/aptitude/matrix-reasoning", changefreq: "monthly", priority: "0.5" },
          { path: "/aptitude/matrigma", changefreq: "monthly", priority: "0.5" },
          { path: "/aptitude/number-series", changefreq: "monthly", priority: "0.5" },
          { path: "/aptitude/reading", changefreq: "monthly", priority: "0.5" },
          { path: "/aptitude/personality", changefreq: "monthly", priority: "0.5" },
          { path: "/aptitude/cognitive", changefreq: "monthly", priority: "0.5" },
          { path: "/aptitude/serpentine-sequence", changefreq: "monthly", priority: "0.5" },
          { path: "/auth", changefreq: "yearly", priority: "0.5" },
        ];
        const urls = entries.map(
          (e) =>
            `  <url>\n    <loc>${BASE_URL}${e.path}</loc>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
        );
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
