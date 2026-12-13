import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  glass?: boolean;
  isDark?: boolean;
}

function getCardSurface(isDark?: boolean, glass?: boolean): string {
  if (isDark === true) {
    return glass
      ? "border-white/10 bg-[#0b1a2e]/85 text-white backdrop-blur-xl shadow-lg shadow-black/20"
      : "border-white/10 bg-[#0b1a2e] text-white shadow-sm";
  }
  if (isDark === false) {
    return glass
      ? "border-slate-200/80 bg-white/90 text-slate-900 backdrop-blur-xl shadow-sm"
      : "border-slate-200 bg-white text-slate-900 shadow-sm";
  }
  return glass
    ? "border-slate-200/80 bg-white/90 text-slate-900 backdrop-blur-xl shadow-sm dark:border-white/10 dark:bg-[#0b1a2e]/85 dark:text-white dark:shadow-lg dark:shadow-black/20"
    : "border-slate-200 bg-white text-slate-900 shadow-sm dark:border-white/10 dark:bg-[#0b1a2e] dark:text-white";
}

/**
 * Shared rounded surface card with consistent border, shadow, and optional hover lift.
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { interactive = false, glass = false, isDark, className = "", children, ...props },
  ref,
) {
  const interactiveClasses = interactive
    ? "hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 dark:hover:border-white/20 active:translate-y-0"
    : "";

  return (
    <div
      ref={ref}
      className={`rounded-2xl border transition-[transform,box-shadow,border-color,background-color] duration-base ease-enter ${getCardSurface(isDark, glass)} ${interactiveClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

export function CardHeader({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-4 sm:p-6 pb-0 ${className}`} {...props} />;
}

export function CardTitle({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={`font-heading text-[16px] sm:text-[18px] font-bold tracking-tight ${className}`}
      {...props}
    />
  );
}

export function CardDescription({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={`mt-1 text-[13px] leading-relaxed text-slate-500 dark:text-white/60 ${className}`}
      {...props}
    />
  );
}

export function CardContent({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-4 sm:p-6 ${className}`} {...props} />;
}
