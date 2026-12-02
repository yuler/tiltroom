import {
  Aperture,
  ArrowUpRight,
  Compass,
  Hand,
  Layers,
  QrCode,
  ShieldCheck,
  Smartphone,
  Watch,
} from "lucide-react";
import type { ReactNode } from "react";
import { InteractiveWatchDemo } from "@/components/InteractiveWatchDemo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { InstallQr } from "@/components/InstallQr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useI18n } from "@/i18n";
import type { MechanismCopy } from "@/i18n/messages/types";
import { APP_META, SITE_LINKS } from "@/lib/constants";

const MECHANISM_SWATCHES: Record<MechanismCopy["id"], ReactNode> = {
  marble: (
    <svg viewBox="0 0 32 32" className="h-8 w-8 rounded-xl" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#1e1b17" />
      <circle cx="16" cy="16" r="8.5" fill="#e7c27a" />
      <circle cx="16" cy="16" r="4.5" fill="none" stroke="#fff4d2" strokeWidth="2.2" />
    </svg>
  ),
  key: (
    <svg viewBox="0 0 32 32" className="h-8 w-8 rounded-xl" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#1e1b17" />
      <circle cx="12.5" cy="12" r="3.8" fill="none" stroke="#e7c27a" strokeWidth="2.3" />
      <path
        d="M15.6 15.1L22.5 22M19 18.6L22 17"
        stroke="#e7c27a"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  ),
  door: (
    <svg viewBox="0 0 32 32" className="h-8 w-8 rounded-xl" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#1e1b17" />
      <rect x="9" y="5.5" width="14" height="21" rx="3" fill="#d7b56a" />
      <circle cx="16" cy="15.5" r="2.2" fill="#19140d" />
    </svg>
  ),
  hole: (
    <svg viewBox="0 0 32 32" className="h-8 w-8 rounded-xl" aria-hidden="true">
      <defs>
        <radialGradient id="hole-pit" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" />
          <stop offset="100%" stopColor="#38130e" />
        </radialGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="#1e1b17" />
      <circle
        cx="16"
        cy="16"
        r="8.8"
        fill="url(#hole-pit)"
        stroke="#e06b47"
        strokeWidth="2.4"
      />
    </svg>
  ),
  crate: (
    <svg viewBox="0 0 32 32" className="h-8 w-8 rounded-xl" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#1e1b17" />
      <rect
        x="6.5"
        y="6.5"
        width="19"
        height="19"
        rx="3"
        fill="#8b5a32"
        stroke="#ad7847"
        strokeWidth="1.6"
      />
    </svg>
  ),
  wall: (
    <svg viewBox="0 0 32 32" className="h-8 w-8 rounded-xl" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#413b32" />
      <rect x="2" y="2" width="28" height="3" rx="1.5" fill="#574d41" fillOpacity="0.85" />
    </svg>
  ),
};

export function LandingPage() {
  const { t, pagePath } = useI18n();
  const { hero, mechanic, features, install } = t.landing;

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-foreground">
      <SiteHeader />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-5xl px-5 pt-14 pb-16 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
              <Badge variant="default">{hero.storeBadge}</Badge>
              <Badge variant="neutral">
                <Watch className="h-3.5 w-3.5" />
                {hero.watchOnlyBadge}
              </Badge>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl sm:leading-[1.08]">
              {hero.titleLine1}
              <span className="block text-muted-foreground sm:inline">
                {hero.titleLine2}
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-xl sm:leading-8">
              {hero.subtitleBefore}
              <strong className="font-semibold text-foreground">
                {hero.subtitleHighlight}
              </strong>
              {hero.subtitleAfter}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={SITE_LINKS.appStore}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 text-[15px] font-semibold text-primary-foreground shadow-sm transition-all hover:bg-[#0077ed] active:scale-[0.98] sm:w-auto"
              >
                <span>{hero.ctaPrimary}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <Dialog>
                <DialogTrigger
                  render={
                    <Button variant="outline" size="lg" className="hidden sm:inline-flex">
                      <QrCode className="h-4 w-4" />
                      <span>{hero.ctaQr}</span>
                    </Button>
                  }
                />
                <DialogContent className="text-center">
                  <DialogTitle>{hero.qrDialogTitle}</DialogTitle>
                  <DialogDescription>{hero.qrDialogDesc}</DialogDescription>
                  <div className="mt-6 flex justify-center">
                    <InstallQr url={SITE_LINKS.appStore} size={184} />
                  </div>
                  <a
                    href={SITE_LINKS.appStore}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <span>{hero.qrDialogDirectLink}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Interactive Apple Watch + Right-side Gyroscope Demo */}
          <div id="demo" className="mt-12 scroll-mt-20">
            <InteractiveWatchDemo />
          </div>
        </section>

        {/* PV Section: Gravity Shutter Two-Step Mechanic */}
        <section
          id="mechanic"
          className="scroll-mt-20 border-y border-black/[0.06] bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-primary uppercase">
                {mechanic.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {mechanic.heading}
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {mechanic.lead}
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <Card className="bg-[#f5f5f7]/70 shadow-none">
                <CardContent className="flex h-full flex-col justify-between p-8">
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-champagne text-champagne-ink">
                      <Compass className="h-6 w-6" />
                    </div>
                    <p className="mt-6 text-xs font-semibold tracking-wider text-muted-foreground">
                      {mechanic.step1Tag}
                    </p>
                    <h3 className="mt-1.5 text-2xl font-bold tracking-tight">
                      {mechanic.step1Title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {mechanic.step1Body}
                    </p>
                  </div>
                  <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white px-4 py-3 text-xs text-muted-foreground">
                    {mechanic.step1Note}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-graphite text-white shadow-lg">
                <CardContent className="flex h-full flex-col justify-between p-8">
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-champagne text-graphite">
                      <Aperture className="h-6 w-6" />
                    </div>
                    <p className="mt-6 text-xs font-semibold tracking-wider text-champagne">
                      {mechanic.step2Tag}
                    </p>
                    <h3 className="mt-1.5 text-2xl font-bold tracking-tight">
                      {mechanic.step2Title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-white/72">
                      {mechanic.step2Body}
                    </p>
                  </div>
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-xs text-white/75">
                    {mechanic.step2Note}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-primary uppercase">
                {features.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {features.heading}
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {features.lead}
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-6">
              {/* Large Card 1: 6 Puzzle Elements */}
              <Card className="md:col-span-4">
                <CardContent className="p-8">
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                    <Layers className="h-4 w-4" />
                    <span>{features.mechanismsBadge}</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight">
                    {features.mechanismsTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {features.mechanismsDesc}
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {features.mechanisms.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 rounded-2xl bg-[#f5f5f7] p-3.5"
                      >
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-2xs">
                          {MECHANISM_SWATCHES[item.id]}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Tall Card 2: Watch-only */}
              <Card className="md:col-span-2">
                <CardContent className="flex h-full flex-col justify-between p-8">
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Watch className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-2xl font-bold tracking-tight">
                      {features.watchOnlyTitle}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {features.watchOnlyDesc}
                    </p>
                  </div>
                  <div className="mt-6 border-t border-border/80 pt-4 text-xs font-medium text-muted-foreground">
                    {features.watchOsCompat}
                  </div>
                </CardContent>
              </Card>

              {/* Bottom 3 Compact Bento Cards */}
              <Card className="md:col-span-2">
                <CardContent className="p-7">
                  <p className="text-4xl font-bold tracking-tight text-foreground">
                    {features.levelsCount(APP_META.totalLevels)}
                  </p>
                  <h3 className="mt-2 text-base font-bold">
                    {features.levelsTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {features.levelsDesc}
                  </p>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardContent className="p-7">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-foreground">
                    <Hand className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold">
                    {features.swipeTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {features.swipeDesc}
                  </p>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardContent className="p-7">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold">
                    {features.privacyTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {features.privacyDesc}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Bottom App Store CTA Banner */}
        <section id="install" className="scroll-mt-20 pb-20 sm:pb-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="overflow-hidden rounded-[36px] bg-graphite p-8 text-white shadow-xl sm:p-12">
              <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
                <div>
                  <Badge variant="champagne">{install.badge}</Badge>
                  <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                    {install.heading}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
                    {install.lead}
                  </p>

                  <div className="mt-7 grid gap-4 sm:grid-cols-3">
                    {install.steps.map((s) => (
                      <div
                        key={s.step}
                        className="rounded-2xl border border-white/10 bg-white/[0.05] p-4"
                      >
                        <span className="font-mono text-xs font-semibold text-champagne">
                          {s.step}
                        </span>
                        <h3 className="mt-1.5 text-sm font-bold text-white">
                          {s.title}
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-white/65">
                          {s.desc}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <a
                      href={SITE_LINKS.appStore}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#1d1d1f] transition-colors hover:bg-white/90 sm:h-11"
                    >
                      <Smartphone className="h-4 w-4" />
                      <span>{install.openAppStore}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href={pagePath("support")}
                      className="inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10"
                    >
                      {install.supportCta}
                    </a>
                  </div>
                </div>

                <div className="hidden justify-center sm:flex lg:justify-end">
                  <InstallQr url={SITE_LINKS.appStore} size={172} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
