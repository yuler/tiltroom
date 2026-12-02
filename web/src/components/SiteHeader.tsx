import { ArrowUpRight } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/i18n";
import { APP_META, SITE_LINKS } from "@/lib/constants";

interface SiteHeaderProps {
  isSubpage?: boolean;
}

export function SiteHeader({ isSubpage = false }: SiteHeaderProps) {
  const { t, pagePath } = useI18n();

  const navItems = [
    {
      label: t.header.nav.demo,
      href: isSubpage ? pagePath("home", "#demo") : "#demo",
    },
    {
      label: t.header.nav.mechanic,
      href: isSubpage ? pagePath("home", "#mechanic") : "#mechanic",
    },
    {
      label: t.header.nav.features,
      href: isSubpage ? pagePath("home", "#features") : "#features",
    },
    {
      label: t.header.nav.install,
      href: isSubpage ? pagePath("home", "#install") : "#install",
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[#f5f5f7]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-5 sm:px-8">
        <a
          href={pagePath("home")}
          className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-80"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-graphite shadow-xs">
            <span className="h-2.5 w-2.5 rounded-full bg-marble" />
          </span>
          <span className="text-[17px] font-bold tracking-tight">
            {APP_META.name}
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-xs font-medium text-muted-foreground md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <a
            href={SITE_LINKS.appStore}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-[#0077ed] sm:h-8"
          >
            <span className="sm:hidden">{t.header.getOnAppStoreShort}</span>
            <span className="hidden sm:inline">{t.header.getOnAppStore}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}
