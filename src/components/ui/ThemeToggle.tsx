import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../theme/ThemeProvider";

type ThemeToggleProps = {
  className?: string;
};

const ThemeToggle = ({ className = "" }: ThemeToggleProps) => {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const label = isLight ? "Chuyen sang giao dien toi" : "Chuyen sang giao dien sang";

  return (
    <button
      type="button"
      className={`app-icon-button h-10 w-10 ${className}`.trim()}
      onClick={toggleTheme}
      title={label}
      aria-label={label}
    >
      {isLight ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
    </button>
  );
};

export default ThemeToggle;
