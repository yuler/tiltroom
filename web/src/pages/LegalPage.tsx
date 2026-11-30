import { ArrowLeft, ArrowUpRight, Github, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useI18n } from "@/i18n";
import { APP_META, SITE_LINKS } from "@/lib/constants";

export type LegalPageKind = "privacy" | "terms" | "support";

export function LegalPage({ kind }: { kind: LegalPageKind }) {
  const { t, pagePath } = useI18n();
  const { legal } = t;

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-foreground">
      <SiteHeader isSubpage />

      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <a
          href={pagePath("home")}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{legal.backHome}</span>
        </a>

        {kind === "privacy" && (
          <article className="mt-6 space-y-6">
            <div>
              <Badge variant="default">
                <ShieldCheck className="h-3.5 w-3.5" />
                {legal.privacy.badge}
              </Badge>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {legal.privacy.title}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {legal.privacy.updatedMeta(APP_META.name, APP_META.bundleId)}
              </p>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {legal.privacy.lead}
              </p>
            </div>

            <Card>
              <CardContent className="space-y-6 p-7 text-sm leading-7 text-muted-foreground sm:p-9">
                {legal.privacy.sections.map((section) => (
                  <section key={section.heading}>
                    <h2 className="text-base font-bold text-foreground">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="mt-2">
                        {paragraph}
                      </p>
                    ))}
                  </section>
                ))}

                <section>
                  <h2 className="text-base font-bold text-foreground">
                    {legal.privacy.contactHeading}
                  </h2>
                  <p className="mt-2">
                    {legal.privacy.contactBeforeEmail}
                    <a
                      href={`mailto:${SITE_LINKS.supportEmail}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {SITE_LINKS.supportEmail}
                    </a>
                    {legal.privacy.contactBetweenLinks}
                    <a
                      href={SITE_LINKS.issues}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary hover:underline"
                    >
                      GitHub Issues
                    </a>
                    {legal.privacy.contactAfterIssues}
                  </p>
                </section>
              </CardContent>
            </Card>
          </article>
        )}

        {kind === "terms" && (
          <article className="mt-6 space-y-6">
            <div>
              <Badge variant="neutral">{legal.terms.badge}</Badge>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {legal.terms.title}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {legal.terms.updatedMeta(APP_META.name, APP_META.bundleId)}
              </p>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {legal.terms.lead}
              </p>
            </div>

            <Card>
              <CardContent className="space-y-6 p-7 text-sm leading-7 text-muted-foreground sm:p-9">
                {legal.terms.sections.map((section) => (
                  <section key={section.heading}>
                    <h2 className="text-base font-bold text-foreground">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="mt-2">
                        {paragraph}
                      </p>
                    ))}
                  </section>
                ))}
              </CardContent>
            </Card>
          </article>
        )}

        {kind === "support" && (
          <article className="mt-6 space-y-6">
            <div>
              <Badge variant="default">{legal.support.badge}</Badge>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {legal.support.title}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {legal.updatedDate}
              </p>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {legal.support.lead}
              </p>
            </div>

            <Card>
              <CardContent className="p-7 sm:p-9">
                <h2 className="text-base font-bold text-foreground">
                  {legal.support.faqHeading}
                </h2>
                <Accordion className="mt-3">
                  {legal.support.faqs.map((item, index) => (
                    <AccordionItem key={item.q} value={`faq-${index}`}>
                      <AccordionTrigger>{item.q}</AccordionTrigger>
                      <AccordionContent>{item.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col justify-between gap-5 p-7 sm:flex-row sm:items-center sm:p-9">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    {legal.support.feedbackHeading}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {legal.support.feedbackBeforeEmail}
                    <a
                      href={`mailto:${SITE_LINKS.supportEmail}`}
                      className="font-medium text-foreground hover:underline"
                    >
                      {SITE_LINKS.supportEmail}
                    </a>
                    {legal.support.feedbackAfterEmail}
                  </p>
                </div>
                <a
                  href={SITE_LINKS.issues}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#1d1d1f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#333336]"
                >
                  <Github className="h-4 w-4" />
                  <span>{legal.support.feedbackButton}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
          </article>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
