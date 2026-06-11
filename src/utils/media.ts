import { API_BASE_URL } from "../services/apiConfig";

export type MediaInput =
  | string
  | {
      url?: string;
      data?: string | ArrayBuffer | null;
      type?: string;
      name?: string;
    };

export const getMediaSource = (media: MediaInput): string => {
  const rawSource =
    typeof media === "string" ? media : media.data || media.url || "";
  const source = String(rawSource);

  if (
    source.startsWith("data:") ||
    source.startsWith("blob:") ||
    source.startsWith("http://") ||
    source.startsWith("https://")
  ) {
    return source;
  }

  return source ? `${API_BASE_URL}${source}` : "";
};

export const isVideoMedia = (media: MediaInput): boolean => {
  if (typeof media !== "string" && media.type) {
    return media.type.startsWith("video/");
  }

  const source = getMediaSource(media).split("?")[0].toLowerCase();
  return source.endsWith(".mp4") || source.startsWith("data:video/");
};
