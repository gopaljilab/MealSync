import { useState } from "react";
import { 
  SectionContainer, 
  SectionHeading, 
  GlassCard, 
  BentoGrid, 
  BentoCard, 
  AnimatedCounter,
  StatusBadge,
  DashboardCard
} from "../ui/premium";
import { VengeanceAnimatedCounter, VengeanceStatusBadge } from "../premium-ui";
import { Search, MapPin, CheckCircle2, ChevronDown, Award, ShieldCheck, Cpu, FileCheck, Leaf, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { transitionEase } from "@/lib/motion";

// --- How It Works ---
export const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState<number | null>(0);

  const steps = [
    {
      icon: Search,
      stepNum: "01",
      title: "Detect Surplus",
      tag: "Real-Time Tracking",
      description: "MealSync core intelligence monitors PG dining logs and resident attendances to predict excess portions before kitchen shifts end.",
      checkpoints: [
        "Headcount attendance confirmed via one-tap mobile check-ins",
        "Pantry portion logs estimate excess batches ≥ 10 meals",
        "Automated surplus alert logged to kitchen dashboard"
      ],
      metric: "Sub-Second Detection"
    },
    {
      icon: MapPin,
      stepNum: "02",
      title: "Smart Matching",
      tag: "Sub-Second Pairing",
      description: "Our matching engine pairs the verified leftover volume with nearby certified food banks and shelters in real time.",
      checkpoints: [
        "Proximity algorithm filters verified NGOs within 8 km radius",
        "Recipient capacity and daily demand matched algorithmically",
        "Instant dispatch broadcast with turnaround countdown"
      ],
      metric: "94.8% Match Accuracy"
    },
    {
      icon: CheckCircle2,
      stepNum: "03",
      title: "Secure Collection",
      tag: "Digital Custody",
      description: "NGO partners execute contactless, temperature-monitored collections, documenting safety logs and digital receipts.",
      checkpoints: [
        "FSSAI 3-hour distribution safety window strictly monitored",
        "Cryptographic digital handover signature recorded",
        "Automated EPA-standard carbon offset ledger credited"
      ],
      metric: "100% Chain-of-Custody"
    }
  ];

  return (
    <SectionContainer className="relative z-10 border-t border-slate-200/80 dark:border-[#26332D]">
      <SectionHeading 
        title="Seamless Operational Flow" 
        subtitle="Click any stage below to inspect verified execution checkpoints." 
        centered 
      />
      <div className="relative mt-12">
        {/* Desktop Connected Connector Line Behind Cards */}
        <div className="hidden md:block absolute top-[4.5rem] left-[15%] right-[15%] h-0.5 border-t-2 border-dashed border-emerald-500/30 z-0 pointer-events-none" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-6 relative z-10 items-start">
          {steps.map((step, i) => {
            const isSelected = activeStep === i;
            return (
              <div 
                key={i} 
                onClick={() => setActiveStep((prev) => (prev === i ? null : i))}
                tabIndex={0}
                role="button"
                aria-expanded={isSelected}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveStep((prev) => (prev === i ? null : i));
                  }
                }}
                className={cn(
                  "group relative p-6 sm:p-7 rounded-3xl border shadow-xs flex flex-col justify-between transition-all duration-300 cursor-pointer outline-none min-h-[250px]",
                  "bg-white dark:bg-[#141C18]",
                  isSelected
                    ? "border-emerald-500/80 dark:border-emerald-500 shadow-md ring-1 ring-emerald-500/20 -translate-y-0.5 bg-emerald-500/[0.03] dark:bg-emerald-950/20"
                    : "border-slate-200/90 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:-translate-y-0.5"
                )}
              >
                <div>
                  <div className="flex justify-between items-center mb-5">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 shadow-xs",
                      isSelected
                        ? "bg-emerald-600 text-white shadow-emerald-500/20 scale-105"
                        : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 group-hover:bg-emerald-500/20 group-hover:text-emerald-600 dark:group-hover:text-emerald-300"
                    )}>
                      <step.icon size={22} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border transition-colors",
                        isSelected
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40"
                          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                      )}>
                        {step.tag}
                      </span>
                      <span className="text-xs font-black text-slate-400 dark:text-zinc-500">
                        {step.stepNum}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xl font-black mb-2.5 tracking-tight text-slate-900 dark:text-white flex items-center justify-between">
                    <span>{step.title}</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 opacity-80">
                      {step.metric}
                    </span>
                  </h3>
                  
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed mb-4">
                    {step.description}
                  </p>

                  {/* Strictly One Card Opened at a Time Checkpoints */}
                  {isSelected && (
                    <div 
                      key={`step-checkpoints-${i}`}
                      className="space-y-2 pt-3 border-t border-emerald-500/20 mb-4 animate-in fade-in slide-in-from-top-1 duration-200"
                    >
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                        Verified Checkpoints:
                      </div>
                      {step.checkpoints.map((cp, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 font-medium">
                          <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                          <span>{cp}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Progress Step Indicator / Click Prompt */}
                <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-zinc-400">
                  <span>Phase {step.stepNum} of 03</span>
                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    {isSelected ? "Active Phase" : "Click to Inspect"}
                    <ArrowRight size={13} className={cn("transition-transform", isSelected ? "rotate-90" : "group-hover:translate-x-1")} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SectionContainer>
  );
};

// --- Interactive Impact Calculator ---
export const ImpactCalculator = () => {
  const [residents, setResidents] = useState(150);

  // Constants aligned with Stripe/Linear luxury calculator feeling
  // 1 resident confirms dinner -> average saving 0.1 meals/day
  // 30 days/month
  const mealsPerMonth = Math.floor(residents * 0.1 * 30);
  const co2Reduction = (mealsPerMonth * 0.5).toFixed(0);
  const value = mealsPerMonth * 40;

  return (
    <SectionContainer dense className="relative z-10">
      <div className="max-w-5xl mx-auto overflow-hidden border border-slate-200/90 dark:border-white/10 rounded-3xl bg-white dark:bg-[#141C18] shadow-sm p-8 md:p-12 relative">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          <div className="lg:col-span-5 space-y-6">
            <VengeanceStatusBadge status="Impact Estimator (Model)" type="neutral" />
            <h2 className="text-3xl md:text-4xl font-black leading-[1.1] tracking-tight text-slate-900 dark:text-white">
              Scale Your PG's <br />Green Score.
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm font-medium leading-relaxed">
              Slide to adjust your PG or hostel capacity and view estimated carbon and cost benefits modeled across our pilot cohorts.
            </p>
            
            <div className="pt-4 space-y-3">
              <div className="flex justify-between items-baseline">
                <label className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Total PG Residents</label>
                <span className="font-black text-3xl text-slate-900 dark:text-white tracking-tight">{residents}</span>
              </div>
              <input 
                type="range" 
                min="50" 
                max="1000" 
                step="50"
                value={residents}
                onChange={(e) => setResidents(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
              />
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                <span>50 Beds</span>
                <div className="flex gap-1.5">
                  {[100, 250, 500, 750].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setResidents(preset)}
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-colors cursor-pointer",
                        residents === preset 
                          ? "bg-emerald-500 text-white" 
                          : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                      )}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <span>1000 Beds</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium">
              * Demonstration model: Estimates 0.1 meals/resident/day surplus recovery valuation.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <DashboardCard 
              title="Meals Saved / Month" 
              value={<VengeanceAnimatedCounter value={mealsPerMonth} />}
              delta="Projected"
              deltaType="success"
              subtext="Donation potential"
            />
            <DashboardCard 
              title="CO₂ Prevention" 
              value={<><VengeanceAnimatedCounter value={parseInt(co2Reduction)} />kg</>}
              delta="Model Base"
              deltaType="success"
              subtext="Equivalent to 23 trees"
            />
            <DashboardCard 
              title="Grocery Cost Recovered" 
              value={<>₹{(value).toLocaleString()}</>}
              delta="Estimated"
              deltaType="success"
              subtext="Waste-to-cost valuation"
            />
            <DashboardCard 
              title="Global Green Rank" 
              value="Tier A"
              delta="Benchmark"
              deltaType="neutral"
              subtext="Target community score"
            />
          </div>
        </div>
      </div>
    </SectionContainer>
  );
};

// --- Core Platform Standards & Operational Capabilities ---
export const TrustAndPartners = () => {
  const capabilities = [
    {
      icon: ShieldCheck,
      title: "FSSAI Safety Window",
      description: "Strict 3-hour temperature & consumption compliance logging",
    },
    {
      icon: Cpu,
      title: "Predictive Heuristics",
      description: "Dynamic headcount buffer calculated from dining logs",
    },
    {
      icon: CheckCircle2,
      title: "Vetted NGO Network",
      description: "Mandatory NGO audit, registration check & digital onboarding",
    },
    {
      icon: FileCheck,
      title: "Digital Custody Receipts",
      description: "Tamper-evident electronic transfer signatures for pickups",
    },
    {
      icon: Leaf,
      title: "Automated ESG Ledger",
      description: "EPA-standard CO₂e reduction & redistribution accounting",
    },
  ];

  return (
    <SectionContainer dense className="border-y border-slate-200/80 dark:border-zinc-800/80 py-12 bg-slate-50/50 dark:bg-zinc-950/30">
      <div className="text-center mb-8">
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3.5 py-1.5 rounded-full border border-emerald-500/20">
          PLATFORM STANDARDS & VERIFIED CAPABILITIES
        </span>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5">
        {capabilities.map((cap, i) => (
          <div key={i} className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col items-center text-center group hover:border-emerald-500/40 hover:-translate-y-0.5 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 group-hover:bg-emerald-500 group-hover:text-white transition-all">
              <cap.icon size={18} />
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">{cap.title}</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{cap.description}</p>
          </div>
        ))}
      </div>
    </SectionContainer>
  );
};

// --- FAQ Section ---
export const FAQSection = () => {
  const faqs = [
    {
      q: "How does MealSync ensure food safety standards?",
      a: "Shared-living kitchens document preparation timestamps and temperature verification. NGO collection schedules are algorithmically locked within a strict 3-hour consumption window, maintaining full compliance logging."
    },
    {
      q: "Are redistribution NGOs thoroughly vetted?",
      a: "Yes. Every NGO on our network completes a detailed government registration audit, safe-handling assessment, and digital verification process before receiving active surplus dispatches."
    },
    {
      q: "How are logistics and collection routes calculated?",
      a: "MealSync handles notifications automatically. NGOs access live route sequencing mapping verified PG locations, portion counts, and food classifications to ensure frictionless, rapid transfer."
    },
    {
      q: "Is there an upfront fee for PG kitchens?",
      a: "MealSync is completely free to start for verified PG communities and NGO recovery partners as part of our core mission to eliminate institutional food waste."
    }
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <SectionContainer className="relative z-10 border-t border-slate-200/80 dark:border-zinc-800/80 py-20 md:py-24">
      <SectionHeading 
        title="Frequently Answered Questions" 
        subtitle="Everything you need to know about MealSync AI verification, safety, and operations."
        centered 
      />
      <div className="max-w-3xl mx-auto space-y-3.5 mt-10">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          return (
            <div 
              key={i} 
              className={cn(
                "border border-slate-200/80 dark:border-zinc-800/80 bg-white/70 dark:bg-zinc-900/60 backdrop-blur-xl rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer shadow-sm",
                isOpen && "border-emerald-500/40 bg-emerald-500/[0.02] dark:bg-emerald-500/[0.04] shadow-md shadow-emerald-500/[0.03]"
              )}
              onClick={() => setOpenIndex(isOpen ? null : i)}
              role="button"
              aria-expanded={isOpen}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setOpenIndex(isOpen ? null : i);
                }
              }}
            >
              <div className="flex justify-between items-center p-6 select-none">
                <h4 className="font-bold text-base md:text-lg tracking-tight text-slate-900 dark:text-white pr-4">{faq.q}</h4>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-500 dark:text-zinc-400 shrink-0 transition-colors">
                  <ChevronDown 
                    size={16}
                    className={cn("transition-transform duration-200", isOpen && "rotate-180 text-emerald-600 dark:text-emerald-400")} 
                  />
                </div>
              </div>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="px-6 pb-6 text-sm text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-2xl">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </SectionContainer>
  );
};
