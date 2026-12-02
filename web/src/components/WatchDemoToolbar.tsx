import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Grid2x2,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { LevelSpec } from "@/game/levels";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

interface WatchDemoToolbarProps {
  spec: LevelSpec;
  levelIdx: number;
  playableTotal: number;
  fullTotal: number;
  isVaultUnlocked: boolean;
  canGoNext: boolean;
  clearedCount: number;
  pickerOpen: boolean;
  muted: boolean;
  expanded: boolean;
  mobileGyroOpen: boolean;
  onPrevLevel: () => void;
  onNextLevel: () => void;
  onTogglePicker: () => void;
  onToggleMuted: () => void;
  onToggleMobileGyro: () => void;
  onToggleExpanded: () => void;
}

export function WatchDemoToolbar({
  spec,
  levelIdx,
  playableTotal,
  fullTotal,
  isVaultUnlocked,
  canGoNext,
  clearedCount,
  pickerOpen,
  muted,
  expanded,
  mobileGyroOpen,
  onPrevLevel,
  onNextLevel,
  onTogglePicker,
  onToggleMuted,
  onToggleMobileGyro,
  onToggleExpanded,
}: WatchDemoToolbarProps) {
  const { locale, t } = useI18n();
  const tb = t.demo.toolbar;
  const levelName = spec.names[locale];

  return (
    <div
      className={cn(
        "mb-5 flex shrink-0 flex-col gap-2.5 border-b border-border/80 pb-4 sm:mb-7 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-3 sm:pb-5",
        expanded && "mb-3 pb-3 sm:mb-4 sm:pb-4",
      )}
    >
      {/* Row 1 on mobile (status + utility icons); left side on desktop */}
      <div className="flex min-w-0 items-center justify-between gap-2 sm:justify-start sm:gap-2.5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <Badge variant="champagne" className="hidden shrink-0 sm:inline-flex">
            {isVaultUnlocked
              ? tb.badge(fullTotal)
              : tb.trialBadge(playableTotal, fullTotal)}
          </Badge>
          <span className="truncate text-sm font-semibold text-foreground">
            <span className="sm:hidden">
              {tb.levelStatusCompact(spec.id, levelName)}
            </span>
            <span className="hidden sm:inline">
              {tb.levelStatus(spec.id, playableTotal, levelName)}
            </span>
          </span>
        </div>

        {/* Mobile-only utility icons on Row 1 */}
        <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
          <Button
            variant={muted ? "outline" : "dark"}
            size="sm"
            className="h-10 w-10 p-0"
            onClick={onToggleMuted}
            aria-label={muted ? tb.unmuteAria : tb.muteAria}
            aria-pressed={!muted}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>

          {expanded && (
            <Button
              variant={mobileGyroOpen ? "dark" : "outline"}
              size="sm"
              className="h-10 w-10 p-0"
              onClick={onToggleMobileGyro}
              aria-label={mobileGyroOpen ? tb.hideGyroAria : tb.showGyroAria}
              aria-pressed={mobileGyroOpen}
            >
              <Compass className="h-4 w-4" />
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            className="h-10 w-10 p-0"
            onClick={onToggleExpanded}
            aria-label={
              expanded ? tb.exitFullscreenAria : tb.enterFullscreenAria
            }
          >
            {expanded ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Row 2 on mobile (full-width level nav >=40px); right side on desktop */}
      <div className="flex items-center gap-1.5 sm:flex-wrap">
        <Button
          variant="outline"
          size="sm"
          className="h-10 w-10 shrink-0 p-0 sm:h-8 sm:w-auto sm:px-3"
          onClick={onPrevLevel}
          disabled={levelIdx === 0}
          aria-label={tb.prevLevelAria}
        >
          <ChevronLeft className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        </Button>

        <Button
          variant={pickerOpen ? "dark" : "outline"}
          size="sm"
          className="h-10 flex-1 px-3 sm:h-8 sm:flex-none sm:px-3.5"
          onClick={onTogglePicker}
          aria-expanded={pickerOpen}
        >
          <Grid2x2 className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
          <span>{tb.pickerLabel(clearedCount, playableTotal)}</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="h-10 w-10 shrink-0 p-0 sm:h-8 sm:w-auto sm:px-3"
          onClick={onNextLevel}
          disabled={!canGoNext}
          aria-label={tb.nextLevelAria}
        >
          <ChevronRight className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        </Button>

        {/* Desktop-only utility buttons */}
        <Button
          variant={muted ? "outline" : "dark"}
          size="sm"
          className="hidden sm:inline-flex sm:px-3"
          onClick={onToggleMuted}
          aria-label={muted ? tb.unmuteAria : tb.muteAria}
          aria-pressed={!muted}
        >
          {muted ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </Button>

        {expanded && (
          <Button
            variant={mobileGyroOpen ? "dark" : "outline"}
            size="sm"
            className="hidden sm:inline-flex sm:px-3.5 lg:hidden"
            onClick={onToggleMobileGyro}
            aria-label={mobileGyroOpen ? tb.hideGyroAria : tb.showGyroAria}
            aria-pressed={mobileGyroOpen}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{tb.gyroButton}</span>
          </Button>
        )}

        <Button
          variant="outline"
          size="sm"
          className="hidden sm:inline-flex sm:px-3.5"
          onClick={onToggleExpanded}
          aria-label={
            expanded ? tb.exitFullscreenAria : tb.enterFullscreenAria
          }
        >
          {expanded ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span>{expanded ? tb.exitLabel : tb.fullscreenLabel}</span>
        </Button>
      </div>
    </div>
  );
}
