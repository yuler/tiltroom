import { Check, ChevronDown, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  LOCALE_NATIVE_NAMES,
  LOCALE_SHORT_LABELS,
  SUPPORTED_LOCALES,
  useI18n,
} from "@/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const { locale, t, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t.header.switchLanguageAria}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white/80 text-xs font-medium text-foreground transition-colors hover:bg-white cursor-pointer sm:h-8 sm:w-auto sm:px-2.5"
      >
        <Globe className="h-4 w-4 text-muted-foreground sm:h-3.5 sm:w-3.5" />
        <span className="hidden sm:inline">{LOCALE_SHORT_LABELS[locale]}</span>
        <ChevronDown
          className={cn(
            "hidden h-3 w-3 text-muted-foreground transition-transform duration-150 sm:inline",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-36 overflow-hidden rounded-2xl border border-black/10 bg-white/95 p-1 shadow-lg backdrop-blur-xl"
        >
          {SUPPORTED_LOCALES.map((item) => {
            const active = item === locale;
            return (
              <button
                key={item}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setOpen(false);
                  setLocale(item);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "bg-[#f5f5f7] font-semibold text-foreground"
                    : "text-muted-foreground hover:bg-[#f5f5f7]/70 hover:text-foreground",
                )}
              >
                <span>{LOCALE_NATIVE_NAMES[item]}</span>
                {active && <Check className="h-3.5 w-3.5 text-primary" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
