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
import { APP_META, SITE_LINKS } from "@/lib/constants";
import {
  legalUpdated,
  privacyLead,
  privacySections,
  supportFaqs,
  supportLead,
  termsLead,
  termsSections,
} from "@/legalCopy";

export type LegalPageKind = "privacy" | "terms" | "support";

export function LegalPage({ kind }: { kind: LegalPageKind }) {
  return (
    <div className="min-h-screen bg-[#f5f5f7] text-foreground">
      <SiteHeader isSubpage />

      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>返回 Tiltroom 首页</span>
        </a>

        {kind === "privacy" && (
          <article className="mt-6 space-y-6">
            <div>
              <Badge variant="default">
                <ShieldCheck className="h-3.5 w-3.5" />
                零数据收集
              </Badge>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                隐私政策
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {legalUpdated} · {APP_META.name}（{APP_META.bundleId}）
              </p>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {privacyLead}
              </p>
            </div>

            <Card>
              <CardContent className="space-y-6 p-7 text-sm leading-7 text-muted-foreground sm:p-9">
                {privacySections.map((section) => (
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
                  <h2 className="text-base font-bold text-foreground">5. 联系我们</h2>
                  <p className="mt-2">
                    隐私问题请写邮件到{" "}
                    <a
                      href={`mailto:${SITE_LINKS.supportEmail}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {SITE_LINKS.supportEmail}
                    </a>
                    ，或到{" "}
                    <a
                      href={SITE_LINKS.issues}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary hover:underline"
                    >
                      GitHub Issues
                    </a>
                    。
                  </p>
                </section>
              </CardContent>
            </Card>
          </article>
        )}

        {kind === "terms" && (
          <article className="mt-6 space-y-6">
            <div>
              <Badge variant="neutral">使用条款</Badge>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                用户协议
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {legalUpdated} · {APP_META.name}（{APP_META.bundleId}）
              </p>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {termsLead}
              </p>
            </div>

            <Card>
              <CardContent className="space-y-6 p-7 text-sm leading-7 text-muted-foreground sm:p-9">
                {termsSections.map((section) => (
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
              <Badge variant="default">技术支持</Badge>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                支持与常见问题
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">{legalUpdated}</p>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {supportLead}
              </p>
            </div>

            <Card>
              <CardContent className="p-7 sm:p-9">
                <h2 className="text-base font-bold text-foreground">
                  常见问题（FAQ）
                </h2>
                <Accordion className="mt-3">
                  {supportFaqs.map((item, index) => (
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
                    提交问题或功能建议
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    邮件{" "}
                    <a
                      href={`mailto:${SITE_LINKS.supportEmail}`}
                      className="font-medium text-foreground hover:underline"
                    >
                      {SITE_LINKS.supportEmail}
                    </a>
                    ，或前往 GitHub Issues。请附上 Apple Watch 型号与 watchOS 版本。
                  </p>
                </div>
                <a
                  href={SITE_LINKS.issues}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#1d1d1f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#333336]"
                >
                  <Github className="h-4 w-4" />
                  <span>前往 GitHub Issues</span>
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
