import { useState, useRef, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from "framer-motion";
import {
  FaPaperPlane,
  FaEnvelope,
  FaGithub,
  FaLinkedin,
  FaArrowUpRightFromSquare,
  FaCheck,
  FaCopy,
  FaCircleExclamation,
  FaRocket,
  FaRobot,
  FaCode,
  FaBolt,
  FaRotateLeft,
  FaWandMagicSparkles,
  FaSignal,
} from "react-icons/fa6";
import API from "../services/api";

const EMAIL = "rahulr21954@gmail.com";

const topics = [
  { label: "Product Build", icon: FaRocket, color: "#A78BFA" },
  { label: "AI & Robotics", icon: FaRobot, color: "#F472B6" },
  { label: "Full-Stack Web", icon: FaCode, color: "#38BDF8" },
  { label: "Collaboration", icon: FaBolt, color: "#FF784F" },
];

const containerStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.08 },
  },
};

const fadeBlurUp = {
  hidden: { opacity: 0, y: 26, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lastSent, setLastSent] = useState({ name: "", subject: "" });
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [energyPulse, setEnergyPulse] = useState(0);
  const [istTime, setIstTime] = useState("");

  const pulseTimer = useRef(null);
  const formCardRef = useRef(null);

  // Live IST Clock for Interactive Node HUD
  useEffect(() => {
    const updateTime = () => {
      try {
        setIstTime(
          new Date().toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          })
        );
      } catch {
        setIstTime("12:00:00");
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Validation Checks for Live Checkmarks & Readiness Score
  const isNameValid = form.name.trim().length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const isSubjectValid = form.subject.trim().length >= 3;
  const isMessageValid = form.message.trim().length >= 10;

  const readinessScore =
    (isNameValid ? 25 : 0) +
    (isEmailValid ? 25 : 0) +
    (isSubjectValid ? 25 : 0) +
    (isMessageValid ? 25 : 0);

  // Global Mouse Tracking
  const globalMouseX = useMotionValue(-500);
  const globalMouseY = useMotionValue(-500);

  // Form Card 3D Tilt + Internal Spotlight
  const formMouseX = useMotionValue(320);
  const formMouseY = useMotionValue(260);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);

  const smoothRotateX = useSpring(useTransform(tiltY, [-340, 340], [5, -5]), {
    stiffness: 180,
    damping: 24,
  });
  const smoothRotateY = useSpring(useTransform(tiltX, [-340, 340], [-5, 5]), {
    stiffness: 180,
    damping: 24,
  });

  const formSpotlight = useMotionTemplate`
    radial-gradient(
      460px circle at ${formMouseX}px ${formMouseY}px,
      rgba(167, 139, 250, 0.14),
      rgba(244, 114, 182, 0.06) 45%,
      transparent 80%
    )
  `;

  const handleSectionMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    globalMouseX.set(e.clientX - rect.left);
    globalMouseY.set(e.clientY - rect.top);
  };

  const handleFormMouseMove = (e) => {
    if (!formCardRef.current) return;
    const rect = formCardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    formMouseX.set(x);
    formMouseY.set(y);
    tiltX.set(x - rect.width / 2);
    tiltY.set(y - rect.height / 2);
  };

  const handleFormMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const triggerEnergy = (strength = 1) => {
    setEnergyPulse(strength);
    clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => setEnergyPulse(0), 500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    triggerEnergy(0.9);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      triggerEnergy(1.4);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Unable to copy email.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");
    setEnergyPulse(1.8);

    const snapshot = { name: form.name, subject: form.subject };

    try {
      await Promise.all([
        API.post("/contact", form),
        new Promise((r) => setTimeout(r, 950)),
      ]);
      setLastSent(snapshot);
      setSubmitted(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again later."
      );
    } finally {
      setLoading(false);
      setEnergyPulse(0);
    }
  };

  const msgRatio = Math.min(1, form.message.length / 400);
  const ringCircumference = 2 * Math.PI * 10;

  return (
    <section
      id="contact"
      onMouseMove={handleSectionMouseMove}
      className="relative min-h-screen overflow-hidden bg-[#04040A] px-5 py-28 text-white sm:px-10 lg:px-16"
    >
      {/* 1. SUBTLE GRAIN + RADIAL DOT MATRIX */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(#A78BFA 1px, transparent 1px)",
          backgroundSize: "38px 38px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 80%)",
        }}
      />

      {/* 2. MORPHING VOLUMETRIC AURORA BLOBS */}
      <motion.div
        animate={{
          x: [-50, 70, -50],
          y: [-30, 50, -30],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-40 top-16 h-[540px] w-[540px] rounded-full bg-[#7C3AED]/20 blur-[160px]"
      />
      <motion.div
        animate={{
          x: [50, -70, 50],
          y: [30, -50, 30],
          scale: [1.15, 0.92, 1.15],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-40 bottom-10 h-[540px] w-[540px] rounded-full bg-[#FF6B4A]/18 blur-[160px]"
      />

      {/* 3. GLOBAL CURSOR AURA */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              680px circle at ${globalMouseX}px ${globalMouseY}px,
              rgba(139, 92, 246, 0.08),
              transparent 75%
            )
          `,
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* HEADER */}
        <motion.div
          variants={containerStagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          className="mb-16 max-w-4xl"
        >
          <motion.div
            variants={fadeBlurUp}
            className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 backdrop-blur-xl"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="text-xs font-medium tracking-wide text-[#D8D3E5]">
              Available for freelance & full-time roles
            </span>
          </motion.div>

          <motion.h2
            variants={fadeBlurUp}
            className="font-['Space_Grotesk'] text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl"
          >
            Let’s craft something{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-[#A78BFA] via-[#F472B6] to-[#FF784F] bg-clip-text text-transparent">
                unforgettable.
              </span>
              <motion.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 1.1,
                  delay: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute -bottom-1.5 left-0 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF784F]"
              />
            </span>
          </motion.h2>

          <motion.p
            variants={fadeBlurUp}
            className="mt-6 max-w-xl text-base leading-7 text-[#9892AC]"
          >
            Have an ambitious idea, product roadmap, or technical challenge?
            Send a message and let’s build it with precision.
          </motion.p>
        </motion.div>

        {/* MAIN BENTO + MESSAGE CONSOLE GRID */}
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* ==============================================================
              LEFT COLUMN: ULTRA-INTERACTIVE NODE + 3 BENTO SECTIONS (5 Cols)
          ============================================================== */}
          <motion.div
            variants={containerStagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="flex flex-col justify-between gap-5 lg:col-span-5"
          >
            {/* 1. ADVANCED INTERACTIVE 3D HOLOGRAPHIC NODE */}
            <SpotlightBentoCard
              glowColor="rgba(167, 139, 250, 0.35)"
              className="min-h-[330px] p-6"
            >
              {/* Top Telemetry HUD */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3 py-1 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A78BFA]" />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E2D9FF]">
                    Quantum Node // 01
                  </span>
                </div>

                {/* Live Animated Audio/Signal Equalizer */}
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1">
                  <div className="flex h-3 items-end gap-[2.5px]">
                    {[0.4, 0.9, 0.6, 1, 0.5].map((h, i) => (
                      <motion.span
                        key={i}
                        animate={{
                          height: ["30%", `${h * 100}%`, "40%"],
                        }}
                        transition={{
                          duration: 0.9 + i * 0.15,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="w-[2px] rounded-full bg-emerald-400"
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[10px] font-bold text-emerald-400">
                    SYNCED
                  </span>
                </div>
              </div>

              {/* Center 3D Interactive Holographic Sphere */}
              <div className="relative my-2 flex items-center justify-center">
                {/* Ambient Core Halo */}
                <div className="pointer-events-none absolute h-36 w-36 rounded-full bg-gradient-to-tr from-[#A78BFA]/25 via-[#F472B6]/15 to-[#FF784F]/20 blur-2xl" />
                <HolographicSphereCanvas pulse={energyPulse} />
              </div>

              {/* Bottom Interactive HUD */}
              <div className="relative z-10 flex items-end justify-between border-t border-white/[0.08] pt-4">
                <div>
                  <p className="font-['Space_Grotesk'] text-base font-bold text-white">
                    Global Neural Uplink
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#8A849E]">
                    Drag to orbit • Click to emit pulse
                  </p>
                </div>
                <div className="text-right font-mono">
                  <span className="block text-[10px] text-[#6E6882]">
                    IST (UTC+5:30)
                  </span>
                  <span className="text-xs font-semibold text-[#C4B5FD]">
                    {istTime || "12:00:00"}
                  </span>
                </div>
              </div>
            </SpotlightBentoCard>

            {/* 2. BENTO SECTION 1: DIRECT INBOX (EMAIL) */}
            <SpotlightBentoCard
              glowColor="rgba(244, 114, 182, 0.35)"
              className="p-5"
            >
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A78BFA] via-[#F472B6] to-[#FF784F] text-lg text-[#04040A] shadow-[0_0_25px_rgba(244,114,182,0.4)] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                    <FaEnvelope />
                    <span className="absolute -right-1 -top-1 flex h-3 w-3">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#0B0B15] bg-emerald-400" />
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#9892AC]">
                        Direct Inbox
                      </span>
                      <span className="rounded-md bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-400">
                        &lt; 24H REPLY
                      </span>
                    </div>
                    <a
                      href={`mailto:${EMAIL}`}
                      className="mt-0.5 block font-['Space_Grotesk'] text-base font-bold text-white transition hover:text-[#F472B6]"
                    >
                      {EMAIL}
                    </a>
                  </div>
                </div>

                <div className="relative">
                  <AnimatePresence>
                    {copied && (
                      <motion.span
                        initial={{ opacity: 0, y: 6, scale: 0.85 }}
                        animate={{ opacity: 1, y: -30, scale: 1 }}
                        exit={{ opacity: 0, y: -40, scale: 0.85 }}
                        className="pointer-events-none absolute -top-1 right-0 whitespace-nowrap rounded-lg bg-emerald-400 px-2.5 py-1 font-mono text-[10px] font-bold text-[#04040A] shadow-lg"
                      >
                        Copied!
                      </motion.span>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="button"
                    onClick={handleCopy}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.92 }}
                    className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:border-[#F472B6]/60 hover:bg-[#F472B6]/15"
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {copied ? (
                        <motion.span
                          key="copied"
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -12, opacity: 0 }}
                          className="flex items-center gap-1.5 text-emerald-400"
                        >
                          <FaCheck />
                          <span>Copied</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -12, opacity: 0 }}
                          className="flex items-center gap-1.5"
                        >
                          <FaCopy />
                          <span>Copy</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
              </div>
            </SpotlightBentoCard>

            {/* 3. BENTO SECTION 2: GITHUB DEVELOPER LAB CARD */}
            <MagneticBentoLink
              href="https://github.com/rahulr21954-create"
              glowColor="rgba(167, 139, 250, 0.4)"
              accent="#A78BFA"
              icon={FaGithub}
              title="GitHub"
              subtitle="@yourusername • Open Source & AI"
              badge="CODE LABS"
              extraVisual={
                /* Live Animated Mini Contribution Graph */
                <div className="hidden items-center gap-1 sm:flex">
                  {[0.3, 0.8, 0.5, 1, 0.7, 0.9].map((op, idx) => (
                    <motion.span
                      key={idx}
                      animate={{ opacity: [op * 0.45, op, op * 0.45] }}
                      transition={{
                        duration: 1.8,
                        delay: idx * 0.2,
                        repeat: Infinity,
                      }}
                      className="h-3 w-1.5 rounded-sm bg-[#A78BFA]"
                    />
                  ))}
                </div>
              }
            />

            {/* 4. BENTO SECTION 3: LINKEDIN EXECUTIVE NETWORK CARD */}
            <MagneticBentoLink
              href="https://www.linkedin.com/in/rahul-78507339a/"
              glowColor="rgba(56, 189, 248, 0.4)"
              accent="#38BDF8"
              icon={FaLinkedin}
              title="LinkedIn"
              subtitle="in/yourusername • Let's Connect"
              badge="NETWORK"
              extraVisual={
                /* Live Expanding Network Ping */
                <div className="hidden items-center gap-1.5 rounded-full border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-2.5 py-1 sm:flex">
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#38BDF8]" />
                  <span className="font-mono text-[9px] font-semibold text-[#7DD3FC]">
                    ACTIVE
                  </span>
                </div>
              }
            />
          </motion.div>

          {/* ==============================================================
              RIGHT COLUMN: ULTRA-ADVANCED MESSAGE CONSOLE CARD (7 Cols)
          ============================================================== */}
          <div style={{ perspective: 1500 }} className="lg:col-span-7">
            <motion.div
              ref={formCardRef}
              onMouseMove={handleFormMouseMove}
              onMouseLeave={handleFormMouseLeave}
              style={{
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
                transformStyle: "preserve-3d",
              }}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="group relative h-full rounded-[32px] p-[1.5px] shadow-[0_35px_110px_-20px_rgba(124,58,237,0.32)]"
            >
              {/* Continuous Rotating Conic Neon Border */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[32px]">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: loading ? 2 : 9,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute -inset-full bg-[conic-gradient(from_0deg,transparent_0deg,#A78BFA_75deg,#F472B6_145deg,transparent_220deg,#FF784F_295deg,transparent_360deg)] opacity-85"
                />
              </div>

              {/* Glass Surface */}
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[30.5px] bg-[#090912]/95 p-7 backdrop-blur-3xl sm:p-10">
                {/* Dynamic Mouse Spotlight Inside Message Card */}
                <motion.div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: formSpotlight }}
                />

                {/* Top Specular Glass Edge Highlight */}
                <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

                <div className="relative z-10">
                  <AnimatePresence mode="wait">
                    {submitted ? (
                      /* 3D HOLOGRAPHIC FLIP + PARTICLE BURST RECEIPT */
                      <motion.div
                        key="success-view"
                        initial={{ opacity: 0, rotateY: -90, scale: 0.9 }}
                        animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                        exit={{ opacity: 0, rotateY: 90, scale: 0.9 }}
                        transition={{
                          type: "spring",
                          stiffness: 160,
                          damping: 18,
                        }}
                        className="flex min-h-[520px] flex-col items-center justify-center text-center"
                      >
                        <div className="relative mb-8 flex items-center justify-center">
                          {Array.from({ length: 16 }).map((_, idx) => {
                            const angle = (idx * 360) / 16;
                            const rad = (angle * Math.PI) / 180;
                            return (
                              <motion.span
                                key={idx}
                                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                                animate={{
                                  x: Math.cos(rad) * 95,
                                  y: Math.sin(rad) * 95,
                                  scale: 0,
                                  opacity: 0,
                                }}
                                transition={{
                                  duration: 0.95,
                                  delay: 0.1,
                                  ease: "easeOut",
                                }}
                                className="pointer-events-none absolute h-2 w-2 rounded-full bg-gradient-to-r from-emerald-300 to-[#A78BFA]"
                              />
                            );
                          })}

                          <motion.div
                            animate={{
                              scale: [1, 1.75, 1],
                              opacity: [0.55, 0, 0.55],
                            }}
                            transition={{ duration: 2.2, repeat: Infinity }}
                            className="absolute h-24 w-24 rounded-full bg-emerald-400/25"
                          />

                          <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 220,
                              delay: 0.1,
                            }}
                            className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-400 to-teal-300 text-4xl text-[#04040A] shadow-[0_0_55px_rgba(52,211,153,0.65)]"
                          >
                            <FaCheck />
                          </motion.div>
                        </div>

                        <span className="mb-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-400">
                          DISPATCH CONFIRMED
                        </span>

                        <h3 className="mt-2 font-['Space_Grotesk'] text-3xl font-bold sm:text-4xl">
                          Message Transmitted!
                        </h3>

                        <p className="mt-3 max-w-md text-sm leading-6 text-[#9892AC]">
                          Thanks{" "}
                          <span className="font-semibold text-white">
                            {lastSent.name || "there"}
                          </span>
                          ! Your inquiry regarding{" "}
                          <span className="font-semibold text-[#C4B5FD]">
                            {lastSent.subject || "your project"}
                          </span>{" "}
                          has been received. I’ll reply within 24 hours.
                        </p>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSubmitted(false)}
                          className="mt-8 flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#A78BFA] hover:bg-[#A78BFA]/20"
                        >
                          <FaRotateLeft />
                          <span>Send Another Message</span>
                        </motion.button>
                      </motion.div>
                    ) : (
                      /* INTERACTIVE MESSAGE FORM */
                      <motion.form
                        key="form-view"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onSubmit={handleSubmit}
                        className="space-y-6"
                      >
                        {/* Form Header + Live Signal Readiness Gauge */}
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.07] pb-5">
                          <div>
                            <div className="mb-1.5 flex items-center gap-2">
                              <FaWandMagicSparkles className="text-xs text-[#A78BFA]" />
                              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#A78BFA]">
                                Direct Dispatch Console
                              </span>
                            </div>
                            <h3 className="font-['Space_Grotesk'] text-2xl font-bold sm:text-3xl">
                              Start a conversation
                            </h3>
                          </div>

                          {/* Live Signal Readiness Pill */}
                          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2 backdrop-blur-md">
                            <FaSignal
                              className={`text-xs transition-colors ${
                                readinessScore === 100
                                  ? "text-emerald-400"
                                  : "text-[#A78BFA]"
                              }`}
                            />
                            <div>
                              <div className="flex items-center justify-between gap-3 font-mono text-[10px]">
                                <span className="text-[#7E7891]">READINESS</span>
                                <span
                                  className={
                                    readinessScore === 100
                                      ? "font-bold text-emerald-400"
                                      : "font-semibold text-white"
                                  }
                                >
                                  {readinessScore}%
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
                                <motion.div
                                  animate={{ width: `${readinessScore}%` }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 200,
                                    damping: 22,
                                  }}
                                  className={`h-full rounded-full ${
                                    readinessScore === 100
                                      ? "bg-emerald-400"
                                      : "bg-gradient-to-r from-[#A78BFA] to-[#FF784F]"
                                  }`}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Gliding Pill Topic Selector */}
                        <div>
                          <span className="mb-2.5 block font-mono text-[10px] font-semibold uppercase tracking-widest text-[#7E7891]">
                            Quick Topic Select
                          </span>
                          <div className="flex flex-wrap gap-2.5">
                            {topics.map((topic) => {
                              const Icon = topic.icon;
                              const active = form.subject === topic.label;
                              return (
                                <motion.button
                                  key={topic.label}
                                  type="button"
                                  whileHover={{ y: -2 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => {
                                    setForm((prev) => ({
                                      ...prev,
                                      subject: topic.label,
                                    }));
                                    triggerEnergy(1.1);
                                  }}
                                  className={`relative flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                                    active
                                      ? "border-white/40 text-white"
                                      : "border-white/10 bg-white/[0.03] text-[#9892AC] hover:border-white/25 hover:text-white"
                                  }`}
                                >
                                  {active && (
                                    <motion.span
                                      layoutId="topicGlidePill"
                                      transition={{
                                        type: "spring",
                                        stiffness: 380,
                                        damping: 28,
                                      }}
                                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#A78BFA]/30 to-[#FF784F]/25 shadow-[0_0_25px_rgba(167,139,250,0.35)]"
                                    />
                                  )}
                                  <Icon style={{ color: topic.color }} />
                                  <span>{topic.label}</span>
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Name & Email with Live Checkmarks */}
                        <div className="grid gap-5 sm:grid-cols-2">
                          <GlassInput
                            label="Your Name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            onFocus={() => setFocusedField("name")}
                            onBlur={() => setFocusedField(null)}
                            isFocused={focusedField === "name"}
                            isValid={isNameValid}
                            placeholder="Aarav Sharma"
                            required
                          />
                          <GlassInput
                            label="Email Address"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            onFocus={() => setFocusedField("email")}
                            onBlur={() => setFocusedField(null)}
                            isFocused={focusedField === "email"}
                            isValid={isEmailValid}
                            placeholder="aarav@example.com"
                            required
                          />
                        </div>

                        {/* Subject */}
                        <GlassInput
                          label="Subject"
                          name="subject"
                          value={form.subject}
                          onChange={handleChange}
                          onFocus={() => setFocusedField("subject")}
                          onBlur={() => setFocusedField(null)}
                          isFocused={focusedField === "subject"}
                          isValid={isSubjectValid}
                          placeholder="What are we building together?"
                          required
                        />

                        {/* Message Box with Cyber Brackets & Progress Ring */}
                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <label
                              htmlFor="contact-message"
                              className={`text-xs font-semibold uppercase tracking-wider transition-colors ${
                                focusedField === "message"
                                  ? "text-[#A78BFA]"
                                  : "text-[#9892AC]"
                              }`}
                            >
                              Message
                            </label>

                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] text-[#6D6782]">
                                {form.message.length}/3000
                              </span>
                              <svg className="h-6 w-6 -rotate-90">
                                <circle
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="rgba(255,255,255,0.1)"
                                  strokeWidth="2.5"
                                  fill="none"
                                />
                                <motion.circle
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke={
                                    isMessageValid ? "#34D399" : "#A78BFA"
                                  }
                                  strokeWidth="2.5"
                                  fill="none"
                                  strokeDasharray={ringCircumference}
                                  animate={{
                                    strokeDashoffset:
                                      ringCircumference * (1 - msgRatio),
                                  }}
                                />
                              </svg>
                            </div>
                          </div>

                          <div className="relative">
                            {focusedField === "message" && (
                              <motion.div
                                layoutId="inputFocusAura"
                                transition={{
                                  type: "spring",
                                  stiffness: 350,
                                  damping: 30,
                                }}
                                className="pointer-events-none absolute -inset-[2px] rounded-xl bg-gradient-to-r from-[#A78BFA]/55 via-[#F472B6]/40 to-[#FF784F]/55 blur-[2px]"
                              />
                            )}

                            {/* Animated Cyber Corner Brackets on Focus */}
                            <span
                              className={`pointer-events-none absolute left-2 top-2 z-10 h-2.5 w-2.5 border-l-2 border-t-2 transition-all duration-300 ${
                                focusedField === "message"
                                  ? "border-[#A78BFA] opacity-100"
                                  : "border-white/20 opacity-0"
                              }`}
                            />
                            <span
                              className={`pointer-events-none absolute bottom-3 right-2 z-10 h-2.5 w-2.5 border-b-2 border-r-2 transition-all duration-300 ${
                                focusedField === "message"
                                  ? "border-[#FF784F] opacity-100"
                                  : "border-white/20 opacity-0"
                              }`}
                            />

                            <textarea
                              id="contact-message"
                              name="message"
                              value={form.message}
                              onChange={handleChange}
                              onFocus={() => setFocusedField("message")}
                              onBlur={() => setFocusedField(null)}
                              rows={4}
                              maxLength={3000}
                              required
                              placeholder="Share your vision, timeline, and goals..."
                              className="relative w-full resize-y rounded-xl border border-white/10 bg-[#05050C] px-4 py-3.5 text-sm leading-6 text-white outline-none transition placeholder:text-[#4B465C] focus:border-[#A78BFA]"
                            />
                          </div>
                        </div>

                        {/* Error Alert */}
                        <AnimatePresence>
                          {error && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="flex items-center gap-2.5 overflow-hidden rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300"
                            >
                              <FaCircleExclamation className="shrink-0" />
                              <span>{error}</span>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Liquid Morphing Submit Button */}
                        <div className="flex justify-center pt-1">
                          <motion.button
                            type="submit"
                            disabled={loading}
                            layout
                            whileHover={{ scale: loading ? 1 : 1.02 }}
                            whileTap={{ scale: loading ? 1 : 0.97 }}
                            transition={{
                              type: "spring",
                              stiffness: 300,
                              damping: 25,
                            }}
                            className={`group relative flex items-center justify-center gap-3 overflow-hidden bg-gradient-to-r from-[#A78BFA] via-[#F472B6] to-[#FF784F] font-bold text-[#04040A] shadow-[0_15px_40px_-10px_rgba(244,114,182,0.55)] transition-all disabled:cursor-not-allowed ${
                              loading
                                ? "h-14 w-14 rounded-full p-0"
                                : "h-14 w-full rounded-xl px-6 text-sm"
                            }`}
                          >
                            {!loading && (
                              <motion.span
                                animate={{ x: ["-150%", "250%"] }}
                                transition={{
                                  duration: 2.4,
                                  repeat: Infinity,
                                  repeatDelay: 1.8,
                                  ease: "easeInOut",
                                }}
                                className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/45 to-transparent"
                              />
                            )}

                            {loading ? (
                              <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#04040A] border-t-transparent" />
                            ) : (
                              <>
                                <span>Send Message</span>
                                <FaPaperPlane className="transition-transform duration-300 group-hover:translate-x-1.5 group-hover:-translate-y-1.5" />
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   1. PROXIMITY SPOTLIGHT BENTO WRAPPER (GLOWING BORDER + INNER AURA)
============================================================================ */
function SpotlightBentoCard({
  children,
  className = "",
  glowColor = "rgba(167, 139, 250, 0.35)",
}) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMove = ({ currentTarget, clientX, clientY }) => {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  };

  const borderGlow = useMotionTemplate`
    radial-gradient(
      260px circle at ${mouseX}px ${mouseY}px,
      ${glowColor},
      transparent 80%
    )
  `;

  const innerSpotlight = useMotionTemplate`
    radial-gradient(
      320px circle at ${mouseX}px ${mouseY}px,
      rgba(255, 255, 255, 0.06),
      transparent 80%
    )
  `;

  return (
    <motion.div
      variants={fadeBlurUp}
      onMouseMove={handleMove}
      className="group relative rounded-3xl p-[1px] transition-transform duration-300 hover:-translate-y-0.5"
    >
      {/* Dynamic Cursor Border Beam */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: borderGlow }}
      />

      <div
        className={`relative flex h-full flex-col justify-between overflow-hidden rounded-[23px] border border-white/[0.08] bg-[#0B0B15]/90 backdrop-blur-2xl ${className}`}
      >
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: innerSpotlight }}
        />
        {children}
      </div>
    </motion.div>
  );
}

/* ============================================================================
   2. ADVANCED 3D HOLOGRAPHIC SPHERE (DRAG INERTIA + CLICK SHOCKWAVE + ORBIT)
============================================================================ */
function HolographicSphereCanvas({ pulse }) {
  const canvasRef = useRef(null);
  const pulseRef = useRef(pulse);
  const shockwaveRef = useRef(0);

  useEffect(() => {
    pulseRef.current = pulse;
    if (pulse > 0) shockwaveRef.current = 1;
  }, [pulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let rafId;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 250;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    // Build 115 Fibonacci Sphere Points
    const numPoints = 115;
    const points = [];
    const phi = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < numPoints; i++) {
      const y = 1 - (i / (numPoints - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = phi * i;
      points.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        color:
          i % 4 === 0 ? "#FF784F" : i % 3 === 0 ? "#38BDF8" : "#A78BFA",
      });
    }

    let angleY = 0;
    let angleX = 0.28;
    let velY = 0.007;
    let velX = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let orbitAngle = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      shockwaveRef.current = 1; // Trigger shockwave ripple on click
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.006;
      velX = dy * 0.006;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const render = () => {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;

      // Smooth inertia damping back to base spin
      if (!isDragging) {
        velY += (0.007 - velY) * 0.04;
        velX *= 0.94;
      }
      const boost = 1 + pulseRef.current * 2;
      angleY += velY * boost;
      angleX += velX;
      orbitAngle += 0.025;

      // Decay shockwave
      if (shockwaveRef.current > 0.01) {
        shockwaveRef.current *= 0.94;
      } else {
        shockwaveRef.current = 0;
      }

      const wave = shockwaveRef.current;
      const baseRadius = 74 + wave * 12;

      // 1. Draw Glowing Holographic Core
      const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
      coreGrad.addColorStop(0, "rgba(167, 139, 250, 0.35)");
      coreGrad.addColorStop(0.5, "rgba(244, 114, 182, 0.12)");
      coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.fill();

      // 2. Draw Tilted Equatorial Orbital Ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius + 22, 24, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(167, 139, 250, 0.24)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Orbiting Satellite Beacon
      const satX = Math.cos(orbitAngle) * (baseRadius + 22);
      const satY = Math.sin(orbitAngle) * 24;
      ctx.beginPath();
      ctx.arc(satX, satY, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#FF784F";
      ctx.fill();
      ctx.restore();

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = points.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        // Apply ripple displacement along Y
        const rippleOffset =
          wave > 0 ? Math.sin(p.y * 5 + wave * 10) * wave * 6 : 0;
        const r = baseRadius + rippleOffset;

        const scale = 230 / (230 - z2 * r);
        return {
          px: cx + x1 * r * scale,
          py: cy + y2 * r * scale,
          z: z2,
          scale,
          color: p.color,
        };
      });

      // 3. Neural Connecting Filaments
      for (let i = 0; i < projected.length; i++) {
        if (projected[i].z < -0.15) continue;
        for (let j = i + 1; j < projected.length; j++) {
          if (projected[j].z < -0.15) continue;
          const dist = Math.hypot(
            projected[i].px - projected[j].px,
            projected[i].py - projected[j].py
          );
          if (dist < 32) {
            ctx.beginPath();
            ctx.moveTo(projected[i].px, projected[i].py);
            ctx.lineTo(projected[j].px, projected[j].py);
            ctx.strokeStyle = wave > 0.2 ? "#38BDF8" : "#A78BFA";
            ctx.globalAlpha = (1 - dist / 32) * (0.24 + wave * 0.25);
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // 4. Depth-Sorted Glowing Nodes
      projected
        .sort((a, b) => a.z - b.z)
        .forEach((p) => {
          const alpha = Math.max(0.18, (p.z + 1) / 2);
          ctx.beginPath();
          ctx.arc(
            p.px,
            p.py,
            Math.max(1.1, (2.1 + wave * 1.2) * p.scale),
            0,
            Math.PI * 2
          );
          ctx.fillStyle = p.color;
          ctx.globalAlpha = alpha;
          ctx.fill();
        });

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: 250, height: 250, touchAction: "none" }}
      className="cursor-grab active:cursor-grabbing"
    />
  );
}

/* ============================================================================
   3. DUAL-LAYER MAGNETIC BENTO SOCIAL CARD
============================================================================ */
function MagneticBentoLink({
  href,
  glowColor,
  accent,
  icon: Icon,
  title,
  subtitle,
  badge,
  extraVisual,
}) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const cardX = useSpring(x, { stiffness: 220, damping: 20 });
  const cardY = useSpring(y, { stiffness: 220, damping: 20 });
  const iconX = useSpring(useTransform(x, (v) => v * 1.5), {
    stiffness: 220,
    damping: 20,
  });
  const iconY = useSpring(useTransform(y, (v) => v * 1.5), {
    stiffness: 220,
    damping: 20,
  });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) * 0.08);
    y.set((e.clientY - rect.top - rect.height / 2) * 0.08);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      variants={fadeBlurUp}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: cardX, y: cardY }}
      whileTap={{ scale: 0.985 }}
    >
      <SpotlightBentoCard glowColor={glowColor} className="p-5">
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="relative z-10 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-4">
            <motion.div
              style={{ x: iconX, y: iconY, color: accent }}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-xl transition-transform duration-300 group-hover:scale-110"
            >
              <Icon />
            </motion.div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-['Space_Grotesk'] text-base font-bold text-white">
                  {title}
                </h3>
                <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-[#AAA5BB]">
                  {badge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#847E99]">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {extraVisual}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.05] text-xs text-[#847E99] transition-all duration-300 group-hover:rotate-12 group-hover:bg-white group-hover:text-[#04040A]">
              <FaArrowUpRightFromSquare />
            </div>
          </div>
        </a>
      </SpotlightBentoCard>
    </motion.div>
  );
}

/* ============================================================================
   4. GLASS INPUT WITH SHARED AURA & LIVE VALIDATION CHECKMARK
============================================================================ */
function GlassInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  onFocus,
  onBlur,
  isFocused,
  isValid,
  placeholder,
  required,
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label
          htmlFor={`contact-${name}`}
          className={`text-xs font-semibold uppercase tracking-wider transition-colors ${
            isFocused ? "text-[#A78BFA]" : "text-[#9892AC]"
          }`}
        >
          {label}
        </label>

        <AnimatePresence>
          {isValid && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
              className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400/20 text-[9px] text-emerald-400"
            >
              <FaCheck />
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="relative">
        {isFocused && (
          <motion.div
            layoutId="inputFocusAura"
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="pointer-events-none absolute -inset-[2px] rounded-xl bg-gradient-to-r from-[#A78BFA]/55 via-[#F472B6]/40 to-[#FF784F]/55 blur-[2px]"
          />
        )}
        <input
          id={`contact-${name}`}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          maxLength={name === "subject" ? 150 : 120}
          className="relative w-full rounded-xl border border-white/10 bg-[#05050C] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#4B465C] focus:border-[#A78BFA]"
        />
      </div>
    </div>
  );
}

export default Contact;