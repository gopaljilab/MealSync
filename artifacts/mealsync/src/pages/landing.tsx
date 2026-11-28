import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import {
  ArrowRight,
  ShieldCheck,
  Users,
  Building2,
  HeartHandshake,
  TrendingDown,
  Truck,
  Leaf,
  Star,
  Zap,
  Bell,
  LineChart,
  User,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import SystemArchitectureDiagram from "@/components/landing/SystemArchitectureDiagram";
import { initHeroAnimations } from "@/animations/heroAnimations";
import { initScrollReveal } from "@/animations/scrollAnimations";
import { initCounterAnimations } from "@/animations/counterAnimations";
import { 
  SectionContainer, 
  SectionHeading, 
  GlassCard, 
  BentoGrid, 
  BentoCard, 
  GlowButton, 
  AnimatedCounter,
  DashboardCard,
  StatusBadge
} from "@/components/ui/premium";
import { 
  SkiperSpotlightCard, 
  SkiperBentoCard, 
  SkiperActivityCapsule, 
  AnimasterTextReveal, 
  AnimasterAmbientMesh, 
  VengeanceButton, 
  VengeanceAnimatedCounter, 
  VengeanceStatusBadge 
} from "@/components/premium-ui";
import { HowItWorks, ImpactCalculator, TrustAndPartners, FAQSection } from "@/components/landing/NewSections";

const ActivityTicker = () => {
  const activities = [
    "Demonstration Model: Sunrise Facility logged 24 surplus portions",
    "Simulated Event: NGO Partner claimed fresh surplus from GreenNest",
    "Metric Projection: 12kg organic waste prevented in lunch cycle",
    "System Dispatch: Healthy Kitchen processed 15 portions for recovery",
    "Recovery Network: Community Kitchen active on emergency dispatch",
    "Algorithm Output: 15% reduction in average procurement variance"
  ];

  return <SkiperActivityCapsule activities={activities} />;
};

const Sparkline = () => (
  <div className="flex items-end gap-1.5 h-8 w-24">
    {[40, 70, 45, 90, 65, 85, 100].map((h, i) => (
      <div
        key={i}
        style={{ height: `${h}%` }}
        className="w-full bg-emerald-500/40 rounded-t-sm"
      />
    ))}
  </div>
);

const CaseStudySection = () => {
  return (
    <SectionContainer className="relative z-10 border-t border-slate-200/80 dark:border-zinc-800/80">
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            OPERATIONAL SIMULATION BLUEPRINT
          </div>
          <h3 className="text-3xl md:text-5xl font-black tracking-tight leading-[1.1] text-slate-900 dark:text-white">
            200-Resident Facility Demonstration Model
          </h3>
          <div className="border-l-2 border-emerald-500 pl-6 space-y-3">
            <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
              In an institutional facility preparing ~400 daily meals across lunch and dinner shifts, MealSync's heuristic predictive buffer synchronizes raw material procurement with real-time resident attendance logs.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              * Technical scenario demonstration based on algorithmically simulated portion yields at ₹45/meal preparation cost.
            </p>
          </div>
        </div>
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <DashboardCard title="Modeled Meals Saved" value={<VengeanceAnimatedCounter value={12500} />} delta="-45% Waste" deltaType="success" subtext="Projected annual recovery" />
          <DashboardCard title="Carbon Prevention" value="6.2 Tons" delta="Modeled" deltaType="neutral" subtext="EPA standard 0.5kg CO₂e/meal" />
          <DashboardCard title="Est. Cost Recovery" value="₹2.4 Lakh" delta="Projected" deltaType="success" subtext="Calculated inventory saving" />
          <DashboardCard title="Algorithm Target" value="94.8%" delta="Baseline" deltaType="success" subtext="Predictor convergence rate" />
        </div>
      </div>
    </SectionContainer>
  );
};

const pipelineSteps = [
  {
    step: "01",
    tag: "CAPTURE",
    title: "PG Kitchen",
    subtitle: "Automated Surplus Detection",
    description: "Daily attendance logs and smart portioning identify excess food before kitchen shifts conclude.",
    icon: Building2,
    badge: "Automated",
    detail: {
      headline: "Predictive Attendance & Meal Logging",
      points: [
        "Digital resident attendance ledger updates dynamically 2 hours before prep.",
        "Kitchen staff logs actual surplus portions in under 30 seconds via one-tap entry.",
        "Automated freshness timer begins tracking safe food handling compliance."
      ],
      sla: "Logging latency: < 30s",
      metric: "98% portion logging accuracy"
    }
  },
  {
    step: "02",
    tag: "OPTIMIZE",
    title: "MealSync AI",
    subtitle: "Real-time Matching Engine",
    description: "Predictive matching engine calculates surplus yield and pairs volume with nearby certified recovery teams.",
    icon: Zap,
    badge: "Sub-Second",
    detail: {
      headline: "Intelligent Geo-Proximity & Diet Matching",
      points: [
        "ML algorithm cross-references donor location against active NGO transit radii.",
        "Matches meal types (veg, non-veg, special diets) to specific shelter capacity requirements.",
        "Zero-latency multi-channel alerts notify primary and backup recovery volunteers."
      ],
      sla: "Matching speed: < 200ms",
      metric: "99.4% optimal routing success"
    }
  },
  {
    step: "03",
    tag: "DISPATCH",
    title: "NGO Network",
    subtitle: "Coordinated Logistics Fleet",
    description: "Automated dispatch alerts verified drivers, providing optimized route sequencing and digital receipts.",
    icon: Truck,
    badge: "Verified",
    detail: {
      headline: "Secure Custody & GPS Route Dispatch",
      points: [
        "Certified NGO driver receives instant notification with optimized turn-by-turn route.",
        "Digital two-party handshake verification ensures food safety seal and quantity compliance.",
        "Live transit telemetry tracking keeps recipient shelters informed of estimated arrival."
      ],
      sla: "Average pickup window: ~18 mins",
      metric: "100% verified chain-of-custody"
    }
  },
  {
    step: "04",
    tag: "SUSTAIN",
    title: "Community Impact",
    subtitle: "Verified Nutrition & CO2 Ledger",
    description: "Meals reach local shelters within the safety window; carbon offset ledger updates instantly for all stakeholders.",
    icon: HeartHandshake,
    badge: "Logged",
    detail: {
      headline: "Transparent Recovery & Carbon Accounting",
      points: [
        "Safe, wholesome meals delivered to community centers and verified shelters on time.",
        "System records kilograms diverted and calculates exact EPA-standard CO₂e avoided.",
        "Automated ESG impact certificates generated for corporate & institutional hostel donors."
      ],
      sla: "Impact ledger update: Instantaneous",
      metric: "0.5kg CO₂e offset per meal"
    }
  }
];

export default function LandingPage() {
  const [activePipelineStep, setActivePipelineStep] = useState<number | null>(0);

  useEffect(() => {
    // Small delay to ensure DOM is fully ready for GSAP
    const timer = setTimeout(() => {
      initHeroAnimations();
      initScrollReveal();
      initCounterAnimations();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary selection:text-primary-foreground mesh-gradient relative">
      {/* Animaster Lib: Ambient Subtle Mesh Glow */}
      <AnimasterAmbientMesh variant="hero" />

      {/* Hero Section */}
      <section id="home" className="relative pt-32 pb-16 md:pt-36 md:pb-20 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-10 min-h-[580px] lg:min-h-[640px]">
          {/* Left Column (48% / 46% for optimal balance with clean 2D visual) */}
          <div className="w-full lg:w-[48%] xl:w-[46%] space-y-6 sm:space-y-7 z-10">
            {/* A. Vengeance UI Eyebrow Status Badge */}
            <div className="hero-badge">
              <VengeanceStatusBadge status="Intelligent Food Optimization" type="success" />
            </div>

            {/* B. Animaster Lib Kinetic Headline Reveal */}
            <div className="space-y-1 hero-title">
              <span className="block text-4xl sm:text-5xl lg:text-[60px] xl:text-[68px] font-black tracking-[-0.035em] leading-[1.05] text-slate-900 dark:text-white">
                Connecting
              </span>
              <AnimasterTextReveal
                text="Surplus to Need."
                highlightWords={["Surplus", "to", "Need."]}
                highlightClassName="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 font-black"
                className="text-4xl sm:text-5xl lg:text-[60px] xl:text-[68px] font-black tracking-[-0.035em] leading-[1.05]"
              />
            </div>

            {/* C. Supporting Description with improved readability */}
            <p className="text-base sm:text-lg lg:text-[18px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-[540px] font-normal hero-description">
              MealSync AI is an intelligent food optimization platform connecting PG owners, residents, and NGOs to reduce food waste through predictive analytics and real-time coordination.
            </p>

            {/* D & E. Vengeance UI High-Precision Action CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2 hero-buttons">
              <Link href="/register">
                <VengeanceButton size="lg" variant="primary" icon={ArrowRight} className="w-full sm:w-auto">
                  Start Saving Meals
                </VengeanceButton>
              </Link>
              <Link href="/login">
                <VengeanceButton size="lg" variant="outline" className="w-full sm:w-auto">
                  Sign In
                </VengeanceButton>
              </Link>
            </div>

            {/* F. Trust / Value Indicators (Authentic functional pillars) */}
            <div className="pt-8 border-t border-slate-200/80 dark:border-zinc-800/80">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <LineChart size={17} />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Predictive Analytics
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Zap size={17} />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Real-Time Coordination
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Leaf size={17} />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Waste Reduction
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (52% / 54%) — 2D System Architecture Pipeline Diagram */}
          <div className="w-full lg:w-[52%] xl:w-[54%] relative flex items-center justify-center hero-diagram reveal" data-reveal-direction="scale">
            <SystemArchitectureDiagram />
          </div>
        </div>

        {/* Natural Transition into Live Activity Ticker */}
        <div className="mt-14 -mx-4 md:-mx-8 lg:-mx-12 reveal" data-reveal-direction="up" data-reveal-delay="0.2">
          <ActivityTicker />
        </div>
      </section>

      {/* Tailored for the Ecosystem */}
      <section id="about" className="py-24 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal" data-reveal-direction="up">
          <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter">Tailored for the Ecosystem</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-medium">One unified, secure platform built for community-level impact.</p>
        </div>

        <Tabs defaultValue="pg-owners" className="w-full reveal" data-reveal-direction="scale">
          <TabsList className="flex justify-center mb-16 bg-transparent gap-4 h-auto flex-wrap">
            {[
              { id: "pg-owners", label: "PG Owners", icon: Building2 },
              { id: "ngos", label: "NGOs", icon: Users },
              { id: "residents", label: "Residents", icon: User }
            ].map((tab) => (
              <TabsTrigger 
                key={tab.id}
                value={tab.id} 
                className="px-6 py-3 rounded-full border border-slate-200/90 dark:border-[#26332D] bg-white/70 dark:bg-[#151C19]/80 data-[state=active]:border-emerald-500 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-emerald-500/25 transition-all flex items-center gap-3 font-bold text-sm cursor-pointer hover:border-emerald-500/40"
              >
                <tab.icon size={16} />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <AnimatePresence mode="wait">
            <TabsContent value="pg-owners" className="animate-slide-up">
              <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
                <div className="space-y-6 reveal" data-reveal-direction="right">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
                    For Hostel & PG Operators
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
                    Optimize kitchen efficiency & minimize overhead.
                  </h3>
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    MealSync intelligence predicts resident attendance and surplus availability, helping you save thousands on kitchen inventory every month.
                  </p>
                  <ul className="space-y-3.5">
                    {[
                      "Real-time surplus detection before shifts end",
                      "Automated NGO pickup alerts with digital logs",
                      "Waste analytics & cost savings reporting"
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 font-semibold text-sm text-slate-700 dark:text-slate-200">
                        <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <ShieldCheck size={14} />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="reveal" data-reveal-direction="left">
                  <SkiperSpotlightCard className="min-h-[380px] p-7 sm:p-8 rounded-3xl flex flex-col justify-between">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <div className="text-[10px] uppercase tracking-widest font-black text-emerald-600 dark:text-emerald-400 mb-1">Efficiency Rating</div>
                        <div className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">94.8%</div>
                      </div>
                      <Sparkline />
                    </div>
                    <div className="space-y-3.5">
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 flex items-center justify-between hover:border-emerald-500/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                            <Zap size={18} />
                          </div>
                          <div>
                            <div className="text-xs font-black text-slate-900 dark:text-white">Surplus Detected</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Dinner (24 meals)</div>
                          </div>
                        </div>
                        <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold px-3 py-1 rounded-lg text-xs">Notify NGO</span>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 flex items-center justify-between hover:border-emerald-500/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                            <Bell size={18} />
                          </div>
                          <div>
                            <div className="text-xs font-black text-slate-900 dark:text-white">Pickup Scheduled</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Arriving in 15 mins</div>
                          </div>
                        </div>
                        <span className="text-[10px] uppercase font-bold text-blue-500 bg-blue-500/10 px-2.5 py-0.5 rounded-full">En Route</span>
                      </div>
                    </div>
                  </SkiperSpotlightCard>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ngos" className="animate-slide-up">
              <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
                <div className="order-2 md:order-1 reveal" data-reveal-direction="right">
                  <SkiperSpotlightCard className="min-h-[380px] p-7 sm:p-8 rounded-3xl flex flex-col justify-between" spotlightColor="rgba(59, 130, 246, 0.12)">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <div className="text-[10px] uppercase tracking-widest font-black text-blue-500 dark:text-blue-400 mb-1">Impact Tracker</div>
                        <div className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">1,240kg</div>
                      </div>
                      <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                        <LineChart size={18} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 hover:border-blue-500/30 transition-colors">
                        <div className="text-[9px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">Pickups</div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">42</div>
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">100% On Time</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 hover:border-blue-500/30 transition-colors">
                        <div className="text-[9px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">Communities</div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">18</div>
                        <div className="text-[10px] text-blue-500 font-semibold mt-1">Active Shelters</div>
                      </div>
                    </div>
                  </SkiperSpotlightCard>
                </div>
                <div className="space-y-6 order-1 md:order-2 reveal" data-reveal-direction="left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
                    For Food Recovery Partners
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
                    Scale your redistribution with real-time data.
                  </h3>
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    Stop guessing where surplus is located. MealSync connects you directly to PG kitchens the moment extra food is identified.
                  </p>
                  <ul className="space-y-3.5">
                    {[
                      "Geographic surplus mapping & route guidance",
                      "Priority collection alerts with food portion data",
                      "Digital chain-of-custody & impact certificate exports"
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 font-semibold text-sm text-slate-700 dark:text-slate-200">
                        <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                          <Truck size={14} />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="residents" className="animate-slide-up">
              <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
                <div className="space-y-6 reveal" data-reveal-direction="right">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
                    For PG Residents
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
                    Your choices, direct community impact.
                  </h3>
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    Confirm your meal attendances in one tap and see how your conscious daily choices contribute to zero food waste.
                  </p>
                  <ul className="space-y-3.5">
                    {[
                      "One-tap daily attendance check-ins",
                      "Meal feedback and dietary preference management",
                      "Personal sustainability ledger and community rank"
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 font-semibold text-sm text-slate-700 dark:text-slate-200">
                        <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <Leaf size={14} />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="reveal" data-reveal-direction="left">
                  <SkiperSpotlightCard className="min-h-[380px] p-7 sm:p-8 rounded-3xl flex flex-col justify-between">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-14 h-14 rounded-full border-2 border-emerald-500/30 overflow-hidden shrink-0 bg-emerald-500/10">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=John" alt="User avatar" />
                      </div>
                      <div>
                        <div className="text-base font-black tracking-tight text-slate-900 dark:text-white">Alex Rivera</div>
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold tracking-wider">Top 5% Eco Contributor</div>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex justify-between items-center">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">Meals Saved</div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">124</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">CO2 Offset</div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">18.5kg</div>
                      </div>
                    </div>
                  </SkiperSpotlightCard>
                </div>
              </div>
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </section>

      <ImpactCalculator />
      <TrustAndPartners />
      <HowItWorks />
      <CaseStudySection />

      {/* Intelligent Ecosystem Flow (Responsive 4-Step Pipeline) */}
      <section className="py-20 md:py-24 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden reveal" data-reveal-direction="up">
        <SectionHeading 
          title={<>Intelligent <span className="text-emerald-600 dark:text-emerald-400">Ecosystem</span> Flow</>}
          subtitle="Real-time data synchronization connecting kitchens, predictive routing, and verified NGOs."
          centered
        />

        <div className="mt-12 relative">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Interactive operational stages — Click any node to inspect telemetry
            </p>
            {activePipelineStep !== null && (
              <button 
                onClick={() => setActivePipelineStep(null)} 
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Collapse view
              </button>
            )}
          </div>

          {/* 4 Interactive Pipeline Step Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {pipelineSteps.map((step, idx) => {
              const isActive = activePipelineStep === idx;
              const StepIcon = step.icon;
              return (
                <div
                  key={step.step}
                  onClick={() => setActivePipelineStep(isActive ? null : idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActivePipelineStep(isActive ? null : idx);
                    }
                  }}
                  className={`p-6 sm:p-7 rounded-3xl border backdrop-blur-xl relative flex flex-col justify-between transition-all duration-300 min-h-[260px] cursor-pointer text-left select-none group ${
                    isActive
                      ? "bg-emerald-500/10 dark:bg-emerald-950/30 border-emerald-500 shadow-xl shadow-emerald-500/10 -translate-y-1.5 ring-2 ring-emerald-500/40"
                      : "bg-white/70 dark:bg-zinc-900/60 border-slate-200/80 dark:border-white/10 shadow-lg hover:border-emerald-500/40 hover:-translate-y-1"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-13 h-13 rounded-2xl flex items-center justify-center transition-all ${
                        isActive
                          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 scale-105"
                          : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 group-hover:scale-105 group-hover:text-emerald-500"
                      }`}>
                        <StepIcon size={26} />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                          isActive
                            ? "text-emerald-700 dark:text-emerald-300 bg-emerald-500/20"
                            : "text-slate-600 dark:text-slate-400 bg-slate-200/60 dark:bg-zinc-800"
                        }`}>
                          {step.step} • {step.tag}
                        </span>
                      </div>
                    </div>
                    <h4 className="text-lg font-black tracking-tight text-slate-900 dark:text-white mb-2 flex items-center justify-between">
                      <span>{step.title}</span>
                      <ChevronRight size={16} className={`text-slate-400 transition-transform duration-200 ${isActive ? "rotate-90 text-emerald-500" : "group-hover:translate-x-1"}`} />
                    </h4>
                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-200/60 dark:border-zinc-800/80 flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-500 dark:text-slate-400">{step.subtitle}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-black">{step.badge}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Expandable Process Detail Drawer */}
          <AnimatePresence>
            {activePipelineStep !== null && (
              <motion.div
                key={activePipelineStep}
                initial={{ opacity: 0, y: 14, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="overflow-hidden mt-6"
              >
                <div className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-zinc-900/90 border border-emerald-500/30 shadow-2xl backdrop-blur-xl relative">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-200/80 dark:border-zinc-800">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-lg shrink-0">
                        {pipelineSteps[activePipelineStep].step}
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
                          Stage Insight • {pipelineSteps[activePipelineStep].tag}
                        </span>
                        <h4 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                          {pipelineSteps[activePipelineStep].detail.headline}
                        </h4>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20">
                        {pipelineSteps[activePipelineStep].detail.sla}
                      </span>
                      <span className="px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-bold">
                        {pipelineSteps[activePipelineStep].detail.metric}
                      </span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 pt-6">
                    {pipelineSteps[activePipelineStep].detail.points.map((pt, pIdx) => (
                      <div key={pIdx} className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-200/60 dark:border-zinc-800/60 flex items-start gap-3">
                        <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                          {pt}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <FAQSection />

      {/* CTA Section */}
      <section id="contact" className="py-20 md:py-24 px-4 md:px-6 lg:px-8 max-w-5xl mx-auto text-center reveal" data-reveal-direction="up">
        <GlassCard className="p-10 sm:p-14 md:p-16 rounded-[2.5rem] overflow-hidden group border border-slate-200/80 dark:border-white/10 relative shadow-2xl bg-gradient-to-b from-white/90 to-white/60 dark:from-zinc-900/90 dark:to-zinc-950/90 backdrop-blur-xl">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-teal-500/10 blur-[100px] pointer-events-none" />
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            START SAVING MEALS TODAY
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black mb-5 relative z-10 leading-[1.05] tracking-tight text-slate-900 dark:text-white">
            Ready to change <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400">
              the way communities manage food?
            </span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mb-9 relative z-10 font-normal max-w-xl mx-auto leading-relaxed">
            Join the MealSync AI ecosystem and help connect surplus food with real community needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center relative z-10">
            <Link href="/register">
              <button className="group h-14 min-w-[210px] px-8 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 active:scale-[0.98] text-white font-bold text-base shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer w-full sm:w-auto">
                <span>Register Now</span>
                <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform duration-200" />
              </button>
            </Link>
            <Link href="/login">
              <button className="h-14 min-w-[180px] px-8 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-emerald-500/60 hover:bg-emerald-500/[0.04] text-slate-800 dark:text-zinc-100 font-bold text-base active:scale-[0.98] transition-all duration-200 flex items-center justify-center cursor-pointer shadow-sm w-full sm:w-auto">
                Sign In
              </button>
            </Link>
          </div>
          <div className="mt-8 text-xs font-medium text-slate-500 dark:text-slate-400">
            Free for verified PG kitchens & NGOs • Instant setup • Zero hardware required
          </div>
        </GlassCard>
      </section>

      {/* Footer */}
      <footer className="py-14 sm:py-16 px-4 md:px-6 lg:px-8 border-t border-slate-200/80 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-950/60 reveal" data-reveal-direction="up">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12">
          <div className="sm:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="MealSync Logo" className="h-8 w-auto object-contain" />
              <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                MealSync <span className="text-emerald-500">AI</span>
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-sm">
              Empowering shared-living spaces through predictive inventory intelligence. Connecting surplus to need with verified community impact.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4 uppercase tracking-wider text-xs text-emerald-600 dark:text-emerald-400">Platform</h4>
            <ul className="space-y-3 text-sm font-medium text-slate-600 dark:text-slate-400">
              <li><a href="#about" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">PG Solutions</a></li>
              <li><a href="#about" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">NGO Network</a></li>
              <li><a href="#about" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Predictive Analytics</a></li>
              <li><a href="#contact" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Safety Standards</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 uppercase tracking-wider text-xs text-emerald-600 dark:text-emerald-400">Company</h4>
            <ul className="space-y-3 text-sm font-medium text-slate-600 dark:text-slate-400">
              <li><a href="#about" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">About Impact</a></li>
              <li><a href="#about" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Sustainability</a></li>
              <li><a href="#contact" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Contact</a></li>
              <li><Link href="/login" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Platform Sign In</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
          <div>© 2026 MealSync Technologies Inc. All rights reserved.</div>
          <div className="flex gap-6">
            <span className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer">Security Audit</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
