import { describe, expect, it } from "vitest";
import { detectCycles } from "../loader";
import { QuizSchema, SafeHttpUrlSchema } from "../schemas";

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
});
