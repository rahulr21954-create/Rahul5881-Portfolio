import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useReducedMotion,
} from "framer-motion";
import {
  FaArrowUpRightFromSquare,
  FaCode,
  FaGithub,
  FaLinkedin,
  FaCompass,
  FaXmark,
  FaBarsStaggered,
} from "react-icons/fa6";

const navItems = [
  { name: "Home", path: "#home", num: "01", tag: "Origin" },
  { name: "About", path: "#about", num: "02", tag: "Identity" },
  { name: "Education", path: "#education", num: "03", tag: "Identity" },
  { name: "Skills", path: "#skills", num: "04", tag: "Arsenal" },
  { name: "Projects", path: "#projects", num: "05", tag: "Builds" },
  { name: "Achievements", path: "#achievements", num: "06", tag: "Honors" },
  { name: "Contact", path: "#contact", num: "07", tag: "Connect" },
];

// ============================================================================
// MACOS-STYLE PROXIMITY WAVE DOCK ITEM (Cursor distance scales neighbouring links)
// ============================================================================
function WaveDockItem({ item, isActive, mouseX, onNavigate, reduceMotion }) {
  const ref = useRef(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const scaleSync = useTransform(distance, [-140, 0, 140], [1, 1.16, 1]);
  const ySync = useTransform(distance, [-140, 0, 140], [0, -4, 0]);

  const scale = useSpring(scaleSync, { stiffness: 320, damping: 22 });
  const y = useSpring(ySync, { stiffness: 320, damping: 22 });

  const section = item.path.slice(1);

  return (
    <motion.a
      ref={ref}
      href={item.path}
      onClick={() => onNavigate(section)}
      style={reduceMotion ? undefined : { scale, y }}
      className={`group relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-['Plus_Jakarta_Sans'] text-xs font-semibold transition-colors duration-200 xl:px-4 ${
        isActive ? "text-white" : "text-[#AAA5BB] hover:text-white"
      }`}
    >
      {/* Active Geometric Bracket Glow */}
      {isActive && (
        <motion.span
          layoutId="splitHudActiveBox"
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          className="absolute inset-0 rounded-xl border border-[#FF784F]/50 bg-gradient-to-b from-[#FF784F]/20 via-[#A78BFA]/15 to-transparent shadow-[0_6px_22px_rgba(255,120,79,0.22)]"
        />
      )}

      {/* Corner Micro-Ticks on Active */}
      {isActive && (
        <>
          <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 border-l border-t border-[#FF784F]" />
          <span className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 border-b border-r border-[#A78BFA]" />
        </>
      )}

      <span
        className={`relative z-10 font-['JetBrains_Mono'] text-[9px] transition-colors ${
          isActive
            ? "text-[#FF9E80]"
            : "text-white/30 group-hover:text-[#C4B5FD]"
        }`}
      >
        {item.num}
      </span>
      <span className="relative z-10 tracking-wide">{item.name}</span>
    </motion.a>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [istTime, setIstTime] = useState("");
  const [pulseActive, setPulseActive] = useState(true);

  const shouldReduceMotion = useReducedMotion();
  const dockMouseX = useMotionValue(Infinity);

  // Page scroll progress for top laser bridge & side rail
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
  });

  // Live IST Clock (Asia/Kolkata)
  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = now.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime("ONLINE");
      }
    };

    updateClock();
    const interval = setInterval(updateClock, 15000);
    return () => clearInterval(interval);
  }, []);

  // Scroll Spy
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 35);

        const marker = 195;
        let current = "home";

        navItems.forEach((item) => {
          const sectionId = item.path.slice(1);
          const section = document.getElementById(sectionId);
          if (!section) return;

          const bounds = section.getBoundingClientRect();
          if (bounds.top <= marker && bounds.bottom > marker) {
            current = sectionId;
          }
        });

        if (window.innerHeight + y >= document.documentElement.scrollHeight - 8) {
          current = "contact";
        }

        setActiveSection(current);
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleNavigation = (section) => {
    setActiveSection(section);
    setMenuOpen(false);
  };

  return (
    <>
      {/* ===================================================================== */}
      {/* 1. TOP ULTRA-THIN LASER SCROLL BRIDGE                                 */}
      {/* ===================================================================== */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed left-0 right-0 top-0 z-[60] h-[2.5px] origin-left bg-gradient-to-r from-[#FF784F] via-[#A78BFA] to-[#FF784F] shadow-[0_0_12px_rgba(255,120,79,0.8)]"
      />

      {/* ===================================================================== */}
      {/* 2. SPLIT 3-CLUSTER ARCHITECTURAL HUD HEADER                           */}
      {/* ===================================================================== */}
      <motion.header
        initial={shouldReduceMotion ? false : { opacity: 0, y: -28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-7"
      >
        <div className="mx-auto flex max-w-[1460px] items-center justify-between gap-4">
          {/* CLUSTER A: LEFT IDENTITY & LIVE IST TELEMETRY MODULE */}
          <div
            className={`pointer-events-auto flex items-center gap-3.5 rounded-2xl border px-3.5 py-2 transition-all duration-500 ${
              scrolled
                ? "border-[#A78BFA]/25 bg-[#0E0E1A]/90 shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
                : "border-white/[0.1] bg-[#11111F]/70 backdrop-blur-xl"
            }`}
          >
            <Link
              to="/"
              onClick={() => handleNavigation("home")}
              className="group flex items-center gap-3"
            >
              {/* Rotating Conic Monogram Cube */}
              <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl p-[1.5px]">
                <motion.div
                  animate={shouldReduceMotion ? {} : { rotate: 360 }}
                  transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
                  className="absolute -inset-[80%] bg-[conic-gradient(from_0deg,#FF784F,#A78BFA,transparent,#FF784F)] opacity-90"
                />
                <div className="relative flex h-full w-full items-center justify-center rounded-[10px] bg-[#0B0B14] text-white transition-transform duration-300 group-hover:scale-95">
                  <FaCode size={15} className="text-[#FF784F]" />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-['Syne'] text-base font-extrabold tracking-tight text-white sm:text-lg">
                    RAHUL
                  </span>
                  <span className="font-['JetBrains_Mono'] text-xs font-semibold text-[#A78BFA]">
                    /DEV
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                  <span className="font-['JetBrains_Mono'] text-[9px] uppercase tracking-[0.18em] text-[#AAA5BB]">
                    {istTime || "ONLINE"}
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* CLUSTER B: CENTER PROXIMITY-WAVE DOCK (DESKTOP) */}
          <nav
            onMouseMove={(e) => dockMouseX.set(e.pageX)}
            onMouseLeave={() => dockMouseX.set(Infinity)}
            aria-label="Primary Navigation"
            className={`pointer-events-auto hidden items-center gap-1 rounded-2xl border px-2.5 py-1.5 transition-all duration-500 lg:flex ${
              scrolled
                ? "border-[#FF784F]/25 bg-[#0E0E1A]/90 shadow-[0_18px_50px_rgba(0,0,0,0.72)] backdrop-blur-2xl"
                : "border-white/[0.1] bg-[#11111F]/70 backdrop-blur-xl"
            }`}
          >
            {navItems.map((item) => (
              <WaveDockItem
                key={item.name}
                item={item}
                isActive={activeSection === item.path.slice(1)}
                mouseX={dockMouseX}
                onNavigate={handleNavigation}
                reduceMotion={shouldReduceMotion}
              />
            ))}
          </nav>

          {/* CLUSTER C: RIGHT ACTION MODULE (WAVEFORM + GITHUB + CTA / MOBILE MENU) */}
          <div
            className={`pointer-events-auto flex items-center gap-2 rounded-2xl border px-2.5 py-2 transition-all duration-500 ${
              scrolled
                ? "border-[#A78BFA]/25 bg-[#0E0E1A]/90 shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
                : "border-white/[0.1] bg-[#11111F]/70 backdrop-blur-xl"
            }`}
          >
            {/* Interactive Live Energy Equalizer Toggle */}
            <button
              type="button"
              onClick={() => setPulseActive((p) => !p)}
              title="Toggle HUD Waveform"
              aria-label="Toggle HUD Waveform"
              className="hidden h-10 items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B14]/75 px-3 transition-colors hover:border-[#A78BFA]/45 sm:flex"
            >
              {[0.5, 1, 0.65, 0.9, 0.45].map((bar, idx) => (
                <motion.span
                  key={idx}
                  animate={
                    pulseActive && !shouldReduceMotion
                      ? { scaleY: [0.3, bar, 0.3] }
                      : { scaleY: 0.3 }
                  }
                  transition={{
                    duration: 1.1,
                    delay: idx * 0.12,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="h-3.5 w-[2px] origin-bottom rounded-full bg-gradient-to-t from-[#FF784F] to-[#A78BFA]"
                />
              ))}
            </button>

            {/* GitHub Link */}
            <a
              href="https://github.com/rahulr21954-create"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="hidden h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0B0B14]/75 text-[#AAA5BB] transition-all hover:border-[#A78BFA]/50 hover:text-white md:flex"
            >
              <FaGithub size={16} />
            </a>

            {/* Primary Glowing CTA */}
            <motion.a
              whileHover={shouldReduceMotion ? {} : { scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              href="#contact"
              onClick={() => handleNavigation("contact")}
              className="group relative hidden items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#FF784F] to-[#A78BFA] px-4 py-2.5 font-['Plus_Jakarta_Sans'] text-xs font-extrabold uppercase tracking-wider text-[#0B0B14] shadow-[0_0_24px_rgba(255,120,79,0.28)] sm:inline-flex"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span>Let&apos;s Talk</span>
              <FaArrowUpRightFromSquare
                size={11}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </motion.a>

            {/* Mobile Editorial Curtain Trigger */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white transition-colors hover:border-[#FF784F]/50 lg:hidden"
            >
              {menuOpen ? <FaXmark size={17} /> : <FaBarsStaggered size={16} />}
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* ===================================================================== */}
      {/* 3. FLOATING RIGHT-SIDE VERTICAL CHAPTER RAIL (DESKTOP QUICK MATRIX)   */}
      {/* ===================================================================== */}
      <aside
        aria-label="Section Chapter Rail"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#0F0F1C]/80 px-2 py-3.5 shadow-[0_16px_45px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <FaCompass className="text-[11px] text-[#FF784F]" />
          <div className="h-4 w-[1px] bg-white/10" />

          {navItems.map((item) => {
            const section = item.path.slice(1);
            const isActive = activeSection === section;

            return (
              <a
                key={item.num}
                href={item.path}
                onClick={() => handleNavigation(section)}
                aria-label={`Jump to ${item.name}`}
                className="group relative flex h-5 w-5 items-center justify-center"
              >
                {/* Hover Label Popout */}
                <span className="pointer-events-none absolute right-8 whitespace-nowrap rounded-lg border border-white/15 bg-[#131322]/95 px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:-translate-x-1 group-hover:opacity-100">
                  <span className="text-[#FF9E80]">{item.num}</span> • {item.name}
                </span>

                {/* Geometric Diamond Indicator */}
                <span
                  className={`block rotate-45 transition-all duration-300 ${
                    isActive
                      ? "h-2.5 w-2.5 border border-white bg-gradient-to-tr from-[#FF784F] to-[#A78BFA] shadow-[0_0_12px_#FF784F]"
                      : "h-1.5 w-1.5 bg-white/25 group-hover:scale-125 group-hover:bg-[#C4B5FD]"
                  }`}
                />
              </a>
            );
          })}
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* 4. FULL-SCREEN EDITORIAL BENTO CURTAIN (MOBILE NAVIGATION)            */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#0B0B14]/95 px-6 pb-8 pt-24 backdrop-blur-2xl lg:hidden"
          >
            {/* Ambient Glow */}
            <div className="pointer-events-none absolute -right-20 top-24 h-72 w-72 rounded-full bg-[#FF784F]/15 blur-[110px]" />
            <div className="pointer-events-none absolute -left-20 bottom-20 h-72 w-72 rounded-full bg-[#A78BFA]/15 blur-[110px]" />

            {/* Large Editorial Links */}
            <div className="relative z-10 my-auto flex flex-col gap-2">
              <p className="mb-2 font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.28em] text-[#AAA5BB]">
                Directory // Select Section
              </p>

              {navItems.map((item, idx) => {
                const section = item.path.slice(1);
                const isActive = activeSection === section;

                return (
                  <motion.a
                    key={item.name}
                    href={item.path}
                    onClick={() => handleNavigation(section)}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{
                      delay: shouldReduceMotion ? 0 : idx * 0.045,
                      duration: 0.3,
                    }}
                    className={`group flex items-baseline justify-between rounded-2xl border px-4 py-3 transition-all ${
                      isActive
                        ? "border-[#FF784F]/45 bg-gradient-to-r from-[#FF784F]/15 to-[#A78BFA]/10"
                        : "border-white/[0.06] bg-white/[0.02] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-['JetBrains_Mono'] text-xs font-semibold text-[#FF9E80]">
                        /{item.num}
                      </span>
                      <span
                        className={`font-['Syne'] text-2xl font-extrabold tracking-tight ${
                          isActive ? "text-white" : "text-white/80"
                        }`}
                      >
                        {item.name}
                      </span>
                    </div>

                    <span className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-widest text-[#AAA5BB]">
                      {item.tag}
                    </span>
                  </motion.a>
                );
              })}
            </div>

            {/* Bottom Footer Controls */}
            <div className="relative z-10 flex items-center gap-3 border-t border-white/10 pt-5">
              <a
                href="https://github.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] text-lg text-white"
              >
                <FaGithub />
              </a>
              <a
                href="https://linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] text-lg text-[#C4B5FD]"
              >
                <FaLinkedin />
              </a>
              <a
                href="#contact"
                onClick={() => handleNavigation("contact")}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF784F] to-[#A78BFA] font-['Plus_Jakarta_Sans'] text-sm font-extrabold uppercase tracking-wider text-[#0B0B14]"
              >
                <span>Start Project</span>
                <FaArrowUpRightFromSquare size={12} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;