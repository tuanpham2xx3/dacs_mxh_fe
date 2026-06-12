export type AppDialogVariant = "info" | "success" | "warning" | "danger";

export type AppDialogOptions = {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: AppDialogVariant;
};

export type AppDialogRequest = AppDialogOptions & {
  id: number;
  type: "alert" | "confirm";
  resolve: (confirmed: boolean) => void;
};

type DialogListener = (request: AppDialogRequest) => void;

let activeListener: DialogListener | null = null;
let fallbackId = 0;

export function subscribeAppDialog(listener: DialogListener): () => void {
  activeListener = listener;

  return () => {
    if (activeListener === listener) {
      activeListener = null;
    }
  };
}

function createDialog(
  type: AppDialogRequest["type"],
  options: string | AppDialogOptions
): Promise<boolean> {
  const normalizedOptions =
    typeof options === "string" ? { message: options } : options;

  if (!activeListener) {
    console.warn(`App dialog provider is not mounted: ${normalizedOptions.message}`);
    return Promise.resolve(type === "alert");
  }

  return new Promise((resolve) => {
    activeListener?.({
      id: fallbackId + 1,
      type,
      title: type === "confirm" ? "Xác nhận" : "Thông báo",
      confirmText: type === "confirm" ? "Đồng ý" : "OK",
      cancelText: "Hủy",
      variant: type === "confirm" ? "warning" : "info",
      ...normalizedOptions,
      resolve,
    });
    fallbackId += 1;
  });
}

export function showAppAlert(options: string | AppDialogOptions): Promise<void> {
  return createDialog("alert", options).then(() => undefined);
}

export function showAppConfirm(options: string | AppDialogOptions): Promise<boolean> {
  return createDialog("confirm", options);
}
