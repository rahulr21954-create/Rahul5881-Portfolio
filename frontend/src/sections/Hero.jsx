
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useMotionTemplate,
  useReducedMotion,
  AnimatePresence,
  animate,
} from "framer-motion";

import {
  FaArrowDown,
  FaArrowRight,
  FaArrowUpRightFromSquare,
  FaCode,
  FaGithub,
  FaLinkedin,
  FaTrophy,
  FaLaptopCode,
  FaRobot,
  FaLightbulb,
  FaTerminal,
  FaHandSparkles,
} from "react-icons/fa6";

import API from "../services/api";

// ============================================================
// BACKEND IMAGE URL HANDLER
// ============================================================

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (imagePath) => {
  if (!imagePath || typeof imagePath !== "string") return "";

  if (
    imagePath.startsWith("blob:") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }

  // Convert old localhost image URLs to deployed backend.
  if (
    /^https?:\/\/(localhost|127\.0\.0\.1):5000/i.test(imagePath)
  ) {
    try {
      const oldUrl = new URL(imagePath);
      return `${API_ORIGIN}${oldUrl.pathname}${oldUrl.search}${oldUrl.hash}`;
    } catch {
      return "";
    }
  }

  // Already absolute URL.
  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  // Relative image path.
  return `${API_ORIGIN}/${imagePath.replace(/^\/+/, "")}`;
};

// Hardcoded Hero Description
const HERO_DESCRIPTION =
  "Building innovative digital experiences through software, AI and emerging technologies. Exploring ideas, learning continuously and creating solutions that matter.";

const normalizeArray = (response, key) => {
  const data = response?.data;
  const payload = data?.data ?? data?.[key] ?? data;
  return Array.isArray(payload) ? payload : [];
};

const expertiseNodes = [
  {
    icon: FaLaptopCode,
    title: "Full Stack Dev",
    tag: "MERN • Next.js",
    accent: "#A78BFA",
    position: "-left-6 top-[10%]",
    depthFactor: -22,
    floatDelay: 0,
  },
  {
    icon: FaRobot,
    title: "AI & Robotics",
    tag: "Edge AI • IoT",
    accent: "#FF784F",
    position: "-right-6 top-[25%]",
    depthFactor: 24,
    floatDelay: 1.1,
  },
  {
    icon: FaLightbulb,
    title: "System Design",
    tag: "Cloud • Scale",
    accent: "#A78BFA",
    position: "-left-4 bottom-[18%]",
    depthFactor: -20,
    floatDelay: 2.0,
  },
];

const focusPillars = [
  { label: "Full-Stack Architecture", color: "#A78BFA" },
  { label: "AI & Robotics", color: "#FF784F" },
  { label: "Interactive 3D Web", color: "#C4B5FD" },
];

// ============================================================
// ROLLING NUMBER
// ============================================================

function RollingNumber({ value }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;

    const controls = animate(0, target, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setCount(Math.round(v)),
    });

    return () => controls.stop();
  }, [value]);

  return <span className="tabular-nums">{count}</span>;
}

// ============================================================
// MAGNETIC BUTTON
// ============================================================

function KineticButton({ children, href, variant = "primary" }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, {
    stiffness: 250,
    damping: 18,
  });

  const springY = useSpring(y, {
    stiffness: 250,
    damping: 18,
  });

  const handleMove = (e) => {
    if (reduceMotion || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();

    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.28);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.28);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  const baseStyles =
    variant === "primary"
      ? "bg-gradient-to-r from-[#A78BFA] via-[#9D7FF9] to-[#8B5CF6] text-[#0B0B14] font-extrabold shadow-[0_10px_40px_rgba(167,139,250,0.38)] hover:shadow-[0_14px_55px_rgba(167,139,250,0.6)]"
      : "border border-[#FF784F]/55 bg-[#141421]/85 text-white font-semibold backdrop-blur-xl hover:border-[#FF784F] hover:bg-[#FF784F]/15 shadow-[0_10px_30px_rgba(255,120,79,0.14)]";

  return (
    <motion.a
      ref={ref}
      href={href}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.96 }}
      className={`group relative inline-flex items-center gap-3.5 overflow-hidden rounded-2xl px-7 py-4 text-sm transition-shadow duration-300 ${baseStyles}`}
    >
      {variant === "primary" && (
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      )}

      {children}
    </motion.a>
  );
}

// ============================================================
// FLOATING EXPERTISE CARDS
// ============================================================

function OrbitNodeCard({ node, smoothX, smoothY, reduceMotion }) {
  const Icon = node.icon;

  const parallaxX = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-node.depthFactor, node.depthFactor]
  );

  const parallaxY = useTransform(
    smoothY,
    [-0.5, 0.5],
    [-node.depthFactor * 0.75, node.depthFactor * 0.75]
  );

  return (
    <motion.div
      style={{
        x: reduceMotion ? 0 : parallaxX,
        y: reduceMotion ? 0 : parallaxY,
      }}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.75 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay: 0.45 + node.floatDelay * 0.15,
        type: "spring",
        stiffness: 120,
        damping: 16,
      }}
      className={`absolute z-30 hidden lg:block ${node.position}`}
    >
      <motion.div
        animate={reduceMotion ? {} : { y: [0, -10, 0] }}
        transition={{
          duration: 4.8,
          delay: node.floatDelay,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        whileHover={
          reduceMotion
            ? {}
            : {
                scale: 1.08,
                y: -6,
                transition: {
                  type: "spring",
                  stiffness: 320,
                  damping: 18,
                },
              }
        }
        className="group relative flex items-center gap-3 rounded-2xl border border-white/15 bg-[#131322]/90 px-4 py-3 shadow-[0_22px_50px_rgba(0,0,0,0.68)] backdrop-blur-2xl transition-colors duration-300 hover:border-white/35"
      >
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 transition-transform duration-300 group-hover:rotate-6"
          style={{
            backgroundColor: `${node.accent}1A`,
            color: node.accent,
            boxShadow: `0 0 20px ${node.accent}25`,
          }}
        >
          <Icon className="text-base" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-extrabold tracking-wide text-white">
              {node.title}
            </p>

            <span
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: node.accent }}
            />
          </div>

          <p className="mt-0.5 font-mono text-[10px] tracking-wider text-[#AAA5BB]">
            {node.tag}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// VOLUMETRIC PLASMA SIMULATION
// ============================================================

function PlasmaSimulationStage({
  reduceMotion,
  pointerRef,
  surgeRef,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = 0;
    let height = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      width = parent.clientWidth;
      height = parent.clientHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const streams = [
      {
        rxRatio: 0.48,
        ryRatio: 0.21,
        baseTilt: -0.5,
        speed: 1.55,
        phase: 0.3,
        tailLength: 2.7,
        coreColor: "#FF784F",
        midColor: "#FFD1BA",
        glowColor: "rgba(255, 120, 79, 0.65)",
        width: 4.0,
      },
      {
        rxRatio: 0.47,
        ryRatio: 0.205,
        baseTilt: 0.56,
        speed: -1.38,
        phase: 2.5,
        tailLength: 2.55,
        coreColor: "#A78BFA",
        midColor: "#E4D8FF",
        glowColor: "rgba(167, 139, 250, 0.62)",
        width: 3.8,
      },
      {
        rxRatio: 0.41,
        ryRatio: 0.45,
        baseTilt: -0.14,
        speed: 1.18,
        phase: 4.4,
        tailLength: 2.35,
        coreColor: "#F472B6",
        midColor: "#FFAE94",
        glowColor: "rgba(244, 114, 182, 0.52)",
        width: 3.1,
      },
      {
        rxRatio: 0.49,
        ryRatio: 0.31,
        baseTilt: 0.2,
        speed: -0.95,
        phase: 1.4,
        tailLength: 2.1,
        coreColor: "#38BDF8",
        midColor: "#C4B5FD",
        glowColor: "rgba(56, 189, 248, 0.45)",
        width: 2.5,
      },
    ];

    const sparks = Array.from({ length: 52 }, (_, i) => ({
      streamIdx: i % streams.length,
      offsetAngle: (i / 52) * Math.PI * 2,
      radialJitter: ((i * 29) % 100) / 100 - 0.5,
      size: 1.1 + ((i * 7) % 3) * 0.75,
      alpha: 0.45 + ((i * 17) % 50) / 100,
      speedScale: 0.55 + ((i * 11) % 45) / 100,
    }));

    const getPointOnStream = (
      stream,
      angle,
      cx,
      cy,
      tiltOffset,
      radialOffset = 0,
      breath = 1
    ) => {
      const rx = width * stream.rxRatio * breath + radialOffset;
      const ry = height * stream.ryRatio * breath + radialOffset * 0.65;

      const lx = Math.cos(angle) * rx;
      const ly = Math.sin(angle) * ry;

      const totalTilt = stream.baseTilt + tiltOffset;
      const cosT = Math.cos(totalTilt);
      const sinT = Math.sin(totalTilt);

      return {
        x: cx + lx * cosT - ly * sinT,
        y: cy + lx * sinT + ly * cosT,
      };
    };

    let lastTime = performance.now();
    let virtualTime = 1.8;

    const render = (now) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      if (surgeRef?.current > 0) {
        surgeRef.current = Math.max(
          0,
          surgeRef.current - dt * 1.25
        );
      }

      const surge = surgeRef?.current || 0;

      if (!reduceMotion) {
        virtualTime += dt * (1 + surge * 2.1);
      }

      ctx.clearRect(0, 0, width, height);

      const px = pointerRef?.current?.x || 0;
      const py = pointerRef?.current?.y || 0;

      const cx = width * 0.5 + px * 18;
      const cy = height * 0.48 + py * 15;

      const tiltOffset = px * 0.24;

      const breath =
        1 + Math.sin(virtualTime * 1.4) * 0.025 + surge * 0.05;

      ctx.globalCompositeOperation = "lighter";

      const bloomRadius = width * (0.52 + surge * 0.1);

      const ambientGrad = ctx.createRadialGradient(
        cx,
        cy,
        width * 0.05,
        cx,
        cy,
        bloomRadius
      );

      ambientGrad.addColorStop(
        0,
        `rgba(255, 120, 79, ${0.32 + surge * 0.22})`
      );

      ambientGrad.addColorStop(
        0.42,
        `rgba(167, 139, 250, ${0.22 + surge * 0.14})`
      );

      ambientGrad.addColorStop(
        0.72,
        `rgba(244, 114, 182, ${0.1 + surge * 0.08})`
      );

      ambientGrad.addColorStop(1, "rgba(11, 11, 20, 0)");

      ctx.fillStyle = ambientGrad;
      ctx.fillRect(0, 0, width, height);

      if (surge > 0.02) {
        const progress = 1 - surge;
        const ringRadius = width * (0.18 + progress * 0.36);

        ctx.beginPath();
        ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 158, 128, ${surge * 0.55})`;
        ctx.lineWidth = 2.5 * surge;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, ringRadius * 0.85, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(167, 139, 250, ${surge * 0.45})`;
        ctx.lineWidth = 1.5 * surge;
        ctx.stroke();
      }

      streams.forEach((stream) => {
        const headAngle = stream.phase + virtualTime * stream.speed;
        const dir = stream.speed >= 0 ? 1 : -1;
        const segments = 68;

        ctx.beginPath();

        for (let i = 0; i <= 80; i++) {
          const a = (i / 80) * Math.PI * 2;

          const pt = getPointOnStream(
            stream,
            a,
            cx,
            cy,
            tiltOffset,
            0,
            breath
          );

          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }

        ctx.strokeStyle = stream.glowColor;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        for (let i = 0; i < segments; i++) {
          const t0 = i / segments;
          const t1 = (i + 1) / segments;

          const a0 = headAngle - dir * t0 * stream.tailLength;
          const a1 = headAngle - dir * t1 * stream.tailLength;

          const p0 = getPointOnStream(
            stream,
            a0,
            cx,
            cy,
            tiltOffset,
            0,
            breath
          );

          const p1 = getPointOnStream(
            stream,
            a1,
            cx,
            cy,
            tiltOffset,
            0,
            breath
          );

          const intensity =
            Math.pow(1 - t0, 1.45) * (1 + surge * 0.45);

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);

          ctx.strokeStyle = stream.glowColor;
          ctx.globalAlpha = Math.min(1, intensity * 0.65);
          ctx.lineWidth = stream.width * 4.4 * (1 - t0) + 1.0;
          ctx.lineCap = "round";
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);

          ctx.strokeStyle =
            t0 < 0.28 ? "#FFFFFF" : stream.coreColor;

          ctx.globalAlpha = Math.min(1, intensity * 0.98);
          ctx.lineWidth = stream.width * 1.15 * (1 - t0) + 0.5;
          ctx.stroke();

          const waveA0 =
            Math.sin(t0 * 11 + virtualTime * 4.2) *
            7.5 *
            (1 - t0 * 0.5);

          const waveA1 =
            Math.sin(t1 * 11 + virtualTime * 4.2) *
            7.5 *
            (1 - t1 * 0.5);

          const fA0 = getPointOnStream(
            stream,
            a0,
            cx,
            cy,
            tiltOffset,
            waveA0,
            breath
          );

          const fA1 = getPointOnStream(
            stream,
            a1,
            cx,
            cy,
            tiltOffset,
            waveA1,
            breath
          );

          ctx.beginPath();
          ctx.moveTo(fA0.x, fA0.y);
          ctx.lineTo(fA1.x, fA1.y);

          ctx.strokeStyle = stream.midColor;
          ctx.globalAlpha = Math.min(1, intensity * 0.75);
          ctx.lineWidth = 1.25;
          ctx.stroke();

          const fB0 = getPointOnStream(
            stream,
            a0,
            cx,
            cy,
            tiltOffset,
            -waveA0,
            breath
          );

          const fB1 = getPointOnStream(
            stream,
            a1,
            cx,
            cy,
            tiltOffset,
            -waveA1,
            breath
          );

          ctx.beginPath();
          ctx.moveTo(fB0.x, fB0.y);
          ctx.lineTo(fB1.x, fB1.y);

          ctx.strokeStyle = stream.coreColor;
          ctx.globalAlpha = Math.min(1, intensity * 0.6);
          ctx.lineWidth = 1.05;
          ctx.stroke();
        }

        const headPt = getPointOnStream(
          stream,
          headAngle,
          cx,
          cy,
          tiltOffset,
          0,
          breath
        );

        ctx.globalAlpha = 1;

        const orbRadius = 32 + surge * 12;

        const orbGlow = ctx.createRadialGradient(
          headPt.x,
          headPt.y,
          0,
          headPt.x,
          headPt.y,
          orbRadius
        );

        orbGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
        orbGlow.addColorStop(0.22, "rgba(255, 230, 210, 0.95)");
        orbGlow.addColorStop(0.55, stream.glowColor);
        orbGlow.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = orbGlow;
        ctx.beginPath();
        ctx.arc(headPt.x, headPt.y, orbRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.2;

        const flareLen = 11 + surge * 6;

        ctx.beginPath();
        ctx.moveTo(headPt.x - flareLen, headPt.y);
        ctx.lineTo(headPt.x + flareLen, headPt.y);
        ctx.moveTo(headPt.x, headPt.y - flareLen);
        ctx.lineTo(headPt.x, headPt.y + flareLen);
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(headPt.x, headPt.y, 4.2 + surge * 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      sparks.forEach((sp) => {
        const stream = streams[sp.streamIdx];

        const a =
          sp.offsetAngle +
          virtualTime * stream.speed * sp.speedScale;

        const pt = getPointOnStream(
          stream,
          a,
          cx,
          cy,
          tiltOffset,
          sp.radialJitter * 30,
          breath
        );

        const pulseAlpha =
          sp.alpha *
          (0.45 + 0.55 * Math.sin(virtualTime * 4.5 + sp.offsetAngle));

        ctx.globalAlpha = pulseAlpha * 0.45;
        ctx.fillStyle = stream.coreColor;

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, sp.size * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = pulseAlpha;
        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, sp.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (!reduceMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    // Draw one frame even when reduced motion is enabled.
    render(performance.now());

    if (!reduceMotion) {
      animationFrameId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, [reduceMotion, pointerRef, surgeRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

// ============================================================
// MAIN HERO COMPONENT
// ============================================================

function Hero() {
  const reduceMotion = useReducedMotion();

  const containerRef = useRef(null);
  const stageRef = useRef(null);

  const pointerRef = useRef({ x: 0, y: 0 });
  const surgeRef = useRef(0);

  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [skills, setSkills] = useState([]);

  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const [roleIndex, setRoleIndex] = useState(0);
  const [isCardHovered, setIsCardHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const stageY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 50]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, {
    stiffness: 130,
    damping: 19,
    mass: 0.45,
  });

  const smoothY = useSpring(mouseY, {
    stiffness: 130,
    damping: 19,
    mass: 0.45,
  });

  const cardRotateX = useTransform(
    smoothY,
    [-0.5, 0.5],
    [16, -16]
  );

  const cardRotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-16, 16]
  );

  const innerLayerX = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-14, 14]
  );

  const innerLayerY = useTransform(
    smoothY,
    [-0.5, 0.5],
    [-14, 14]
  );

  const sheenX = useTransform(smoothX, [-0.5, 0.5], ["0%", "100%"]);
  const sheenY = useTransform(smoothY, [-0.5, 0.5], ["0%", "100%"]);

  const holoSheen = useMotionTemplate`
    radial-gradient(
      340px circle at ${sheenX} ${sheenY},
      rgba(255, 120, 79, 0.28),
      rgba(167, 139, 250, 0.24) 45%,
      transparent 75%
    )
  `;

  // ============================================================
  // LOAD BACKEND DATA
  // ============================================================

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      const results = await Promise.allSettled([
        API.get("/profile"),
        API.get("/projects"),
        API.get("/achievements"),
        API.get("/skills"),
      ]);

      if (!active) return;

      const [
        profileResult,
        projectResult,
        achievementResult,
        skillResult,
      ] = results;

      if (profileResult.status === "fulfilled") {
        const response = profileResult.value.data;

        const payload =
          response?.data ?? response?.profile ?? response;

        const normalizedProfile =
          payload?.profile ?? payload;

        setProfile(normalizedProfile);
      } else {
        console.error(
          "Profile loading failed:",
          profileResult.reason
        );
      }

      if (projectResult.status === "fulfilled") {
        setProjects(
          normalizeArray(projectResult.value, "projects")
        );
      }

      if (achievementResult.status === "fulfilled") {
        setAchievements(
          normalizeArray(achievementResult.value, "achievements")
        );
      }

      if (skillResult.status === "fulfilled") {
        setSkills(
          normalizeArray(skillResult.value, "skills")
        );
      }
    };

    loadData().catch((err) => {
      console.error("Hero loading error:", err);
    });

    return () => {
      active = false;
    };
  }, []);

  const name = profile?.name || "Rahul";

  const headline =
    profile?.headline ||
    "Full Stack Developer & Robotics Enthusiast";

  // ============================================================
  // DYNAMIC HERO IMAGE
  // ============================================================

  const imageUrl = getImageUrl(profile?.heroImage);

  useEffect(() => {
    setImageError(false);
    setImageLoading(Boolean(imageUrl));
  }, [imageUrl]);

  // ============================================================
  // DYNAMIC ROLES
  // ============================================================

  const dynamicRoles = [
    headline,
    "AI Systems & Embedded Architect",
    "Interactive 3D Web Creator",
  ];

  useEffect(() => {
    if (reduceMotion) return;

    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % dynamicRoles.length);
    }, 3600);

    return () => clearInterval(timer);
  }, [reduceMotion, dynamicRoles.length]);

  // ============================================================
  // POINTER INTERACTIONS
  // ============================================================

  const handleStageMouseMove = (e) => {
    if (reduceMotion || !stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    mouseX.set(nx);
    mouseY.set(ny);

    pointerRef.current = { x: nx, y: ny };
  };

  const handleStageMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);

    pointerRef.current = { x: 0, y: 0 };

    setIsCardHovered(false);
  };

  const triggerPlasmaSurge = () => {
    surgeRef.current = 1;
  };

  // ============================================================
  // PROFILE DATA
  // ============================================================

  const github = profile?.socialLinks?.github;
  const linkedin = profile?.socialLinks?.linkedin;

  const firstName = name.trim().split(/\s+/)[0];

  const remainingName = name
    .trim()
    .split(/\s+/)
    .slice(1)
    .join(" ");

  const stats = [
    {
      icon: FaCode,
      value: projects.length,
      label: "Projects Built",
    },
    {
      icon: FaTrophy,
      value: achievements.length,
      label: "Milestones",
    },
    {
      icon: FaLaptopCode,
      value: skills.length,
      label: "Core Skills",
    },
  ];

  const leftStagger = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  };

  const leftItem = {
    hidden: {
      opacity: 0,
      y: 24,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <section
      ref={containerRef}
      id="home"
      className="relative isolate min-h-screen w-full overflow-x-clip bg-[#0B0B14] text-[#F5F2FF]"
    >
      {/* AMBIENT BACKGROUND */}

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="absolute -left-32 top-[15%] h-[420px] w-[420px] rounded-full bg-[#A78BFA]/15 blur-[140px]" />

        <div className="absolute -right-24 bottom-[10%] h-[420px] w-[420px] rounded-full bg-[#FF784F]/12 blur-[140px]" />
      </div>

      {/* MAIN CONTENT */}

      <div className="relative mx-auto flex min-h-screen max-w-[1560px] flex-col justify-center px-5 pb-12 pt-28 sm:px-10 lg:px-14">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">

          {/* LEFT COLUMN */}

          <motion.div
            style={{ y: reduceMotion ? 0 : textY }}
            variants={leftStagger}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            className="relative z-20"
          >
            {/* STATUS PILL */}

            <motion.div
              variants={leftItem}
              className="inline-flex flex-wrap items-center gap-2.5"
            >
              <div className="inline-flex items-center gap-3 rounded-full border border-[#A78BFA]/25 bg-[#141421]/90 px-4 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF784F] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF784F]" />
                </span>

                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#E2D9FF]">
                  Available for Innovation
                </span>

                <span className="h-3.5 w-[1px] bg-white/15" />

                <FaTerminal className="text-xs text-[#A78BFA]" />
              </div>

              <span className="hidden rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#AAA5BB] sm:inline-block">
                Portfolio &apos;26
              </span>
            </motion.div>

            {/* NAME */}

            <motion.div variants={leftItem} className="mt-8">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-9 rounded-full bg-gradient-to-r from-[#FF784F] to-[#A78BFA]" />

                <p className="font-mono text-xs font-semibold uppercase tracking-[0.34em] text-[#C4B5FD]">
                  Hi there, I&apos;m
                </p>
              </div>

              <h1 className="mt-3 text-[clamp(3.4rem,7.2vw,7.2rem)] font-black leading-[0.94] tracking-[-0.06em]">
                <motion.span
                  whileHover={reduceMotion ? {} : { x: 4 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 20,
                  }}
                  className="inline-block bg-gradient-to-br from-white via-[#F5F2FF] to-[#A78BFA] bg-clip-text text-transparent drop-shadow-[0_10px_30px_rgba(167,139,250,0.18)]"
                >
                  {firstName}
                </motion.span>

                {remainingName && (
                  <span className="mt-1 block text-white/95">
                    {remainingName}

                    <span className="relative inline-block text-[#FF784F]">
                      .
                      <span className="absolute -inset-2 -z-10 rounded-full bg-[#FF784F]/35 blur-md" />
                    </span>
                  </span>
                )}
              </h1>
            </motion.div>

            {/* DYNAMIC HEADLINE */}

            <motion.div
              variants={leftItem}
              className="mt-6 rounded-2xl border border-white/[0.07] bg-[#141421]/55 p-4 backdrop-blur-md sm:max-w-[610px] sm:px-5 sm:py-4"
            >
              <div className="flex items-center gap-3.5">
                <span className="h-9 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#FF784F] to-[#A78BFA]" />

                <div className="min-h-[2.2rem] flex-1 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.h2
                      key={roleIndex}
                      initial={
                        reduceMotion
                          ? { opacity: 1 }
                          : {
                              opacity: 0,
                              y: 20,
                              filter: "blur(4px)",
                            }
                      }
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                      }}
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              y: -20,
                              filter: "blur(4px)",
                            }
                      }
                      transition={{
                        duration: 0.45,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="bg-gradient-to-r from-[#D8CCFF] via-white to-[#FF9E80] bg-clip-text text-lg font-extrabold tracking-tight text-transparent sm:text-2xl"
                    >
                      {dynamicRoles[roleIndex]}
                    </motion.h2>
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 pl-4">
                {dynamicRoles.map((role, idx) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleIndex(idx)}
                    aria-label={`Show role: ${role}`}
                    className="group py-1 focus:outline-none"
                  >
                    <span
                      className={`block h-1 rounded-full transition-all duration-300 ${
                        idx === roleIndex
                          ? "w-10 bg-gradient-to-r from-[#FF784F] to-[#A78BFA]"
                          : "w-4 bg-white/20 group-hover:bg-white/40"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </motion.div>

            {/* DESCRIPTION */}

            <motion.div
              variants={leftItem}
              className="mt-5 max-w-[600px]"
            >
              <p className="text-sm leading-7 text-[#B8B3C9] sm:text-[1.03rem] sm:leading-8">
                {HERO_DESCRIPTION}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {focusPillars.map((pillar) => (
                  <span
                    key={pillar.label}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#141421]/80 px-3 py-1.5 font-mono text-[11px] text-[#D8D3E8] transition-colors hover:border-white/25"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: pillar.color }}
                    />
                    {pillar.label}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* ACTION BUTTONS */}

            <motion.div
              variants={leftItem}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <KineticButton href="#projects" variant="primary">
                <FaCode className="text-base" />
                <span>Explore My Work</span>
                <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1.5" />
              </KineticButton>

              <KineticButton href="#contact" variant="secondary">
                <span>Let&apos;s Connect</span>
                <FaArrowUpRightFromSquare className="text-[#FF784F] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </KineticButton>
            </motion.div>

            {/* STATS AND SOCIAL LINKS */}

            <motion.div
              variants={leftItem}
              className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center"
            >
              <div className="grid w-full max-w-[470px] grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-[#141421]/85 py-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
                {stats.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="group flex flex-col items-center justify-center px-2 text-center transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon className="text-sm text-[#FF784F] transition-transform duration-300 group-hover:scale-110" />

                        <span className="text-lg font-black text-white sm:text-2xl">
                          <RollingNumber value={item.value} />+
                        </span>
                      </div>

                      <span className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-[#AAA5BB] sm:text-[10px]">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                {github && (
                  <motion.a
                    whileHover={{ y: -3, scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    href={github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    className="inline-flex h-12 items-center gap-2.5 rounded-2xl border border-white/10 bg-[#141421]/85 px-4 text-sm font-semibold text-white/80 shadow-lg backdrop-blur-xl transition-colors hover:border-[#A78BFA] hover:text-[#A78BFA]"
                  >
                    <FaGithub className="text-lg" />
                    <span className="text-xs">GitHub</span>
                  </motion.a>
                )}

                {linkedin && (
                  <motion.a
                    whileHover={{ y: -3, scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    href={linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="inline-flex h-12 items-center gap-2.5 rounded-2xl border border-white/10 bg-[#141421]/85 px-4 text-sm font-semibold text-white/80 shadow-lg backdrop-blur-xl transition-colors hover:border-[#FF784F] hover:text-[#FF784F]"
                  >
                    <FaLinkedin className="text-lg" />
                    <span className="text-xs">LinkedIn</span>
                  </motion.a>
                )}
              </div>
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN: PLASMA PORTRAIT */}

          <motion.div
            ref={stageRef}
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            onMouseEnter={() => setIsCardHovered(true)}
            onClick={triggerPlasmaSurge}
            style={{
              scale: reduceMotion ? 1 : stageScale,
              y: reduceMotion ? 0 : stageY,
            }}
            className="relative mx-auto flex min-h-[470px] w-full max-w-[370px] cursor-pointer select-none items-center justify-center sm:min-h-[580px] sm:max-w-[560px]"
          >
            {/* PLASMA BACKGROUND */}

            <div className="pointer-events-none absolute -inset-x-6 -inset-y-4 z-0 overflow-hidden sm:-inset-x-12 sm:-inset-y-6">
              <PlasmaSimulationStage
                reduceMotion={reduceMotion}
                pointerRef={pointerRef}
                surgeRef={surgeRef}
              />
            </div>

            {/* 3D PORTRAIT FRAME */}

            <div
              className="relative z-10 h-[375px] w-[260px] sm:h-[490px] sm:w-[355px]"
              style={{ perspective: 1450 }}
            >
              <motion.div
                style={{
                  rotateX: reduceMotion ? 0 : cardRotateX,
                  rotateY: reduceMotion ? 0 : cardRotateY,
                  transformStyle: "preserve-3d",
                }}
                animate={reduceMotion ? {} : { y: [0, -6, 0] }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative h-full w-full rounded-[34px]"
              >
                {/* CONIC ENERGY BORDER */}

                <div className="absolute -inset-[2.5px] overflow-hidden rounded-[36px] p-[2px]">
                  <motion.div
                    animate={
                      reduceMotion ? {} : { rotate: "360deg" }
                    }
                    transition={{
                      duration: 7,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="absolute -inset-[100%] bg-[conic-gradient(from_0deg,#FF784F_0deg,#A78BFA_130deg,transparent_210deg,#FF784F_360deg)] opacity-90"
                  />
                </div>

                {/* AMBIENT AURA */}

                <div className="absolute -inset-[10px] -z-10 rounded-[40px] bg-gradient-to-tr from-[#FF784F]/35 via-[#A78BFA]/20 to-[#FF784F]/35 blur-xl" />

                {/* GLASS PORTRAIT CARD */}

                <div className="relative h-full w-full overflow-hidden rounded-[34px] border border-white/20 bg-[#0E0E18] shadow-[0_38px_95px_rgba(0,0,0,0.92)]">
                  <div className="pointer-events-none absolute inset-2 z-20 rounded-[26px] border border-white/10" />

                  <motion.div
                    style={{
                      x: reduceMotion ? 0 : innerLayerX,
                      y: reduceMotion ? 0 : innerLayerY,
                      scale:
                        isCardHovered && !reduceMotion ? 1.12 : 1.08,
                    }}
                    transition={{
                      duration: 0.45,
                      ease: "easeOut",
                    }}
                    className="relative h-full w-full"
                  >
                    {/* DYNAMIC HERO IMAGE */}

                    {imageUrl && !imageError ? (
                      <>
                        {imageLoading && (
                          <div className="absolute inset-0 z-10 animate-pulse bg-gradient-to-br from-[#231D3A] via-[#141424] to-[#0B0B14]" />
                        )}

                        <img
                          key={imageUrl}
                          src={imageUrl}
                          alt={`${name} portrait`}
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                          onLoad={() => setImageLoading(false)}
                          onError={() => {
                            console.error(
                              "Hero image failed to load:",
                              imageUrl
                            );

                            setImageError(true);
                            setImageLoading(false);
                          }}
                          className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
                            imageLoading
                              ? "opacity-0"
                              : "opacity-100"
                          }`}
                        />
                      </>
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#231D3A] via-[#141424] to-[#0B0B14]">
                        <span className="bg-gradient-to-b from-[#D8CCFF] to-[#FF784F] bg-clip-text text-[130px] font-black text-transparent sm:text-[155px]">
                          {name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </motion.div>

                  {/* HOLOGRAPHIC SHEEN */}

                  <motion.div
                    style={{ background: holoSheen }}
                    className="pointer-events-none absolute inset-0 z-10 mix-blend-screen"
                  />

                  {/* GLASS SWEEP */}

                  <motion.div
                    animate={
                      reduceMotion
                        ? {}
                        : { x: ["-160%", "260%"] }
                    }
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      repeatDelay: 3,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-y-0 z-10 w-[34%] skew-x-[-22deg] bg-gradient-to-r from-transparent via-white/[0.14] to-transparent"
                  />

                  {/* HUD STRIP */}

                  <div className="absolute left-4 right-4 top-4 z-20 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0B14]/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-[#D2C3FF] backdrop-blur-md">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF784F]" />
                      PLASMA.ACTIVE
                    </span>

                    <span className="rounded-full border border-[#A78BFA]/30 bg-[#0B0B14]/70 px-2.5 py-1 font-mono text-[9px] tracking-widest text-[#C4B5FD] backdrop-blur-md">
                      TAP SURGE
                    </span>
                  </div>

                  {/* VIEWFINDER CORNERS */}

                  <span className="pointer-events-none absolute left-4 top-12 h-3.5 w-3.5 border-l-2 border-t-2 border-[#FF784F]/75" />

                  <span className="pointer-events-none absolute right-4 top-12 h-3.5 w-3.5 border-r-2 border-t-2 border-[#A78BFA]/75" />

                  {/* BOTTOM GRADIENT */}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/25 to-transparent" />
                </div>

                {/* FLOATING NAMEPLATE */}

                <div
                  style={{ transform: "translateZ(54px)" }}
                  className="absolute -bottom-6 left-4 right-4 z-30 rounded-2xl border border-white/20 bg-[#131322]/90 p-3.5 text-center shadow-[0_26px_55px_rgba(0,0,0,0.88)] backdrop-blur-2xl sm:left-5 sm:right-5 sm:p-4"
                >
                  <div className="mx-auto mb-2 h-[2px] w-12 rounded-full bg-gradient-to-r from-[#FF784F] to-[#A78BFA]" />

                  <div className="flex items-center justify-center gap-1.5">
                    <FaHandSparkles className="text-[9px] text-[#FF784F]" />

                    <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-[#FF9878] sm:text-[10px]">
                      Innovator &amp; Builder
                    </p>

                    <FaHandSparkles className="text-[9px] text-[#A78BFA]" />
                  </div>

                  <h3 className="mt-1 text-xl font-black tracking-tight text-white sm:text-2xl">
                    {name}
                  </h3>

                  <div className="mt-2 flex items-center justify-center gap-1">
                    {[0.45, 0.95, 0.65, 1, 0.55, 0.85, 0.4].map(
                      (h, i) => (
                        <motion.span
                          key={i}
                          animate={
                            reduceMotion
                              ? {}
                              : { scaleY: [0.3, h, 0.3] }
                          }
                          transition={{
                            duration: 1.35,
                            delay: i * 0.11,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="h-2 w-[2px] origin-bottom rounded-full bg-gradient-to-t from-[#FF784F] to-[#A78BFA]"
                        />
                      )
                    )}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* FLOATING EXPERTISE CARDS */}

            {expertiseNodes.map((node) => (
              <OrbitNodeCard
                key={node.title}
                node={node}
                smoothX={smoothX}
                smoothY={smoothY}
                reduceMotion={reduceMotion}
              />
            ))}
          </motion.div>
        </div>

        {/* BOTTOM SCROLL BAR */}

        <div className="mt-16 flex items-center justify-between border-t border-white/10 pt-6">
          <a
            href="#about"
            className="group inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45 transition hover:text-[#A78BFA]"
          >
            <motion.span
              animate={reduceMotion ? {} : { y: [0, 5, 0] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#141421]/70 transition group-hover:border-[#A78BFA] group-hover:text-[#A78BFA]"
            >
              <FaArrowDown />
            </motion.span>

            <span>Scroll Down</span>
          </a>

          <div className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-white/30 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF784F]" />
            <span>Interactive 3D Portfolio</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
