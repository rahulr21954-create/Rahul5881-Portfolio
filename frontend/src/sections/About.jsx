import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";

import {
  FaCode,
  FaLightbulb,
  FaRocket,
  FaRobot,
  FaHandSparkles,
  FaCircleCheck,
  FaArrowUpRightFromSquare,
  FaChevronRight,
  FaChevronLeft,
  FaLayerGroup,
  FaCompass,
  FaBolt,
  FaMicrochip,
  FaBrain,
  FaCube,
  FaArrowRight,
  FaAtom,
  FaFingerprint,
  FaServer,
  FaNetworkWired,
  FaWandMagicSparkles,
} from "react-icons/fa6";

import API from "../services/api";

// ============================================================
// CONFIGURATION
// ============================================================

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${API_ORIGIN}${image.startsWith("/") ? "" : "/"}${image}`;
};

const DEFAULT_BIO =
  "Obsessed with how technology works—from silicon and sensors up to the browser. Whether architecting scalable full-stack apps, orchestrating LLM agents, or wiring embedded hardware, I love turning complex ideas into fast, intuitive products.";

const domains = [
  {
    id: "software",
    icon: FaCode,
    number: "01",
    title: "Software Development",
    subtitle: "Cloud & Full-Stack Craft",
    summary:
      "Engineering resilient full-stack platforms, low-latency APIs, and fluid user interfaces built to perform seamlessly at scale.",
    pipeline: [
      { label: "Fluid UI", sub: "React • Motion", icon: FaCube },
      { label: "API Engine", sub: "Node • Express", icon: FaServer },
      { label: "Data Core", sub: "Scalable DB", icon: FaNetworkWired },
    ],
    tags: ["Full-Stack Architecture", "REST & Real-Time APIs", "System Design", "Clean Code"],
    accent: "#A78BFA",
    secondary: "#C4B5FD",
    badgeBg: "bg-[#A78BFA]/15",
    badgeText: "text-[#C4B5FD]",
  },
  {
    id: "ai",
    icon: FaBrain,
    number: "02",
    title: "Artificial Intelligence",
    subtitle: "Autonomous AI & Agents",
    summary:
      "Transforming foundation models and raw data into reliable AI agents, RAG pipelines, and smart workflows that solve real-world bottlenecks.",
    pipeline: [
      { label: "Context Stream", sub: "Embeddings • RAG", icon: FaAtom },
      { label: "Neural Engine", sub: "LLM Reasoning", icon: FaBrain },
      { label: "Smart Action", sub: "Agent Workflows", icon: FaWandMagicSparkles },
    ],
    tags: ["Applied LLMs", "Agentic Workflows", "RAG Pipelines", "AI Automation"],
    accent: "#FF784F",
    secondary: "#FFB088",
    badgeBg: "bg-[#FF784F]/15",
    badgeText: "text-[#FF9E80]",
  },
  {
    id: "robotics",
    icon: FaRobot,
    number: "03",
    title: "Robotics & Embedded",
    subtitle: "Silicon & Edge Intelligence",
    summary:
      "Giving code a physical presence—fusing microcontrollers, live sensor telemetry, and edge intelligence into responsive autonomous systems.",
    pipeline: [
      { label: "Sensor Array", sub: "Edge Telemetry", icon: FaMicrochip },
      { label: "Embedded Core", sub: "Control Logic", icon: FaBolt },
      { label: "Physical Motion", sub: "Actuation Loop", icon: FaRobot },
    ],
    tags: ["Embedded C/C++", "Edge AI & IoT", "Sensor Fusion", "Real-Time Control"],
    accent: "#38BDF8",
    secondary: "#7DD3FC",
    badgeBg: "bg-[#38BDF8]/15",
    badgeText: "text-[#7DD3FC]",
  },
];

const journeyStages = [
  {
    step: "01",
    label: "Spark",
    title: "Deconstructing systems from first principles",
    summary:
      "It started with a relentless urge to look under the hood—mastering algorithms, logic, and computer science fundamentals to understand how great software is forged.",
    highlight: "First-Principles Mastery",
    accent: "#A78BFA",
    icon: FaLightbulb,
  },
  {
    step: "02",
    label: "Velocity",
    title: "Shipping end-to-end digital products",
    summary:
      "Moved from theory to high-velocity execution—architecting full-stack web apps, real-time APIs, and AI-powered solutions designed for real users.",
    highlight: "Production Engineering",
    accent: "#FF784F",
    icon: FaCode,
  },
  {
    step: "03",
    label: "Horizon",
    title: "Uniting AI, robotics & spatial web",
    summary:
      "Pushing forward at the frontier where intelligent software meets physical hardware and expressive 3D interfaces—building for what comes next.",
    highlight: "Next-Gen Innovation",
    accent: "#38BDF8",
    icon: FaRobot,
  },
];

const philosophyPillars = [
  {
    code: "01",
    label: "Learn",
    title: "Decode the Fundamentals.",
    detail:
      "Strip away the hype, master how systems work at their core, and stay relentlessly curious about unfamiliar territory.",
    icon: FaBrain,
    accent: "#A78BFA",
  },
  {
    code: "02",
    label: "Experiment",
    title: "Prototype Without Fear.",
    detail:
      "Build fast, test bold hypotheses in the real world, and treat every iteration as high-leverage engineering feedback.",
    icon: FaBolt,
    accent: "#FF784F",
  },
  {
    code: "03",
    label: "Build",
    title: "Ship Things That Matter.",
    detail:
      "Pair engineering rigor with thoughtful design to turn raw ideas into polished products people genuinely love using.",
    icon: FaCube,
    accent: "#38BDF8",
  },
];

// ============================================================
// PROXIMITY SPOTLIGHT + 3D TILT GLASS CARD
// ============================================================

function SpatialCard({
  children,
  className = "",
  spotlightColor = "rgba(167,139,250,0.16)",
  borderGlow = "rgba(167,139,250,0.45)",
  tilt = true,
  delay = 0,
}) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const pointerX = useMotionValue(-350);
  const pointerY = useMotionValue(-350);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(normX, { stiffness: 165, damping: 22, mass: 0.5 });
  const smoothY = useSpring(normY, { stiffness: 165, damping: 22, mass: 0.5 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4.5, -4.5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4.5, 4.5]);

  const innerGlow = useMotionTemplate`
    radial-gradient(
      420px circle at ${pointerX}px ${pointerY}px,
      ${spotlightColor},
      transparent 75%
    )
  `;

  const edgeGlow = useMotionTemplate`
    radial-gradient(
      280px circle at ${pointerX}px ${pointerY}px,
      ${borderGlow},
      transparent 80%
    )
  `;

  const handleMove = (e) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerX.set(x);
    pointerY.set(y);
    normX.set(x / rect.width - 0.5);
    normY.set(y / rect.height - 0.5);
  };

  const handleLeave = () => {
    normX.set(0);
    normY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      style={
        tilt && !reduceMotion
          ? { rotateX, rotateY, transformStyle: "preserve-3d" }
          : undefined
      }
      className="group relative rounded-[30px] p-[1px]"
    >
      {/* Dynamic Cursor-Tracking Border Light */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-[30px] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: edgeGlow }}
      />

      {/* Glass Container */}
      <div
        className={`relative h-full overflow-hidden rounded-[29px] border border-white/[0.08] bg-[#12121E]/90 backdrop-blur-2xl transition-colors duration-500 group-hover:border-white/[0.16] ${className}`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        <motion.div
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: innerGlow }}
        />
        {children}
      </div>
    </motion.div>
  );
}

// ============================================================
// 3D ORBITAL PORTRAIT SANCTUARY
// ============================================================

function OrbitalPortrait({ imageUrl, imageError, setImageError, profile }) {
  const reduceMotion = useReducedMotion();
  const frameRef = useRef(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const sx = useSpring(px, { stiffness: 110, damping: 18 });
  const sy = useSpring(py, { stiffness: 110, damping: 18 });

  const rotateX = useTransform(sy, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-8, 8]);
  const imgX = useTransform(sx, [-0.5, 0.5], [-10, 10]);
  const imgY = useTransform(sy, [-0.5, 0.5], [-10, 10]);

  const handleMove = (e) => {
    if (reduceMotion || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative mx-auto w-full max-w-[410px] [perspective:1200px]"
    >
      {/* Dual 3D Tilted Orbital Rings */}
      <div className="pointer-events-none absolute inset-[-11%]">
        <motion.div
          animate={reduceMotion ? {} : { rotate: 360 }}
          transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
          className="absolute inset-[7%] rounded-full border border-[#A78BFA]/30"
          style={{ transform: "rotateX(68deg) rotateZ(-15deg)" }}
        >
          <span className="absolute left-[14%] top-[12%] h-3 w-3 rounded-full bg-[#FF784F] shadow-[0_0_22px_6px_rgba(255,120,79,0.75)]" />
        </motion.div>

        <motion.div
          animate={reduceMotion ? {} : { rotate: -360 }}
          transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
          className="absolute inset-[1%] rounded-full border border-dashed border-[#FF784F]/30"
          style={{ transform: "rotateX(72deg) rotateZ(20deg)" }}
        >
          <span className="absolute bottom-[12%] right-[15%] h-2.5 w-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_20px_5px_rgba(56,189,248,0.65)]" />
        </motion.div>

        <div className="absolute inset-[18%] rounded-full bg-gradient-to-tr from-[#A78BFA]/20 via-[#FF784F]/10 to-transparent blur-[75px]" />
      </div>

      {/* Floating Satellite Badges */}
      <motion.div
        animate={reduceMotion ? {} : { y: [0, -10, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-3 top-[13%] z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FF784F]/35 bg-[#161423]/95 text-[#FF784F] shadow-[0_12px_30px_rgba(255,120,79,0.22)] backdrop-blur-xl sm:-right-6"
      >
        <FaMicrochip size={18} />
      </motion.div>

      <motion.div
        animate={reduceMotion ? {} : { y: [0, 10, 0], rotate: [0, -8, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-3 bottom-[22%] z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#A78BFA]/35 bg-[#161423]/95 text-[#C4B5FD] shadow-[0_12px_30px_rgba(167,139,250,0.22)] backdrop-blur-xl sm:-left-6"
      >
        <FaCube size={17} />
      </motion.div>

      {/* 3D Tilt Card */}
      <motion.div
        style={{
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative z-10 mx-auto w-[84%]"
      >
        {/* Rotating Conic Prism Border */}
        <div className="absolute -inset-[2px] overflow-hidden rounded-[30px] p-[2px]">
          <motion.div
            animate={reduceMotion ? {} : { rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-[100%] bg-[conic-gradient(from_0deg,#A78BFA_0deg,#FF784F_120deg,#38BDF8_240deg,#A78BFA_360deg)] opacity-90"
          />
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[#151524] shadow-[0_35px_95px_rgba(0,0,0,0.68)]">
          <div className="relative h-[330px] overflow-hidden sm:h-[385px]">
            <motion.div
              style={{
                x: reduceMotion ? 0 : imgX,
                y: reduceMotion ? 0 : imgY,
                scale: 1.07,
              }}
              className="h-full w-full"
            >
              {imageUrl && !imageError ? (
                <img
                  src={imageUrl}
                  alt={profile?.name || "Profile"}
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#29223D] to-[#141421]">
                  <span className="bg-gradient-to-b from-[#D8CCFF] to-[#FF784F] bg-clip-text text-9xl font-black text-transparent">
                    {(profile?.name || "R").charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </motion.div>

            {/* Vignette */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/20 to-black/15" />

            {/* Subtle Architectural Grid */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.11]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />

            {/* Corner Reticles */}
            <span className="pointer-events-none absolute left-3.5 top-12 h-3 w-3 border-l-2 border-t-2 border-[#FF784F]/80" />
            <span className="pointer-events-none absolute right-3.5 top-12 h-3 w-3 border-r-2 border-t-2 border-[#A78BFA]/80" />

            {/* Top Status Badge */}
            <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0B14]/80 px-3 py-1 backdrop-blur-xl">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_#34D399]" />
                <span className="font-mono text-[9px] font-semibold uppercase tracking-widest text-white/85">
                  Online • Building
                </span>
              </div>
              <span className="rounded-full border border-[#A78BFA]/30 bg-[#0B0B14]/75 px-2.5 py-1 font-mono text-[9px] text-[#C4B5FD] backdrop-blur-md">
                SYS.CORE
              </span>
            </div>

            {/* Bottom Portrait Title */}
            <div className="absolute bottom-5 left-5 right-5">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.25em] text-[#FF9E80]">
                Architect &amp; Systems Builder
              </p>
              <h3 className="mt-1.5 text-3xl font-black tracking-tight text-white sm:text-4xl">
                {profile?.name || "Rahul"}
                <span className="text-[#FF784F]">.</span>
              </h3>
              <p className="mt-1 max-w-[92%] text-xs leading-5 text-white/75">
                {profile?.headline || "Full-Stack Engineer • AI & Robotics Builder"}
              </p>
            </div>

            {/* Periodic Glass Sheen Sweep */}
            <motion.div
              animate={reduceMotion ? {} : { x: ["-140%", "240%"] }}
              transition={{
                duration: 6.5,
                repeat: Infinity,
                repeatDelay: 3,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-y-0 w-[35%] skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/[0.14] to-transparent"
            />
          </div>
        </div>

        {/* 3D Pop-Out Identity Badge */}
        <div
          className="absolute -bottom-5 left-1/2 z-20 w-[82%] -translate-x-1/2 rounded-2xl border border-white/15 bg-[#151524]/95 px-4 py-2.5 text-center shadow-[0_18px_40px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
          style={{ transform: "translateZ(45px) translateX(-50%)" }}
        >
          <div className="flex items-center justify-center gap-2.5">
            <FaFingerprint className="text-xs text-[#A78BFA]" />
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-[#D8CCFF]">
              Builder // {profile?.name || "Rahul"}
            </span>
            <div className="flex items-end gap-[2px]">
              {[0.4, 1, 0.6, 0.9].map((h, i) => (
                <motion.span
                  key={i}
                  animate={reduceMotion ? {} : { scaleY: [0.35, h, 0.35] }}
                  transition={{
                    duration: 1.2,
                    delay: i * 0.14,
                    repeat: Infinity,
                  }}
                  className="h-2.5 w-[2px] origin-bottom rounded-full bg-[#FF784F]"
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================
// ANIMATED LIVE SYSTEM PIPELINE VISUALIZER
// ============================================================

function LiveSystemPipeline({ pipeline, accent, reduceMotion }) {
  return (
    <div className="relative mt-5 rounded-2xl border border-white/[0.08] bg-[#07070E]/90 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8E89A3]">
          Execution Pipeline
        </span>
        <span
          className="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold"
          style={{ color: accent }}
        >
          <span
            className="h-1.5 w-1.5 animate-ping rounded-full"
            style={{ backgroundColor: accent }}
          />
          LIVE FLOW
        </span>
      </div>

      <div className="relative grid grid-cols-3 items-center gap-2 sm:gap-3">
        {/* Animated Energy Conduit Line Behind Nodes */}
        <div className="pointer-events-none absolute left-[16%] right-[16%] top-6 h-[2px] overflow-hidden bg-white/10">
          {!reduceMotion && (
            <motion.div
              animate={{ x: ["-100%", "200%"] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-full w-1/2 rounded-full"
              style={{
                background: `linear-gradient(90deg, transparent, ${accent}, #FFFFFF, transparent)`,
              }}
            />
          )}
        </div>

        {pipeline.map((node, idx) => {
          const NodeIcon = node.icon;
          return (
            <motion.div
              key={node.label}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.35 }}
              className="relative z-10 flex flex-col items-center text-center"
            >
              <motion.div
                animate={
                  reduceMotion
                    ? {}
                    : {
                        boxShadow: [
                          `0 0 0px ${accent}00`,
                          `0 0 18px ${accent}55`,
                          `0 0 0px ${accent}00`,
                        ],
                      }
                }
                transition={{
                  duration: 2.2,
                  delay: idx * 0.45,
                  repeat: Infinity,
                }}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#131322] text-base transition-transform duration-300 hover:scale-110"
                style={{ color: accent }}
              >
                <NodeIcon />
              </motion.div>
              <p className="mt-2.5 text-[11px] font-bold text-white sm:text-xs">
                {node.label}
              </p>
              <p className="mt-0.5 font-mono text-[9px] text-[#8E89A3]">
                {node.sub}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// MAIN ABOUT COMPONENT
// ============================================================

function About() {
  const reduceMotion = useReducedMotion();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState(false);

  const [activeTab, setActiveTab] = useState("domains");
  const [activeDomainId, setActiveDomainId] = useState("software");
  const [activeStage, setActiveStage] = useState(0);
  const [activePillar, setActivePillar] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const response = await API.get("/profile");
        const data =
          response.data?.data || response.data?.profile || response.data;

        if (active) {
          setProfile(data);
          setImageError(false);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Profile information is currently unavailable."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, []);

  const profileImageUrl = getImageUrl(profile?.profileImage);

  const selectedDomain =
    domains.find((item) => item.id === activeDomainId) || domains[0];
  const SelectedDomainIcon = selectedDomain.icon;

  const selectedStage = journeyStages[activeStage];
  const SelectedStageIcon = selectedStage.icon;

  const selectedPillar = philosophyPillars[activePillar];
  const SelectedPillarIcon = selectedPillar.icon;

  return (
    <section
      id="about"
      className="relative isolate overflow-hidden bg-[#0B0B14] px-5 pt-6 pb-24 text-[#F5F2FF] sm:px-10 sm:pt-8 lg:px-16 lg:pt-10 lg:pb-28"
    >
      {/* TIGHT SEAMLESS SEAM CONNECTING DIRECTLY TO HERO */}
      <div className="mx-auto mb-9 max-w-[1380px] sm:mb-11">
        <div className="relative flex items-center justify-center">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="absolute flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0B14] px-3.5 py-1 font-mono text-[9px] uppercase tracking-[0.26em] text-[#8E89A3]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
            <span>01 // The Architect</span>
          </div>
        </div>
      </div>

      {/* AMBIENT BACKGROUND */}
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
              : { x: [0, 45, 0], y: [0, -35, 0], scale: [1, 1.15, 1] }
          }
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-40 top-[6%] h-[500px] w-[500px] rounded-full bg-[#A78BFA]/[0.09] blur-[150px]"
        />

        <motion.div
          animate={reduceMotion ? {} : { x: [0, -30, 0], y: [0, 40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-40 bottom-[5%] h-[450px] w-[450px] rounded-full bg-[#FF784F]/[0.08] blur-[150px]"
        />

        <div className="absolute bottom-0 left-0 h-44 w-full bg-gradient-to-t from-[#11111D] to-transparent" />
      </div>

      <div className="relative mx-auto max-w-[1380px]">
        {/* SECTION HEADER */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 lg:mb-12"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#A78BFA]/30 bg-[#141422]/90 px-4 py-1.5 shadow-[0_8px_25px_rgba(0,0,0,0.4)] backdrop-blur-xl">
            <FaHandSparkles className="text-xs text-[#FF784F]" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D8CCFF]">
              The Builder Mindset
            </span>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:items-end">
            <h2 className="max-w-[850px] text-4xl font-black leading-[1.04] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              Code is just the medium.
              <br />
              <span className="relative inline-block bg-gradient-to-r from-[#C4B5FD] via-white to-[#FF9E80] bg-clip-text text-transparent">
                Impact is the mission.
                <motion.span
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 1,
                    delay: 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute -bottom-1 left-0 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF784F]"
                />
              </span>
            </h2>

            <div className="max-w-lg lg:justify-self-end">
              <div className="mb-3 h-[2px] w-14 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF784F]" />
              <p className="text-sm leading-7 text-[#AAA5BB] sm:text-[0.98rem]">
                Building at the intersection of full-stack software, applied AI,
                and intelligent hardware—turning bold zero-to-one ideas into
                fast, tactile systems.
              </p>
            </div>
          </div>
        </motion.div>

        {/* MAIN BENTO GRID */}
        <div
          className="grid items-start gap-6 lg:grid-cols-[0.92fr_1.08fr]"
          style={{ perspective: 1500 }}
        >
          {/* ================================================== */}
          {/* LEFT COLUMN: 3D PORTRAIT SANCTUARY & BIO */}
          {/* ================================================== */}
          <SpatialCard
            spotlightColor="rgba(167,139,250,0.18)"
            borderGlow="rgba(167,139,250,0.5)"
            className="p-6 shadow-[0_30px_90px_rgba(0,0,0,0.55)] sm:p-8"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#A78BFA]/10 blur-[90px]" />

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">
                <span className="h-2 w-2 rounded-full bg-[#A78BFA] shadow-[0_0_12px_#A78BFA]" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C4B5FD]">
                  Dossier // 01
                </span>
              </div>
              <FaFingerprint className="text-lg text-[#FF784F]" />
            </div>

            {loading ? (
              <div className="mt-7 space-y-4">
                <div className="h-[330px] animate-pulse rounded-2xl bg-white/[0.07]" />
                <div className="h-6 w-2/3 animate-pulse rounded-lg bg-white/[0.07]" />
                <div className="h-4 w-full animate-pulse rounded-lg bg-white/[0.05]" />
              </div>
            ) : (
              <>
                {error && (
                  <p className="mt-4 rounded-xl border border-[#FF784F]/25 bg-[#FF784F]/[0.08] p-3 text-xs text-[#FFB49B]">
                    {error}
                  </p>
                )}

                <div className="relative mt-7 px-2 py-4">
                  <OrbitalPortrait
                    imageUrl={profileImageUrl}
                    imageError={imageError}
                    setImageError={setImageError}
                    profile={profile}
                  />
                </div>

                {/* Bio Card */}
                <div className="relative mt-12 overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-br from-[#141424]/90 via-[#0E0E1A]/90 to-[#0B0B14]/95 p-5 shadow-[0_14px_35px_rgba(0,0,0,0.35)] sm:p-6">
                  {/* Subtle Ambient Corner Glow */}
                  <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#A78BFA]/10 blur-2xl" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="h-2 w-2 rounded-full bg-[#FF784F] shadow-[0_0_10px_#FF784F]" />
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#FF9E80]">
                        The Story So Far
                      </p>
                    </div>
                    <span className="font-mono text-[10px] tracking-widest text-white/25">
                      BIO.01
                    </span>
                  </div>

                  {/* Left Accent Rail + Larger Editorial Typography */}
                  <div className="mt-4 border-l-2 border-[#A78BFA]/60 pl-4 sm:pl-5">
                    <p className="font-sans text-[15.5px] font-normal leading-[1.85] tracking-[-0.01em] text-[#e89b53] sm:text-[17px]">
                      {profile?.bio || DEFAULT_BIO}
                    </p>
                  </div>
                </div>

                {/* Core Mindset Chips */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    "First-Principles Builder",
                    "Full-Stack + AI",
                    "Code Meets Hardware",
                  ].map((trait) => (
                    <motion.span
                      key={trait}
                      whileHover={reduceMotion ? {} : { y: -2, scale: 1.03 }}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2 font-mono text-[10px] text-[#D8D3E8] transition-colors duration-300 hover:border-[#A78BFA]/45 hover:bg-[#A78BFA]/10"
                    >
                      <FaCircleCheck className="text-[#A78BFA]" />
                      {trait}
                    </motion.span>
                  ))}
                </div>

                {profile?.resumeUrl && (
                  <motion.a
                    whileHover={reduceMotion ? {} : { y: -3, scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative mt-6 inline-flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#A78BFA]/40 bg-gradient-to-r from-[#A78BFA]/20 via-[#F472B6]/10 to-[#FF784F]/15 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_12px_30px_rgba(167,139,250,0.15)] transition-all hover:border-[#FF784F]/70 sm:w-auto"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    <span className="relative">View Full Resume</span>
                    <FaArrowUpRightFromSquare className="relative text-[#FF784F] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </motion.a>
                )}
              </>
            )}
          </SpatialCard>

          {/* ================================================== */}
          {/* RIGHT COLUMN: INTERACTIVE STUDIO + PHILOSOPHY */}
          {/* ================================================== */}
          <div className="flex min-w-0 flex-col gap-6">
            {/* 1. DOMAINS & JOURNEY INTERACTIVE STUDIO */}
            <SpatialCard
              tilt={false}
              spotlightColor="rgba(167,139,250,0.14)"
              borderGlow="rgba(167,139,250,0.45)"
              className="p-6 shadow-[0_30px_90px_rgba(0,0,0,0.5)] sm:p-8"
            >
              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <FaAtom className="text-xs text-[#FF784F]" />
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#AAA5BB]">
                        Capability Matrix
                      </p>
                    </div>

                    <h3 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
                      {activeTab === "domains"
                        ? "Where I engineer value"
                        : "How the craft evolved"}
                    </h3>
                  </div>

                  {/* Gliding Spring Tab Switcher */}
                  <div className="flex rounded-xl border border-white/10 bg-[#0B0B14] p-1">
                    {[
                      { id: "domains", label: "Core Domains", icon: FaLayerGroup },
                      { id: "journey", label: "Evolution", icon: FaCompass },
                    ].map((tab) => {
                      const TabIcon = tab.icon;
                      const active = activeTab === tab.id;

                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          aria-pressed={active}
                          className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 font-mono text-[10px] font-semibold transition-colors sm:px-4 ${
                            active
                              ? "text-white"
                              : "text-[#AAA5BB] hover:text-white"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="aboutStudioTab"
                              className="absolute inset-0 rounded-lg border border-[#A78BFA]/45 bg-gradient-to-r from-[#A78BFA]/20 to-[#FF784F]/15 shadow-[0_0_20px_rgba(167,139,250,0.25)]"
                              transition={{
                                type: "spring",
                                stiffness: 360,
                                damping: 28,
                              }}
                            />
                          )}

                          <TabIcon className="relative z-10 text-[#FF9E80]" />
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-7">
                  <AnimatePresence mode="wait">
                    {activeTab === "domains" ? (
                      <motion.div
                        key="domains-panel"
                        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? {} : { opacity: 0, y: -10 }}
                        transition={{ duration: 0.32 }}
                      >
                        {/* 3 Domain Selector Cards */}
                        <div className="grid gap-3 sm:grid-cols-3">
                          {domains.map((item) => {
                            const Icon = item.icon;
                            const selected = activeDomainId === item.id;

                            return (
                              <motion.button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveDomainId(item.id)}
                                whileHover={reduceMotion ? {} : { y: -4 }}
                                whileTap={{ scale: 0.97 }}
                                aria-pressed={selected}
                                className={`relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
                                  selected
                                    ? "border-white/30 bg-gradient-to-br from-white/[0.08] to-white/[0.02] shadow-[0_14px_35px_rgba(0,0,0,0.4)]"
                                    : "border-white/[0.07] bg-white/[0.02] hover:border-white/20"
                                }`}
                              >
                                {selected && (
                                  <motion.div
                                    layoutId="activeDomainBar"
                                    className="absolute inset-x-0 top-0 h-[2.5px]"
                                    style={{
                                      background: `linear-gradient(90deg, ${item.accent}, #FF784F)`,
                                    }}
                                  />
                                )}

                                <div className="flex items-center justify-between">
                                  <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 ${item.badgeBg} ${item.badgeText}`}
                                  >
                                    <Icon size={17} />
                                  </div>
                                  <span className="font-mono text-[10px] text-white/35">
                                    {item.number}
                                  </span>
                                </div>

                                <h4 className="mt-4 min-h-[40px] text-sm font-bold leading-5 text-white">
                                  {item.title}
                                </h4>

                                <div className="mt-3 flex items-center justify-between">
                                  <span className="text-[10px] text-[#AAA5BB]">
                                    {item.subtitle}
                                  </span>

                                  <FaArrowRight
                                    className={`text-[10px] transition-transform duration-300 ${
                                      selected
                                        ? "translate-x-0 text-[#FF784F]"
                                        : "-translate-x-1 text-white/30"
                                    }`}
                                  />
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>

                        {/* Selected Domain Detail + Live System Flow */}
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={selectedDomain.id}
                            initial={
                              reduceMotion
                                ? false
                                : { opacity: 0, y: 12, filter: "blur(4px)" }
                            }
                            animate={{
                              opacity: 1,
                              y: 0,
                              filter: "blur(0px)",
                            }}
                            exit={
                              reduceMotion
                                ? {}
                                : { opacity: 0, y: -8, filter: "blur(4px)" }
                            }
                            transition={{ duration: 0.32 }}
                            className="relative mt-5 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0B14]/85 p-5 sm:p-6"
                          >
                            <div
                              className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full blur-[75px]"
                              style={{
                                backgroundColor: `${selectedDomain.accent}25`,
                              }}
                            />

                            <div className="relative z-10">
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                  <div
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15"
                                    style={{
                                      backgroundColor: `${selectedDomain.accent}1A`,
                                      color: selectedDomain.accent,
                                    }}
                                  >
                                    <SelectedDomainIcon size={18} />
                                  </div>

                                  <div>
                                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#AAA5BB]">
                                      Focus Track // {selectedDomain.number}
                                    </p>
                                    <h4 className="mt-0.5 text-base font-bold text-white sm:text-lg">
                                      {selectedDomain.title}
                                    </h4>
                                  </div>
                                </div>

                                <span className="hidden rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] text-[#C4B5FD] sm:inline-block">
                                  {selectedDomain.subtitle}
                                </span>
                              </div>

                              <p className="mt-4 text-xs leading-7 text-[#C2BDD4] sm:text-sm">
                                {selectedDomain.summary}
                              </p>

                              {/* Animated Live Architecture Pipeline */}
                              <LiveSystemPipeline
                                pipeline={selectedDomain.pipeline}
                                accent={selectedDomain.accent}
                                reduceMotion={reduceMotion}
                              />

                              <div className="mt-4 flex flex-wrap gap-2">
                                {selectedDomain.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[10px] text-[#D8D3E8]"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="journey-panel"
                        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? {} : { opacity: 0, y: -10 }}
                        transition={{ duration: 0.32 }}
                      >
                        {/* Timeline Progress Rail */}
                        <div className="relative mb-7 px-4">
                          <div className="absolute left-[16.66%] right-[16.66%] top-5 h-[2px] bg-white/10" />

                          <motion.div
                            className="absolute left-[16.66%] top-5 h-[2px] bg-gradient-to-r from-[#A78BFA] via-[#FF784F] to-[#38BDF8]"
                            animate={{ width: `${activeStage * 33.33}%` }}
                            transition={{
                              type: "spring",
                              stiffness: 220,
                              damping: 25,
                            }}
                          />

                          <div className="relative grid grid-cols-3">
                            {journeyStages.map((stage, index) => {
                              const active = activeStage === index;
                              const completed = index < activeStage;

                              return (
                                <button
                                  key={stage.step}
                                  type="button"
                                  onClick={() => setActiveStage(index)}
                                  aria-pressed={active}
                                  className="group flex flex-col items-center gap-2.5"
                                >
                                  <motion.span
                                    animate={{ scale: active ? 1.15 : 1 }}
                                    className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border font-mono text-xs font-bold transition-colors ${
                                      active
                                        ? "border-[#A78BFA] bg-[#A78BFA]/25 text-white shadow-[0_0_25px_rgba(167,139,250,0.4)]"
                                        : completed
                                          ? "border-[#FF784F]/60 bg-[#FF784F]/20 text-[#FF9E80]"
                                          : "border-white/15 bg-[#151522] text-white/45"
                                    }`}
                                  >
                                    {completed ? (
                                      <FaCircleCheck />
                                    ) : (
                                      stage.step
                                    )}
                                  </motion.span>

                                  <span
                                    className={`font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                                      active
                                        ? "text-[#FF9E80]"
                                        : "text-[#AAA5BB] group-hover:text-white"
                                    }`}
                                  >
                                    {stage.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Timeline Stage Card */}
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={selectedStage.step}
                            initial={
                              reduceMotion ? false : { opacity: 0, x: 16 }
                            }
                            animate={{ opacity: 1, x: 0 }}
                            exit={
                              reduceMotion ? {} : { opacity: 0, x: -16 }
                            }
                            transition={{ duration: 0.32 }}
                            className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B14]/80 p-5 sm:p-6"
                          >
                            <div
                              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-[65px]"
                              style={{
                                backgroundColor: `${selectedStage.accent}22`,
                              }}
                            />

                            <div className="relative z-10">
                              <div className="flex items-center justify-between">
                                <span className="rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3 py-1 font-mono text-[10px] font-semibold text-[#C4B5FD]">
                                  {selectedStage.highlight}
                                </span>

                                <span className="font-mono text-xs text-white/35">
                                  PHASE {selectedStage.step} / 03
                                </span>
                              </div>

                              <div className="mt-5 flex items-start gap-4">
                                <div
                                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10"
                                  style={{
                                    backgroundColor: `${selectedStage.accent}1A`,
                                    color: selectedStage.accent,
                                  }}
                                >
                                  <SelectedStageIcon size={20} />
                                </div>

                                <div>
                                  <h4 className="text-xl font-bold leading-tight text-white sm:text-2xl">
                                    {selectedStage.title}
                                  </h4>

                                  <p className="mt-2.5 text-xs leading-7 text-[#C2BDD4] sm:text-sm">
                                    {selectedStage.summary}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                                <button
                                  type="button"
                                  disabled={activeStage === 0}
                                  onClick={() =>
                                    setActiveStage((v) => Math.max(0, v - 1))
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2 font-mono text-[10px] text-[#AAA5BB] transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  <FaChevronLeft />
                                  Previous
                                </button>

                                <button
                                  type="button"
                                  disabled={activeStage === 2}
                                  onClick={() =>
                                    setActiveStage((v) => Math.min(2, v + 1))
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#A78BFA]/35 bg-[#A78BFA]/15 px-3.5 py-2 font-mono text-[10px] font-semibold text-[#D8CCFF] transition hover:bg-[#A78BFA]/25 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  Next Phase
                                  <FaChevronRight />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </SpatialCard>

            {/* 2. PERSONAL PHILOSOPHY CONSOLE */}
            <SpatialCard
              spotlightColor="rgba(255,120,79,0.16)"
              borderGlow="rgba(255,120,79,0.45)"
              className="bg-gradient-to-br from-[#1E182B] via-[#131321] to-[#10101B] p-6 sm:p-8"
              delay={0.1}
            >
              <motion.div
                animate={
                  reduceMotion
                    ? {}
                    : { scale: [1, 1.22, 1], opacity: [0.08, 0.18, 0.08] }
                }
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FF784F] blur-[95px]"
              />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FaBolt className="text-[#FF784F]" />
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FF9E80]">
                      Operating System
                    </p>
                  </div>

                  <span className="rounded-full border border-white/10 bg-black/30 px-3 py-1 font-mono text-[9px] tracking-widest text-white/50">
                    AXIOM {selectedPillar.code} / 03
                  </span>
                </div>

                <h3 className="mt-4 max-w-xl text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl">
                  Theory is only the starting line.
                  <span className="text-[#FF9E80]">
                    {" "}
                    Real mastery begins when you ship.
                  </span>
                </h3>

                {/* 3 Interactive Pillar Buttons */}
                <div className="mt-6 grid grid-cols-3 gap-2.5">
                  {philosophyPillars.map((pillar, index) => {
                    const Icon = pillar.icon;
                    const active = activePillar === index;

                    return (
                      <motion.button
                        key={pillar.label}
                        type="button"
                        onClick={() => setActivePillar(index)}
                        whileHover={reduceMotion ? {} : { y: -3 }}
                        whileTap={{ scale: 0.96 }}
                        aria-pressed={active}
                        className={`relative flex flex-col items-center gap-2.5 overflow-hidden rounded-2xl border p-3.5 transition-all duration-300 ${
                          active
                            ? "border-[#FF784F]/50 bg-[#FF784F]/12 shadow-[0_10px_25px_rgba(255,120,79,0.15)]"
                            : "border-white/[0.07] bg-black/20 hover:border-white/20"
                        }`}
                      >
                        {active && (
                          <motion.div
                            layoutId="philosophyPillGlow"
                            transition={{
                              type: "spring",
                              stiffness: 350,
                              damping: 28,
                            }}
                            className="absolute inset-0 rounded-2xl border border-[#FF784F]/40"
                          />
                        )}

                        <span
                          className="relative flex h-10 w-10 items-center justify-center rounded-xl"
                          style={{
                            color: pillar.accent,
                            backgroundColor: `${pillar.accent}1A`,
                          }}
                        >
                          <Icon size={17} />
                        </span>

                        <span className="relative font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                          {pillar.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Selected Principle Readout */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePillar}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? {} : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}
                    className="mt-4 flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-black/25 p-4"
                  >
                    <div
                      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `${selectedPillar.accent}1A`,
                        color: selectedPillar.accent,
                      }}
                    >
                      <SelectedPillarIcon size={14} />
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {selectedPillar.title}
                      </h4>

                      <p className="mt-1 text-xs leading-6 text-[#C8C2DA]">
                        {selectedPillar.detail}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </SpatialCard>
          </div>
        </div>

        {/* BOTTOM SIGNATURE STRIP */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-[#C4B5FD]">
              <FaRocket />
            </span>

            <div>
              <p className="text-xs font-semibold text-white">
                Driven by curiosity. Defined by execution.
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-[#777286]">
                Decode · Prototype · Ship
              </p>
            </div>
          </div>

          <a
            href="#projects"
            className="group inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-[#C4B5FD] transition-all hover:border-[#FF784F]/40 hover:text-[#FF9E80]"
          >
            <span>Explore Selected Projects</span>
            <FaArrowUpRightFromSquare className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default About;