import * as React from "react";
import { LoaderCircle } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  isDark?: boolean;
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[34px] px-3 py-1.5 text-[12px] rounded-xl gap-1.5",
  md: "min-h-[40px] px-4 py-2 text-[13px] rounded-xl gap-2",
  lg: "min-h-[46px] px-6 py-3 text-[13.5px] rounded-full gap-2",
  icon: "h-9 w-9 p-0 rounded-xl",
};

function getVariantClasses(variant: ButtonVariant, isDark?: boolean): string {
  if (variant === "primary") {
    return "bg-[#0d6edc] text-white shadow-[0_6px_20px_-8px_rgba(13,110,220,0.75)] hover:bg-[#0b5ec0] hover:shadow-[0_10px_24px_-8px_rgba(13,110,220,0.85)]";
  }
  if (variant === "danger") {
    return "bg-rose-600 text-white shadow-[0_6px_18px_-8px_rgba(225,29,72,0.65)] hover:bg-rose-700";
  }
  if (variant === "ghost") {
    if (isDark === true) {
      return "bg-transparent text-white/75 hover:bg-white/10 hover:text-white";
    }
    if (isDark === false) {
      return "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900";
    }
    return "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-white/75 dark:hover:bg-white/10 dark:hover:text-white";
  }
  if (isDark === true) {
    return "border border-white/15 bg-white/[0.06] text-white/90 hover:border-white/25 hover:bg-white/10";
  }
  if (isDark === false) {
    return "border border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900";
  }
  return "border border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-white/15 dark:bg-white/[0.06] dark:text-white/90 dark:hover:border-white/25 dark:hover:bg-white/10";
}

/**
 * Shared accessible button with consistent press feedback, focus ring, and width-stable loading state.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    loadingText,
    isDark,
    disabled,
    className = "",
    type = "button",
    children,
    ...props
  },
  ref,
) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`relative inline-flex items-center justify-center font-semibold select-none transition-[transform,background-color,border-color,box-shadow,color,opacity] duration-fast ease-enter active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d6edc] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#061120] ${SIZE_CLASSES[size]} ${getVariantClasses(variant, isDark)} ${className}`}
      {...props}
    >
      {loading && loadingText ? (
        <>
          <LoaderCircle size={15} className="shrink-0 animate-spin" aria-hidden="true" />
          <span>{loadingText}</span>
        </>
      ) : loading ? (
        <>
          <span className="inline-flex items-center gap-inherit opacity-0" aria-hidden="true">
            {children}
          </span>
          <span className="absolute inset-0 flex items-center justify-center">
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          </span>
        </>
      ) : (
        children
      )}
    </button>
  );
});
