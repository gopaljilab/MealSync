import { useState, useEffect } from "react";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const toggleVisible = () => {
      setVisible(window.scrollY > 380);
    };

    window.addEventListener("scroll", toggleVisible, { passive: true });
    toggleVisible();
    return () => window.removeEventListener("scroll", toggleVisible);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll back to top of page"
      className={cn(
        "fixed bottom-7 right-7 z-40 h-11 w-11 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300",
        "bg-emerald-500 text-white shadow-xl shadow-emerald-500/30 hover:bg-emerald-400 hover:shadow-emerald-500/50 hover:-translate-y-1 active:translate-y-0 active:scale-95",
        "border border-emerald-400/50 backdrop-blur-md outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2",
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-6 pointer-events-none"
      )}
    >
      <ChevronUp size={20} strokeWidth={2.5} />
    </button>
  );
}
