import { useState } from "react";
import { 
  Building2, 
  Users, 
  HeartHandshake, 
  CheckCircle2, 
  ArrowDown
} from "lucide-react";
import { cn } from "@/lib/utils";

type StakeholderId = "pg" | "residents" | "ngos";

export default function SystemArchitectureDiagram() {
  const [activeStakeholder, setActiveStakeholder] = useState<StakeholderId | null>(null);

  const stakeholders = [
    {
      id: "pg" as StakeholderId,
      name: "PG Owners",
      icon: Building2,
      description: "Share surplus meals.",
      detail: "Reporting available surplus meals & kitchen inventory in real time."
    },
    {
      id: "residents" as StakeholderId,
      name: "Residents",
      icon: Users,
      description: "Share food requirements.",
      detail: "Confirming meal attendances & dietary preferences to prevent over-cooking."
    },
    {
      id: "ngos" as StakeholderId,
      name: "NGOs",
      icon: HeartHandshake,
      description: "Coordinate food redistribution.",
      detail: "Receiving verified surplus matches and dispatching temperature-safe pickup."
    }
  ];

  return (
    <div className="w-full max-w-[680px] mx-auto select-none">
      {/* Outer Card Container with Dual Light & Dark Mode Support */}
      <div className="relative rounded-3xl border border-emerald-500/25 dark:border-emerald-500/25 bg-gradient-to-b from-emerald-50/70 via-white to-slate-50/90 dark:from-[#0B1510]/95 dark:via-[#0A130E]/95 dark:to-[#080F0B]/98 p-6 sm:p-8 lg:p-9 shadow-[0_20px_50px_-15px_rgba(16,185,129,0.12)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden transition-colors duration-300">
        
        {/* Subtle Decorative Ambient Background Glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/[0.04] rounded-full blur-[80px] pointer-events-none" />
        
        {/* Top-Right Decorative Dot Matrix */}
        <div className="absolute top-5 right-6 hidden sm:grid grid-cols-6 gap-1.5 opacity-30 dark:opacity-25 pointer-events-none">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          ))}
        </div>

        {/* Bottom-Left Decorative Dot Matrix */}
        <div className="absolute bottom-5 left-6 hidden sm:grid grid-cols-4 gap-1.5 opacity-30 dark:opacity-25 pointer-events-none">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          ))}
        </div>

        {/* Ambient Subtle Arc Accents */}
        <div className="absolute -left-16 -top-16 w-48 h-48 rounded-full border border-emerald-500/10 pointer-events-none" />
        <div className="absolute -right-20 -bottom-20 w-56 h-56 rounded-full border border-emerald-500/10 pointer-events-none" />

        {/* =====================================================================
            TOP: THREE STAKEHOLDERS
        ===================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 relative z-10">
          {stakeholders.map((s) => {
            const isActive = activeStakeholder === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onMouseEnter={() => setActiveStakeholder(s.id)}
                onMouseLeave={() => setActiveStakeholder(null)}
                onClick={() => setActiveStakeholder(isActive ? null : s.id)}
                className={cn(
                  "relative rounded-2xl p-4 sm:p-4.5 border transition-all duration-300 text-center flex flex-col items-center justify-center cursor-pointer group outline-none",
                  isActive
                    ? "border-emerald-500 dark:border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.25)] dark:shadow-[0_0_25px_rgba(16,185,129,0.35)] -translate-y-1 bg-emerald-50/90 dark:bg-[#13261C]"
                    : "border-slate-200/90 dark:border-emerald-500/30 bg-white/90 dark:bg-[#0E1A14]/90 hover:border-emerald-500/50 dark:hover:border-emerald-400/60 hover:bg-emerald-50/50 dark:hover:bg-[#12221A] shadow-sm hover:shadow-[0_0_15px_rgba(16,185,129,0.12)]"
                )}
                aria-pressed={isActive}
              >
                {/* Stakeholder Icon */}
                <div className={cn(
                  "w-11 h-11 rounded-xl flex items-center justify-center mb-2.5 transition-all duration-300",
                  isActive
                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30 scale-105"
                    : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 group-hover:scale-105 group-hover:text-emerald-600 dark:group-hover:text-emerald-300"
                )}>
                  <s.icon size={22} strokeWidth={2} />
                </div>

                {/* Stakeholder Title */}
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  {s.name}
                </h3>

                {/* Subtitle / Description */}
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug font-medium">
                  {s.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* =====================================================================
            SVG CONNECTOR: STAKEHOLDERS -> MEALSYNC AI
        ===================================================================== */}
        <div className="relative py-2 sm:py-3 flex justify-center items-center z-0">
          {/* Desktop 3-Way Converging SVG Pipeline */}
          <svg 
            className="hidden sm:block w-full h-12 overflow-visible" 
            viewBox="0 0 600 48" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Feeder Track 1: PG Owners (x: 100) -> Curves right -> Center (x: 300) */}
            <path
              d="M 100 0 L 100 16 Q 100 28 120 28 L 300 28 L 300 44"
              className={cn(
                "transition-all duration-300",
                activeStakeholder === "pg"
                  ? "stroke-emerald-600 dark:stroke-emerald-400 stroke-[2.5] drop-shadow-[0_0_8px_#34d399]"
                  : "stroke-emerald-500/35 dark:stroke-emerald-500/40 stroke-[1.5]"
              )}
            />

            {/* Feeder Track 2: Residents (Center, x: 300) -> Straight down */}
            <path
              d="M 300 0 L 300 44"
              className={cn(
                "transition-all duration-300",
                activeStakeholder === "residents"
                  ? "stroke-emerald-600 dark:stroke-emerald-400 stroke-[2.5] drop-shadow-[0_0_8px_#34d399]"
                  : "stroke-emerald-500/35 dark:stroke-emerald-500/40 stroke-[1.5]"
              )}
            />

            {/* Feeder Track 3: NGOs (x: 500) -> Curves left -> Center (x: 300) */}
            <path
              d="M 500 0 L 500 16 Q 500 28 480 28 L 300 28 L 300 44"
              className={cn(
                "transition-all duration-300",
                activeStakeholder === "ngos"
                  ? "stroke-emerald-600 dark:stroke-emerald-400 stroke-[2.5] drop-shadow-[0_0_8px_#34d399]"
                  : "stroke-emerald-500/35 dark:stroke-emerald-500/40 stroke-[1.5]"
              )}
            />

            {/* Central Directional Arrow into MealSync AI Card */}
            <polygon 
              points="295,38 300,46 305,38" 
              className={cn(
                "transition-colors duration-200",
                activeStakeholder
                  ? "fill-emerald-600 dark:fill-emerald-400 drop-shadow-[0_0_6px_#34d399]"
                  : "fill-emerald-500"
              )}
            />
          </svg>

          {/* Mobile Downward Stream */}
          <div className="sm:hidden flex flex-col items-center gap-0.5 text-emerald-600 dark:text-emerald-400 py-1">
            <div className="w-0.5 h-4 bg-gradient-to-b from-emerald-500/40 to-emerald-400" />
            <ArrowDown size={14} className="animate-bounce" />
          </div>
        </div>

        {/* =====================================================================
            CENTER: MEALSYNC AI (Glowing Central Core with Official Logo)
        ===================================================================== */}
        <div 
          className={cn(
            "relative z-10 rounded-2xl sm:rounded-3xl border transition-all duration-300 p-5 sm:p-6",
            "bg-gradient-to-r from-emerald-50/90 via-white to-emerald-50/90 dark:from-[#0C1E15]/95 dark:via-[#0F261B]/95 dark:to-[#0C1E15]/95",
            "shadow-[0_8px_30px_rgba(16,185,129,0.12)] dark:shadow-[0_0_35px_rgba(16,185,129,0.25)]",
            activeStakeholder
              ? "border-emerald-500 dark:border-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.25)] dark:shadow-[0_0_45px_rgba(16,185,129,0.45)] ring-1 ring-emerald-500/40 dark:ring-emerald-400/50 scale-[1.01]"
              : "border-emerald-500/30 dark:border-emerald-500/60 hover:border-emerald-500 dark:hover:border-emerald-400 hover:shadow-[0_0_25px_rgba(16,185,129,0.2)]"
          )}
        >
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            {/* Official MealSync Logo in Glowing Emerald Squircle */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 dark:border-emerald-400/30 flex items-center justify-center shrink-0 shadow-inner shadow-emerald-500/10 p-2">
              <img 
                src="/logo.png" 
                alt="MealSync AI Logo" 
                className={cn(
                  "w-10 h-10 sm:w-11 sm:h-11 object-contain drop-shadow-md transition-transform duration-300",
                  activeStakeholder && "scale-110 drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                )}
              />
            </div>

            {/* Vertical Divider Line */}
            <div className="w-px h-12 bg-emerald-500/20 dark:bg-emerald-500/30 shrink-0" />

            {/* Title & Functional Subtitle */}
            <div className="text-left">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-1.5">
                MealSync AI
              </h2>
              <p className="text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400 tracking-wide flex items-center gap-1.5">
                <span>Predict</span>
                <span className="w-1 h-1 rounded-full bg-emerald-600/80 dark:bg-emerald-400/80" />
                <span>Match</span>
                <span className="w-1 h-1 rounded-full bg-emerald-600/80 dark:bg-emerald-400/80" />
                <span>Coordinate</span>
              </p>
            </div>
          </div>

          {/* Active Contextual Description Pill (appears on hover/selection) */}
          <div className={cn(
            "mt-3 pt-3 border-t border-emerald-500/15 dark:border-emerald-500/20 text-center transition-all duration-300 overflow-hidden",
            activeStakeholder ? "max-h-16 opacity-100" : "max-h-0 opacity-0 py-0 border-transparent"
          )}>
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/25 inline-block">
              {activeStakeholder 
                ? stakeholders.find(s => s.id === activeStakeholder)?.detail 
                : ""}
            </span>
          </div>
        </div>

        {/* =====================================================================
            SVG CONNECTOR: MEALSYNC AI -> FINAL OUTCOME
        ===================================================================== */}
        <div className="relative py-2 sm:py-3 flex justify-center items-center z-0">
          <svg 
            className="w-full h-8 overflow-visible" 
            viewBox="0 0 600 32" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M 300 0 L 300 28"
              className={cn(
                "transition-all duration-300",
                activeStakeholder
                  ? "stroke-emerald-600 dark:stroke-emerald-400 stroke-[2.5] drop-shadow-[0_0_8px_#34d399]"
                  : "stroke-emerald-500/35 dark:stroke-emerald-500/50 stroke-[1.5]"
              )}
            />
            <polygon 
              points="295,22 300,30 305,22" 
              className={cn(
                "transition-colors duration-200",
                activeStakeholder 
                  ? "fill-emerald-600 dark:fill-emerald-400" 
                  : "fill-emerald-500"
              )}
            />
          </svg>
        </div>

        {/* =====================================================================
            BOTTOM: FINAL OUTCOME (Clean Pill Card with Light & Dark Support)
        ===================================================================== */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full border border-emerald-500/30 dark:border-emerald-500/40 bg-white/95 dark:bg-[#0E1A14]/95 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)] hover:border-emerald-500/60 dark:hover:border-emerald-400/80 transition-all duration-300">
            {/* Green Circular Checkmark Badge */}
            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 font-bold shadow-sm shadow-emerald-500/30">
              <CheckCircle2 size={16} strokeWidth={2.75} className="text-white" />
            </div>

            {/* Outcome Headline */}
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
              Food reaches communities
            </span>
          </div>

          {/* Supporting Text */}
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium tracking-wide text-center">
            Less waste. Better coordination. Greater impact.
          </p>
        </div>

      </div>
    </div>
  );
}
