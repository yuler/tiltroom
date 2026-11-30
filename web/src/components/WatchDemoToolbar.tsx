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
import { cn } from "@/lib/utils";

interface WatchDemoToolbarProps {
  spec: LevelSpec;
  levelIdx: number;
  totalLevels: number;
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
  totalLevels,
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
  return (
    <div
      className={cn(
        "mb-6 flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-b border-border/80 pb-4 sm:mb-7 sm:pb-5",
        expanded && "mb-3.5 pb-3.5 sm:mb-4 sm:pb-4",
      )}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-2.5">
        <Badge variant="gold">实机同款 {totalLevels} 关</Badge>
        <span className="truncate text-sm font-semibold text-foreground">
          第 {spec.id} / {totalLevels} 关 · {spec.name}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          className="px-2.5 sm:px-3"
          onClick={onPrevLevel}
          disabled={levelIdx === 0}
          aria-label="上一关"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>

        <Button
          variant={pickerOpen ? "dark" : "outline"}
          size="sm"
          className="px-3 sm:px-3.5"
          onClick={onTogglePicker}
          aria-expanded={pickerOpen}
        >
          <Grid2x2 className="h-3.5 w-3.5 shrink-0" />
          <span>
            选关 ({clearedCount}/{totalLevels})
          </span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="px-2.5 sm:px-3"
          onClick={onNextLevel}
          disabled={levelIdx === totalLevels - 1}
          aria-label="下一关"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>

        <Button
          variant={muted ? "outline" : "dark"}
          size="sm"
          className="px-2.5 sm:px-3"
          onClick={onToggleMuted}
          aria-label={muted ? "打开声音" : "关闭声音"}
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
            className="px-2.5 sm:px-3.5 lg:hidden"
            onClick={onToggleMobileGyro}
            aria-label={mobileGyroOpen ? "隐藏陀螺仪" : "显示陀螺仪"}
            aria-pressed={mobileGyroOpen}
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">陀螺仪</span>
          </Button>
        )}

        <Button
          variant="outline"
          size="sm"
          className="px-2.5 sm:px-3.5"
          onClick={onToggleExpanded}
          aria-label={expanded ? "退出全屏" : "全屏游玩"}
        >
          {expanded ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {expanded ? "退出" : "全屏游玩"}
          </span>
        </Button>
      </div>
    </div>
  );
}
