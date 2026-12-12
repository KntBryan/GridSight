import Image from "next/image";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Renders the GridSight brand logo badge.
 */
export function BrandLogo({ size = 32, className = "rounded-[9px]" }: BrandLogoProps) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden shadow-sm ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/icon-512.png"
        alt="GridSight"
        fill
        sizes={`${size}px`}
        className="object-cover"
        priority
      />
    </span>
  );
}
