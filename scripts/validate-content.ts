import { validateContentIntegrity } from "../src/lib/content/loader";

function main() {
  const { errors, stats } = validateContentIntegrity("pt");

  console.log("FaculChain Content Validation Summary (pt):");
  console.log(
    `  Roadmaps: ${stats.roadmaps} | Topics: ${stats.topics} | Quizzes: ${stats.quizzes} | Flashcards: ${stats.flashcards}`
  );
  console.log(
    `  Courses: ${stats.courses} | Books: ${stats.books} | Papers: ${stats.papers} | Articles: ${stats.articles} | Projects: ${stats.projects}`
  );

  if (errors.length > 0) {
    console.error("\nContent validation failed with errors:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log("\nAll content schemas and references are valid!");
}

main();
