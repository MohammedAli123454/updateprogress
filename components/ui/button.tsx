import * as React from "react";

function cn(...values: Array<string | undefined | false | null>) {
  return values.filter(Boolean).join(" ");
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline";
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:pointer-events-none disabled:opacity-50",
        variant === "outline"
          ? "border border-zinc-200 bg-white hover:bg-zinc-50"
          : "bg-zinc-900 text-white hover:bg-zinc-800",
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
