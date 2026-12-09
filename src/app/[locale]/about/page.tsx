import { getTranslations, setRequestLocale } from "next-intl/server";
import { GitPullRequest, HeartHandshake } from "lucide-react";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { Badge, Card } from "@/components/ui/primitives";
import { SITE_CONFIG } from "@/lib/site";
import type { AppLocale } from "@/i18n/routing";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("about");
  const common = await getTranslations("common");

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-3">
        <Badge variant="amber">{common("openSource")}</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>

      <Card className="p-6 space-y-3">
        <h2 className="text-xl font-bold">{t("missionTitle")}</h2>
        <p className="leading-relaxed text-muted-foreground">
          {t("missionBody")}
        </p>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-amber-500" />
          <h2 className="text-xl font-bold">{t("openSourceTitle")}</h2>
        </div>
        <p className="leading-relaxed text-muted-foreground">
          {t("openSourceBody")}
        </p>

        <div className="space-y-2 pt-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            {t("howToContribute")}
          </h3>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>{t("step1")}</li>
            <li>{t("step2")}</li>
            <li>{t("step3")}</li>
          </ol>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
          >
            <GitHubIcon className="h-4 w-4" />
            {common("contributeGithub")}
          </a>
          <a
            href={SITE_CONFIG.newIssueUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted"
          >
            <GitPullRequest className="h-4 w-4" />
            {common("suggestResource")}
          </a>
        </div>
      </Card>
    </div>
  );
}
