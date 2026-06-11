import type { CSSProperties } from "react";
import type { AppTheme } from "../theme/ThemeProvider";

export type PostTone = {
  backgroundColor: string;
  textColor: string;
};

const DARK_DEFAULT_TONE: PostTone = {
  backgroundColor: "#18181b",
  textColor: "#ffffff",
};

const LIGHT_DEFAULT_TONE: PostTone = {
  backgroundColor: "#f8fafc",
  textColor: "#111827",
};

const DARK_LEGACY_POST_BACKGROUNDS = new Set(["#18181b", "#27272a"]);

const normalizeColor = (color?: string) => color?.trim().toLowerCase();

export const getDefaultPostTone = (theme: AppTheme): PostTone =>
  theme === "light" ? LIGHT_DEFAULT_TONE : DARK_DEFAULT_TONE;

export const isDefaultPostTone = ({ backgroundColor, textColor }: PostTone) => {
  const normalizedBackground = normalizeColor(backgroundColor);
  const normalizedText = normalizeColor(textColor);

  return (
    (normalizedBackground === DARK_DEFAULT_TONE.backgroundColor &&
      normalizedText === DARK_DEFAULT_TONE.textColor) ||
    (normalizedBackground === LIGHT_DEFAULT_TONE.backgroundColor &&
      normalizedText === LIGHT_DEFAULT_TONE.textColor)
  );
};

export const getThemedPostStyle = ({
  backgroundColor,
  textColor,
  theme,
  forceThemeSurface = false,
}: {
  backgroundColor?: string;
  textColor?: string;
  theme: AppTheme;
  forceThemeSurface?: boolean;
}): CSSProperties => {
  const normalizedBackground = normalizeColor(backgroundColor);
  const shouldUseLightSurface =
    theme === "light" &&
    (forceThemeSurface ||
      !backgroundColor ||
      (normalizedBackground
        ? DARK_LEGACY_POST_BACKGROUNDS.has(normalizedBackground)
        : false));

  if (shouldUseLightSurface) {
    return {
      backgroundColor: "var(--app-post-bg)",
      borderColor: "var(--app-post-border)",
      color: "var(--app-post-text)",
    };
  }

  return {
    backgroundColor: backgroundColor || DARK_DEFAULT_TONE.backgroundColor,
    borderColor: "transparent",
    color: textColor || DARK_DEFAULT_TONE.textColor,
  };
};
