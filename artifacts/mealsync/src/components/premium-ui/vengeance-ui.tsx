import React, { useRef, useEffect, useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon, Loader2 } from "lucide-react";

/**
 * Vengeance UI: Micro-Interactive Radial Glow Button
 * High-polish button featuring subtle hover glow, tactile spring dampening, and smooth icon shifts.
 * Restrained: no intense neon bloom; provides tactile micro-feedback.
 */
export interface VengeanceButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  isLoading?: boolean;
}

export const VengeanceButton = React.forwardRef<HTMLButtonElement, VengeanceButtonProps>(
  (
    {
      children,
      className,
      variant = "primary",
      size = "md",
      icon: Icon,
      iconPosition = "right",
      isLoading = false,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    const shouldReduceMotion = useReducedMotion();
    const [isHovered, setIsHovered] = useState(false);

    const sizeClasses = {
      sm: "h-9 px-3.5 text-xs font-semibold rounded-full gap-1.5",
      md: "h-10 px-5 text-sm font-bold rounded-full gap-2",
      lg: "h-13 px-7 text-base font-bold rounded-full gap-2.5",
    };

    const variantClasses = {
      primary: cn(
        "bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs",
        "hover:shadow-sm hover:shadow-emerald-500/20 active:bg-emerald-700",
        "border border-emerald-500/30"
      ),
      secondary: cn(
        "bg-slate-100 hover:bg-slate-200/80 text-slate-900",
        "dark:bg-[#1A2420] dark:hover:bg-[#22302A] dark:text-white",
        "border border-slate-200/90 dark:border-white/10 shadow-xs"
      ),
      outline: cn(
        "bg-transparent text-slate-800 dark:text-zinc-100",
        "border border-slate-300 dark:border-white/15",
        "hover:border-emerald-500/60 hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10"
      ),
      danger: cn(
        "bg-red-600 hover:bg-red-500 text-white shadow-xs",
        "hover:shadow-sm hover:shadow-red-500/20 active:bg-red-700",
        "border border-red-500/30"
      ),
      ghost: cn(
        "bg-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
        "hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent"
      ),
    };

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        whileHover={shouldReduceMotion || disabled || isLoading ? undefined : { scale: 1.015, y: -0.5 }}
        whileTap={shouldReduceMotion || disabled || isLoading ? undefined : { scale: 0.985, y: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "relative inline-flex items-center justify-center cursor-pointer select-none outline-none",
          "focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
          "disabled:opacity-50 disabled:pointer-events-none transition-colors",
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...(props as any)}
      >
        {isLoading && (
          <Loader2 size={size === "sm" ? 13 : size === "lg" ? 17 : 15} className="animate-spin shrink-0" />
        )}

        {!isLoading && Icon && iconPosition === "left" && (
          <Icon size={size === "sm" ? 13 : size === "lg" ? 17 : 15} className="shrink-0" />
        )}

        <span>{children}</span>

        {!isLoading && Icon && iconPosition === "right" && (
          <Icon
            size={size === "sm" ? 13 : size === "lg" ? 17 : 15}
            className={cn(
              "shrink-0 transition-transform duration-200",
              isHovered && !shouldReduceMotion && "translate-x-0.5"
            )}
          />
        )}
      </motion.button>
    );
  }
);
VengeanceButton.displayName = "VengeanceButton";

/**
 * Vengeance UI: Spring-Driven Numeric Stats Counter
 * Fluid number count-up using spring physics and tabular figures for zero horizontal jitter.
 */
export interface VengeanceAnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}

export const VengeanceAnimatedCounter: React.FC<VengeanceAnimatedCounterProps> = ({
  value,
  prefix = "",
  suffix = "",
  className,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? value : 0);
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      return;
    }

    let start = 0;
    const duration = 1200; // 1.2s smooth roll
    const stepTime = 16;
    const totalSteps = duration / stepTime;
    const increment = (value - start) / totalSteps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      if (currentStep >= totalSteps) {
        clearInterval(timer);
        setDisplayValue(value);
      } else {
        start += increment;
        setDisplayValue(Math.round(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value, shouldReduceMotion]);

  return (
    <span
      ref={containerRef}
      className={cn("font-black tracking-tight tabular-nums", className)}
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {prefix}
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
};

/**
 * Vengeance UI: Animated Status Badge
 * Compact operational indicator with soft state pulse and crisp typography.
 */
export interface VengeanceStatusBadgeProps {
  status: string;
  type?: "success" | "warning" | "danger" | "neutral" | "info";
  className?: string;
}

export const VengeanceStatusBadge: React.FC<VengeanceStatusBadgeProps> = ({
  status,
  type = "success",
  className,
}) => {
  const typeStyles = {
    success: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    warning: "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    danger: "text-red-700 dark:text-red-400 bg-red-500/10 border-red-500/20",
    neutral: "text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/5 border-slate-200/80 dark:border-white/10",
    info: "text-sky-700 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
  };

  const dotColors = {
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    danger: "bg-red-500",
    neutral: "bg-slate-400",
    info: "bg-sky-500",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider select-none",
        typeStyles[type],
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full animate-pulse", dotColors[type])} />
      <span>{status}</span>
    </div>
  );
};
