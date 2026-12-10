"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import {
  Blocks,
  Menu,
  Moon,
  Sun,
  X,
  Languages,
  ChevronDown,
} from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { SITE_CONFIG } from "@/lib/site";
import { CommandSearch } from "./CommandSearch";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import type { SearchEntry } from "@/lib/content/loader";

export function Header({ searchEntries }: { searchEntries: SearchEntry[] }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [libOpen, setLibOpen] = useState(false);
  const libMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!libOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        libMenuRef.current &&
        !libMenuRef.current.contains(event.target as Node)
      ) {
        setLibOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLibOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [libOpen]);

  const toggleLocale = () => {
    const nextLocale = locale === "pt" ? "en" : "pt";
    router.replace(pathname, { locale: nextLocale });
  };

  const primaryLinks = [
    { href: "/roadmaps", label: t("roadmaps") },
    { href: "/quizzes", label: t("quizzes") },
    { href: "/flashcards", label: t("flashcards") },
  ];

  const libraryLinks = [
    { href: "/articles", label: t("articles") },
    { href: "/papers", label: t("papers") },
    { href: "/books", label: t("books") },
    { href: "/courses", label: t("courses") },
    { href: "/projects", label: t("projects") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold tracking-tight"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-zinc-950">
              <Blocks className="h-4 w-4" />
            </span>
            <span className="text-lg">
              Facul<span className="text-amber-500">Chain</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {primaryLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}

            <div ref={libMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLibOpen((o) => !o)}
                aria-expanded={libOpen}
                aria-haspopup="menu"
                className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                {t("library")}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {libOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-1 w-44 rounded-lg border border-border bg-card p-1 shadow-lg"
                >
                  {libraryLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setLibOpen(false)}
                      className="block rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/progress"
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              {t("progress")}
            </Link>
            <Link
              href="/about"
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              {t("about")}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <CommandSearch entries={searchEntries} />

          <button
            type="button"
            onClick={toggleLocale}
            className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 font-mono text-xs font-medium uppercase text-muted-foreground transition hover:bg-muted hover:text-foreground"
            title="PT / EN"
          >
            <Languages className="h-3.5 w-3.5" />
            {locale}
          </button>

          <button
            type="button"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 hidden dark:block" />
            <Moon className="h-4 w-4 block dark:hidden" />
          </button>

          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground sm:flex"
            aria-label="GitHub"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground md:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {[...primaryLinks, ...libraryLinks, { href: "/progress", label: t("progress") }, { href: "/about", label: t("about") }, { href: "/changelog", label: t("changelog") }].map(
              (item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
