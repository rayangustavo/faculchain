import { z } from "zod";

export const SafeHttpUrlSchema = z
  .string()
  .url()
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must use the https:// protocol" }
  );

export const DifficultySchema = z.enum(["beginner", "intermediate", "advanced"]);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const ResourceTypeSchema = z.enum([
  "docs",
  "video",
  "article",
  "paper",
  "course",
  "book",
  "tool",
]);
export type ResourceType = z.infer<typeof ResourceTypeSchema>;

export const LanguageTagSchema = z.enum(["pt", "en"]);
export type LanguageTag = z.infer<typeof LanguageTagSchema>;

export const TopicResourceSchema = z.object({
  title: z.string().min(2),
  url: SafeHttpUrlSchema,
  type: ResourceTypeSchema,
  language: LanguageTagSchema.default("en"),
  free: z.boolean().default(true),
});
export type TopicResource = z.infer<typeof TopicResourceSchema>;

export const TopicSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Topic ID must be lowercase kebab-case"),
  title: z.string().min(2),
  summary: z.string().min(10),
  estimatedMinutes: z.number().int().positive(),
  prerequisites: z.array(z.string()).default([]),
  subtopics: z.array(z.string().min(2)).min(1),
  resources: z.array(TopicResourceSchema).min(1),
  quizId: z.string().optional(),
  flashcardTag: z.string().optional(),
});
export type Topic = z.infer<typeof TopicSchema>;

export const StageSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Stage ID must be lowercase kebab-case"),
  order: z.number().int().positive(),
  title: z.string().min(2),
  description: z.string().min(10),
  topics: z.array(TopicSchema).min(1),
});
export type Stage = z.infer<typeof StageSchema>;

export const RoadmapSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().positive(),
  title: z.string().min(2),
  subtitle: z.string().min(5),
  description: z.string().min(15),
  accentColor: z.string().default("amber"),
  estimatedHours: z.number().int().positive(),
  difficulty: DifficultySchema,
  prerequisites: z.array(z.string()).default([]),
  stages: z.array(StageSchema).min(1),
});
export type Roadmap = z.infer<typeof RoadmapSchema>;

export const QuizQuestionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  prompt: z.string().min(5),
  options: z.array(z.string().min(1)).min(2).max(6),
  correctIndex: z.number().int().nonnegative(),
  explanation: z.string().min(10),
  topicId: z.string().optional(),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

export const QuizSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    roadmapSlug: z.string().min(2),
    title: z.string().min(3),
    description: z.string().min(10),
    difficulty: DifficultySchema,
    questions: z.array(QuizQuestionSchema).min(1),
  })
  .refine(
    (quiz) =>
      quiz.questions.every((q) => q.correctIndex < q.options.length),
    { message: "correctIndex must be smaller than options.length" }
  );
export type Quiz = z.infer<typeof QuizSchema>;

export const FlashcardSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  topicId: z.string().min(2),
  front: z.string().min(3),
  back: z.string().min(3),
  difficulty: DifficultySchema,
  tags: z.array(z.string()).default([]),
});
export type Flashcard = z.infer<typeof FlashcardSchema>;

export const FlashcardDeckSchema = z.object({
  roadmapSlug: z.string().min(2),
  title: z.string().min(2),
  cards: z.array(FlashcardSchema).min(1),
});
export type FlashcardDeck = z.infer<typeof FlashcardDeckSchema>;

export const CourseItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  provider: z.string().min(2),
  url: SafeHttpUrlSchema,
  description: z.string().min(10),
  track: z.string().min(2),
  difficulty: DifficultySchema,
  language: LanguageTagSchema,
  free: z.boolean().default(true),
  estimatedHours: z.number().int().positive().optional(),
});
export type CourseItem = z.infer<typeof CourseItemSchema>;
export const CoursesFileSchema = z.object({ items: z.array(CourseItemSchema) });

export const BookItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  authors: z.string().min(2),
  year: z.number().int().min(1970).max(2035),
  url: SafeHttpUrlSchema,
  description: z.string().min(10),
  track: z.string().min(2),
  difficulty: DifficultySchema,
  language: LanguageTagSchema,
  free: z.boolean().default(true),
});
export type BookItem = z.infer<typeof BookItemSchema>;
export const BooksFileSchema = z.object({ items: z.array(BookItemSchema) });

export const PaperItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  authors: z.string().min(2),
  year: z.number().int().min(1970).max(2035),
  url: SafeHttpUrlSchema,
  summary: z.string().min(10),
  track: z.string().min(2),
  difficulty: DifficultySchema,
  language: LanguageTagSchema.default("en"),
});
export type PaperItem = z.infer<typeof PaperItemSchema>;
export const PapersFileSchema = z.object({ items: z.array(PaperItemSchema) });

export const ProjectItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  description: z.string().min(10),
  track: z.string().min(2),
  difficulty: DifficultySchema,
  stack: z.array(z.string()).min(1),
  objectives: z.array(z.string()).min(1),
  referenceUrl: SafeHttpUrlSchema.optional(),
});
export type ProjectItem = z.infer<typeof ProjectItemSchema>;
export const ProjectsFileSchema = z.object({ items: z.array(ProjectItemSchema) });

export const ArticleCategorySchema = z.enum([
  "classic",
  "deep-dive",
  "post-mortem",
  "architecture",
  "essay",
]);
export type ArticleCategory = z.infer<typeof ArticleCategorySchema>;

export const ArticleItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Article ID must be lowercase kebab-case"),
  title: z.string().min(2),
  authors: z.string().min(2),
  source: z.string().min(2),
  year: z.number().int().min(1970).max(2035),
  url: SafeHttpUrlSchema,
  summary: z.string().min(10),
  whyRead: z.string().min(10),
  keyTakeaways: z.array(z.string().min(3)).min(1),
  track: z.string().min(2),
  category: ArticleCategorySchema,
  difficulty: DifficultySchema,
  language: LanguageTagSchema.default("en"),
  readingMinutes: z.number().int().positive(),
  classic: z.boolean().default(false),
  relatedTopicIds: z.array(z.string()).default([]),
});
export type ArticleItem = z.infer<typeof ArticleItemSchema>;
export const ArticlesFileSchema = z.object({ items: z.array(ArticleItemSchema) });
