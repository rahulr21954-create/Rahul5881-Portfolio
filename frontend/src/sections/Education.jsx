import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";
import {
  FaGraduationCap,
  FaBuildingColumns,
  FaCalendarDays,
  FaWandMagicSparkles,
  FaBookOpen,
  FaArrowUpRightFromSquare,
  FaBolt,
  FaCircleCheck,
  FaChartLine,
  FaMicrochip,
} from "react-icons/fa6";

import API from "../services/api";

const fallbackEducation = [
  {
    _id: "edu-1",
    degree: "B.Tech in Computer Science & Engineering (AIML)",
    shortTitle: "B.Tech CSE",
    institution: "G.L. Bajaj Institute of Technology & Management",
    location: "Greater Noida, New Delhi, U.P., India",
    duration: "2025 — 2029",
    status: "Pursuing",
    scoreLabel: "Current CGPA",
    scoreValue: "8.57 / 10",
    progressPercent: 89,
    accent: "#FF784F",
    tag: "STAGE 01 // UNDERGRADUATE",
    description:
      "Specializing in Data Structures, Algorithms, Web Design, Operating Systems, and Applied Artificial Intelligence with hands-on hardware-software prototyping.",
    highlights: [
      "Data Structures & Algorithms (Java)",
      "Digital Logic & Computer Architecture",
      "Full-Stack Web & Edge-AI Systems",
      "Hackathon & Projects Prototyping",
    ],
    metrics: [
      { label: "Core CS & DSA", val: 90 },
      { label: "Digital Systems", val: 87 },
      { label: "Applied Labs", val: 92 },
    ],
  },
  {
    _id: "edu-2",
    degree: "Senior Secondary (Class XII — PCM)",
    shortTitle: "Class XII (PCM)",
    institution: "Vidya Adarsh Inter College",
    location: "Azad Nagar, Ramgarh, Bansi, Siddhartha Nagar, U.P., India",
    duration: "2023 — 2025",
    status: "Completed",
    scoreLabel: "Aggregate Score",
    scoreValue: "87.4%",
    progressPercent: 87,
    accent: "#A78BFA",
    tag: "STAGE 02 // HIGHER SECONDARY",
    description:
      "Built strong quantitative and analytical foundations across Calculus, Electromagnetism, Chemistry.",
    highlights: [
      "Mathematics & Analytical Modeling",
      "Physics & Applied Mechanics",
      "Basic Foundation of Chemistry",
    ],
    metrics: [
      { label: "Mathematics", val: 97 },
      { label: "Physics", val: 93 },
      { label: "Chemistry", val: 84 },
    ],
  },
  {
    _id: "edu-3",
    degree: "Secondary School (Class X)",
    shortTitle: "Class X",
    institution: "Vidya Adarsh Inter College",
    location: "Azad Nagar, Ramgarh, Bansi, Siddhartha Nagar, U.P., India",
    duration: "2021 — 2023",
    status: "Completed",
    scoreLabel: "Aggregate Score",
    scoreValue: "92.0%",
    progressPercent: 92,
    accent: "#C4B5FD",
    tag: "STAGE 03 // FOUNDATION",
    description:
      "Developed early curiosity in logical problem solving, science exhibitions, about history.",
    highlights: [
      "Mathematics & Logical Reasoning",
      "Science & Innovation Exhibitions",
      "About History",
    ],
    metrics: [
      { label: "Analytical Logic", val: 98 },
      { label: "General Science", val: 90 },
      { label: "Consistency", val: 100 },
    ],
  },
];

// ============================================================================
// SUBTLE CYBER-DECODE TEXT HOOK (Runs cleanly when active card switches)
// ============================================================================
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*";

function useDecodedText(targetText, triggerKey, disabled = false) {
  const [display, setDisplay] = useState(targetText);

  useEffect(() => {
    if (disabled || !targetText) {
      setDisplay(targetText);
      return;
    }

    let frame = 0;
    const totalFrames = 14;
    const interval = setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const revealCount = Math.floor(targetText.length * progress);

      const next = targetText
        .split("")
        .map((char, idx) => {
          if (char === " ") return " ";
          if (idx < revealCount) return targetText[idx];
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");

      setDisplay(next);

      if (frame >= totalFrames) {
        setDisplay(targetText);
        clearInterval(interval);
      }
    }, 24);

    return () => clearInterval(interval);
  }, [targetText, triggerKey, disabled]);

  return display;
}

// ============================================================================
// ANIMATED SVG CIRCUITRY & TRAVELING ENERGY PULSES INSIDE ACTIVE CARD
// ============================================================================
function CircuitTraceOverlay({ accent, reduceMotion }) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      viewBox="0 0 800 500"
      fill="none"
      preserveAspectRatio="none"
    >
      {/* Path 1 */}
      <motion.path
        d="M 0 90 L 180 90 L 220 130 L 490 130 L 530 90 L 800 90"
        stroke={accent}
        strokeWidth="1"
        strokeOpacity="0.3"
        initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
      {/* Traveling Energy Pulse on Path 1 */}
      {!reduceMotion && (
        <motion.path
          d="M 0 90 L 180 90 L 220 130 L 490 130 L 530 90 L 800 90"
          stroke={accent}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="45 755"
          animate={{ strokeDashoffset: [800, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
        />
      )}

      {/* Path 2 */}
      <motion.path
        d="M 800 410 L 610 410 L 570 370 L 260 370 L 220 410 L 0 410"
        stroke="#A78BFA"
        strokeWidth="1"
        strokeOpacity="0.25"
        initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, delay: 0.15, ease: "easeOut" }}
      />
      {!reduceMotion && (
        <motion.path
          d="M 800 410 L 610 410 L 570 370 L 260 370 L 220 410 L 0 410"
          stroke="#A78BFA"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="40 760"
          animate={{ strokeDashoffset: [0, 800] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "linear" }}
        />
      )}

      {/* Circuit Corner Nodes */}
      <circle cx="220" cy="130" r="3" fill={accent} fillOpacity="0.6" />
      <circle cx="530" cy="90" r="3" fill={accent} fillOpacity="0.6" />
      <circle cx="570" cy="370" r="3" fill="#A78BFA" fillOpacity="0.6" />
      <circle cx="220" cy="410" r="3" fill="#A78BFA" fillOpacity="0.6" />
    </svg>
  );
}

// ============================================================================
// INTERACTIVE ACADEMIC TRAJECTORY SPARKLINE (CLICKABLE NODES)
// ============================================================================
function TrajectorySparkline({ items, activeIndex, onSelect, accent }) {
  const reduceMotion = useReducedMotion();
  // Map items oldest -> newest left-to-right visually
  const ordered = [...items]
    .map((item, originalIdx) => ({ item, originalIdx }))
    .reverse();

  const points = ordered.map((entry, i) => {
    const x = ordered.length === 1 ? 110 : 28 + (i * 164) / (ordered.length - 1);
    const pct =
      typeof entry.item.progressPercent === "number"
        ? entry.item.progressPercent
        : 88;
    const y = 54 - ((pct - 70) / 30) * 36;
    return { ...entry, x, y, pct };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0B0B14]/85 px-4 py-3">
      <div className="mb-1 flex items-center justify-between font-['JetBrains_Mono'] text-[10px]">
        <span className="inline-flex items-center gap-1.5 uppercase tracking-wider text-[#9D97B2]">
          <FaChartLine style={{ color: accent }} />
          Trajectory
        </span>
        <span className="text-white/45">Click node</span>
      </div>

      <svg className="h-16 w-full overflow-visible" viewBox="0 0 220 68">
        <defs>
          <linearGradient id="trajLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#FF784F" />
          </linearGradient>
        </defs>

        {/* Connecting Trajectory Line */}
        <motion.path
          d={pathD}
          fill="none"
          stroke="url(#trajLineGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />

        {/* Interactive Nodes */}
        {points.map((pt) => {
          const isCurrent = pt.originalIdx === activeIndex;
          return (
            <g
              key={pt.originalIdx}
              onClick={() => onSelect(pt.originalIdx)}
              className="cursor-pointer"
            >
              {isCurrent && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="9"
                  fill={accent}
                  fillOpacity="0.22"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isCurrent ? "4.8" : "3.5"}
                fill={isCurrent ? accent : "#18172B"}
                stroke={isCurrent ? "#FFFFFF" : "#A78BFA"}
                strokeWidth="1.8"
              />
              <text
                x={pt.x}
                y="65"
                textAnchor="middle"
                className="fill-[#AAA5BB] font-['JetBrains_Mono'] text-[8px]"
              >
                {pt.item.shortTitle?.split(" ")[0] || `0${pt.originalIdx + 1}`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ============================================================================
// INDIVIDUAL KINETIC MONOLITH CARD (EXPANDED VAULT vs COLLAPSED SPINE)
// ============================================================================
function EducationMonolithCard({
  item,
  index,
  isActive,
  onActivate,
  allItems,
}) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [innerTab, setInnerTab] = useState("overview"); // "overview" | "syllabus"

  const accent = item.accent || (index % 2 === 0 ? "#FF784F" : "#A78BFA");
  const isPursuing = (item.status || "").toLowerCase() === "pursuing";

  // Reset inner tab when switching cards
  useEffect(() => {
    setInnerTab("overview");
  }, [isActive]);

  // 2-Axis Precision CAD Crosshair + Spotlight Tracking
  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);
  const smoothX = useSpring(mouseX, { stiffness: 300, damping: 28 });
  const smoothY = useSpring(mouseY, { stiffness: 300, damping: 28 });

  const radialSpotlight = useMotionTemplate`radial-gradient(380px circle at ${smoothX}px ${smoothY}px, rgba(255, 120, 79, 0.16), rgba(167, 139, 250, 0.12) 45%, transparent 75%)`;

  const handleMouseMove = (e) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const decodedDegree = useDecodedText(
    item.degree || item.title,
    `${index}-${isActive}`,
    reduceMotion || !isActive
  );

  const highlights = Array.isArray(item.highlights)
    ? item.highlights
    : Array.isArray(item.coursework)
    ? item.coursework
    : [];

  const progress =
    typeof item.progressPercent === "number"
      ? item.progressPercent
      : typeof item.percentage === "number"
      ? item.percentage
      : 88;

  const metrics = Array.isArray(item.metrics)
    ? item.metrics
    : [
        { label: "Core Theory", val: progress },
        { label: "Practical Labs", val: Math.min(98, progress + 3) },
        { label: "Problem Solving", val: Math.max(80, progress - 2) },
      ];

  return (
    <motion.article
      ref={cardRef}
      layout
      onClick={() => {
        if (!isActive) onActivate();
      }}
      onMouseMove={handleMouseMove}
      transition={{
        layout: { type: "spring", stiffness: 240, damping: 28 },
      }}
      className={`group/monolith relative overflow-hidden rounded-[30px] border backdrop-blur-2xl transition-colors duration-300 ${
        isActive
          ? "border-[#FF784F]/55 bg-gradient-to-br from-[#18172B]/95 via-[#121220]/95 to-[#0C0C16]/95 shadow-[0_30px_90px_rgba(0,0,0,0.85)] lg:flex-[3.4]"
          : "cursor-pointer border-white/[0.09] bg-[#12121E]/85 hover:border-[#A78BFA]/45 lg:flex-[0.78]"
      }`}
    >
      {/* Top Laser Edge Accent */}
      <div
        className="pointer-events-none absolute inset-x-6 top-0 h-[2px] opacity-80"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
        }}
      />

      {/* 2-AXIS PRECISION CAD CROSSHAIR LASER GUIDES (ACTIVE CARD HOVER) */}
      {isActive && !reduceMotion && (
        <div className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover/monolith:opacity-100">
          {/* Spotlight Glow */}
          <motion.div
            style={{ background: radialSpotlight }}
            className="absolute inset-0"
          />
          {/* Horizontal Laser Line */}
          <motion.div
            style={{ top: smoothY }}
            className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF784F]/35 to-transparent"
          />
          {/* Vertical Laser Line */}
          <motion.div
            style={{ left: smoothX }}
            className="absolute inset-y-0 w-[1px] bg-gradient-to-b from-transparent via-[#A78BFA]/35 to-transparent"
          />
          {/* Crosshair Reticle Dot */}
          <motion.div
            style={{ left: smoothX, top: smoothY }}
            className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FF784F]/80 shadow-[0_0_10px_#FF784F]"
          />
        </div>
      )}

      {/* =================================================================== */}
      {/* STATE A: COLLAPSED VERTICAL MONOLITH SPINE (WHEN NOT ACTIVE)        */}
      {/* =================================================================== */}
      {!isActive && (
        <div className="relative z-20 flex h-full min-h-[110px] flex-row items-center justify-between p-6 lg:min-h-[520px] lg:flex-col lg:py-8">
          {/* Hover Vertical Laser Scanline Sweep */}
          {!reduceMotion && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 transition-opacity duration-300 group-hover/monolith:opacity-100">
              <motion.div
                animate={{ y: ["-100%", "400%"] }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="h-24 w-full bg-gradient-to-b from-transparent via-[#A78BFA]/20 to-transparent"
              />
            </div>
          )}

          {/* Top Number & Glowing Core */}
          <div className="flex items-center gap-3.5 lg:flex-col">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-[#0B0B14]/90 font-['JetBrains_Mono'] text-sm font-extrabold transition-transform duration-300 group-hover/monolith:scale-110"
              style={{ color: accent }}
            >
              0{index + 1}
            </span>

            <span
              className="h-2.5 w-2.5 animate-pulse rounded-full"
              style={{
                backgroundColor: accent,
                boxShadow: `0 0 12px ${accent}`,
              }}
            />
          </div>

          {/* Center Rotated Vertical Title (Desktop) / Horizontal Title (Mobile) */}
          <div className="my-auto px-3 lg:px-0">
            <p className="font-['Syne'] text-lg font-extrabold tracking-tight text-white/85 transition-colors group-hover/monolith:text-white lg:[writing-mode:vertical-rl] lg:rotate-180 lg:text-xl">
              {item.shortTitle || item.degree}
            </p>
          </div>

          {/* Bottom Year & Expand Trigger Icon */}
          <div className="flex items-center gap-3 lg:flex-col">
            <span className="font-['JetBrains_Mono'] text-[11px] font-semibold text-[#8E88A3] lg:[writing-mode:vertical-rl] lg:rotate-180">
              {item.duration}
            </span>

            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#C4B5FD] transition-all group-hover/monolith:border-[#FF784F]/50 group-hover/monolith:bg-[#FF784F]/15 group-hover/monolith:text-white">
              <FaBolt size={12} />
            </span>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* STATE B: EXPANDED HOLOGRAPHIC TELEMETRY VAULT (WHEN ACTIVE)         */}
      {/* =================================================================== */}
      {isActive && (
        <motion.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 flex h-full flex-col justify-between p-6 sm:p-9"
        >
          {/* Animated PCB Circuit Traces in Background */}
          <CircuitTraceOverlay accent={accent} reduceMotion={reduceMotion} />

          <div>
            {/* TOP CONTROL & STATUS BAR */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0B14]/90 px-3.5 py-1 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-widest text-[#E2D9FF]">
                  <span
                    className="h-2 w-2 animate-ping rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  {item.tag || `STAGE 0${index + 1}`}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-wider ${
                    isPursuing
                      ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                      : "border-[#A78BFA]/35 bg-[#A78BFA]/10 text-[#C4B5FD]"
                  }`}
                >
                  {item.status || "Completed"}
                </span>
              </div>

              {/* Inner Mode Switcher Pills */}
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B14]/85 p-1">
                {[
                  { id: "overview", label: "Overview" },
                  { id: "syllabus", label: `Syllabus (${highlights.length})` },
                ].map((tab) => {
                  const activeTab = innerTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInnerTab(tab.id);
                      }}
                      className={`relative rounded-lg px-3 py-1.5 font-['JetBrains_Mono'] text-[11px] font-semibold transition-colors ${
                        activeTab
                          ? "text-white"
                          : "text-[#8E88A3] hover:text-white"
                      }`}
                    >
                      {activeTab && (
                        <motion.span
                          layoutId={`monolithInnerTab-${index}`}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 28,
                          }}
                          className="absolute inset-0 rounded-lg border border-[#FF784F]/50 bg-gradient-to-r from-[#FF784F]/25 to-[#A78BFA]/20"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DEGREE HEADER + SCORE & TRAJECTORY WIDGETS */}
            <div className="mt-6 flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
              <div className="max-w-xl">
                <div className="flex flex-wrap items-center gap-3 font-['JetBrains_Mono'] text-xs text-[#AAA5BB]">
                  <span className="inline-flex items-center gap-1.5 text-white">
                    <FaCalendarDays size={11} style={{ color: accent }} />
                    {item.duration}
                  </span>
                  {item.location && <span>• {item.location}</span>}
                </div>

                <h3 className="mt-2.5 font-['Syne'] text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                  {decodedDegree}
                </h3>

                <p className="mt-2 flex items-center gap-2 font-['Plus_Jakarta_Sans'] text-sm font-semibold text-[#D2CDE2]">
                  <FaBuildingColumns size={14} style={{ color: accent }} />
                  <span>{item.institution || item.school}</span>
                </p>
              </div>

              {/* Right Score Card + Trajectory Graph */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="grid gap-3 sm:grid-cols-2 xl:w-[390px]"
              >
                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0B0B14]/85 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-wider text-[#8E88A3]">
                      {item.scoreLabel || "Score"}
                    </span>
                    <FaCircleCheck size={11} style={{ color: accent }} />
                  </div>
                  <p className="mt-1 font-['Syne'] text-2xl font-extrabold text-white">
                    {item.scoreValue || item.grade || item.cgpa}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#FF784F] to-[#A78BFA]"
                    />
                  </div>
                </div>

                <TrajectorySparkline
                  items={allItems}
                  activeIndex={index}
                  onSelect={(targetIdx) => onActivate(targetIdx)}
                  accent={accent}
                />
              </div>
            </div>

            {/* DYNAMIC INNER CONTENT SWITCHER */}
            <AnimatePresence mode="wait">
              {innerTab === "overview" ? (
                <motion.div
                  key="overview-pane"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="mt-5 max-w-3xl font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#B9B3CC]">
                    {item.description}
                  </p>

                  {/* 3 Competency Bars */}
                  <div className="mt-6 grid gap-3.5 sm:grid-cols-3">
                    {metrics.map((m, i) => (
                      <motion.div
                        key={m.label}
                        whileHover={reduceMotion ? {} : { y: -3 }}
                        className="rounded-2xl border border-white/[0.08] bg-[#0B0B14]/80 p-3.5"
                      >
                        <div className="mb-1.5 flex items-center justify-between font-['JetBrains_Mono'] text-[10px]">
                          <span className="text-[#AAA5BB]">{m.label}</span>
                          <span
                            className="font-bold"
                            style={{ color: accent }}
                          >
                            {m.val}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${m.val}%` }}
                            transition={{
                              duration: 0.85,
                              delay: i * 0.08,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-[#FF784F] to-[#A78BFA]"
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="syllabus-pane"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="mt-6"
                >
                  <div className="mb-3 flex items-center gap-2 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D8CCFF]">
                    <FaBookOpen size={11} style={{ color: accent }} />
                    <span>Core Coursework &amp; Lab Focus Areas</span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {highlights.map((topic, idx) => (
                      <motion.div
                        key={topic}
                        initial={
                          reduceMotion
                            ? { opacity: 1 }
                            : { opacity: 0, x: -10 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.25 }}
                        className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0B0B14]/85 p-3.5"
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]"
                          style={{ color: accent }}
                        >
                          <FaWandMagicSparkles size={12} />
                        </span>
                        <div>
                          <p className="font-['Plus_Jakarta_Sans'] text-xs font-bold text-white sm:text-sm">
                            {topic}
                          </p>
                          <p className="font-['JetBrains_Mono'] text-[10px] text-[#8E88A3]">
                            Module 0{idx + 1} • Applied
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* BOTTOM TELEMETRY BAR INSIDE EXPANDED CARD */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-4 font-['JetBrains_Mono'] text-[10px] text-[#8E88A3]">
            <span className="inline-flex items-center gap-2">
              <FaMicrochip style={{ color: accent }} />
              <span>HOVER FOR CAD LASER TELEMETRY</span>
            </span>
            <span className="text-white/50">
              STAGE 0{index + 1} OF 0{allItems.length}
            </span>
          </div>
        </motion.div>
      )}
    </motion.article>
  );
}

function Education() {
  const reduceMotion = useReducedMotion();
  const [educationList, setEducationList] = useState(fallbackEducation);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchEducation = async () => {
      try {
        setLoading(true);
        const response = await API.get("/education");
        const data =
          response.data?.data ||
          response.data?.education ||
          response.data;

        if (mounted && Array.isArray(data) && data.length > 0) {
          setEducationList(data);
        }
      } catch {
        // Fallback already populated
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchEducation();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section
      id="education"
      className="relative isolate overflow-hidden bg-[#0B0B14] px-5 py-13 sm:px-10 lg:px-16"
    >
      {/* AMBIENT CONTINUOUS PLASMA ORBS & GRID */}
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
          animate={
            reduceMotion
              ? {}
              : {
                  x: [0, 35, 0],
                  y: [0, -25, 0],
                  scale: [1, 1.08, 1],
                }
          }
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-32 top-20 h-[440px] w-[440px] rounded-full bg-[#A78BFA]/[0.11] blur-[140px]"
        />
        <motion.div
          animate={
            reduceMotion
              ? {}
              : {
                  x: [0, -35, 0],
                  y: [0, 25, 0],
                  scale: [1, 1.1, 1],
                }
          }
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-32 bottom-16 h-[440px] w-[440px] rounded-full bg-[#FF784F]/[0.1] blur-[140px]"
        />
      </div>

      <div className="relative mx-auto max-w-[1360px]">
        {/* ===================================================================== */}
        {/* 1. EDITORIAL HEADER                                                   */}
        {/* ===================================================================== */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-3 rounded-full border border-[#FF784F]/35 bg-[#141421]/90 px-4 py-1.5 backdrop-blur-xl">
              <span className="h-2 w-2 animate-ping rounded-full bg-[#FF784F]" />
              <span className="font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.25em] text-[#FF9E80]">
                Academic Monoliths // 04
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#131320]/90 px-3.5 py-1.5 font-['JetBrains_Mono'] text-xs text-[#AAA5BB]">
              <FaGraduationCap className="text-[#A78BFA]" />
              <span>Click any pillar to expand vault</span>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <h2 className="font-['Syne'] text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] text-[#F5F2FF] sm:text-5xl lg:text-[62px]">
              Academic roots.
              <br />
              <span className="bg-gradient-to-r from-[#FF9E80] via-white to-[#C4B5FD] bg-clip-text text-transparent">
                Engineering mindset.
              </span>
            </h2>

            <div className="relative rounded-2xl border border-white/[0.08] bg-[#131320]/75 p-4 backdrop-blur-xl lg:justify-self-end">
              <div className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-gradient-to-b from-[#A78BFA] to-[#FF784F]" />
              <p className="pl-3 font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#B9B3CC]">
                Interactive expanding monoliths showcasing{" "}
                <span className="font-semibold text-white">
                  academic progression, coursework &amp; technical depth
                </span>
                .
              </p>
            </div>
          </div>
        </motion.div>

        {/* ===================================================================== */}
        {/* 2. 3-PILLAR EXPANDING KINETIC MONOLITH DECK                           */}
        {/* ===================================================================== */}
        {!loading && educationList.length > 0 && (
          <motion.div
            layout
            className="flex flex-col gap-4 lg:min-h-[530px] lg:flex-row lg:items-stretch"
          >
            {educationList.map((item, idx) => (
              <EducationMonolithCard
                key={item._id || item.degree || idx}
                item={item}
                index={idx}
                isActive={activeIndex === idx}
                onActivate={(targetIdx) =>
                  setActiveIndex(typeof targetIdx === "number" ? targetIdx : idx)
                }
                allItems={educationList}
              />
            ))}
          </motion.div>
        )}

        {/* ===================================================================== */}
        {/* 3. BOTTOM FOOTER BAR                                                  */}
        {/* ===================================================================== */}
        <div className="mt-14 flex flex-col gap-4 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-lg font-['Plus_Jakarta_Sans'] text-xs leading-6 text-[#8E88A3]">
            Strong fundamentals turn complex engineering problems into clean,
            scalable systems.
          </p>

          <motion.a
            whileHover={reduceMotion ? {} : { x: 4, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            href="#achievements"
            className="group relative inline-flex w-fit items-center gap-3 overflow-hidden rounded-2xl border border-[#FF784F]/35 bg-[#FF784F]/10 px-5 py-3 font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#FF9E80] transition-all hover:border-[#A78BFA]/50 hover:bg-[#A78BFA]/15 hover:text-white"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <span>Explore Milestones &amp; Achievements</span>
            <FaArrowUpRightFromSquare className="text-[#A78BFA] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </motion.a>
        </div>
      </div>
    </section>
  );
}

export default Education;