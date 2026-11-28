import React, { useState, useRef, useEffect } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

/**
 * Skiper UI: Spotlight Card
 * Modern structural card with a subtle cursor-tracking spotlight border.
 * Restrained and professional: subtle 10% accent glow, no aggressive 3D tilt.
 */
export interface SkiperSpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

export const SkiperSpotlightCard = React.forwardRef<HTMLDivElement, SkiperSpotlightCardProps>(
  ({ children, className, spotlightColor = "rgba(16, 185, 129, 0.12)", ...props }, ref) => {
    const mouseX = useMotionValue(-1000);
    const mouseY = useMotionValue(-1000);
    const shouldReduceMotion = useReducedMotion();

    function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
      if (shouldReduceMotion) return;
      const { left, top } = currentTarget.getBoundingClientRect();
      mouseX.set(clientX - left);
      mouseY.set(clientY - top);
    }

    function handleMouseLeave() {
      mouseX.set(-1000);
      mouseY.set(-1000);
    }

    return (
      <div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "group relative rounded-2xl border border-slate-200/90 dark:border-white/10",
          "bg-white dark:bg-[#141C18] p-6 sm:p-7 shadow-sm transition-all duration-300",
          "hover:border-slate-300 dark:hover:border-white/20 hover:shadow-md overflow-hidden",
          className
        )}
        {...props}
      >
        {/* Subtle Cursor Spotlight Overlay */}
        {!shouldReduceMotion && (
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: useMotionTemplate`
                radial-gradient(
                  360px circle at ${mouseX}px ${mouseY}px,
                  ${spotlightColor},
                  transparent 80%
                )
              `,
            }}
          />
        )}
        <div className="relative z-10">{children}</div>
      </div>
    );
  }
);
SkiperSpotlightCard.displayName = "SkiperSpotlightCard";

/**
 * Skiper UI: Bento Card
 * Structural bento grid card with clean typography and subtle hover elevation.
 */
export interface SkiperBentoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tag?: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  badge?: string;
  actionText?: string;
  onAction?: () => void;
  colSpan?: 1 | 2 | 3;
}

export const SkiperBentoCard = React.forwardRef<HTMLDivElement, SkiperBentoCardProps>(
  (
    {
      tag,
      title,
      description,
      icon: Icon,
      badge,
      actionText,
      onAction,
      colSpan = 1,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <SkiperSpotlightCard
        ref={ref}
        className={cn(
          "flex flex-col justify-between transition-all duration-200",
          colSpan === 2 && "md:col-span-2",
          colSpan === 3 && "md:col-span-3",
          className
        )}
        {...props}
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            {tag && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                {tag}
              </span>
            )}
            {badge && (
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded-md border border-slate-200/60 dark:border-white/5">
                {badge}
              </span>
            )}
            {Icon && !badge && (
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Icon size={18} />
              </div>
            )}
          </div>

          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
            {title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            {description}
          </p>

          {children && <div className="mt-4">{children}</div>}
        </div>

        {actionText && (
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
            <button
              onClick={onAction}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{actionText}</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        )}
      </SkiperSpotlightCard>
    );
  }
);
SkiperBentoCard.displayName = "SkiperBentoCard";

/**
 * Skiper UI: Spotlight Floating Pill Navigation
 * Clean, modern navigation bar with an animated sliding pill indicator for the active link.
 */
export interface NavItem {
  name: string;
  href: string;
  id: string;
}

export interface SkiperNavPillProps {
  items: NavItem[];
  activeId: string;
  onSelect: (e: React.MouseEvent<HTMLAnchorElement>, id: string) => void;
  className?: string;
}

export const SkiperNavPill: React.FC<SkiperNavPillProps> = ({
  items,
  activeId,
  onSelect,
  className,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  return (
    <nav
      className={cn(
        "flex items-center gap-1 p-1 rounded-full",
        "bg-slate-100/80 dark:bg-[#141C18]/80 backdrop-blur-md",
        "border border-slate-200/80 dark:border-white/10 shadow-sm",
        className
      )}
      role="navigation"
      aria-label="Main Navigation"
    >
      {items.map((item) => {
        const isActive = activeId === item.id;
        const isHovered = hoveredId === item.id;

        return (
          <a
            key={item.id}
            href={item.href}
            onClick={(e) => onSelect(e, item.id)}
            onMouseEnter={() => setHoveredId(item.id)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-150 z-10",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1",
              isActive
                ? "text-slate-900 dark:text-white"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            {/* Sliding Active Pill Background */}
            {isActive && !shouldReduceMotion && (
              <motion.div
                layoutId="skiper-nav-pill-active"
                className="absolute inset-0 rounded-full bg-white dark:bg-[#1F2B25] shadow-xs -z-10 border border-slate-200/50 dark:border-white/10"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            {/* Fallback for reduced motion or active state */}
            {isActive && shouldReduceMotion && (
              <div className="absolute inset-0 rounded-full bg-white dark:bg-[#1F2B25] -z-10 border border-slate-200/50 dark:border-white/10" />
            )}
            {/* Hover Highlight (when not active) */}
            {isHovered && !isActive && !shouldReduceMotion && (
              <motion.div
                layoutId="skiper-nav-pill-hover"
                className="absolute inset-0 rounded-full bg-slate-200/50 dark:bg-white/5 -z-10"
                transition={{ type: "spring", stiffness: 400, damping: 35 }}
              />
            )}
            <span>{item.name}</span>
          </a>
        );
      })}
    </nav>
  );
};

/**
 * Skiper UI: Dynamic Activity Capsule (Activity Ticker)
 * Floating dynamic island style capsule showing real-time community surplus logs.
 * Restrained: no garish gradients, pauses cleanly on hover, accessible fallback for reduced motion.
 */
export interface SkiperActivityCapsuleProps {
  activities: string[];
  className?: string;
}

export const SkiperActivityCapsule: React.FC<SkiperActivityCapsuleProps> = ({
  activities,
  className,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  // Cycle automatically if motion is reduced (accessible step-through)
  useEffect(() => {
    if (!shouldReduceMotion) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % activities.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [shouldReduceMotion, activities.length]);

  return (
    <div
      className={cn(
        "w-full overflow-hidden relative py-3 border-y border-slate-200/70 dark:border-white/10",
        "bg-slate-50/60 dark:bg-[#0E1311]/60 backdrop-blur-xs",
        className
      )}
      aria-live="polite"
      aria-label="Live Community Surplus Activity"
    >
      {/* Edge Soft Fades */}
      <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

      {shouldReduceMotion ? (
        // Accessible Static/Fading View for reduced motion
        <div className="flex items-center justify-center px-4 py-1">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white dark:bg-[#141C18] border border-slate-200/80 dark:border-white/10 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tracking-wide">
              {activities[activeIndex]}
            </span>
          </div>
        </div>
      ) : (
        // Smooth Continuous Glide (Pauses on hover for readability)
        <div className="flex items-center gap-4 animate-scroll hover:[animation-play-state:paused] whitespace-nowrap">
          {[...activities, ...activities].map((text, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#141C18]/90 border border-slate-200/80 dark:border-white/10 shadow-xs hover:border-emerald-500/40 transition-colors select-none"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tracking-wide">
                {text}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
