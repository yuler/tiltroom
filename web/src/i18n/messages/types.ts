import type { Direction } from "@/game/levels";

export interface MechanismCopy {
  readonly id: "marble" | "key" | "door" | "hole" | "crate" | "wall";
  readonly name: string;
  readonly desc: string;
}

export interface InstallStepCopy {
  readonly step: string;
  readonly title: string;
  readonly desc: string;
}

export interface LegalSectionCopy {
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

export interface FaqCopy {
  readonly q: string;
  readonly a: string;
}

export interface SiteMessages {
  readonly header: {
    readonly nav: {
      readonly demo: string;
      readonly mechanic: string;
      readonly features: string;
      readonly install: string;
    };
    readonly getOnAppStore: string;
    readonly getOnAppStoreShort: string;
    readonly switchLanguageAria: string;
  };
  readonly footer: {
    readonly metaLine: string;
    readonly privacy: string;
    readonly terms: string;
    readonly support: string;
    readonly copyright: (year: number) => string;
    readonly trademark: string;
  };
  readonly qr: {
    readonly alt: string;
    readonly loading: string;
    readonly caption: string;
  };
  readonly landing: {
    readonly hero: {
      readonly storeBadge: string;
      readonly watchOnlyBadge: string;
      readonly titleLine1: string;
      readonly titleLine2: string;
      readonly subtitleBefore: string;
      readonly subtitleHighlight: string;
      readonly subtitleAfter: string;
      readonly ctaPrimary: string;
      readonly ctaQr: string;
      readonly qrDialogTitle: string;
      readonly qrDialogDesc: string;
      readonly qrDialogDirectLink: string;
    };
    readonly mechanic: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly lead: string;
      readonly step1Tag: string;
      readonly step1Title: string;
      readonly step1Body: string;
      readonly step1Note: string;
      readonly step2Tag: string;
      readonly step2Title: string;
      readonly step2Body: string;
      readonly step2Note: string;
    };
    readonly features: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly lead: string;
      readonly mechanismsBadge: string;
      readonly mechanismsTitle: string;
      readonly mechanismsDesc: string;
      readonly mechanisms: readonly MechanismCopy[];
      readonly watchOnlyTitle: string;
      readonly watchOnlyDesc: string;
      readonly watchOsCompat: string;
      readonly levelsCount: (total: number) => string;
      readonly levelsTitle: string;
      readonly levelsDesc: string;
      readonly swipeTitle: string;
      readonly swipeDesc: string;
      readonly privacyTitle: string;
      readonly privacyDesc: string;
    };
    readonly install: {
      readonly badge: string;
      readonly heading: string;
      readonly lead: string;
      readonly steps: readonly InstallStepCopy[];
      readonly openAppStore: string;
      readonly supportCta: string;
    };
  };
  readonly demo: {
    readonly directions: Record<Direction, string>;
    readonly toolbar: {
      readonly badge: (total: number) => string;
      readonly trialBadge: (freeCount: number, total: number) => string;
      readonly levelStatus: (id: number, total: number, name: string) => string;
      readonly levelStatusCompact: (id: number, name: string) => string;
      readonly swipeHint: string;
      readonly prevLevelAria: string;
      readonly nextLevelAria: string;
      readonly pickerLabel: (cleared: number, total: number) => string;
      readonly unmuteAria: string;
      readonly muteAria: string;
      readonly hideGyroAria: string;
      readonly showGyroAria: string;
      readonly gyroButton: string;
      readonly exitFullscreenAria: string;
      readonly enterFullscreenAria: string;
      readonly exitLabel: string;
      readonly fullscreenLabel: string;
    };
    readonly picker: {
      readonly sheetTitle: string;
      readonly closeAria: string;
      readonly levelTitle: (id: number, name: string, par: number, bestMoves?: number) => string;
      readonly lockedLevelTitle: (id: number, prevId: number) => string;
      readonly watchOnlyLevelTitle: (id: number) => string;
      readonly unlockRuleHint: string;
      readonly watchOnlyTag: string;
    };
    readonly unlock: {
      readonly dialogTitle: string;
      readonly dialogDesc: (freeCount: number, total: number) => string;
      readonly inlineTitle: (startId: number, endId: number) => string;
      readonly inlineDesc: string;
      readonly downloadTitle: string;
      readonly downloadCta: string;
      readonly passwordTitle: string;
      readonly passwordPlaceholder: string;
      readonly passwordSubmit: string;
      readonly passwordChecking: string;
      readonly passwordError: string;
      readonly continueReplay: string;
    };
    readonly watch: {
      readonly selectLevelAria: string;
      readonly undoAria: string;
      readonly undoLabel: string;
      readonly dropLabel: string;
      readonly idleLabel: string;
      readonly restartAria: string;
    };
    readonly gyro: {
      readonly aimedHint: (dirLabel: string) => string;
      readonly idleHint: string;
      readonly groupAria: string;
      readonly sectorAria: Record<Direction, string>;
      readonly puckDrop: string;
      readonly puckIdle: string;
      readonly footerHint: string;
    };
    readonly keyboardCard: {
      readonly focusedTitle: string;
      readonly unfocusedTitle: string;
      readonly body: string;
    };
    readonly banners: {
      readonly blocked: string;
      readonly fell: string;
      readonly cleared: string;
      readonly trialCleared: (freeCount: number) => string;
      readonly allCleared: (total: number) => string;
      readonly aimFirst: string;
      readonly hintExpanded: string;
      readonly hintDefault: string;
    };
  };
  readonly legal: {
    readonly backHome: string;
    readonly updatedDate: string;
    readonly privacy: {
      readonly badge: string;
      readonly title: string;
      readonly updatedMeta: (appName: string, bundleId: string) => string;
      readonly lead: string;
      readonly sections: readonly LegalSectionCopy[];
      readonly contactHeading: string;
      readonly contactBeforeEmail: string;
      readonly contactBetweenLinks: string;
      readonly contactAfterIssues: string;
    };
    readonly terms: {
      readonly badge: string;
      readonly title: string;
      readonly updatedMeta: (appName: string, bundleId: string) => string;
      readonly lead: string;
      readonly sections: readonly LegalSectionCopy[];
    };
    readonly support: {
      readonly badge: string;
      readonly title: string;
      readonly lead: string;
      readonly faqHeading: string;
      readonly faqs: readonly FaqCopy[];
      readonly feedbackHeading: string;
      readonly feedbackBeforeEmail: string;
      readonly feedbackAfterEmail: string;
      readonly feedbackButton: string;
    };
  };
}
