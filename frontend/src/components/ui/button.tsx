import * as React from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "success";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const styles: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-brand.blue to-brand.purple text-white shadow-glow-blue hover:scale-[1.01] hover:shadow-[0_20px_60px_rgba(59,130,246,0.24)]",
  secondary:
    "border border-white/10 bg-white/5 text-white hover:border-brand.blue/50 hover:bg-white/10",
  ghost: "text-white/80 hover:bg-white/8 hover:text-white",
  success: "bg-brand.green text-slate-950 hover:bg-emerald-400"
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand.blue/70 disabled:pointer-events-none disabled:opacity-50",
        styles[variant],
        className
      )}
      {...props}
    />
  )
);

Button.displayName = "Button";
