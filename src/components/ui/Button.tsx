import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive" | "crisis" | "crisis-outline";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-sage text-on-sage border border-sage hover:bg-sage-hover active:bg-sage-hover",
  secondary:
    "bg-surface text-ink border border-line-strong hover:bg-surface-sunk active:bg-surface-sunk",
  ghost:
    "bg-transparent text-ink-2 border border-transparent hover:bg-surface-sunk hover:text-ink",
  destructive:
    "bg-surface text-crisis border border-crisis-line hover:bg-crisis-soft",
  crisis:
    "bg-crisis text-on-crisis border border-crisis hover:bg-crisis-hover",
  "crisis-outline":
    "bg-crisis-soft text-crisis border border-crisis-line hover:bg-crisis hover:text-on-crisis",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-10 px-3 text-sm rounded-[10px]",
  md: "min-h-11 px-4 text-[15px] rounded-[10px]",
  lg: "min-h-12 px-5 text-base rounded-[12px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "secondary", size = "md", isLoading, disabled, children, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
});

