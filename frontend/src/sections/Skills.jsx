import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";
import {
  FaCode,
  FaLaptopCode,
  FaServer,
  FaBrain,
  FaToolbox,
  FaDatabase,
  FaLayerGroup,
  FaMagnifyingGlass,
  FaArrowUpRightFromSquare,
  FaArrowRight,
  FaXmark,
  FaMicrochip,
  FaNetworkWired,
  FaBolt,
  FaFingerprint,
  FaTerminal,
  FaCircleNodes,
  FaChevronLeft,
  FaChevronRight,
  FaSatelliteDish,
  FaAtom,
  FaWaveSquare,
  FaCrosshairs,
} from "react-icons/fa6";
import API from "../services/api";

// ======================================================
// CONFIGURATION
// ======================================================

const categoryConfig = {
  programming: {
    icon: FaCode,
    color: "#B69CFF",
    label: "Programming",
    subtitle: "Logic & computational thinking",
  },
  frontend: {
    icon: FaLaptopCode,
    color: "#FF8B70",
    label: "Frontend",
    subtitle: "Interfaces & digital experiences",
  },
  backend: {
    icon: FaServer,
    color: "#8FA7FF",
    label: "Backend",
    subtitle: "Architecture & application logic",
  },
  database: {
    icon: FaDatabase,
    color: "#54DCCB",
    label: "Database",
    subtitle: "Data & storage systems",
  },
  ai: {
    icon: FaBrain,
    color: "#F5B66F",
    label: "AI & Intelligence",
    subtitle: "Intelligent systems",
  },
  tools: {
    icon: FaToolbox,
    color: "#C5A7FF",
    label: "Tools",
    subtitle: "Developer ecosystem",
  },
  other: {
    icon: FaLayerGroup,
    color: "#A78BFA",
    label: "Other",
    subtitle: "Additional capabilities",
  },
};

const getCategory = (value = "Other") => {
  const key = value.toLowerCase().replace(/[\s_-]+/g, "");

  if (key.includes("program")) return "programming";
  if (key.includes("front")) return "frontend";
  if (key.includes("back")) return "backend";
  if (key.includes("database")) return "database";
  if (key.includes("ai") || key.includes("machine")) return "ai";
  if (key.includes("tool") || key.includes("devops")) return "tools";

  return "other";
};

const getLevel = (skill) => {
  const value = Number(skill.proficiency ?? skill.level);

  return Number.isFinite(value) && value >= 0
    ? Math.min(100, value)
    : null;
};

// ======================================================
// INTERACTIVE NEURAL PARTICLE & SHOCKWAVE SIMULATION
// ======================================================

function ParticleUniverse({ reduceMotion, pointerRef, pulseTrigger }) {
  const canvasRef = useRef(null);
  const shockwavesRef = useRef([]);

  useEffect(() => {
    if (pulseTrigger > 0 && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      shockwavesRef.current.push({
        x: rect.width / 2,
        y: rect.height / 2,
        radius: 10,
        alpha: 0.85,
      });
    }
  }, [pulseTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationFrame;
    let particles = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      width = rect.width;
      height = rect.height;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(75, Math.max(28, Math.floor(width / 13)));

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        radius: Math.random() * 1.8 + 0.6,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const draw = (time = 0) => {
      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef?.current || { x: -1000, y: -1000 };

      // Render & update shockwaves
      shockwavesRef.current = shockwavesRef.current.filter((wave) => {
        wave.radius += 6.5;
        wave.alpha *= 0.965;

        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(196, 181, 253, ${wave.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Push particles outward along shockwave front
        particles.forEach((p) => {
          const dx = p.x - wave.x;
          const dy = p.y - wave.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (Math.abs(dist - wave.radius) < 22 && dist > 0) {
            p.x += (dx / dist) * 2.2;
            p.y += (dy / dist) * 2.2;
          }
        });

        return wave.alpha > 0.03;
      });

      particles.forEach((particle, index) => {
        if (!reduceMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;

          if (particle.x < 0 || particle.x > width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > height) particle.vy *= -1;

          // Pointer magnetic repulsion + synapsis tether
          const dx = ptr.x - particle.x;
          const dy = ptr.y - particle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150 && distance > 0) {
            const force = (150 - distance) / 150;
            particle.x -= (dx / distance) * force * 0.85;
            particle.y -= (dy / distance) * force * 0.85;

            // Draw live neural tether to cursor
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(ptr.x, ptr.y);
            ctx.strokeStyle = `rgba(255, 139, 112, ${force * 0.35})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        const pulse = reduceMotion
          ? 1
          : 0.65 + Math.sin(time * 0.002 + particle.phase) * 0.35;

        ctx.beginPath();
        ctx.arc(
          particle.x,
          particle.y,
          particle.radius * pulse,
          0,
          Math.PI * 2
        );
        ctx.fillStyle =
          index % 4 === 0
            ? "rgba(255,158,128,0.82)"
            : "rgba(196,181,253,0.82)";
        ctx.fill();

        for (let j = index + 1; j < particles.length; j++) {
          const other = particles[j];
          const dx = particle.x - other.x;
          const dy = particle.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 115) {
            const opacity = (1 - distance / 115) * 0.22;

            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(167,139,250,${opacity})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      });

      if (!reduceMotion) {
        animationFrame = requestAnimationFrame(draw);
      }
    };

    resize();
    draw();

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, [reduceMotion, pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
      aria-hidden="true"
    />
  );
}

// ======================================================
// AMBIENT BACKGROUND
// ======================================================

function AmbientBackground({ reduceMotion }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,91,214,0.16),transparent_55%)]" />

      <div className="absolute -left-48 top-[18%] h-[480px] w-[480px] rounded-full bg-violet-600/[0.11] blur-[150px]" />
      <div className="absolute -right-48 top-[45%] h-[500px] w-[500px] rounded-full bg-orange-500/[0.08] blur-[150px]" />

      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "linear-gradient(to bottom,black,transparent 90%)",
        }}
      />

      <motion.div
        animate={reduceMotion ? {} : { rotate: 360 }}
        transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
        className="absolute -right-52 top-10 h-[650px] w-[650px] rounded-full border border-violet-300/[0.07]"
      >
        <div className="absolute left-1/2 top-0 h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_20px_#A78BFA]" />
      </motion.div>

      <motion.div
        animate={reduceMotion ? {} : { rotate: -360 }}
        transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
        className="absolute -left-52 bottom-0 h-[480px] w-[480px] rounded-full border border-orange-300/[0.07]"
      >
        <div className="absolute right-10 top-10 h-2 w-2 rounded-full bg-orange-300 shadow-[0_0_20px_#FF784F]" />
      </motion.div>
    </div>
  );
}

// ======================================================
// SECTION HEADING
// ======================================================

function SectionHeading({ reduceMotion }) {
  return (
    <div className="mb-10 grid gap-8 lg:grid-cols-[1.1fr_0.7fr] lg:items-end">
      <div>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-5 inline-flex items-center gap-3 rounded-full border border-violet-400/25 bg-violet-400/[0.08] px-4 py-2 shadow-[0_0_25px_rgba(167,139,250,0.14)]"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-400" />
          </span>
          <FaFingerprint className="text-violet-300" size={13} />
          <span className="font-mono text-[10px] tracking-[0.25em] text-violet-200">
            NEURAL COMMAND CENTER / 04
          </span>
        </motion.div>

        <h2 className="text-5xl font-semibold leading-[0.98] tracking-[-0.06em] text-[#F5F2FF] sm:text-6xl lg:text-7xl">
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={reduceMotion ? false : { y: "100%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              Engineering
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={reduceMotion ? false : { y: "100%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.8,
                delay: 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="block bg-gradient-to-r from-[#C4B5FD] via-white to-[#FF9E80] bg-clip-text text-transparent"
            >
              my universe.
            </motion.span>
          </span>
        </h2>
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: 25 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="max-w-md rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 backdrop-blur-md lg:justify-self-end"
      >
        <div className="border-l-2 border-violet-400/60 pl-4">
          <p className="text-sm leading-7 text-[#AAA5BB] sm:text-base">
            A dynamic network of technologies, tools and engineering concepts
            that help me transform ideas into real-world systems.
          </p>
          <div className="mt-4 flex items-center gap-2 font-mono text-[9px] tracking-[0.2em] text-violet-300/80">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            CONTINUOUS LEARNING PROTOCOL ACTIVE
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ======================================================
// STAT CARDS
// ======================================================

function StatCard({ icon: Icon, label, value, color, delay, reduceMotion }) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={reduceMotion ? {} : { y: -5, scale: 1.02 }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12121E]/85 p-5 backdrop-blur-xl transition-colors hover:border-white/20"
    >
      <div
        className="absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-[0.12] blur-3xl transition-opacity duration-500 group-hover:opacity-35"
        style={{ background: color }}
      />

      <div className="relative flex items-center justify-between">
        <span className="font-mono text-[9px] tracking-[0.17em] text-white/45">
          {label}
        </span>
        <Icon style={{ color }} size={15} />
      </div>

      <div className="relative mt-4 flex items-end justify-between">
        <span className="text-3xl font-semibold tracking-tight text-white">
          {value}
        </span>
        <span className="mb-1 h-1 w-12 overflow-hidden rounded-full bg-white/10">
          <motion.span
            initial={{ width: 0 }}
            whileInView={{ width: "100%" }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: delay + 0.2 }}
            className="block h-full rounded-full"
            style={{ background: color }}
          />
        </span>
      </div>
    </motion.div>
  );
}

// ======================================================
// CATEGORY TABS
// ======================================================

function CategoryTabs({
  items,
  active,
  onChange,
  counts,
  reduceMotion,
}) {
  return (
    <div className="mb-6">
      <div className="mb-3.5 flex items-center justify-between">
        <span className="font-mono text-[10px] tracking-[0.2em] text-white/40">
          SELECT KNOWLEDGE DOMAIN
        </span>
        <FaCrosshairs className="text-white/35" size={12} />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2.5">
        {items.map((item) => {
          const config =
            item === "ALL"
              ? { color: "#C4B5FD", icon: FaCircleNodes }
              : categoryConfig[getCategory(item)];

          const Icon = config.icon;
          const selected = active === item;

          return (
            <motion.button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              whileTap={{ scale: 0.96 }}
              whileHover={reduceMotion ? {} : { y: -2 }}
              className={`relative flex shrink-0 items-center gap-2.5 overflow-hidden rounded-xl border px-4 py-2.5 transition-all duration-300 ${
                selected
                  ? "border-violet-300/40 bg-violet-400/[0.14] text-white shadow-[0_8px_30px_rgba(167,139,250,0.14)]"
                  : "border-white/[0.07] bg-white/[0.025] text-white/50 hover:border-white/20 hover:text-white/85"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="neuralTabActive"
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-violet-300 to-orange-300"
                />
              )}

              <Icon style={{ color: config.color }} size={14} />
              <span className="whitespace-nowrap text-xs font-medium">
                {item === "ALL" ? "All skills" : item}
              </span>
              <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9px] text-white/40">
                {counts[item] || 0}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ======================================================
// HOLOGRAPHIC SKILL NODE WITH 2-AXIS CAD LASER
// ======================================================

function SkillNode({
  skill,
  index,
  selected,
  onSelect,
  reduceMotion,
}) {
  const config = categoryConfig[getCategory(skill.category)];
  const Icon = config.icon;
  const level = getLevel(skill);

  const mouseX = useMotionValue(-150);
  const mouseY = useMotionValue(-150);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothMouseX = useSpring(mouseX, { stiffness: 280, damping: 26 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 280, damping: 26 });

  const smoothX = useSpring(pointerX, { stiffness: 180, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 180, damping: 20 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);

  const spotlightBg = useMotionTemplate`radial-gradient(260px circle at ${smoothMouseX}px ${smoothMouseY}px, ${config.color}28, transparent 75%)`;

  const handlePointerMove = (event) => {
    if (reduceMotion) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);
    pointerX.set(x / rect.width - 0.5);
    pointerY.set(y / rect.height - 0.5);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <motion.button
      layout
      type="button"
      onClick={onSelect}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.88, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.88, y: 10 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.035, 0.3),
        layout: { duration: 0.3 },
      }}
      whileHover={reduceMotion ? {} : { y: -4 }}
      whileTap={{ scale: 0.97 }}
      style={
        reduceMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: "preserve-3d",
            }
      }
      aria-pressed={selected}
      className={`group relative min-h-[175px] overflow-hidden rounded-[23px] border p-5 text-left transition-colors duration-300 ${
        selected
          ? "border-violet-300/60 bg-gradient-to-br from-[#231D38] via-[#19162B] to-[#131220] shadow-[0_18px_55px_rgba(167,139,250,0.2)]"
          : "border-white/[0.08] bg-[#12121E]/90 hover:border-white/25 hover:bg-[#191828]"
      }`}
    >
      {/* 2-Axis CAD Laser Crosshair + Cursor Spotlight */}
      {!reduceMotion && (
        <div className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <motion.div
            style={{ background: spotlightBg }}
            className="absolute inset-0"
          />
          <motion.div
            style={{ top: smoothMouseY }}
            className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
          <motion.div
            style={{ left: smoothMouseX }}
            className="absolute inset-y-0 w-[1px] bg-gradient-to-b from-transparent via-white/15 to-transparent"
          />
        </div>
      )}

      {/* Holographic light */}
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full opacity-[0.14] blur-[45px] transition-opacity duration-500 group-hover:opacity-40"
        style={{ background: config.color }}
      />

      {/* Animated scan line */}
      {!reduceMotion && (
        <motion.div
          animate={{ y: ["-150%", "350%"] }}
          transition={{
            duration: 4.5 + (index % 4),
            repeat: Infinity,
            ease: "linear",
            delay: index * 0.2,
          }}
          className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-white/[0.05] to-transparent"
        />
      )}

      <div className="relative z-10 flex items-start justify-between">
        <motion.div
          animate={
            selected && !reduceMotion
              ? { rotate: [0, -8, 8, 0], scale: [1, 1.1, 1] }
              : {}
          }
          transition={{ duration: 0.6 }}
          className="flex h-12 w-12 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105"
          style={{
            color: config.color,
            background: `${config.color}18`,
            borderColor: `${config.color}50`,
            boxShadow: selected ? `0 0 30px ${config.color}30` : "none",
          }}
        >
          <Icon size={19} />
        </motion.div>

        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          <span className="font-mono text-[9px] tracking-widest text-white/30">
            NODE {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-7">
        <h3 className="text-base font-semibold tracking-tight text-[#F5F2FF] transition-colors group-hover:text-white">
          {skill.name}
        </h3>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="truncate font-mono text-[9px] uppercase tracking-[0.12em] text-white/40">
            {skill.category || "Technology"}
          </span>

          {level !== null && (
            <span
              className="shrink-0 rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] font-semibold"
              style={{ color: config.color }}
            >
              {level}%
            </span>
          )}
        </div>
      </div>

      {level !== null && (
        <div className="absolute bottom-0 left-0 h-[2.5px] w-full bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${level}%` }}
            transition={{ duration: 1, delay: index * 0.04 }}
            className="h-full"
            style={{
              background: `linear-gradient(90deg, ${config.color}, #C4B5FD)`,
              boxShadow: `0 0 12px ${config.color}`,
            }}
          />
        </div>
      )}

      <motion.div
        animate={{
          opacity: selected ? 1 : 0.3,
          x: selected ? 0 : -4,
        }}
        className="absolute bottom-5 right-5 text-white/70 transition-transform group-hover:translate-x-0.5"
      >
        <FaArrowRight size={11} />
      </motion.div>

      {selected && (
        <motion.div
          layoutId="selectedHologram"
          className="pointer-events-none absolute inset-0 rounded-[23px] border border-violet-300/40"
        />
      )}
    </motion.button>
  );
}

// ======================================================
// HOLOGRAPHIC RADAR WITH SVG PROFICIENCY RING
// ======================================================

function Radar({ reduceMotion, color, level }) {
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const offset =
    level !== null
      ? circumference - (level / 100) * circumference
      : circumference * 0.25;

  return (
    <div className="relative flex h-48 w-48 items-center justify-center">
      {/* Outer SVG Proficiency Ring */}
      <svg
        className="pointer-events-none absolute inset-0 -rotate-90"
        width="192"
        height="192"
        viewBox="0 0 192 192"
      >
        <circle
          cx="96"
          cy="96"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="2.5"
        />
        <motion.circle
          cx="96"
          cy="96"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      <motion.div
        animate={reduceMotion ? {} : { rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        className="absolute inset-3 rounded-full border border-dashed"
        style={{ borderColor: `${color}45` }}
      />

      <motion.div
        animate={reduceMotion ? {} : { rotate: -360 }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        className="absolute inset-7 rounded-full border"
        style={{ borderColor: `${color}35` }}
      />

      <motion.div
        animate={reduceMotion ? {} : { rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        className="absolute inset-3 overflow-hidden rounded-full"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${color}35 35deg, transparent 85deg)`,
        }}
      />

      <motion.div
        animate={reduceMotion ? {} : { scale: [1, 1.1, 1] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border"
        style={{
          color,
          background: `${color}18`,
          borderColor: `${color}60`,
          boxShadow: `0 0 35px ${color}30`,
        }}
      >
        <FaAtom size={28} />
      </motion.div>

      {[0, 90, 180, 270].map((angle) => (
        <motion.span
          key={angle}
          animate={reduceMotion ? {} : { rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          style={{ rotate: `${angle}deg` }}
          className="absolute inset-3"
        >
          <span
            className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full"
            style={{
              background: color,
              boxShadow: `0 0 12px ${color}`,
            }}
          />
        </motion.span>
      ))}
    </div>
  );
}

// ======================================================
// SKILL INSPECTOR WITH CYCLING & NEURAL WAVEFORM
// ======================================================

function SkillInspector({
  skill,
  onClose,
  onCycle,
  hasMultiple,
  reduceMotion,
}) {
  if (!skill) return null;

  const config = categoryConfig[getCategory(skill.category)];
  const Icon = config.icon;
  const level = getLevel(skill);

  return (
    <motion.aside
      key={skill._id || skill.name}
      initial={reduceMotion ? false : { opacity: 0, x: 25, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 15, scale: 0.97 }}
      transition={{ duration: 0.35 }}
      className="relative overflow-hidden rounded-[28px] border border-white/15 bg-gradient-to-b from-[#171526] to-[#12111D] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)] sm:p-7"
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-[100px]"
        style={{ background: `${config.color}28` }}
      />

      <div className="relative z-10">
        {/* Header with Prev/Next Cycling */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] tracking-[0.2em] text-white/40">
            NEURAL NODE ANALYSIS
          </span>

          <div className="flex items-center gap-1.5">
            {hasMultiple && (
              <div className="flex items-center rounded-full border border-white/10 bg-white/[0.03] p-0.5">
                <button
                  type="button"
                  onClick={() => onCycle(-1)}
                  aria-label="Previous node"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white"
                >
                  <FaChevronLeft size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => onCycle(1)}
                  aria-label="Next node"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white"
                >
                  <FaChevronRight size={10} />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/50 transition hover:border-white/30 hover:text-white"
            >
              <FaXmark size={12} />
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center text-center">
          <Radar
            reduceMotion={reduceMotion}
            color={config.color}
            level={level}
          />

          <span
            className="mt-5 font-mono text-[9px] uppercase tracking-[0.2em]"
            style={{ color: config.color }}
          >
            {config.label}
          </span>

          <h3 className="mt-1.5 break-words text-2xl font-semibold text-white">
            {skill.name}
          </h3>

          <div className="mt-3 flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-mono text-[9px] tracking-widest text-emerald-300/90">
              NODE CONNECTED
            </span>
          </div>
        </div>

        <div className="my-6 h-px bg-gradient-to-r from-white/15 via-white/[0.04] to-transparent" />

        <span className="font-mono text-[9px] tracking-[0.18em] text-white/40">
          TECHNOLOGY OVERVIEW
        </span>

        <p className="mt-2.5 text-sm leading-7 text-[#AAA5BB]">
          {skill.description ||
            "A technology in my growing engineering toolkit, explored through learning and practical implementation."}
        </p>

        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] tracking-[0.16em] text-white/45">
              RECORDED PROFICIENCY
            </span>
            <FaBolt style={{ color: config.color }} size={13} />
          </div>

          {level !== null ? (
            <>
              <div className="mt-2.5 flex items-end justify-between">
                <span className="text-3xl font-semibold text-white">
                  {level}%
                </span>
                <span
                  className="mb-1 font-mono text-[9px]"
                  style={{ color: config.color }}
                >
                  SYNCED TELEMETRY
                </span>
              </div>

              <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${level}%` }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${config.color}, #C4B5FD)`,
                    boxShadow: `0 0 15px ${config.color}70`,
                  }}
                />
              </div>
            </>
          ) : (
            <p className="mt-2.5 text-sm text-white/50">
              No proficiency value has been recorded.
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
          <div className="flex items-center gap-3">
            <Icon style={{ color: config.color }} size={17} />
            <div>
              <p className="text-xs font-semibold text-white/80">
                {config.subtitle}
              </p>
              <p className="mt-0.5 text-[10px] text-white/40">
                {hasMultiple ? "Use ← / → keys to cycle" : "Connected to toolkit"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}

// ======================================================
// EMPTY STATE
// ======================================================

function EmptyState({ onReset }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex min-h-[330px] flex-col items-center justify-center rounded-[28px] border border-dashed border-white/10 bg-white/[0.02] px-6 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-300/[0.08] text-violet-300">
        <FaMagnifyingGlass size={23} />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-white">
        No matching nodes
      </h3>
      <p className="mt-2 max-w-xs text-sm leading-6 text-white/40">
        No skills match your current search. Try another keyword or reset the
        filters.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 rounded-xl border border-violet-400/25 bg-violet-400/10 px-5 py-3 text-xs font-semibold text-violet-200 transition hover:bg-violet-400/20"
      >
        Reset filters
      </button>
    </motion.div>
  );
}

// ======================================================
// MAIN SKILLS SECTION
// ======================================================

export default function Skills() {
  const reduceMotion = useReducedMotion();
  const searchRef = useRef(null);
  const pointerRef = useRef({ x: -1000, y: -1000 });

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [pulseTrigger, setPulseTrigger] = useState(0);

  const fetchSkills = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/skills");

      const data =
        response.data?.data ??
        response.data?.skills ??
        response.data;

      setSkills(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect to the skills service."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSkills();
  }, [fetchSkills]);

  const groupedSkills = useMemo(() => {
    return skills.reduce((result, skill) => {
      const category = (skill.category || "Other").trim();

      if (!result[category]) result[category] = [];
      result[category].push(skill);

      return result;
    }, {});
  }, [skills]);

  const categoryItems = useMemo(
    () => ["ALL", ...Object.keys(groupedSkills)],
    [groupedSkills]
  );

  const counts = useMemo(() => {
    const result = { ALL: skills.length };

    Object.entries(groupedSkills).forEach(([key, value]) => {
      result[key] = value.length;
    });

    return result;
  }, [skills, groupedSkills]);

  const filteredSkills = useMemo(() => {
    const query = search.trim().toLowerCase();

    return skills.filter((skill) => {
      const category = (skill.category || "Other").trim();

      const matchesCategory =
        activeCategory === "ALL" || category === activeCategory;

      const matchesSearch =
        !query ||
        skill.name?.toLowerCase().includes(query) ||
        category.toLowerCase().includes(query) ||
        skill.description?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [skills, activeCategory, search]);

  const totalDomains = Object.keys(groupedSkills).length;

  const recordedLevels = skills.filter(
    (skill) => getLevel(skill) !== null
  );

  const averageLevel = recordedLevels.length
    ? Math.round(
        recordedLevels.reduce(
          (sum, skill) => sum + getLevel(skill),
          0
        ) / recordedLevels.length
      )
    : null;

  useEffect(() => {
    if (!selectedSkill) return;

    const exists = filteredSkills.some(
      (skill) =>
        (skill._id && skill._id === selectedSkill._id) ||
        (skill.name === selectedSkill.name &&
          skill.category === selectedSkill.category)
    );

    if (!exists) setSelectedSkill(null);
  }, [filteredSkills, selectedSkill]);

  const handleCycleSkill = useCallback(
    (direction) => {
      if (!selectedSkill || filteredSkills.length <= 1) return;
      const currentIdx = filteredSkills.findIndex(
        (s) =>
          (s._id && s._id === selectedSkill._id) ||
          (s.name === selectedSkill.name && s.category === selectedSkill.category)
      );
      if (currentIdx === -1) return;
      const nextIdx =
        (currentIdx + direction + filteredSkills.length) %
        filteredSkills.length;
      setSelectedSkill(filteredSkills[nextIdx]);
    },
    [selectedSkill, filteredSkills]
  );

  useEffect(() => {
    const handleShortcut = (event) => {
      const target = event.target;

      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }

      if (event.key === "Escape") {
        setSelectedSkill(null);
        setSearch("");
        searchRef.current?.blur();
      }

      if (event.key === "ArrowRight" && selectedSkill && !typing) {
        handleCycleSkill(1);
      }

      if (event.key === "ArrowLeft" && selectedSkill && !typing) {
        handleCycleSkill(-1);
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => window.removeEventListener("keydown", handleShortcut);
  }, [selectedSkill, handleCycleSkill]);

  const resetFilters = () => {
    setSearch("");
    setActiveCategory("ALL");
    setSelectedSkill(null);
  };

  return (
    <section
      id="skills"
      className="relative isolate overflow-hidden bg-[#0B0B14] px-5 pt-14 pb-24 sm:px-8 lg:px-12 lg:pt-16 lg:pb-28"
    >
      <AmbientBackground reduceMotion={reduceMotion} />

      <div className="relative z-10 mx-auto max-w-[1400px]">
        <SectionHeading reduceMotion={reduceMotion} />

        {/* SYSTEM OVERVIEW */}
        <div className="mb-9 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={FaMicrochip}
            label="TOTAL SKILLS"
            value={loading ? "—" : String(skills.length).padStart(2, "0")}
            color="#B69CFF"
            delay={0}
            reduceMotion={reduceMotion}
          />

          <StatCard
            icon={FaCircleNodes}
            label="KNOWLEDGE DOMAINS"
            value={loading ? "—" : String(totalDomains).padStart(2, "0")}
            color="#FF8B70"
            delay={0.08}
            reduceMotion={reduceMotion}
          />

          <StatCard
            icon={FaBolt}
            label="RECORDED LEVELS"
            value={loading ? "—" : String(recordedLevels.length).padStart(2, "0")}
            color="#54DCCB"
            delay={0.16}
            reduceMotion={reduceMotion}
          />

          <StatCard
            icon={FaTerminal}
            label="AVERAGE PROFICIENCY"
            value={
              loading
                ? "—"
                : averageLevel === null
                  ? "—"
                  : `${averageLevel}%`
            }
            color="#FFB66F"
            delay={0.24}
            reduceMotion={reduceMotion}
          />
        </div>

        {/* COMMAND CENTER */}
        <div className="relative overflow-hidden rounded-[32px] border border-white/[0.09] bg-[#10101B]/85 p-4 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-7 lg:p-9">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/60 to-transparent" />

          <div className="relative mb-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_12px_#34D399]" />
                <span className="font-mono text-[9px] tracking-[0.22em] text-emerald-300/80">
                  NEURAL NETWORK ONLINE
                </span>
              </div>

              <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Interactive knowledge network
              </h3>

              <p className="mt-1.5 max-w-lg text-xs leading-6 text-white/45">
                Move your cursor across the field to interact with live neural
                particles or select any node for deep telemetry.
              </p>
            </div>

            <div className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-4">
              <motion.div
                animate={reduceMotion ? {} : { rotate: 360 }}
                transition={{
                  duration: 12,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-violet-300/25 bg-violet-300/[0.08] text-violet-300"
              >
                <FaSatelliteDish size={20} />
              </motion.div>

              <div>
                <p className="font-mono text-[9px] tracking-[0.15em] text-white/40">
                  NETWORK TELEMETRY
                </p>
                <p className="mt-1 text-xs font-semibold text-white/85">
                  {loading
                    ? "Synchronizing..."
                    : error
                      ? "Connection interrupted"
                      : "All systems operational"}
                </p>
                <p className="mt-0.5 text-[10px] text-white/35">
                  {skills.length} nodes registered
                </p>
              </div>

              <div className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-violet-400 via-orange-300 to-transparent" />
            </div>
          </div>

          {/* INTERACTIVE WORKSPACE */}
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
            <div className="min-w-0">
              <CategoryTabs
                items={categoryItems}
                active={activeCategory}
                onChange={(value) => {
                  setActiveCategory(value);
                  setSelectedSkill(null);
                  setPulseTrigger((prev) => prev + 1);
                }}
                counts={counts}
                reduceMotion={reduceMotion}
              />

              {/* SEARCH BAR */}
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="h-8 w-1 rounded-full bg-gradient-to-b from-violet-300 to-orange-300" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {activeCategory === "ALL"
                        ? "All technologies"
                        : activeCategory}
                    </p>
                    <p className="mt-0.5 font-mono text-[9px] text-white/40">
                      {filteredSkills.length} ACTIVE NODES
                    </p>
                  </div>
                </div>

                <div className="relative w-full sm:max-w-[280px]">
                  <FaMagnifyingGlass
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-violet-300"
                    size={12}
                  />

                  <input
                    ref={searchRef}
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search technology..."
                    className="w-full rounded-xl border border-white/10 bg-[#0B0B14] py-3 pl-10 pr-12 text-xs text-white outline-none transition placeholder:text-white/30 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/15"
                  />

                  {search ? (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
                    >
                      <FaXmark size={12} />
                    </button>
                  ) : (
                    <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-white/10 px-1.5 py-1 font-mono text-[9px] text-white/35">
                      /
                    </kbd>
                  )}
                </div>
              </div>

              {/* SIMULATED NEURAL FIELD */}
              <div
                className="relative min-h-[390px] overflow-hidden rounded-[27px] border border-white/[0.08] bg-[#0C0C16]"
                onPointerMove={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const relX = event.clientX - rect.left;
                  const relY = event.clientY - rect.top;

                  pointerRef.current = { x: relX, y: relY };
                  event.currentTarget.style.setProperty(
                    "--pointer-x",
                    `${relX}px`
                  );
                  event.currentTarget.style.setProperty(
                    "--pointer-y",
                    `${relY}px`
                  );
                }}
                onPointerLeave={() => {
                  pointerRef.current = { x: -1000, y: -1000 };
                }}
              >
                <ParticleUniverse
                  reduceMotion={reduceMotion}
                  pointerRef={pointerRef}
                  pulseTrigger={pulseTrigger}
                />

                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{
                    background:
                      "radial-gradient(280px circle at var(--pointer-x,50%) var(--pointer-y,50%),rgba(167,139,250,0.18),transparent 70%)",
                  }}
                />

                <div className="relative z-10 p-4 sm:p-6">
                  <div className="mb-6 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FaWaveSquare className="text-violet-300" size={12} />
                      <span className="font-mono text-[9px] tracking-[0.2em] text-white/40">
                        HOLOGRAPHIC SKILL MATRIX
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => setPulseTrigger((p) => p + 1)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-400/10 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-wider text-violet-200 transition hover:border-orange-300/50 hover:bg-orange-300/15 hover:text-white"
                      >
                        <FaBolt size={9} className="text-orange-300" />
                        EMIT PULSE
                      </motion.button>
                      <span className="hidden font-mono text-[9px] text-white/30 sm:inline">
                        INTERACTIVE / 3D
                      </span>
                    </div>
                  </div>

                  {loading ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {[1, 2, 3, 4].map((item) => (
                        <div
                          key={item}
                          className="h-[175px] animate-pulse rounded-[23px] border border-white/[0.06] bg-white/[0.035]"
                        />
                      ))}
                    </div>
                  ) : error ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                      <FaNetworkWired className="text-3xl text-orange-300" />
                      <h3 className="mt-5 text-lg font-semibold text-white">
                        Connection interrupted
                      </h3>
                      <p className="mt-2 max-w-sm text-sm text-white/40">
                        {error}
                      </p>
                      <button
                        type="button"
                        onClick={fetchSkills}
                        className="mt-5 rounded-xl border border-orange-300/30 bg-orange-300/10 px-5 py-3 text-xs font-semibold text-orange-200 transition hover:bg-orange-300/20"
                      >
                        Retry connection
                      </button>
                    </div>
                  ) : filteredSkills.length === 0 ? (
                    <EmptyState onReset={resetFilters} />
                  ) : (
                    <motion.div
                      layout
                      className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3"
                    >
                      <AnimatePresence mode="popLayout">
                        {filteredSkills.map((skill, index) => (
                          <SkillNode
                            key={
                              skill._id ||
                              `${skill.category}-${skill.name}`
                            }
                            skill={skill}
                            index={index}
                            selected={
                              selectedSkill?._id
                                ? selectedSkill._id === skill._id
                                : selectedSkill?.name === skill.name &&
                                  selectedSkill?.category === skill.category
                            }
                            onSelect={() => {
                              setPulseTrigger((p) => p + 1);
                              setSelectedSkill(
                                selectedSkill?.name === skill.name &&
                                  selectedSkill?.category === skill.category
                                  ? null
                                  : skill
                              );
                            }}
                            reduceMotion={reduceMotion}
                          />
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  )}

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4">
                    <span className="font-mono text-[9px] tracking-[0.14em] text-white/30">
                      NEURAL CONNECTIONS ACTIVE
                    </span>
                    <span className="font-mono text-[9px] text-violet-300/70">
                      {String(filteredSkills.length).padStart(2, "0")} /{" "}
                      {String(skills.length).padStart(2, "0")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* DESKTOP INSPECTOR */}
            <div className="hidden xl:block">
              <div className="sticky top-28">
                <AnimatePresence mode="wait">
                  {selectedSkill ? (
                    <SkillInspector
                      skill={selectedSkill}
                      onClose={() => setSelectedSkill(null)}
                      onCycle={handleCycleSkill}
                      hasMultiple={filteredSkills.length > 1}
                      reduceMotion={reduceMotion}
                    />
                  ) : (
                    <motion.div
                      key="waiting"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden rounded-[28px] border border-dashed border-white/15 bg-[#141321]/75 p-7 text-center"
                    >
                      <Radar
                        reduceMotion={reduceMotion}
                        color="#B69CFF"
                        level={null}
                      />

                      <h3 className="mt-8 text-lg font-semibold text-white">
                        Awaiting selection
                      </h3>

                      <p className="mt-2 max-w-[220px] text-xs leading-6 text-white/45">
                        Select a node from the matrix to activate its
                        holographic analysis panel.
                      </p>

                      <div className="mt-7 flex items-center gap-2 font-mono text-[9px] tracking-[0.16em] text-white/35">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-300" />
                        SCANNING NETWORK
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* MOBILE INSPECTOR */}
          <div className="mt-5 xl:hidden">
            <AnimatePresence>
              {selectedSkill && (
                <SkillInspector
                  skill={selectedSkill}
                  onClose={() => setSelectedSkill(null)}
                  onCycle={handleCycleSkill}
                  hasMultiple={filteredSkills.length > 1}
                  reduceMotion={reduceMotion}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* FOOTER STATEMENT */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 flex flex-col justify-between gap-6 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center"
        >
          <div className="flex max-w-xl items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/[0.08] text-violet-300">
              <FaBrain size={17} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                Built to keep evolving.
              </h3>
              <p className="mt-1.5 text-xs leading-6 text-white/45">
                Every project, experiment and challenge adds another
                connection to my engineering journey.
              </p>
            </div>
          </div>

          <motion.a
            href="#projects"
            whileHover={reduceMotion ? {} : { x: 5 }}
            className="group inline-flex w-fit items-center gap-3 rounded-xl border border-violet-400/25 bg-violet-400/[0.08] px-5 py-3.5 text-xs font-semibold text-violet-200 transition hover:border-orange-300/45 hover:bg-orange-300/15 hover:text-orange-200"
          >
            Explore my projects
            <FaArrowUpRightFromSquare
              size={11}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}