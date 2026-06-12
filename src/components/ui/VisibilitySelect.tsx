import { Check, ChevronDown, Globe2, Lock, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type VisibilityValue = "public" | "friends" | "private";

type VisibilityOption = {
  value: VisibilityValue;
  label: string;
  Icon: typeof Globe2;
};

type VisibilitySelectProps = {
  value?: VisibilityValue;
  onChange: (value: VisibilityValue) => void;
  className?: string;
  buttonClassName?: string;
};

type VisibilityIconProps = {
  value?: VisibilityValue;
  className?: string;
};

export const visibilityOptions: VisibilityOption[] = [
  { value: "public", label: "Công khai", Icon: Globe2 },
  { value: "friends", label: "Bạn bè", Icon: Users },
  { value: "private", label: "Chỉ mình tôi", Icon: Lock },
];

export const normalizeVisibilityValue = (
  value: unknown
): VisibilityValue => {
  return value === "friends" || value === "private" ? value : "public";
};

export const getVisibilityOption = (value?: VisibilityValue) => {
  const normalizedValue = normalizeVisibilityValue(value);
  return (
    visibilityOptions.find((option) => option.value === normalizedValue) ||
    visibilityOptions[0]
  );
};

export function VisibilityIcon({ value, className = "h-4 w-4" }: VisibilityIconProps) {
  const option = getVisibilityOption(value);
  const Icon = option.Icon;

  return (
    <Icon
      aria-label={option.label}
      className={className}
      role="img"
      strokeWidth={2}
    />
  );
}

export function VisibilityIconOnly({
  value,
  className = "inline-flex h-6 w-6 items-center justify-center rounded-full text-zinc-500 hover:text-zinc-300",
}: VisibilityIconProps) {
  const option = getVisibilityOption(value);

  return (
    <span aria-label={option.label} className={className} title={option.label}>
      <VisibilityIcon value={option.value} className="h-3.5 w-3.5" />
    </span>
  );
}

export default function VisibilitySelect({
  value = "public",
  onChange,
  className = "",
  buttonClassName = "",
}: VisibilitySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const selectedOption = getVisibilityOption(value);
  const SelectedIcon = selectedOption.Icon;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const selectValue = (nextValue: VisibilityValue) => {
    onChange(nextValue);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={wrapperRef}>
      <button
        aria-expanded={isOpen}
        className={`app-input flex min-h-9 items-center justify-between gap-3 px-3 py-2 text-sm font-semibold transition hover:border-violet-400/50 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 ${buttonClassName}`}
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        <span className="flex min-w-0 items-center gap-2">
          <SelectedIcon className="h-4 w-4 shrink-0 text-violet-300" />
          <span className="truncate">{selectedOption.label}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="app-card absolute left-0 top-[calc(100%+0.35rem)] z-[70] w-full min-w-44 overflow-hidden rounded-xl p-1 shadow-2xl backdrop-blur">
          {visibilityOptions.map((option) => {
            const Icon = option.Icon;
            const isSelected = option.value === selectedOption.value;

            return (
              <button
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                  isSelected
                    ? "bg-violet-500/20 text-white"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
                key={option.value}
                onClick={() => selectValue(option.value)}
                type="button"
              >
                <Icon className="h-4 w-4 shrink-0 text-violet-300" />
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {isSelected && <Check className="h-4 w-4 shrink-0 text-violet-300" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
