import { ArrowUpRight, KeyRound, Watch } from "lucide-react";
import { type FormEvent, useState } from "react";
import { InstallQr } from "@/components/InstallQr";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { SITE_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface UnlockMoreContentProps {
  variant: "dialog" | "inline";
  vaultEnabled: boolean;
  onUnlockWithPassword: (password: string) => Promise<boolean>;
  onClose?: () => void;
}

export function UnlockMoreContent({
  variant,
  vaultEnabled,
  onUnlockWithPassword,
  onClose,
}: UnlockMoreContentProps) {
  const { t } = useI18n();
  const u = t.demo.unlock;
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim() || checking) return;
    setChecking(true);
    setError(false);
    const ok = await onUnlockWithPassword(password);
    setChecking(false);
    if (ok) {
      setPassword("");
      setError(false);
    } else {
      setError(true);
    }
  };

  const isInline = variant === "inline";

  return (
    <div
      className={cn(
        "grid gap-4",
        vaultEnabled && !isInline && "sm:grid-cols-2",
        vaultEnabled && isInline && "md:grid-cols-[1fr_1fr]",
      )}
    >
      {/* Option 1: Download Apple Watch App */}
      <div
        className={cn(
          "flex flex-col items-center justify-between rounded-2xl border border-border/80 bg-background p-4 text-center",
          !vaultEnabled && "mx-auto w-full max-w-xs",
        )}
      >
        <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Watch className="h-3.5 w-3.5 text-champagne-ink" />
          <span>{u.downloadTitle}</span>
        </div>

        <div className="hidden sm:block">
          <InstallQr url={SITE_LINKS.appStore} size={isInline ? 112 : 128} />
        </div>

        <a
          href={SITE_LINKS.appStore}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-[#0077ed] sm:mt-3 sm:h-auto sm:py-2"
        >
          <span>{u.downloadCta}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Option 2: Enter Unlock Password (only when WEB_UNLOCK_PASSWORD was configured at build time) */}
      {vaultEnabled && (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col justify-between rounded-2xl border border-border/80 bg-white p-4"
        >
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <KeyRound className="h-3.5 w-3.5 text-champagne-ink" />
              <span>{u.passwordTitle}</span>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              placeholder={u.passwordPlaceholder}
              autoComplete="off"
              className={cn(
                "mt-2 w-full rounded-xl border bg-[#f5f5f7] px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:bg-white",
                error
                  ? "border-red-400 focus:border-red-500"
                  : "border-border/80 focus:border-champagne-strong",
              )}
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {u.passwordError}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <Button
              type="submit"
              variant="dark"
              size="sm"
              disabled={checking || !password.trim()}
              className="w-full"
            >
              {checking ? u.passwordChecking : u.passwordSubmit}
            </Button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                {u.continueReplay}
              </button>
            )}
          </div>
        </form>
      )}

      {!vaultEnabled && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-center text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
        >
          {u.continueReplay}
        </button>
      )}
    </div>
  );
}
