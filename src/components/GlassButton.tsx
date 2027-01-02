import { forwardRef, type ButtonHTMLAttributes } from "react";
import "./glass-button.css";

export type GlassVariant = "primary" | "secondary" | "utility";

export function glassButtonClass(variant: GlassVariant = "secondary", className = "") {
  return `glass-button glass-button--${variant} ${className}`.trim();
}

export type GlassButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: GlassVariant };

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  function GlassButton({ variant = "secondary", className, type = "button", ...props }, ref) {
    return <button ref={ref} type={type} className={glassButtonClass(variant, className)} {...props} />;
  },
);
