import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SITE_CONFIG } from "@/lib/site";
import { Blocks } from "lucide-react";
import { GitHubIcon } from "@/components/ui/GitHubIcon";

export function Footer() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");

  return (
    <footer className="mt-16 border-t border-border bg-card/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-bold">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500 text-zinc-950">
              <Blocks className="h-4 w-4" />
            </span>
            <span>
              Facul<span className="text-amber-500">Chain</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{t("tagline")}</p>
          <p className="text-xs text-muted-foreground">
            {t("inspiredBy")} (
            <a
              href="https://www.facul.dev"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-foreground"
            >
              facul.dev
            </a>
            ) · {t("codeLicense")} · {t("contentLicense")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <Link href="/roadmaps" className="hover:text-foreground">
            {nav("roadmaps")}
          </Link>
          <Link href="/about" className="hover:text-foreground">
            {nav("about")}
          </Link>
          <Link href="/changelog" className="hover:text-foreground">
            {nav("changelog")}
          </Link>
          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-foreground"
          >
            <GitHubIcon className="h-4 w-4" />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
