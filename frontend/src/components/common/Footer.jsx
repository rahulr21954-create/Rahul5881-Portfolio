import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaGithub,
  FaLinkedin,
  FaArrowUp,
  FaArrowRight,
  FaCode,
  FaHandSparkles,
  FaBolt,
} from "react-icons/fa6";

const footerLinks = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Achievements", href: "#achievements" },
  { name: "Contact", href: "#contact" },
];

const socialLinks = [
  {
    name: "GitHub",
    handle: "@rahulr21954-create",
    url: "https://github.com/rahulr21954-create",
    icon: FaGithub,
  },
  {
    name: "LinkedIn",
    handle: "in/rahul-78507339a",
    url: "https://www.linkedin.com/in/rahul-78507339a/",
    icon: FaLinkedin,
  },
];

// ============================================================================
// MAGNETIC INTERACTIVE WRAPPER
// ============================================================================
function MagneticElement({ children, strength = 0.28, className = "" }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 320, damping: 22 });
  const springY = useSpring(y, { stiffness: 320, damping: 22 });

  const handleMouseMove = (e) => {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * strength);
    y.set((e.clientY - centerY) * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={reduceMotion ? undefined : { x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

// ============================================================================
// SCROLL-PROGRESS RING BACK-TO-TOP BUTTON
// ============================================================================
function ScrollProgressTopButton({ onClick }) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
  });

  const circumference = 2 * Math.PI * 19;
  const strokeDashoffset = useTransform(
    smoothProgress,
    [0, 1],
    [circumference, 0]
  );

  return (
    <MagneticElement strength={0.35}>
      <motion.button
        type="button"
        whileHover={reduceMotion ? {} : { y: -4, scale: 1.05 }}
        whileTap={{ scale: 0.92 }}
        onClick={onClick}
        aria-label="Back to top"
        className="group relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#131320]/90 text-[#C4B5FD] shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-colors hover:border-[#FF784F]/60 hover:text-white"
      >
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          viewBox="0 0 44 44"
        >
          <circle
            cx="22"
            cy="22"
            r="19"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="2"
          />
          <motion.circle
            cx="22"
            cy="22"
            r="19"
            fill="none"
            stroke="url(#footerTopGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset }}
          />
          <defs>
            <linearGradient id="footerTopGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF784F" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>
        </svg>

        <FaArrowUp
          size={13}
          className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5"
        />
      </motion.button>
    </MagneticElement>
  );
}

function Footer() {
  const footerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const currentYear = new Date().getFullYear();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });

  const watermarkX = useTransform(scrollYProgress, [0, 1], [-45, 25]);
  const watermarkOpacity = useTransform(scrollYProgress, [0, 0.85], [0.015, 0.045]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleSectionClick = (event, href) => {
    event.preventDefault();

    const section = document.querySelector(href);

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      window.location.href = `/${href}`;
    }
  };

  return (
    <footer
      ref={footerRef}
      className="relative isolate overflow-hidden border-t border-white/[0.08] bg-[#080810] px-6 pb-10 pt-20 sm:px-10 lg:px-16"
    >
      {/* Top Luminous Laser Edge Line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#A78BFA]/60 to-transparent" />
      <motion.div
        animate={
          reduceMotion
            ? {}
            : { x: ["-100%", "200%"] }
        }
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-0 h-[2px] w-1/3 bg-gradient-to-r from-transparent via-[#FF784F] to-transparent opacity-80"
      />

      {/* Ambient Aurora Orbs & Subtle Architectural Grid */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <motion.div
          animate={
            reduceMotion
              ? {}
              : { scale: [1, 1.15, 1], opacity: [0.09, 0.16, 0.09] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-28 -top-28 h-96 w-96 rounded-full bg-[#A78BFA] blur-[140px]"
        />
        <motion.div
          animate={
            reduceMotion
              ? {}
              : { scale: [1.1, 1, 1.1], opacity: [0.07, 0.13, 0.07] }
          }
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 -left-28 h-96 w-96 rounded-full bg-[#FF784F] blur-[140px]"
        />
      </div>

      {/* Giant Kinetic Parallax Background Watermark */}
      <motion.div
        aria-hidden="true"
        style={
          reduceMotion
            ? { opacity: 0.03 }
            : { x: watermarkX, opacity: watermarkOpacity }
        }
        className="pointer-events-none absolute bottom-10 left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap font-['Syne'] text-[110px] font-extrabold tracking-[-0.05em] text-white sm:text-[170px] lg:text-[230px]"
      >
        RAHUL.DEV
      </motion.div>

      <div className="relative mx-auto max-w-7xl">
        {/* ===================================================================== */}
        {/* MAIN FOOTER GRID                                                      */}
        {/* ===================================================================== */}
        <div className="grid gap-12 border-b border-white/[0.08] pb-16 md:grid-cols-2 lg:grid-cols-[1.45fr_0.95fr_1.1fr]">
          {/* 1. BRAND & SOCIALS */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <a
              href="#home"
              onClick={(event) => handleSectionClick(event, "#home")}
              className="group inline-flex items-center gap-3.5"
            >
              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-[#A78BFA]/30 bg-gradient-to-br from-[#A78BFA]/20 to-[#FF784F]/15 text-xl text-[#C4B5FD] shadow-[0_0_25px_rgba(167,139,250,0.2)] transition-transform duration-300 group-hover:scale-105 group-hover:border-[#FF784F]/50">
                <FaCode />
              </div>

              <div>
                <span className="block font-['Space_Grotesk'] text-2xl font-bold tracking-tight text-white">
                  Rahul<span className="text-[#FF784F]">.</span>
                </span>
                <span className="block font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.22em] text-[#8E88A3]">
                  Full-Stack &amp; Systems
                </span>
              </div>
            </a>

            <p className="mt-6 max-w-sm font-['Plus_Jakarta_Sans'] text-sm leading-8 text-[#9E99B0]">
              Exploring technology, building meaningful solutions and turning
              ambitious ideas into reality.
            </p>

            {/* Live Availability Status Pill */}
            <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-3.5 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                Open to Collaborations &amp; Roles
              </span>
            </div>

            {/* Interactive Social Cards */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <MagneticElement key={social.name} strength={0.25}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.name}
                      className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-[#12121F]/90 px-4 py-2.5 text-[#C2BDD4] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-[#A78BFA]/50 hover:text-white"
                    >
                      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-[#A78BFA] transition-colors group-hover:bg-[#A78BFA]/20 group-hover:text-white">
                        <Icon size={15} />
                      </span>
                      <div className="text-left">
                        <span className="block font-['Plus_Jakarta_Sans'] text-xs font-bold text-white">
                          {social.name}
                        </span>
                        <span className="block font-['JetBrains_Mono'] text-[10px] text-[#7F7A94]">
                          {social.handle}
                        </span>
                      </div>
                    </a>
                  </MagneticElement>
                );
              })}
            </div>
          </motion.div>

          {/* 2. NAVIGATION */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
              duration: 0.6,
              delay: 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <h3 className="mb-7 flex items-center gap-2 font-['Space_Grotesk'] text-xs font-bold uppercase tracking-[0.24em] text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
              <span>Navigation</span>
            </h3>

            <ul className="space-y-3.5">
              {footerLinks.map((link, idx) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    onClick={(event) => handleSectionClick(event, link.href)}
                    className="group inline-flex items-center gap-2.5 font-['Plus_Jakarta_Sans'] text-sm font-medium text-[#938EA6] transition-colors duration-200 hover:text-white"
                  >
                    <span className="font-['JetBrains_Mono'] text-[10px] text-[#5B566E] transition-colors group-hover:text-[#FF784F]">
                      0{idx + 1}
                    </span>
                    <span className="relative">
                      {link.name}
                      <span className="absolute -bottom-0.5 left-0 h-[1.5px] w-0 bg-gradient-to-r from-[#FF784F] to-[#A78BFA] transition-all duration-300 group-hover:w-full" />
                    </span>
                    <FaArrowRight className="-translate-x-1 text-[9px] text-[#FF9E80] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* 3. INTERACTIVE CTA CARD */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
              duration: 0.6,
              delay: 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-[#161528]/90 to-[#0F0F1B]/95 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:p-7"
          >
            {/* Top Coral-Violet Edge Line */}
            <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FF784F] to-transparent opacity-80" />

            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF784F]/30 bg-[#FF784F]/10 px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF9E80]">
              <FaHandSparkles size={9} />
              <span>Start a Conversation</span>
            </div>

            <h3 className="mt-4 font-['Space_Grotesk'] text-xl font-bold text-white">
              Let&apos;s Connect
            </h3>

            <p className="mt-2.5 font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#9E99B0]">
              Have a project, collaboration or opportunity in mind? Let&apos;s
              build something impactful together.
            </p>

            <div className="mt-6">
              <MagneticElement strength={0.2}>
                <a
                  href="#contact"
                  onClick={(event) => handleSectionClick(event, "#contact")}
                  className="group/cta relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#FF784F] to-[#A78BFA] px-6 py-3.5 font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#0B0B14] shadow-[0_12px_32px_rgba(255,120,79,0.3)] transition-all duration-300 hover:shadow-[0_16px_40px_rgba(255,120,79,0.45)]"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover/cta:translate-x-full" />
                  <span className="relative z-10">Get in touch</span>
                  <FaArrowRight className="relative z-10 transition-transform duration-300 group-hover/cta:translate-x-1" />
                </a>
              </MagneticElement>
            </div>
          </motion.div>
        </div>

        {/* ===================================================================== */}
        {/* BOTTOM BAR                                                            */}
        {/* ===================================================================== */}
        <div className="flex flex-col gap-6 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-['Plus_Jakarta_Sans'] text-sm text-[#938EA6]">
              © {currentYear}{" "}
              <span className="font-semibold text-white">Rahul</span>. All
              rights reserved.
            </p>

            <p className="mt-1.5 inline-flex items-center gap-2 font-['JetBrains_Mono'] text-[11px] text-[#6E6980]">
              <FaBolt size={10} className="text-[#FF784F]" />
              <span>Designed with intention. Built with curiosity.</span>
            </p>
          </div>

          <div className="flex items-center gap-5">
            <Link
              to="/admin/login"
              className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2 font-['JetBrains_Mono'] text-[11px] text-[#6E6980] transition hover:border-[#A78BFA]/40 hover:bg-[#A78BFA]/10 hover:text-[#C4B5FD]"
            >
              Admin
            </Link>

            <ScrollProgressTopButton onClick={scrollToTop} />
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;