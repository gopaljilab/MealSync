import { Link, useLocation } from "wouter";
import { Logo } from "./ui/Logo";
import { useAuth } from "./auth/AuthContext";
import { Button } from "./ui/button";
import { useLogout, useHealthCheck, getHealthCheckQueryKey } from "@workspace/api-client-react";
import { useDarkMode } from "@/hooks/useDarkMode";
import { useState, useEffect, useRef } from "react";
import { Menu, X, Moon, Sun, LayoutDashboard, LogOut, ChevronRight, Bell, Search, UserCircle, Settings, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { gsap } from "@/animations/gsap";
import { StatusBadge } from "./ui/premium";
import { CommandPalette } from "./ui/command-palette";
import { cn } from "@/lib/utils";
import ScrollToTop from "./ui/ScrollToTop";
import { SkiperNavPill, VengeanceButton } from "./premium-ui";

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const logoutMutation = useLogout();
  const [dark, toggleDark] = useDarkMode();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try { await logoutMutation.mutateAsync(); } catch {}
    logout();
    setLocation("/login");
  };

  const navItems = [
    { name: "Overview", icon: LayoutDashboard, href: `/dashboard/${user?.role || 'owner'}` },
    {
      name: user?.role === "resident" ? "Profile & Preferences" : "Settings",
      icon: user?.role === "resident" ? UserCircle : Settings,
      href: "/dashboard/settings",
    },
  ];

  return (
    <div className={`min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex ${dark ? 'dark' : ''}`}>
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar Navigation */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-[var(--surface-primary)] border-r border-[var(--border-strong)] z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Brand & Workspace */}
          <div className="h-16 flex items-center px-6 border-b border-[var(--border-subtle)] justify-between">
            <Link href="/">
              <Logo size="sm" showText={true} />
            </Link>
            <button className="lg:hidden p-1 text-[var(--text-muted)]" onClick={() => setIsSidebarOpen(false)}>
              <X size={20} />
            </button>
          </div>
          
          {/* Org Switcher */}
          <div className="px-4 py-4 border-b border-[var(--border-subtle)]">
            <button className="w-full flex items-center justify-between bg-[var(--surface-secondary)] hover:bg-[var(--border-subtle)] px-3 py-2 rounded-xl transition-colors">
              <div className="flex flex-col items-start">
                <span className="text-sm font-bold text-[var(--text-primary)]">{user?.name || 'Workspace'}</span>
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">{user?.role || 'User'}</span>
              </div>
              <ChevronRight size={16} className="text-[var(--text-muted)]" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <a className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]' 
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]'
                  }`}>
                    <item.icon size={18} />
                    {item.name}
                    {isActive && <motion.div layoutId="sidebar-active" className="absolute left-0 w-1 h-6 bg-[var(--brand-accent)] rounded-r-full" />}
                  </a>
                </Link>
              );
            })}
          </nav>

          {/* Footer Actions */}
          <div className="p-4 border-t border-[var(--border-subtle)] space-y-2">
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] transition-colors">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 bg-[var(--surface-primary)] border-b border-[var(--border-strong)] sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 text-[var(--text-secondary)]" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <div 
              onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
              className="hidden md:flex items-center gap-2 text-[var(--text-muted)] bg-[var(--surface-secondary)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--brand-accent)] hover:ring-1 hover:ring-[var(--brand-accent)] transition-all cursor-text"
            >
              <Search size={16} />
              <div className="text-sm w-64 text-[var(--text-muted)] select-none">Search or type a command...</div>
              <div className="flex gap-1">
                <kbd className="text-[10px] bg-[var(--surface-primary)] px-1.5 py-0.5 rounded border border-[var(--border-strong)] font-mono">⌘</kbd>
                <kbd className="text-[10px] bg-[var(--surface-primary)] px-1.5 py-0.5 rounded border border-[var(--border-strong)] font-mono">K</kbd>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <StatusBadge status="API: OK" className="hidden sm:inline-flex" />
            <button className="p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] rounded-full transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--status-danger)] rounded-full border-2 border-[var(--surface-primary)]"></span>
            </button>
            <div className="h-8 w-8 rounded-full bg-[var(--brand-accent)]/20 text-[var(--brand-accent)] flex items-center justify-center font-bold shadow-sm border border-[var(--brand-accent)]/30">
              {user?.name?.[0] || 'U'}
            </div>
          </div>
        </header>
        
        {/* Scrollable Canvas */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}

function LandingLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const logoutMutation = useLogout();
  const [dark, toggleDark] = useDarkMode();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lenis = useSmoothScroll();

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 20;
      setIsScrolled(scrolled);

      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100)));
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    try { await logoutMutation.mutateAsync(); } catch {}
    logout();
    setLocation("/login");
  };

  const smoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(`#${targetId}`, { offset: -90, duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    } else {
      const el = document.getElementById(targetId);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
    setIsMenuOpen(false);
  };

  const [activeNavId, setActiveNavId] = useState("home");

  const navLinks = [
    { name: "Home", href: "#home", id: "home" },
    { name: "About", href: "#about", id: "about" },
    { name: "Contact", href: "#contact", id: "contact" },
  ];

  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'dark' : ''} bg-[var(--bg-canvas)] text-[var(--text-primary)] relative`}>
      {/* Top Thin Scroll Progress Bar */}
      <div 
        className="fixed top-0 left-0 h-[2.5px] bg-gradient-to-r from-emerald-500 to-teal-400 z-[60] transition-all duration-75" 
        style={{ width: `${scrollProgress}%` }} 
      />

      {/* Sticky Navigation Header */}
      <header 
        className={cn(
          "fixed top-0 w-full z-50 transition-all duration-300",
          isScrolled 
            ? "h-16 bg-white/90 dark:bg-[#0B0F0E]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 shadow-xs" 
            : "h-20 bg-transparent border-b border-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          {/* Left: Brand Logo & Name */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 group focus:outline-none cursor-pointer">
              <img 
                src="/logo.png" 
                alt="MealSync Logo" 
                className="h-8 sm:h-9 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-105 drop-shadow-xs"
              />
              <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                MealSync <span className="text-emerald-500 font-extrabold">AI</span>
                <span className="hidden sm:inline-flex items-center gap-1 ml-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </span>
            </Link>
          </div>

          {/* Center: Skiper UI Spotlight Nav Pill */}
          <div className="hidden md:block">
            <SkiperNavPill
              items={navLinks}
              activeId={activeNavId}
              onSelect={(e, id) => {
                setActiveNavId(id);
                smoothScroll(e, id);
              }}
            />
          </div>

          {/* Right: Theme Toggle, Login, Get Started */}
          <div className="hidden md:flex items-center gap-3">
            {/* Vengeance UI Micro-Interactive Dark/Light Theme Toggle */}
            <motion.button 
              onClick={toggleDark}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="h-10 w-10 rounded-full border border-slate-200/90 dark:border-white/10 bg-white/80 dark:bg-[#141C18]/80 hover:bg-slate-100 dark:hover:bg-[#1C2621] text-slate-700 dark:text-zinc-200 flex items-center justify-center cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? (
                <Sun size={17} className="text-amber-400" />
              ) : (
                <Moon size={17} className="text-emerald-600" />
              )}
            </motion.button>

            {user ? (
              <div className="flex items-center gap-3">
                <Link href={`/dashboard/${user.role}`}>
                  <VengeanceButton size="sm" variant="primary" icon={LayoutDashboard} iconPosition="left">
                    Dashboard
                  </VengeanceButton>
                </Link>
                <motion.button 
                  onClick={handleLogout}
                  whileTap={{ scale: 0.9 }}
                  className="h-9 w-9 rounded-full border border-slate-200/90 dark:border-white/10 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  title="Logout"
                >
                  <LogOut size={16} />
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                {/* Secondary Login */}
                <Link href="/login">
                  <VengeanceButton size="sm" variant="ghost">
                    Login
                  </VengeanceButton>
                </Link>
                {/* Refined Get Started Button with Vengeance Micro-Interaction */}
                <Link href="/register">
                  <VengeanceButton size="sm" variant="primary" icon={ArrowRight}>
                    Get Started
                  </VengeanceButton>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button 
              onClick={toggleDark} 
              className="h-9 w-9 rounded-full border border-slate-200/90 dark:border-[#26332D] bg-white/80 dark:bg-[#151C19]/80 flex items-center justify-center text-slate-700 dark:text-zinc-300"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-emerald-600" />}
            </button>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)} 
              className="h-9 w-9 rounded-full bg-slate-100 dark:bg-[#151C19] border border-slate-200/90 dark:border-[#26332D] text-slate-800 dark:text-white flex items-center justify-center transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -8 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -8 }} 
              transition={{ duration: 0.2 }}
              className="md:hidden absolute top-full left-0 w-full bg-white/95 dark:bg-[#0B0F0E]/95 backdrop-blur-xl border-b border-slate-200 dark:border-[#26332D] p-5 space-y-5 shadow-2xl z-50"
            >
              <div className="flex flex-col gap-1.5">
                {navLinks.map((link) => (
                  <a 
                    key={link.name} 
                    href={link.href} 
                    onClick={(e) => smoothScroll(e, link.id)} 
                    className="text-sm font-semibold py-2 px-3 rounded-xl text-slate-800 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    {link.name}
                  </a>
                ))}
              </div>
              <div className="flex flex-col gap-2.5 pt-3 border-t border-slate-100 dark:border-[#26332D]">
                {user ? (
                  <>
                    <Link href={`/dashboard/${user.role}`} onClick={() => setIsMenuOpen(false)}>
                      <button className="w-full h-11 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2">
                        <LayoutDashboard size={16} /> Go to Dashboard
                      </button>
                    </Link>
                    <button 
                      onClick={handleLogout} 
                      className="w-full h-11 rounded-xl border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                      <button className="w-full h-11 rounded-xl border border-slate-200/90 dark:border-[#26332D] font-bold text-sm text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-[#151C19]">
                        Login
                      </button>
                    </Link>
                    <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                      <button className="w-full h-11 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-sm shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5">
                        <span>Get Started</span>
                        <ArrowRight size={15} />
                      </button>
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <main className="flex-1">{children}</main>
      <ScrollToTop />
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isDashboard = location.startsWith("/dashboard");

  if (isDashboard) {
    return <DashboardLayout>{children}</DashboardLayout>;
  }
  return <LandingLayout>{children}</LandingLayout>;
}
