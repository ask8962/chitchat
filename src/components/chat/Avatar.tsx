import { cn } from "@/lib/utils";

interface AvatarProps {
  src?: string | null;
  fallback: string;
  size?: "sm" | "md" | "lg" | "xl";
  online?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

export function Avatar({
  src,
  fallback,
  size = "md",
  online,
  className,
  onClick,
}: AvatarProps) {
  return (
    <div
      className={cn("relative inline-block", className)}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-full bg-[linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))] font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.28)] ring-1 ring-white/10 select-none transition-transform duration-200",
          onClick && "cursor-pointer hover:scale-105",
          sizeClasses[size]
        )}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={fallback} className="h-full w-full object-cover" />
        ) : (
          <span>{fallback.charAt(0).toUpperCase()}</span>
        )}
      </div>
      {online !== undefined && (
        <span
          className={cn(
            "absolute bottom-0 right-0 block rounded-full ring-2 ring-[var(--bg-primary)]",
            online ? "bg-[var(--success)] shadow-[0_0_14px_rgba(49,196,141,0.65)]" : "bg-slate-500",
            size === "sm" ? "h-2 w-2" : size === "md" ? "h-2.5 w-2.5" : "h-3 w-3"
          )}
        />
      )}
    </div>
  );
}
