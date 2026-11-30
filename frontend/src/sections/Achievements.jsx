import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";
import {
  FaTrophy,
  FaMedal,
  FaCertificate,
  FaAward,
  FaArrowUpRightFromSquare,
  FaMagnifyingGlass,
  FaXmark,
  FaBolt,
  FaTerminal,
  FaBuildingColumns,
  FaCalendarDays,
  FaShieldHalved,
  FaLayerGroup,
  FaGrip,
  FaChevronLeft,
  FaChevronRight,
  FaCode,
} from "react-icons/fa6";
import API from "../services/api";

function getAchievementMeta(type = "") {
  const value = type.toLowerCase();

  if (value.includes("cert")) {
    return {
      icon: FaCertificate,
      accent: "#A78BFA",
      tag: "CERTIFICATION",
      badgeClass: "border-[#A78BFA]/35 bg-[#A78BFA]/15 text-[#C4B5FD]",
      spotlight: "rgba(167, 139, 250, 0.22)",
    };
  }
  if (value.includes("hack")) {
    return {
      icon: FaCode,
      accent: "#FF784F",
      tag: "HACKATHON",
      badgeClass: "border-[#FF784F]/40 bg-[#FF784F]/15 text-[#FF9E80]",
      spotlight: "rgba(255, 120, 79, 0.22)",
    };
  }
  if (value.includes("award")) {
    return {
      icon: FaAward,
      accent: "#FF784F",
      tag: "AWARD & HONOR",
      badgeClass: "border-[#FF784F]/40 bg-[#FF784F]/15 text-[#FF9E80]",
      spotlight: "rgba(255, 120, 79, 0.22)",
    };
  }
  if (value.includes("medal") || value.includes("rank") || value.includes("win")) {
    return {
      icon: FaMedal,
      accent: "#C4B5FD",
      tag: "RECOGNITION",
      badgeClass: "border-[#A78BFA]/35 bg-[#A78BFA]/15 text-[#C4B5FD]",
      spotlight: "rgba(196, 181, 253, 0.22)",
    };
  }

  return {
    icon: FaTrophy,
    accent: "#FF784F",
    tag: "MILESTONE",
    badgeClass: "border-[#FF784F]/35 bg-[#FF784F]/15 text-[#FF9E80]",
    spotlight: "rgba(255, 120, 79, 0.2)",
  };
}

function formatAchievementDate(rawDate) {
  if (!rawDate) return "Milestone";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  return parsed.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
}

// ============================================================================
// MASKED KINETIC HEADLINE REVEAL
// ============================================================================
function MaskedTextLine({ children, delay = 0, className = "" }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className="block overflow-hidden pb-1">
      <motion.span
        initial={{ y: "105%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{
          duration: 0.75,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={`block ${className}`}
      >
        {children}
      </motion.span>
    </span>
  );
}

// ============================================================================
// 3D GYROSCOPIC ACHIEVEMENT CARD (SUPPORTS TIMELINE & BENTO MODES)
// ============================================================================
function AchievementCard({ item, index, isTimelineMode, onInspect }) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const rawType = item.type || item.category || "Achievement";
  const meta = getAchievementMeta(rawType);
  const Icon = meta.icon;
  const formattedDate = formatAchievementDate(item.date);

  // 3D Gyroscope Tilt & 2-Axis Laser Crosshair
  const mouseX = useMotionValue(-250);
  const mouseY = useMotionValue(-250);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 280, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 280, damping: 26 });
  const smoothNormX = useSpring(normX, { stiffness: 170, damping: 20 });
  const smoothNormY = useSpring(normY, { stiffness: 170, damping: 20 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [4.5, -4.5]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-4.5, 4.5]);

  const spotlightBg = useMotionTemplate`radial-gradient(440px circle at ${smoothX}px ${smoothY}px, ${meta.spotlight}, transparent 72%)`;

  const handleMouseMove = (e) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);
    normX.set(x / rect.width - 0.5);
    normY.set(y / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    normX.set(0);
    normY.set(0);
  };

  const cardInner = (
    <motion.div
      ref={cardRef}
      onClick={() => onInspect(item)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        reduceMotion
          ? undefined
          : { rotateX, rotateY, transformStyle: "preserve-3d" }
      }
      className="group relative flex-1 cursor-pointer overflow-hidden rounded-[28px] border border-white/[0.09] bg-gradient-to-br from-[#171728]/95 via-[#121220]/95 to-[#0E0E18]/95 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.72)] backdrop-blur-2xl transition-colors duration-300 hover:border-white/25 sm:p-8"
    >
      {/* Top Laser Edge Accent */}
      <div
        className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] opacity-65 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, transparent, ${meta.accent}, transparent)`,
        }}
      />

      {/* Rotating Conic Plasma Rim on Hover */}
      <div className="pointer-events-none absolute -inset-[1px] -z-10 rounded-[28px] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <motion.div
          animate={reduceMotion ? {} : { rotate: 360 }}
          transition={{ duration: 7.5, repeat: Infinity, ease: "linear" }}
          className="absolute -inset-[100%] bg-[conic-gradient(from_0deg,transparent_0deg,#FF784F_90deg,#A78BFA_180deg,transparent_270deg)] opacity-40"
        />
      </div>

      {/* 2-Axis Precision CAD Laser Crosshair + Spotlight */}
      {!reduceMotion && (
        <div className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <motion.div
            style={{ background: spotlightBg }}
            className="absolute inset-0"
          />
          <motion.div
            style={{ top: smoothY }}
            className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
          <motion.div
            style={{ left: smoothX }}
            className="absolute inset-y-0 w-[1px] bg-gradient-to-b from-transparent via-white/15 to-transparent"
          />
        </div>
      )}

      {/* Corner Ambient Plasma Glow */}
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-15 blur-[65px] transition-all duration-500 group-hover:scale-125 group-hover:opacity-35"
        style={{ backgroundColor: meta.accent }}
      />

      <div className="relative z-10">
        {/* Top Telemetry Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {!isTimelineMode && (
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl border ${meta.badgeClass}`}
              >
                <Icon size={15} />
              </span>
            )}

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.18em] ${meta.badgeClass}`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: meta.accent }}
              />
              {rawType}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B0B14]/80 px-3 py-1 font-['JetBrains_Mono'] text-[11px] font-medium text-[#C7C2D6]">
              <FaCalendarDays size={10} style={{ color: meta.accent }} />
              {formattedDate}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold text-white/40">
              #{String(index + 1).padStart(2, "0")}
            </span>
            <FaBolt
              size={11}
              style={{ color: meta.accent }}
              className="opacity-50 transition-opacity group-hover:opacity-100"
            />
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="mt-4 font-['Syne'] text-xl font-extrabold tracking-tight text-[#F5F2FF] transition-colors group-hover:text-white sm:text-2xl">
          {item.title}
        </h3>

        {item.description && (
          <p
            className={`mt-3 font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#AAA5BB] ${
              isTimelineMode ? "" : "line-clamp-3"
            }`}
          >
            {item.description}
          </p>
        )}

        {/* Footer Metadata & Credential Action */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
          {item.organization ? (
            <span className="inline-flex items-center gap-2 font-['Plus_Jakarta_Sans'] text-xs font-semibold text-[#D6D1E6]">
              <FaBuildingColumns size={12} style={{ color: meta.accent }} />
              {item.organization}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-['JetBrains_Mono'] text-[10px] text-[#8E88A3]">
              <FaShieldHalved size={10} style={{ color: meta.accent }} />
              Verified Milestone
            </span>
          )}

          <div className="flex items-center gap-3">
            {item.credentialUrl && (
              <motion.a
                whileHover={reduceMotion ? {} : { y: -2 }}
                whileTap={{ scale: 0.96 }}
                href={item.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="group/btn relative inline-flex items-center gap-2 overflow-hidden rounded-xl border border-[#FF784F]/40 bg-gradient-to-r from-[#FF784F]/15 to-[#A78BFA]/15 px-3.5 py-2 font-['Plus_Jakarta_Sans'] text-xs font-bold text-white transition hover:border-[#FF784F] hover:shadow-[0_0_20px_rgba(255,120,79,0.25)]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
                <span>View Credential</span>
                <FaArrowUpRightFromSquare size={10} className="text-[#FF9E80]" />
              </motion.a>
            )}

            <span className="font-['JetBrains_Mono'] text-[11px] font-semibold text-[#9D97B2] transition-colors group-hover:text-[#C4B5FD]">
              Inspect →
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (!isTimelineMode) {
    return (
      <motion.article
        layout="position"
        initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          reduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94, transition: { duration: 0.2 } }
        }
        viewport={{ once: true, amount: 0.05 }}
        transition={{
          type: "spring",
          stiffness: 220,
          damping: 24,
          delay: (index % 2) * 0.08,
        }}
        className="flex"
        style={{ perspective: 1400 }}
      >
        {cardInner}
      </motion.article>
    );
  }

  return (
    <motion.article
      layout="position"
      initial={reduceMotion ? false : { opacity: 0, x: -24, y: 16 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      exit={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, x: 16, transition: { duration: 0.2 } }
      }
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        type: "spring",
        stiffness: 220,
        damping: 24,
        delay: (index % 3) * 0.07,
      }}
      className="relative flex gap-5 sm:gap-8"
      style={{ perspective: 1400 }}
    >
      {/* Left Timeline Node with Pulsing Radar Ring */}
      <div className="relative z-10 mt-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-[#141422] shadow-[0_0_28px_rgba(167,139,250,0.22)] sm:h-16 sm:w-16">
        {!reduceMotion && (
          <motion.span
            animate={{ scale: [1, 1.35, 1], opacity: [0.45, 0, 0.45] }}
            transition={{
              duration: 2.8,
              delay: index * 0.35,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-0 rounded-2xl border"
            style={{ borderColor: meta.accent }}
          />
        )}
        <Icon size={20} style={{ color: meta.accent }} />
      </div>

      {cardInner}
    </motion.article>
  );
}

// ============================================================================
// INTERACTIVE CREDENTIAL & MILESTONE INSPECTOR MODAL
// ============================================================================
function AchievementInspectModal({ item, onClose, onNavigate, hasMultiple }) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!item) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && hasMultiple) onNavigate(1);
      if (e.key === "ArrowLeft" && hasMultiple) onNavigate(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [item, onClose, onNavigate, hasMultiple]);

  if (!item) return null;

  const rawType = item.type || item.category || "Achievement";
  const meta = getAchievementMeta(rawType);
  const Icon = meta.icon;
  const formattedDate = formatAchievementDate(item.date);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06060C]/85 p-4 backdrop-blur-xl sm:p-6"
    >
      <motion.div
        initial={
          reduceMotion
            ? { opacity: 1 }
            : { opacity: 0, scale: 0.93, y: 24 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={
          reduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.95, y: 16 }
        }
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl overflow-hidden rounded-[32px] border border-white/15 bg-gradient-to-b from-[#18172B] to-[#0E0E18] shadow-[0_35px_110px_rgba(0,0,0,0.92)]"
      >
        {/* Top Accent Beam */}
        <div
          className="h-[2px] w-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${meta.accent}, transparent)`,
          }}
        />

        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#141424]/90 px-6 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 animate-pulse rounded-full"
              style={{ backgroundColor: meta.accent }}
            />
            <span className="font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8CCFF]">
              {meta.tag} // RECORD
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasMultiple && (
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B14]/80 p-1">
                <button
                  type="button"
                  onClick={() => onNavigate(-1)}
                  aria-label="Previous achievement"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#AAA5BB] hover:bg-white/10 hover:text-white"
                >
                  <FaChevronLeft size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(1)}
                  aria-label="Next achievement"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#AAA5BB] hover:bg-white/10 hover:text-white"
                >
                  <FaChevronRight size={10} />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#C7C2D6] transition hover:border-[#FF784F]/50 hover:text-white"
            >
              <FaXmark size={14} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${meta.badgeClass}`}
            >
              <Icon size={24} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-3 py-0.5 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-wider ${meta.badgeClass}`}
                >
                  {rawType}
                </span>
                <span className="font-['JetBrains_Mono'] text-xs text-[#9D97B2]">
                  • {formattedDate}
                </span>
              </div>

              <h3 className="mt-2.5 font-['Syne'] text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                {item.title}
              </h3>
            </div>
          </div>

          {item.organization && (
            <div className="mt-5 inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#0B0B14]/80 px-4 py-2.5 font-['Plus_Jakarta_Sans'] text-xs font-semibold text-[#E2D9FF]">
              <FaBuildingColumns style={{ color: meta.accent }} />
              <span>Issued by {item.organization}</span>
            </div>
          )}

          <p className="mt-5 font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#C2BDD4]">
            {item.description ||
              "Recognized for technical execution, problem-solving discipline, and consistent effort."}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <span className="inline-flex items-center gap-2 font-['JetBrains_Mono'] text-[11px] text-[#8E88A3]">
              <FaShieldHalved style={{ color: meta.accent }} />
              <span>Authenticated Portfolio Milestone</span>
            </span>

            {item.credentialUrl && (
              <a
                href={item.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF784F] to-[#A78BFA] px-5 py-3 font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#0B0B14] shadow-[0_10px_30px_rgba(255,120,79,0.3)] transition hover:opacity-95"
              >
                <span>Verify Official Credential</span>
                <FaArrowUpRightFromSquare size={11} />
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Achievements() {
  const sectionRef = useRef(null);
  const timelineRef = useRef(null);
  const searchRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Interactive Controls
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("timeline"); // "timeline" | "grid"
  const [inspectedItem, setInspectedItem] = useState(null);

  // Scroll-Linked Parallax Orbs
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const orbLeftY = useTransform(scrollYProgress, [0, 1], [-70, 90]);
  const orbRightY = useTransform(scrollYProgress, [0, 1], [80, -80]);

  // Scroll-Driven Laser Spine Fill + Traveling Orb
  const { scrollYProgress: spineProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 65%"],
  });
  const smoothSpine = useSpring(spineProgress, {
    stiffness: 140,
    damping: 24,
  });
  const travelingOrbTop = useTransform(smoothSpine, [0, 1], ["0%", "100%"]);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const response = await API.get("/achievements");
        const data =
          response.data?.data ||
          response.data?.achievements ||
          response.data;

        setAchievements(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load achievements at the moment."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  // Keyboard "/" shortcut to focus search
  useEffect(() => {
    const handleKey = (e) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const sortedAchievements = useMemo(() => {
    return [...achievements].sort(
      (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
    );
  }, [achievements]);

  // Build dynamic filter tabs from available achievement types/categories
  const filterTabs = useMemo(() => {
    const tabs = [{ id: "ALL", label: "All Milestones" }];
    const seen = new Set();

    sortedAchievements.forEach((item) => {
      const label = (item.type || item.category || "").trim();
      if (label && !seen.has(label.toLowerCase())) {
        seen.add(label.toLowerCase());
        tabs.push({ id: label.toLowerCase(), label });
      }
    });

    return tabs;
  }, [sortedAchievements]);

  // Filter & Search
  const filteredAchievements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return sortedAchievements.filter((item) => {
      const itemType = (item.type || item.category || "").trim().toLowerCase();
      if (activeFilter !== "ALL" && itemType !== activeFilter) return false;

      if (!q) return true;

      return (
        (item.title || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        (item.organization || "").toLowerCase().includes(q) ||
        itemType.includes(q)
      );
    });
  }, [sortedAchievements, activeFilter, searchQuery]);

  const handleModalNavigate = (direction) => {
    if (!inspectedItem || filteredAchievements.length <= 1) return;
    const idx = filteredAchievements.findIndex(
      (a) =>
        (a._id && a._id === inspectedItem._id) ||
        a.title === inspectedItem.title
    );
    if (idx === -1) return;
    const nextIdx =
      (idx + direction + filteredAchievements.length) %
      filteredAchievements.length;
    setInspectedItem(filteredAchievements[nextIdx]);
  };

  return (
    <section
      ref={sectionRef}
      id="achievements"
      className="relative isolate overflow-hidden bg-[#0B0B14] px-5 py-28 sm:px-10 lg:px-16"
    >
      {/* AMBIENT PARALLAX MESH & GRID BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <motion.div
          style={reduceMotion ? undefined : { y: orbLeftY }}
          className="absolute -left-36 top-32 h-[440px] w-[440px] rounded-full bg-[#FF784F]/[0.08] blur-[140px]"
        />
        <motion.div
          style={reduceMotion ? undefined : { y: orbRightY }}
          className="absolute -right-36 bottom-16 h-[440px] w-[440px] rounded-full bg-[#A78BFA]/[0.09] blur-[140px]"
        />
      </div>

      <div className="relative mx-auto max-w-[1320px]">
        {/* ===================================================================== */}
        {/* EDITORIAL SECTION HEADER                                              */}
        {/* ===================================================================== */}
        <div className="mb-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, x: -18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-3 rounded-full border border-[#A78BFA]/30 bg-[#141421]/90 px-4 py-1.5 backdrop-blur-xl"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF784F]" />
              <span className="font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.25em] text-[#D8CCFF]">
                The Journey So Far // Honors
              </span>
            </motion.div>

            {!loading && !error && achievements.length > 0 && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, x: 18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.55, delay: 0.1 }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#131320]/90 px-3.5 py-1.5 font-['JetBrains_Mono'] text-xs text-[#AAA5BB]"
              >
                <FaTerminal size={10} className="text-[#FF784F]" />
                <span>
                  <strong className="text-white">{achievements.length}</strong>{" "}
                  Verified Milestones
                </span>
              </motion.div>
            )}
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <h2 className="font-['Syne'] text-4xl font-extrabold leading-[1.04] tracking-[-0.04em] text-[#F5F2FF] sm:text-5xl lg:text-[62px]">
              <MaskedTextLine delay={0.05}>
                Small wins.
              </MaskedTextLine>
              <MaskedTextLine
                delay={0.18}
                className="bg-gradient-to-r from-[#C4B5FD] via-white to-[#FF9E80] bg-clip-text text-transparent"
              >
                Bigger ambitions.
              </MaskedTextLine>
            </h2>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="relative rounded-2xl border border-white/[0.08] bg-[#131320]/70 p-4 backdrop-blur-xl lg:justify-self-end"
            >
              <div className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-gradient-to-b from-[#FF784F] to-[#A78BFA]" />
              <p className="pl-3 font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#B9B3CC]">
                Every milestone represents{" "}
                <span className="font-semibold text-white">
                  effort, learning, and a step forward
                </span>
                . The journey matters as much as the recognition.
              </p>
            </motion.div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* INTERACTIVE COMMAND BAR (FILTER TABS, VIEW SWITCHER & SEARCH)         */}
        {/* ===================================================================== */}
        {!loading && !error && achievements.length > 0 && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
            className="mb-10 flex flex-col gap-4 rounded-3xl border border-white/[0.09] bg-[#131320]/85 p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-2xl xl:flex-row xl:items-center xl:justify-between"
          >
            {/* Dynamic Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {filterTabs.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`relative rounded-xl px-4 py-2 font-['Plus_Jakarta_Sans'] text-xs font-bold capitalize transition-colors ${
                      active
                        ? "text-white"
                        : "text-[#AAA5BB] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="achievementsFilterPill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 28,
                        }}
                        className="absolute inset-0 rounded-xl border border-[#FF784F]/50 bg-gradient-to-r from-[#FF784F]/25 to-[#A78BFA]/20 shadow-[0_0_20px_rgba(255,120,79,0.22)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Controls: Timeline / Grid Switcher + Instant Search */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B14]/85 p-1">
                {[
                  { id: "timeline", label: "Timeline", icon: FaLayerGroup },
                  { id: "grid", label: "Grid", icon: FaGrip },
                ].map((mode) => {
                  const ModeIcon = mode.icon;
                  const activeMode = viewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setViewMode(mode.id)}
                      className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-['JetBrains_Mono'] text-[11px] font-semibold transition-colors ${
                        activeMode
                          ? "text-white"
                          : "text-[#8E88A3] hover:text-white"
                      }`}
                    >
                      {activeMode && (
                        <motion.span
                          layoutId="achievementsViewModePill"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 28,
                          }}
                          className="absolute inset-0 rounded-lg border border-[#A78BFA]/45 bg-[#A78BFA]/20"
                        />
                      )}
                      <ModeIcon size={10} className="relative z-10" />
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative flex-1 sm:w-64 xl:w-72">
                <FaMagnifyingGlass
                  size={12}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A78BFA]"
                />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search milestone or org..."
                  className="w-full rounded-xl border border-white/10 bg-[#0B0B14]/85 py-2.5 pl-9 pr-11 font-['Plus_Jakarta_Sans'] text-xs text-white placeholder-[#777286] transition-all focus:border-[#A78BFA]/60 focus:shadow-[0_0_20px_rgba(167,139,250,0.15)] focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#AAA5BB] hover:text-white"
                  >
                    <FaXmark size={12} />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-['JetBrains_Mono'] text-[9px] text-[#8E88A3]">
                    /
                  </kbd>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ===================================================================== */}
        {/* LOADING / ERROR / EMPTY / NO MATCH STATES                             */}
        {/* ===================================================================== */}
        {loading && (
          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-40 animate-pulse rounded-[28px] border border-white/10 bg-[#131320]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-[#FF784F]/30 bg-[#FF784F]/10 p-6 font-['Plus_Jakarta_Sans'] text-sm text-[#FF9E80]">
            {error}
          </div>
        )}

        {!loading && !error && achievements.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-[#131320] px-6 py-16 text-center">
            <FaTrophy className="mx-auto text-4xl text-[#FF9E80]" />
            <h3 className="mt-5 font-['Syne'] text-2xl font-bold text-[#F5F2FF]">
              More milestones ahead.
            </h3>
            <p className="mt-3 font-['Plus_Jakarta_Sans'] text-sm text-[#AAA5BB]">
              Your achievements will appear here once added from the admin
              dashboard.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          achievements.length > 0 &&
          filteredAchievements.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl border border-white/10 bg-[#131320]/85 px-6 py-14 text-center"
            >
              <p className="font-['Syne'] text-xl font-bold text-white">
                No matching milestones found
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilter("ALL");
                }}
                className="mt-4 rounded-xl border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-4 py-2 font-['JetBrains_Mono'] text-xs text-[#C4B5FD] hover:text-white"
              >
                Reset Filters
              </motion.button>
            </motion.div>
          )}

        {/* ===================================================================== */}
        {/* MAIN CONTENT: SCROLL-DRIVEN TIMELINE vs BENTO SHOWCASE GRID           */}
        {/* ===================================================================== */}
        {!loading && !error && filteredAchievements.length > 0 && (
          <AnimatePresence mode="wait">
            {viewMode === "timeline" ? (
              <motion.div
                key="achievements-timeline-view"
                ref={timelineRef}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="relative"
              >
                {/* Static Spine Track */}
                <div className="absolute bottom-8 left-[23px] top-8 w-[2px] bg-white/[0.08] sm:left-[31px]" />

                {/* Live Scroll-Animated Laser Spine Fill */}
                <motion.div
                  style={reduceMotion ? undefined : { scaleY: smoothSpine }}
                  className="absolute bottom-8 left-[23px] top-8 w-[2px] origin-top bg-gradient-to-b from-[#FF784F] via-[#A78BFA] to-[#FF784F] shadow-[0_0_16px_rgba(255,120,79,0.75)] sm:left-[31px]"
                />

                {/* Traveling Plasma Orb along Spine */}
                {!reduceMotion && (
                  <div className="pointer-events-none absolute bottom-8 left-[24px] top-8 sm:left-[32px]">
                    <motion.div
                      style={{ top: travelingOrbTop }}
                      className="absolute left-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_16px_#FF784F,0_0_28px_#A78BFA]"
                    />
                  </div>
                )}

                <div className="space-y-6">
                  <AnimatePresence mode="popLayout">
                    {filteredAchievements.map((item, index) => (
                      <AchievementCard
                        key={item._id || item.title || index}
                        item={item}
                        index={index}
                        isTimelineMode={true}
                        onInspect={setInspectedItem}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="achievements-grid-view"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="grid gap-6 md:grid-cols-2"
              >
                <AnimatePresence mode="popLayout">
                  {filteredAchievements.map((item, index) => (
                    <AchievementCard
                      key={item._id || item.title || index}
                      item={item}
                      index={index}
                      isTimelineMode={false}
                      onInspect={setInspectedItem}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* ===================================================================== */}
        {/* BOTTOM FOOTER BAR                                                     */}
        {/* ===================================================================== */}
        {!loading && !error && achievements.length > 0 && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.55 }}
            className="mt-14 flex flex-col gap-4 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="font-['JetBrains_Mono'] text-xs text-[#8E88A3]">
              Showing{" "}
              <strong className="text-white">
                {filteredAchievements.length}
              </strong>{" "}
              of {achievements.length} milestone
              {achievements.length !== 1 ? "s" : ""}
            </p>

            <span className="inline-flex items-center gap-2 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C4B5FD]">
              <FaTrophy size={11} className="text-[#FF784F]" />
              <span>Keep shipping, keep growing</span>
            </span>
          </motion.div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* INTERACTIVE CREDENTIAL & MILESTONE INSPECTOR MODAL                    */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {inspectedItem && (
          <AchievementInspectModal
            item={inspectedItem}
            onClose={() => setInspectedItem(null)}
            onNavigate={handleModalNavigate}
            hasMultiple={filteredAchievements.length > 1}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

export default Achievements;