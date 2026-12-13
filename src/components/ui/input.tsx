import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  isDark?: boolean;
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  isDark?: boolean;
}

function getFieldClasses(invalid?: boolean, isDark?: boolean): string {
  const base =
    "w-full rounded-xl border px-3.5 py-2.5 text-[13.5px] outline-none transition-[border-color,box-shadow,background-color] duration-fast ease-enter disabled:cursor-not-allowed disabled:opacity-50";

  const surface =
    isDark === true
      ? "border-white/15 bg-[#081524] text-white placeholder-white/40 hover:border-white/25"
      : isDark === false
      ? "border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 hover:border-slate-300 focus:bg-white"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 hover:border-slate-300 focus:bg-white dark:border-white/15 dark:bg-[#081524] dark:text-white dark:placeholder-white/40 dark:hover:border-white/25";

  const ring = invalid
    ? "border-rose-500 focus-visible:border-rose-500 focus-visible:ring-2 focus-visible:ring-rose-500/25"
    : "focus-visible:border-[#0d6edc] focus-visible:ring-2 focus-visible:ring-[#0d6edc]/25";

  return `${base} ${surface} ${ring}`;
}

/**
 * Shared text input with smooth border and accessible focus-visible ring transitions.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, isDark, className = "", ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={`${getFieldClasses(invalid, isDark)} ${className}`}
      {...props}
    />
  );
});

/**
 * Shared textarea with smooth border and accessible focus-visible ring transitions.
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, isDark, className = "", ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={`${getFieldClasses(invalid, isDark)} ${className}`}
      {...props}
    />
  );
});
