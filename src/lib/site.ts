export const SITE_CONFIG = {
  name: "FaculChain",
  repoOwner: "rayangustavo",
  repoName: "faculchain",
  githubUrl: "https://github.com/rayangustavo/faculchain",
  newIssueUrl: "https://github.com/rayangustavo/faculchain/issues/new/choose",
  suggestResourceUrl:
    "https://github.com/rayangustavo/faculchain/issues/new?template=suggest-resource.yml",
  translationIssueUrl:
    "https://github.com/rayangustavo/faculchain/issues/new?template=translation.yml",
  editContentBaseUrl:
    "https://github.com/rayangustavo/faculchain/blob/main/content",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://faculchain.vercel.app",
} as const;
