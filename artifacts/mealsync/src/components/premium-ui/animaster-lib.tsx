import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion, Variants } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Animaster Lib: Kinetic Character & Word Blur Reveal
 * Awwwards-style typography reveal that un-blurs and elevates text into view.
 * Restrained: runs once, leaves clean DOM, and respects prefers-reduced-motion.
 */
export interface AnimasterTextRevealProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  delay?: number;
  staggerDuration?: number;
  highlightWords?: string[];
  highlightClassName?: string;
}

export const AnimasterTextReveal: React.FC<AnimasterTextRevealProps> = ({
  text,
  className,
  as: Component = "h1",
  delay = 0.1,
  staggerDuration = 0.04,
  highlightWords = [],
  highlightClassName = "text-emerald-600 dark:text-emerald-400 font-black",
}) => {
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(" ");

  if (shouldReduceMotion) {
    return (
      <Component className={className}>
        {words.map((word, i) => {
          const isHighlighted = highlightWords.some((hw) =>
            word.toLowerCase().includes(hw.toLowerCase())
          );
          return (
            <React.Fragment key={i}>
              <span className={isHighlighted ? highlightClassName : undefined}>
                {word}
              </span>
              {i < words.length - 1 && " "}
            </React.Fragment>
          );
        })}
      </Component>
    );
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDuration,
        delayChildren: delay,
      },
    },
  };

  const wordVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 14,
      filter: "blur(6px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1], // Custom cubic-bezier for smooth deceleration
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn("inline-flex flex-wrap gap-x-2.5 gap-y-1", className)}
    >
      {words.map((word, i) => {
        const isHighlighted = highlightWords.some((hw) =>
          word.toLowerCase().includes(hw.toLowerCase())
        );

        return (
          <motion.span
            key={i}
            variants={wordVariants}
            className={cn("inline-block will-change-[transform,opacity,filter]", isHighlighted && highlightClassName)}
          >
            {word}
          </motion.span>
        );
      })}
    </motion.div>
  );
};

/**
 * Animaster Lib: Ambient Dynamic Mesh Background
 * Subtle, GPU-accelerated organic backdrop with gentle light drift.
 * Restrained: very low opacity (3-8%), light/dark aware, zero heavy CPU animation loops.
 */
export interface AnimasterAmbientMeshProps {
  className?: string;
  variant?: "subtle" | "hero";
}

export const AnimasterAmbientMesh: React.FC<AnimasterAmbientMeshProps> = ({
  className,
  variant = "subtle",
}) => {
  return (
    <div
      className={cn(
        "absolute inset-0 pointer-events-none -z-10 overflow-hidden select-none",
        className
      )}
      aria-hidden="true"
    >
      {/* Primary Soft Radial Emitter */}
      <div
        className={cn(
          "absolute -top-[10%] left-1/2 -translate-x-1/2 rounded-full blur-[130px] transition-all duration-1000",
          variant === "hero"
            ? "w-[600px] h-[500px] bg-emerald-500/[0.07] dark:bg-emerald-500/[0.12]"
            : "w-[400px] h-[350px] bg-emerald-500/[0.04] dark:bg-emerald-500/[0.08]"
        )}
      />

      {/* Secondary Balancing Emitter */}
      <div
        className={cn(
          "absolute top-[30%] -right-[5%] rounded-full blur-[140px] transition-all duration-1000",
          "w-[450px] h-[400px] bg-teal-400/[0.04] dark:bg-teal-400/[0.07]"
        )}
      />

      {/* Subtle Bottom Grounding Glow */}
      <div
        className="absolute bottom-0 left-[10%] w-[350px] h-[300px] rounded-full blur-[120px] bg-emerald-600/[0.03] dark:bg-emerald-600/[0.06]"
      />
    </div>
  );
};

/**
 * Animaster Lib: Scroll Reveal Hook (using native IntersectionObserver)
 * Lightweight, zero-dependency viewport observer with automatic cleanup.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  threshold = 0.15
): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = React.useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      setIsVisible(true);
      return;
    }

    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element); // Trigger once and disconnect
        }
      },
      { threshold, rootMargin: "0px 0px -50px 0px" }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold, shouldReduceMotion]);

  return [ref, isVisible];
}
