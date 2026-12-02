import { useEffect, useState } from "react";
import { LevelPickerPanel } from "@/components/LevelPickerPanel";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LevelChapter, LevelSpec } from "@/game/levels";
import { useI18n } from "@/i18n";

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 639px)").matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

interface LevelPickerOverlayProps {
  open: boolean;
  expanded: boolean;
  trialBadge: string;
  levels: readonly LevelSpec[];
  chapters: readonly LevelChapter[];
  activeChapterId: number;
  levelIdx: number;
  highestUnlockedIdx: number;
  clearedIds: readonly number[];
  bestMovesByLevelId: Readonly<Record<number, number>>;
  isVaultUnlocked: boolean;
  vaultEnabled: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectChapter: (chapterId: number) => void;
  onSelectLevel: (levelIndex: number) => void;
  onUnlockWithPassword: (password: string) => Promise<boolean>;
}

export function LevelPickerOverlay({
  open,
  expanded,
  trialBadge,
  onOpenChange,
  ...panelProps
}: LevelPickerOverlayProps) {
  const { t } = useI18n();
  const isMobile = useIsMobileViewport();

  if (isMobile) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent closeLabel={t.demo.picker.closeAria}>
          <DialogTitle className="mb-3">{t.demo.picker.sheetTitle}</DialogTitle>
          <LevelPickerPanel
            bare
            trialBadge={trialBadge}
            {...panelProps}
          />
        </DialogContent>
      </Dialog>
    );
  }

  if (!open) return null;

  if (expanded) {
    return (
      <>
        <div
          aria-hidden="true"
          onClick={() => onOpenChange(false)}
          className="absolute inset-0 z-20 rounded-2xl bg-black/22 backdrop-blur-[2px]"
        />
        <div className="absolute inset-x-0 top-0 z-30 mx-auto max-h-full w-full max-w-3xl overflow-y-auto">
          <LevelPickerPanel
            className="mb-0 bg-white/96 shadow-2xl backdrop-blur-md"
            {...panelProps}
          />
        </div>
      </>
    );
  }

  return (
    <div className="shrink-0">
      <LevelPickerPanel {...panelProps} />
    </div>
  );
}
