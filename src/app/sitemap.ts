import type { MetadataRoute } from "next";
import { getArticles, getQuizzes, getRoadmaps } from "@/lib/content/loader";
import { routing } from "@/i18n/routing";
import { SITE_CONFIG } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.siteUrl;
  const staticPaths = [
    "",
    "/roadmaps",
    "/quizzes",
    "/flashcards",
    "/courses",
    "/books",
    "/papers",
    "/articles",
    "/projects",
    "/progress",
    "/about",
    "/changelog",
  ];

  const roadmaps = getRoadmaps("pt");
  const quizzes = getQuizzes("pt");
  const articles = getArticles("pt").data;
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const p of staticPaths) {
      entries.push({ url: `${base}/${locale}${p}`, lastModified: new Date() });
    }
    for (const { data: r } of roadmaps) {
      entries.push({
        url: `${base}/${locale}/roadmaps/${r.slug}`,
        lastModified: new Date(),
      });
      for (const s of r.stages) {
        for (const tp of s.topics) {
          entries.push({
            url: `${base}/${locale}/roadmaps/${r.slug}/${tp.id}`,
            lastModified: new Date(),
          });
        }
      }
    }
    for (const { data: q } of quizzes) {
      entries.push({
        url: `${base}/${locale}/quizzes/${q.id}`,
        lastModified: new Date(),
      });
    }
    for (const a of articles) {
      entries.push({
        url: `${base}/${locale}/articles/${a.id}`,
        lastModified: new Date(),
      });
    }
  }

  return entries;
}
