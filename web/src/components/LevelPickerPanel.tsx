import { Check } from "lucide-react";
import type { LevelChapter, LevelSpec } from "@/game/levels";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

interface LevelPickerPanelProps {
  levels: readonly LevelSpec[];
  chapters: readonly LevelChapter[];
  activeChapterId: number;
  levelIdx: number;
  clearedIds: readonly number[];
  className?: string;
  onSelectChapter: (chapterId: number) => void;
  onSelectLevel: (levelIndex: number) => void;
}

export function LevelPickerPanel({
  levels,
  chapters,
  activeChapterId,
  levelIdx,
  clearedIds,
  className,
  onSelectChapter,
  onSelectLevel,
}: LevelPickerPanelProps) {
  const { locale, t } = useI18n();
  const activeChapter =
    chapters.find((ch) => ch.id === activeChapterId) ?? chapters[0];
  const chapterLevels = levels
    .map((lv, idx) => ({ lv, idx }))
    .filter(
      ({ lv }) => lv.id >= activeChapter.startId && lv.id <= activeChapter.endId,
    );

  return (
    <div
      className={cn(
        "mb-7 rounded-2xl border border-border/80 bg-[#f5f5f7] p-4",
        className,
      )}
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        {chapters.map((ch) => {
          const isSelected = ch.id === activeChapter.id;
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
                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                isSelected
                  ? "bg-[#14110e] text-[#e7c27a] shadow-xs"
                  : "bg-white text-muted-foreground hover:bg-black/5 hover:text-foreground",
              )}
            >
              <span>
                {ch.titles[locale]} {ch.startId}–{ch.endId}
              </span>
              <span
                className={cn(
                  "font-mono text-[10px]",
                  isSelected ? "text-[#e7c27a]/80" : "text-muted-foreground/70",
                )}
              >
                {chapterCleared}/{chapterTotal}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
        {chapterLevels.map(({ lv, idx }) => {
          const isActive = idx === levelIdx;
          const isCleared = clearedIds.includes(lv.id);
          return (
            <button
              key={lv.id}
              type="button"
              onClick={() => onSelectLevel(idx)}
              title={t.demo.picker.levelTitle(lv.id, lv.names[locale], lv.par)}
              className={cn(
                "flex h-9 items-center justify-center gap-0.5 rounded-xl text-xs font-semibold transition-all cursor-pointer",
                isActive
                  ? "bg-[#14110e] text-[#e7c27a] shadow-xs"
                  : isCleared
                    ? "bg-[#e7c27a]/25 text-[#7c5c1f] hover:bg-[#e7c27a]/40"
                    : "bg-white text-muted-foreground hover:bg-black/5 hover:text-foreground",
              )}
            >
              {isCleared && !isActive && <Check className="h-3 w-3" />}
              <span>{lv.id}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
