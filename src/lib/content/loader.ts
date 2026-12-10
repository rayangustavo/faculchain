import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { z } from "zod";
import {
  ArticlesFileSchema,
  BooksFileSchema,
  CoursesFileSchema,
  FlashcardDeckSchema,
  PapersFileSchema,
  ProjectsFileSchema,
  QuizSchema,
  RoadmapSchema,
  type ArticleItem,
  type BookItem,
  type CourseItem,
  type FlashcardDeck,
  type PaperItem,
  type ProjectItem,
  type Quiz,
  type Roadmap,
  type Topic,
} from "./schemas";
import type { AppLocale } from "@/i18n/routing";

const CONTENT_ROOT = path.join(process.cwd(), "content");
const DEFAULT_LOCALE: AppLocale = "pt";

export interface LocalizedResult<T> {
  data: T;
  isFallback: boolean;
  sourceFile: string;
}

function readYamlFile<T>(filePath: string, schema: z.ZodType<T>): T {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = YAML.parse(raw);
  return schema.parse(parsed);
}

function listYamlFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
    .sort();
}

function resolveLocalizedFile(
  locale: AppLocale,
  relativePath: string
): { fullPath: string; isFallback: boolean; sourceFile: string } {
  const target = path.join(CONTENT_ROOT, locale, relativePath);
  if (fs.existsSync(target)) {
    return {
      fullPath: target,
      isFallback: false,
      sourceFile: `${locale}/${relativePath}`,
    };
  }
  const fallback = path.join(CONTENT_ROOT, DEFAULT_LOCALE, relativePath);
  return {
    fullPath: fallback,
    isFallback: locale !== DEFAULT_LOCALE,
    sourceFile: `${DEFAULT_LOCALE}/${relativePath}`,
  };
}

export function getRoadmaps(locale: AppLocale): LocalizedResult<Roadmap>[] {
  const baseDir = path.join(CONTENT_ROOT, DEFAULT_LOCALE, "roadmaps");
  const files = listYamlFiles(baseDir);

  return files
    .map((file) => {
      const resolved = resolveLocalizedFile(locale, path.join("roadmaps", file));
      const data = readYamlFile(resolved.fullPath, RoadmapSchema);
      return {
        data,
        isFallback: resolved.isFallback,
        sourceFile: resolved.sourceFile,
      };
    })
    .sort((a, b) => a.data.order - b.data.order);
}

export function getRoadmapBySlug(
  locale: AppLocale,
  slug: string
): LocalizedResult<Roadmap> | null {
  const all = getRoadmaps(locale);
  return all.find((r) => r.data.slug === slug) ?? null;
}

export function getTopicById(
  locale: AppLocale,
  slug: string,
  topicId: string
): {
  roadmap: LocalizedResult<Roadmap>;
  stageTitle: string;
  topic: Topic;
} | null {
  const roadmap = getRoadmapBySlug(locale, slug);
  if (!roadmap) return null;
  for (const stage of roadmap.data.stages) {
    const topic = stage.topics.find((t) => t.id === topicId);
    if (topic) {
      return { roadmap, stageTitle: stage.title, topic };
    }
  }
  return null;
}

export function getQuizzes(locale: AppLocale): LocalizedResult<Quiz>[] {
  const baseDir = path.join(CONTENT_ROOT, DEFAULT_LOCALE, "quizzes");
  const files = listYamlFiles(baseDir);

  return files.map((file) => {
    const resolved = resolveLocalizedFile(locale, path.join("quizzes", file));
    const data = readYamlFile(resolved.fullPath, QuizSchema);
    return {
      data,
      isFallback: resolved.isFallback,
      sourceFile: resolved.sourceFile,
    };
  });
}

export function getQuizById(
  locale: AppLocale,
  quizId: string
): LocalizedResult<Quiz> | null {
  return getQuizzes(locale).find((q) => q.data.id === quizId) ?? null;
}

export function getFlashcardDecks(
  locale: AppLocale
): LocalizedResult<FlashcardDeck>[] {
  const baseDir = path.join(CONTENT_ROOT, DEFAULT_LOCALE, "flashcards");
  const files = listYamlFiles(baseDir);

  return files.map((file) => {
    const resolved = resolveLocalizedFile(locale, path.join("flashcards", file));
    const data = readYamlFile(resolved.fullPath, FlashcardDeckSchema);
    return {
      data,
      isFallback: resolved.isFallback,
      sourceFile: resolved.sourceFile,
    };
  });
}

export function getCourses(locale: AppLocale): LocalizedResult<CourseItem[]> {
  const resolved = resolveLocalizedFile(locale, path.join("resources", "courses.yaml"));
  const parsed = readYamlFile(resolved.fullPath, CoursesFileSchema);
  return {
    data: parsed.items,
    isFallback: resolved.isFallback,
    sourceFile: resolved.sourceFile,
  };
}

export function getBooks(locale: AppLocale): LocalizedResult<BookItem[]> {
  const resolved = resolveLocalizedFile(locale, path.join("resources", "books.yaml"));
  const parsed = readYamlFile(resolved.fullPath, BooksFileSchema);
  return {
    data: parsed.items,
    isFallback: resolved.isFallback,
    sourceFile: resolved.sourceFile,
  };
}

export function getPapers(locale: AppLocale): LocalizedResult<PaperItem[]> {
  const resolved = resolveLocalizedFile(locale, path.join("resources", "papers.yaml"));
  const parsed = readYamlFile(resolved.fullPath, PapersFileSchema);
  return {
    data: parsed.items,
    isFallback: resolved.isFallback,
    sourceFile: resolved.sourceFile,
  };
}

export function getProjects(locale: AppLocale): LocalizedResult<ProjectItem[]> {
  const resolved = resolveLocalizedFile(locale, path.join("resources", "projects.yaml"));
  const parsed = readYamlFile(resolved.fullPath, ProjectsFileSchema);
  return {
    data: parsed.items,
    isFallback: resolved.isFallback,
    sourceFile: resolved.sourceFile,
  };
}

export function getArticles(locale: AppLocale): LocalizedResult<ArticleItem[]> {
  const resolved = resolveLocalizedFile(locale, path.join("resources", "articles.yaml"));
  const parsed = readYamlFile(resolved.fullPath, ArticlesFileSchema);
  return {
    data: parsed.items,
    isFallback: resolved.isFallback,
    sourceFile: resolved.sourceFile,
  };
}

export function getArticleById(
  locale: AppLocale,
  id: string
): LocalizedResult<ArticleItem> | null {
  const articles = getArticles(locale);
  const found = articles.data.find((a) => a.id === id);
  if (!found) return null;
  return {
    data: found,
    isFallback: articles.isFallback,
    sourceFile: articles.sourceFile,
  };
}

export function getArticlesByTopicId(
  locale: AppLocale,
  topicId: string
): ArticleItem[] {
  return getArticles(locale).data.filter((a) =>
    a.relatedTopicIds.includes(topicId)
  );
}

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category:
    | "roadmap"
    | "topic"
    | "quiz"
    | "course"
    | "book"
    | "paper"
    | "article"
    | "project";
  href: string;
}

export function buildSearchIndex(locale: AppLocale): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const { data: roadmap } of getRoadmaps(locale)) {
    entries.push({
      id: `roadmap:${roadmap.slug}`,
      title: roadmap.title,
      subtitle: roadmap.subtitle,
      category: "roadmap",
      href: `/roadmaps/${roadmap.slug}`,
    });
    for (const stage of roadmap.stages) {
      for (const topic of stage.topics) {
        entries.push({
          id: `topic:${topic.id}`,
          title: topic.title,
          subtitle: `${roadmap.title} · ${stage.title}`,
          category: "topic",
          href: `/roadmaps/${roadmap.slug}/${topic.id}`,
        });
      }
    }
  }

  for (const { data: quiz } of getQuizzes(locale)) {
    entries.push({
      id: `quiz:${quiz.id}`,
      title: quiz.title,
      subtitle: quiz.description,
      category: "quiz",
      href: `/quizzes/${quiz.id}`,
    });
  }

  for (const course of getCourses(locale).data) {
    entries.push({
      id: `course:${course.id}`,
      title: course.title,
      subtitle: course.provider,
      category: "course",
      href: `/courses`,
    });
  }

  for (const book of getBooks(locale).data) {
    entries.push({
      id: `book:${book.id}`,
      title: book.title,
      subtitle: book.authors,
      category: "book",
      href: `/books`,
    });
  }

  for (const paper of getPapers(locale).data) {
    entries.push({
      id: `paper:${paper.id}`,
      title: paper.title,
      subtitle: `${paper.authors} (${paper.year})`,
      category: "paper",
      href: `/papers`,
    });
  }

  for (const article of getArticles(locale).data) {
    entries.push({
      id: `article:${article.id}`,
      title: article.title,
      subtitle: `${article.authors} · ${article.source} (${article.year})`,
      category: "article",
      href: `/articles/${article.id}`,
    });
  }

  for (const project of getProjects(locale).data) {
    entries.push({
      id: `project:${project.id}`,
      title: project.title,
      subtitle: project.stack.join(", "),
      category: "project",
      href: `/projects`,
    });
  }

  return entries;
}

export function detectCycles(edges: Map<string, string[]>): string[] {
  const visited = new Set<string>();
  const inStack = new Set<string>();
  const cycles: string[] = [];

  function dfs(node: string, trail: string[]) {
    if (inStack.has(node)) {
      cycles.push([...trail, node].join(" -> "));
      return;
    }
    if (visited.has(node)) return;
    visited.add(node);
    inStack.add(node);
    for (const next of edges.get(node) ?? []) {
      dfs(next, [...trail, node]);
    }
    inStack.delete(node);
  }

  for (const node of edges.keys()) {
    if (!visited.has(node)) dfs(node, []);
  }
  return cycles;
}

export function validateContentIntegrity(locale: AppLocale = "pt"): {
  errors: string[];
  stats: {
    roadmaps: number;
    topics: number;
    quizzes: number;
    flashcards: number;
    courses: number;
    books: number;
    papers: number;
    articles: number;
    projects: number;
  };
} {
  const errors: string[] = [];

  const roadmaps = getRoadmaps(locale).map((r) => r.data);
  const quizzes = getQuizzes(locale).map((q) => q.data);
  const decks = getFlashcardDecks(locale).map((d) => d.data);
  const courses = getCourses(locale).data;
  const books = getBooks(locale).data;
  const papers = getPapers(locale).data;
  const articles = getArticles(locale).data;
  const projects = getProjects(locale).data;

  const roadmapSlugs = new Set<string>();
  const topicIds = new Set<string>();
  const quizIds = new Set<string>();
  const flashcardIds = new Set<string>();

  const roadmapEdges = new Map<string, string[]>();
  const topicEdges = new Map<string, string[]>();

  for (const r of roadmaps) {
    if (roadmapSlugs.has(r.slug)) {
      errors.push(`Duplicate roadmap slug: ${r.slug}`);
    }
    roadmapSlugs.add(r.slug);
    roadmapEdges.set(r.slug, r.prerequisites);

    for (const stage of r.stages) {
      for (const topic of stage.topics) {
        if (topicIds.has(topic.id)) {
          errors.push(`Duplicate topic id: ${topic.id}`);
        }
        topicIds.add(topic.id);
        topicEdges.set(topic.id, topic.prerequisites);
      }
    }
  }

  for (const q of quizzes) {
    if (quizIds.has(q.id)) errors.push(`Duplicate quiz id: ${q.id}`);
    quizIds.add(q.id);
    if (!roadmapSlugs.has(q.roadmapSlug)) {
      errors.push(`Quiz ${q.id} references unknown roadmapSlug: ${q.roadmapSlug}`);
    }
    for (const question of q.questions) {
      if (question.topicId && !topicIds.has(question.topicId)) {
        errors.push(
          `Quiz ${q.id} question ${question.id} references unknown topicId: ${question.topicId}`
        );
      }
    }
  }

  for (const deck of decks) {
    if (!roadmapSlugs.has(deck.roadmapSlug)) {
      errors.push(`Flashcard deck references unknown roadmapSlug: ${deck.roadmapSlug}`);
    }
    for (const card of deck.cards) {
      if (flashcardIds.has(card.id)) {
        errors.push(`Duplicate flashcard id: ${card.id}`);
      }
      flashcardIds.add(card.id);
      if (!topicIds.has(card.topicId)) {
        errors.push(`Flashcard ${card.id} references unknown topicId: ${card.topicId}`);
      }
    }
  }

  for (const r of roadmaps) {
    for (const prereq of r.prerequisites) {
      if (!roadmapSlugs.has(prereq)) {
        errors.push(`Roadmap ${r.slug} references unknown prerequisite: ${prereq}`);
      }
    }
    for (const stage of r.stages) {
      for (const topic of stage.topics) {
        for (const prereq of topic.prerequisites) {
          if (!topicIds.has(prereq)) {
            errors.push(`Topic ${topic.id} references unknown prerequisite: ${prereq}`);
          }
        }
        if (topic.quizId && !quizIds.has(topic.quizId)) {
          errors.push(`Topic ${topic.id} references unknown quizId: ${topic.quizId}`);
        }
      }
    }
  }

  const articleIds = new Set<string>();
  for (const article of articles) {
    if (articleIds.has(article.id)) {
      errors.push(`Duplicate article id: ${article.id}`);
    }
    articleIds.add(article.id);
    if (!roadmapSlugs.has(article.track)) {
      errors.push(
        `Article ${article.id} references unknown track: ${article.track}`
      );
    }
    for (const topicId of article.relatedTopicIds) {
      if (!topicIds.has(topicId)) {
        errors.push(
          `Article ${article.id} references unknown relatedTopicId: ${topicId}`
        );
      }
    }
  }

  for (const cycle of detectCycles(roadmapEdges)) {
    errors.push(`Cycle detected in roadmap prerequisites: ${cycle}`);
  }
  for (const cycle of detectCycles(topicEdges)) {
    errors.push(`Cycle detected in topic prerequisites: ${cycle}`);
  }

  return {
    errors,
    stats: {
      roadmaps: roadmaps.length,
      topics: topicIds.size,
      quizzes: quizzes.length,
      flashcards: flashcardIds.size,
      courses: courses.length,
      books: books.length,
      papers: papers.length,
      articles: articles.length,
      projects: projects.length,
    },
  };
}
