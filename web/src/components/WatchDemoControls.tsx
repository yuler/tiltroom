import { Compass } from "lucide-react";
import { GyroController } from "@/components/GyroController";
import type { Direction } from "@/game/levels";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

interface WatchDemoControlsProps {
  aimDirection: Direction | null;
  disabled: boolean;
  expanded: boolean;
  mobileGyroOpen: boolean;
  isFocused: boolean;
  onAimChange: (dir: Direction | null, vec: { x: number; y: number }) => void;
  onTrigger: (dir: Direction) => void;
  onToggleMobileGyro: () => void;
  onFocusStage: () => void;
}

export function WatchDemoControls({
  aimDirection,
  disabled,
  expanded,
  mobileGyroOpen,
  isFocused,
  onAimChange,
  onTrigger,
  onToggleMobileGyro,
  onFocusStage,
}: WatchDemoControlsProps) {
  const { t } = useI18n();

  return (
    <>
      {/* Touch-device swipe hint + gyro toggle (hidden on mouse/fine pointer) */}
      {(!expanded || !mobileGyroOpen) && (
        <div className="hidden w-full flex-col items-center gap-2.5 [@media(pointer:coarse)]:flex">
          <p className="text-center text-xs font-medium text-muted-foreground">
            {t.demo.toolbar.swipeHint}
          </p>
          {!expanded && (
            <button
              type="button"
              onClick={onToggleMobileGyro}
              aria-pressed={mobileGyroOpen}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer",
                mobileGyroOpen
                  ? "border-graphite bg-graphite text-white"
                  : "border-black/10 bg-white text-foreground hover:bg-black/[0.03]",
              )}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>
                {mobileGyroOpen
                  ? t.demo.toolbar.hideGyroAria
                  : t.demo.toolbar.showGyroAria}
              </span>
            </button>
          )}
        </div>
      )}

      <div
        className={cn(
          "w-full max-w-[300px]",
          !mobileGyroOpen && "[@media(pointer:coarse)]:hidden",
          expanded && "shrink-0 self-center lg:self-center",
          expanded && !mobileGyroOpen && "max-lg:hidden",
        )}
      >
        <div className="flex flex-col items-center">
          <GyroController
            aimDirection={aimDirection}
            disabled={disabled}
            compact={expanded}
            onAimChange={onAimChange}
            onTrigger={onTrigger}
          />

          <button
            type="button"
            onClick={onFocusStage}
            className={cn(
              "mt-5 w-full rounded-2xl border px-4 py-3.5 text-left text-xs leading-6 transition-all cursor-pointer [@media(pointer:coarse)]:hidden",
              expanded && "max-lg:hidden",
              isFocused
                ? "border-champagne-strong bg-champagne-soft text-champagne-ink shadow-[0_6px_18px_rgba(227,200,142,0.25)]"
                : "border-border/80 bg-background text-muted-foreground hover:border-champagne-strong/60",
            )}
          >
            <div className="mb-1 flex items-center gap-2 font-semibold">
              <span
                className={cn(
                  "inline-block h-2 w-2 rounded-full transition-colors",
                  isFocused
                    ? "bg-champagne-strong shadow-[0_0_8px_rgba(227,200,142,0.95)]"
                    : "bg-black/20",
                )}
              />
              <span className={isFocused ? "text-graphite" : "text-foreground"}>
                {isFocused
                  ? t.demo.keyboardCard.focusedTitle
                  : t.demo.keyboardCard.unfocusedTitle}
              </span>
            </div>
            <p>{t.demo.keyboardCard.body}</p>
          </button>
        </div>
      </div>
    </>
  );
}
