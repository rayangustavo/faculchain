import { describe, expect, it } from "vitest";
import {
  buildSearchIndex,
  detectCycles,
  getArticleById,
  getArticlesByTopicId,
  validateContentIntegrity,
} from "../loader";
import { ArticleItemSchema, QuizSchema, SafeHttpUrlSchema } from "../schemas";

describe("content schemas and graph integrity", () => {
  it("detects cycles in prerequisite graphs", () => {
    const graph = new Map<string, string[]>([
      ["a", ["b"]],
      ["b", ["c"]],
      ["c", ["a"]],
    ]);
    const cycles = detectCycles(graph);
    expect(cycles.length).toBeGreaterThan(0);
  });

  it("allows acyclic prerequisite graphs", () => {
    const graph = new Map<string, string[]>([
      ["fundamentals", []],
      ["bitcoin", ["fundamentals"]],
      ["ethereum", ["fundamentals"]],
      ["security-zk", ["bitcoin", "ethereum"]],
    ]);
    expect(detectCycles(graph)).toEqual([]);
  });

  it("rejects quiz where correctIndex is out of bounds", () => {
    const result = QuizSchema.safeParse({
      id: "invalid-quiz",
      roadmapSlug: "bitcoin",
      title: "Invalid Quiz",
      description: "Quiz with out-of-bounds correctIndex",
      difficulty: "beginner",
      questions: [
        {
          id: "q-1",
          prompt: "What is UTXO?",
          options: ["Option A", "Option B"],
          correctIndex: 3,
          explanation: "Explanation with more than ten chars.",
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("enforces strict https:// URLs and rejects unsafe schemes", () => {
    expect(SafeHttpUrlSchema.safeParse("https://bitcoin.org/bitcoin.pdf").success).toBe(true);
    expect(SafeHttpUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
    expect(SafeHttpUrlSchema.safeParse("data:text/html,<script>alert(1)</script>").success).toBe(false);
    expect(SafeHttpUrlSchema.safeParse("http://insecure.example.com").success).toBe(false);
  });

  it("validates curated articles schema, references, and search index", () => {
    const { errors, stats } = validateContentIntegrity("pt");
    expect(errors).toEqual([]);
    expect(stats.articles).toBeGreaterThanOrEqual(12);

    const article = getArticleById("pt", "robinson-dark-forest");
    expect(article?.data.classic).toBe(true);
    expect(article?.data.category).toBe("post-mortem");

    const topicArticles = getArticlesByTopicId("pt", "sec-common-vulns");
    expect(topicArticles.some((a) => a.id === "robinson-dark-forest")).toBe(true);

    const searchEntries = buildSearchIndex("pt");
    expect(
      searchEntries.some(
        (entry) =>
          entry.category === "article" &&
          entry.href === "/articles/robinson-dark-forest"
      )
    ).toBe(true);
  });

  it("rejects article with invalid category or empty keyTakeaways", () => {
    const result = ArticleItemSchema.safeParse({
      id: "bad-article",
      title: "Bad Article",
      authors: "Author",
      source: "Blog",
      year: 2024,
      url: "https://example.org/article",
      summary: "Valid summary with enough characters.",
      whyRead: "Valid whyRead with enough characters.",
      keyTakeaways: [],
      track: "bitcoin",
      category: "invalid-category",
      difficulty: "beginner",
      language: "en",
      readingMinutes: 10,
      classic: false,
      relatedTopicIds: [],
    });
    expect(result.success).toBe(false);
  });
});
