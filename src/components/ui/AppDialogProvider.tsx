import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  AppDialogRequest,
  AppDialogVariant,
  subscribeAppDialog,
} from "../../utils/appDialog";

const variantConfig: Record<
  AppDialogVariant,
  {
    icon: typeof Info;
    iconClassName: string;
    confirmClassName: string;
  }
> = {
  info: {
    icon: Info,
    iconClassName: "bg-sky-500/15 text-sky-300",
    confirmClassName: "app-primary-button",
  },
  success: {
    icon: CheckCircle2,
    iconClassName: "bg-emerald-500/15 text-emerald-300",
    confirmClassName: "app-primary-button",
  },
  warning: {
    icon: AlertTriangle,
    iconClassName: "bg-amber-500/15 text-amber-300",
    confirmClassName: "app-primary-button",
  },
  danger: {
    icon: XCircle,
    iconClassName: "bg-rose-500/15 text-rose-300",
    confirmClassName:
      "rounded-xl bg-rose-500 px-4 py-2 font-bold text-white transition hover:bg-rose-400",
  },
};

export default function AppDialogProvider() {
  const [queue, setQueue] = useState<AppDialogRequest[]>([]);
  const activeDialog = queue[0] || null;

  const config = useMemo(() => {
    return variantConfig[activeDialog?.variant || "info"];
  }, [activeDialog?.variant]);

  useEffect(() => {
    return subscribeAppDialog((request) => {
      setQueue((currentQueue) => [...currentQueue, request]);
    });
  }, []);

  useEffect(() => {
    if (!activeDialog) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDialog(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeDialog]);

  const closeDialog = (confirmed: boolean) => {
    setQueue((currentQueue) => {
      const [currentDialog, ...nextQueue] = currentQueue;
      currentDialog?.resolve(confirmed);
      return nextQueue;
    });
  };

  if (!activeDialog) {
    return null;
  }

  const Icon = config.icon;
  const isConfirm = activeDialog.type === "confirm";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 px-4 backdrop-blur-sm"
      role="presentation"
    >
      <section
        aria-modal="true"
        role="dialog"
        className="app-card w-full max-w-md overflow-hidden rounded-2xl p-0 shadow-2xl"
      >
        <div className="flex items-start gap-4 p-5 sm:p-6">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${config.iconClassName}`}
          >
            <Icon className="h-6 w-6" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold text-white">{activeDialog.title}</h2>
              <button
                aria-label="Đóng"
                className="app-icon-button h-8 w-8 shrink-0"
                onClick={() => closeDialog(false)}
                type="button"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-zinc-300">
              {activeDialog.message}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-white/10 px-5 py-4 sm:px-6">
          {isConfirm && (
            <button
              className="app-secondary-button px-4 py-2"
              onClick={() => closeDialog(false)}
              type="button"
            >
              {activeDialog.cancelText}
            </button>
          )}
          <button
            className={`${config.confirmClassName} px-4 py-2`}
            onClick={() => closeDialog(true)}
            type="button"
          >
            {activeDialog.confirmText}
          </button>
        </div>
      </section>
    </div>
  );
}
