import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { FlashcardStudy } from "@/components/flashcards/FlashcardStudy";
import { getFlashcardDecks } from "@/lib/content/loader";
import type { AppLocale } from "@/i18n/routing";

export default async function FlashcardsPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("flashcards");
  const decks = getFlashcardDecks(locale);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("subtitle")}</p>
      </div>

      <FallbackBanner show={decks.some((d) => d.isFallback)} />

      <Suspense fallback={null}>
        <FlashcardStudy decks={decks.map((d) => d.data)} />
      </Suspense>
    </div>
  );
}
