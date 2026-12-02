import { Check, Lock, Watch } from "lucide-react";
import { UnlockMoreContent } from "@/components/UnlockMoreContent";
import { Badge } from "@/components/ui/badge";
import {
  type LevelChapter,
  type LevelSpec,
  WEB_FREE_LEVEL_COUNT,
} from "@/game/levels";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

interface LevelPickerPanelProps {
  levels: readonly LevelSpec[];
  chapters: readonly LevelChapter[];
  activeChapterId: number;
  levelIdx: number;
  highestUnlockedIdx: number;
  clearedIds: readonly number[];
  bestMovesByLevelId: Readonly<Record<number, number>>;
  isVaultUnlocked: boolean;
  vaultEnabled: boolean;
  trialBadge?: string;
  bare?: boolean;
  className?: string;
  onSelectChapter: (chapterId: number) => void;
  onSelectLevel: (levelIndex: number) => void;
  onUnlockWithPassword: (password: string) => Promise<boolean>;
}

export function LevelPickerPanel({
  levels,
  chapters,
  activeChapterId,
  levelIdx,
  highestUnlockedIdx,
  clearedIds,
  bestMovesByLevelId,
  isVaultUnlocked,
  vaultEnabled,
  trialBadge,
  bare = false,
  className,
  onSelectChapter,
  onSelectLevel,
  onUnlockWithPassword,
}: LevelPickerPanelProps) {
  const { locale, t } = useI18n();
  const activeChapter =
    chapters.find((ch) => ch.id === activeChapterId) ?? chapters[0];
  const isChapterWatchLocked =
    activeChapter.startId > WEB_FREE_LEVEL_COUNT && !isVaultUnlocked;

  const chapterLevels = levels
    .map((lv, idx) => ({ lv, idx }))
    .filter(
      ({ lv }) =>
        lv.id >= activeChapter.startId && lv.id <= activeChapter.endId,
    );

  const lockedPreviewIds = isChapterWatchLocked
    ? Array.from(
        { length: activeChapter.endId - activeChapter.startId + 1 },
        (_, i) => activeChapter.startId + i,
      )
    : [];

  return (
    <div
      className={cn(
        !bare && "mb-7 rounded-2xl border border-border/80 bg-[#f5f5f7] p-4",
        className,
      )}
    >
      {trialBadge && (
        <div className="mb-3 sm:hidden">
          <Badge variant="champagne">{trialBadge}</Badge>
        </div>
      )}

      <div className="no-scrollbar -mx-1 mb-2.5 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {chapters.map((ch) => {
          const isSelected = ch.id === activeChapter.id;
          const isWatchOnly = ch.startId > WEB_FREE_LEVEL_COUNT && !isVaultUnlocked;
          const chapterCleared = clearedIds.filter(
            (id) => id >= ch.startId && id <= ch.endId,
          ).length;
          const chapterTotal = ch.endId - ch.startId + 1;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onSelectChapter(ch.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                isSelected
                  ? "bg-graphite text-white shadow-xs"
                  : isWatchOnly
                    ? "bg-[#f5f5f7] text-muted-foreground/80 hover:bg-black/5 hover:text-foreground sm:bg-white/70 sm:hover:bg-white"
                    : "bg-[#f5f5f7] text-muted-foreground hover:bg-black/5 hover:text-foreground sm:bg-white",
              )}
            >
              {isWatchOnly && <Lock className="h-3 w-3 shrink-0 opacity-75" />}
              <span>
                {ch.titles[locale]} {ch.startId}–{ch.endId}
              </span>
              {isWatchOnly ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px]",
                    isSelected
                      ? "bg-champagne/20 text-champagne"
                      : "bg-black/5 text-muted-foreground",
                  )}
                >
                  <Watch className="h-2.5 w-2.5" />
                  {t.demo.picker.watchOnlyTag}
                </span>
              ) : (
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    isSelected ? "text-champagne/85" : "text-muted-foreground/70",
                  )}
                >
                  {chapterCleared}/{chapterTotal}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="mb-3 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        <Lock className="h-3 w-3 shrink-0 opacity-70" />
        <span>{t.demo.picker.unlockRuleHint}</span>
      </p>

      {isChapterWatchLocked ? (
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {lockedPreviewIds.map((id) => (
              <button
                key={id}
                type="button"
                disabled
                aria-disabled="true"
                title={t.demo.picker.watchOnlyLevelTitle(id)}
                className="flex h-10 items-center justify-center gap-1 rounded-xl bg-black/[0.04] text-xs font-semibold text-muted-foreground/55 opacity-75 cursor-not-allowed sm:h-9"
              >
                <Lock className="h-3 w-3 shrink-0" />
                <span>{id}</span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-champagne-strong/60 bg-white/90 p-4">
            <div className="mb-3">
              <h4 className="text-sm font-semibold text-foreground">
                {t.demo.unlock.inlineTitle(
                  activeChapter.startId,
                  activeChapter.endId,
                )}
              </h4>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {t.demo.unlock.inlineDesc}
              </p>
            </div>
            <UnlockMoreContent
              variant="inline"
              vaultEnabled={vaultEnabled}
              onUnlockWithPassword={onUnlockWithPassword}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {chapterLevels.map(({ lv, idx }) => {
            const isActive = idx === levelIdx;
            const isUnlocked = idx <= highestUnlockedIdx;
            const isCleared = clearedIds.includes(lv.id);
            const bestMoves = bestMovesByLevelId[lv.id];

            if (!isUnlocked) {
              return (
                <button
                  key={lv.id}
                  type="button"
                  disabled
                  aria-disabled="true"
                  title={t.demo.picker.lockedLevelTitle(lv.id, lv.id - 1)}
                  className="flex h-10 items-center justify-center gap-1 rounded-xl bg-black/[0.04] text-xs font-semibold text-muted-foreground/55 opacity-75 cursor-not-allowed sm:h-9"
                >
                  <Lock className="h-3 w-3 shrink-0" />
                  <span>{lv.id}</span>
                </button>
              );
            }

            return (
              <button
                key={lv.id}
                type="button"
                onClick={() => onSelectLevel(idx)}
                title={t.demo.picker.levelTitle(
                  lv.id,
                  lv.names[locale],
                  lv.par,
                  bestMoves,
                )}
                className={cn(
                  "flex h-10 items-center justify-center gap-0.5 rounded-xl text-xs font-semibold transition-all cursor-pointer sm:h-9",
                  isActive
                    ? "bg-graphite text-white shadow-xs"
                    : isCleared
                      ? "bg-champagne/70 text-champagne-ink hover:bg-champagne"
                      : "bg-[#f5f5f7] text-foreground hover:bg-black/5 sm:bg-white",
                )}
              >
                {isCleared && !isActive && <Check className="h-3 w-3" />}
                <span>{lv.id}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
