"use client";

import { forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "xl";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const variants: Record<Variant, string> = {
  primary: "bg-[var(--color-brand-cta)] text-white hover:opacity-90 glow-cta",
  secondary: "bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] hover:bg-[var(--color-border)] border border-[var(--color-border)]",
  outline: "border border-[var(--color-text-secondary)] text-[var(--color-text-primary)] hover:border-[var(--color-brand-cta)] hover:text-[var(--color-brand-cta)]",
  ghost: "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]",
  danger: "bg-[var(--color-danger)] text-white hover:opacity-90",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-base",
  xl: "px-10 py-5 text-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", href, fullWidth, className, children, ...props }, ref) => {
    const classes = cn("btn-brand inline-flex items-center justify-center gap-2 rounded-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed", variants[variant], sizes[size], fullWidth && "w-full", className);
    if (href) return <Link href={href} className={classes}>{children}</Link>;
    return <button ref={ref} className={classes} {...props}>{children}</button>;
  }
);
Button.displayName = "Button";
