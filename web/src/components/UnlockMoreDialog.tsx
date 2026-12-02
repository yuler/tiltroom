import { UnlockMoreContent } from "@/components/UnlockMoreContent";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { TOTAL_LEVEL_COUNT, WEB_FREE_LEVEL_COUNT } from "@/game/levels";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

interface UnlockMoreDialogProps {
  open: boolean;
  vaultEnabled: boolean;
  onOpenChange: (open: boolean) => void;
  onUnlockWithPassword: (password: string) => Promise<boolean>;
}

export function UnlockMoreDialog({
  open,
  vaultEnabled,
  onOpenChange,
  onUnlockWithPassword,
}: UnlockMoreDialogProps) {
  const { t } = useI18n();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(vaultEnabled && "sm:w-[min(94vw,640px)]")}>
        <DialogTitle>{t.demo.unlock.dialogTitle}</DialogTitle>
        <DialogDescription className="mb-5">
          {t.demo.unlock.dialogDesc(WEB_FREE_LEVEL_COUNT, TOTAL_LEVEL_COUNT)}
        </DialogDescription>
        <UnlockMoreContent
          variant="dialog"
          vaultEnabled={vaultEnabled}
          onUnlockWithPassword={onUnlockWithPassword}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
