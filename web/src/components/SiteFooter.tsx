import { useI18n } from "@/i18n";
import { APP_META, SITE_LINKS } from "@/lib/constants";

export function SiteFooter() {
  const { t, pagePath } = useI18n();

  return (
    <footer className="border-t border-black/[0.08] bg-[#f5f5f7]">
      <div className="mx-auto max-w-5xl px-5 py-10 text-xs text-muted-foreground sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-black/[0.06] pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-foreground">{APP_META.name}</p>
            <p className="mt-1">{t.footer.metaLine}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-medium">
            <a
              href={pagePath("privacy")}
              className="transition-colors hover:text-foreground"
            >
              {t.footer.privacy}
            </a>
            <a
              href={pagePath("terms")}
              className="transition-colors hover:text-foreground"
            >
              {t.footer.terms}
            </a>
            <a
              href={pagePath("support")}
              className="transition-colors hover:text-foreground"
            >
              {t.footer.support}
            </a>
            <a
              href={SITE_LINKS.github}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <p>{t.footer.copyright(new Date().getFullYear())}</p>
          <p className="text-[11px] text-muted-foreground/80">
            {t.footer.trademark}
          </p>
        </div>
      </div>
    </footer>
  );
}
