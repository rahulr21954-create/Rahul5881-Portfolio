import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  FaArrowLeft,
  FaArrowRight,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaEnvelope,
  FaShield,
  FaFingerprint,
  FaCircleCheck,
  FaTriangleExclamation,
  FaKey,
} from "react-icons/fa6";

import API from "../services/api";

function AdminLogin() {
  const navigate = useNavigate();
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [focusedField, setFocusedField] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorShakeKey, setErrorShakeKey] = useState(0);

  // 3D Subtle Gyroscope Tilt & Cursor Spotlight
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 28 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 28 });
  const smoothNormX = useSpring(normX, { stiffness: 150, damping: 22 });
  const smoothNormY = useSpring(normY, { stiffness: 150, damping: 22 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [2.5, -2.5]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-2.5, 2.5]);

  const cardSpotlight = useMotionTemplate`radial-gradient(560px circle at ${smoothX}px ${smoothY}px, rgba(167, 139, 250, 0.14), transparent 72%)`;

  const handleCardMouseMove = (e) => {
    if (reduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);
    normX.set(x / rect.width - 0.5);
    normY.set(y / rect.height - 0.5);
  };

  const handleCardMouseLeave = () => {
    normX.set(0);
    normY.set(0);
  };

  const triggerError = (msg) => {
    setError(msg);
    setErrorShakeKey((prev) => prev + 1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handlePasswordKeyEvent = (e) => {
    if (typeof e.getModifierState === "function") {
      setCapsLockOn(e.getModifierState("CapsLock"));
    }
  };

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    formData.email.trim()
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      triggerError("Please enter both email and password.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      triggerError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/login", {
        email,
        password,
      });

      const { token, admin } = response.data;

      if (!token || !admin) {
        throw new Error("Invalid authentication response.");
      }

      localStorage.setItem("adminToken", token);

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to login. Please try again.";

      triggerError(message);
    } finally {
      setLoading(false);
    }
  };

  const scannerActive =
    loading || focusedField !== "" || formData.email.length > 0;

  return (
    <div
      style={{ perspective: 1600 }}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090912] px-5 py-12 text-[#F5F2FF] sm:px-8"
    >
      {/* Ambient Grid & Breathing Aurora Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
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
              : { scale: [1, 1.15, 1], opacity: [0.1, 0.17, 0.1] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-[#A78BFA] blur-[145px]"
        />

        <motion.div
          animate={
            reduceMotion
              ? {}
              : { scale: [1.12, 1, 1.12], opacity: [0.09, 0.16, 0.09] }
          }
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-40 -right-40 h-[480px] w-[480px] rounded-full bg-[#FF784F] blur-[145px]"
        />
      </div>

      {/* Back to Portfolio Pill */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-5 top-5 z-20 sm:left-10 sm:top-8"
      >
        <Link
          to="/"
          className="group inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#131320]/85 px-4 py-2 font-['Plus_Jakarta_Sans'] text-xs font-semibold text-[#B9B3CC] backdrop-blur-xl transition-all hover:border-[#A78BFA]/50 hover:text-white"
        >
          <FaArrowLeft
            size={11}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />
          <span>Back to portfolio</span>
        </Link>
      </motion.div>

      {/* Main 3D Holographic Login Vault Card */}
      <motion.div
        ref={cardRef}
        onMouseMove={handleCardMouseMove}
        onMouseLeave={handleCardMouseLeave}
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 28, scale: 0.97 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        style={
          reduceMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="group/vault relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#131320]/95 shadow-[0_32px_100px_rgba(0,0,0,0.85)] backdrop-blur-2xl lg:grid-cols-2"
      >
        {/* Top Luminous Edge Beam */}
        <div className="pointer-events-none absolute inset-x-12 top-0 z-30 h-[2px] bg-gradient-to-r from-transparent via-[#A78BFA] to-transparent opacity-80" />

        {/* Interactive Cursor Spotlight Overlay */}
        {!reduceMotion && (
          <motion.div
            style={{ background: cardSpotlight }}
            className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover/vault:opacity-100"
          />
        )}

        {/* ===================================================================== */}
        {/* LEFT PANEL: BIOMETRIC COMMAND VAULT                                   */}
        {/* ===================================================================== */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-gradient-to-br from-[#201A36] via-[#171528] to-[#11101D] p-12 lg:flex">
          {/* Counter-Rotating Radar Rings */}
          <motion.div
            animate={reduceMotion ? {} : { rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute -right-28 top-16 h-80 w-80 rounded-full border border-dashed border-[#A78BFA]/25"
          />
          <motion.div
            animate={reduceMotion ? {} : { rotate: -360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute -right-14 top-30 h-52 w-52 rounded-full border border-dotted border-[#FF784F]/25"
          />

          {/* Brand Header */}
          <div className="relative z-10">
            <Link
              to="/"
              className="inline-flex items-center gap-1 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white"
            >
              Rahul<span className="text-[#FF784F]">.</span>
            </Link>

            <p className="mt-2 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A78BFA]">
              Portfolio Management // OS
            </p>
          </div>

          {/* Interactive Biometric Fingerprint Scanner */}
          <div className="relative z-10 my-10">
            <div className="relative mb-8 inline-flex">
              {/* Outer Pulse Halo */}
              <motion.div
                animate={
                  reduceMotion
                    ? {}
                    : {
                        scale: scannerActive ? [1, 1.18, 1] : [1, 1.07, 1],
                        opacity: scannerActive ? [0.35, 0.7, 0.35] : [0.2, 0.35, 0.2],
                      }
                }
                transition={{
                  duration: loading ? 1.1 : 2.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#A78BFA]/30 to-[#FF784F]/30 blur-md"
              />

              <div
                className={`relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border bg-[#0E0E18]/90 text-4xl transition-colors duration-300 ${
                  loading
                    ? "border-[#FF784F] text-[#FF784F]"
                    : scannerActive
                    ? "border-[#A78BFA]/70 text-[#C4B5FD]"
                    : "border-[#A78BFA]/30 text-[#A78BFA]"
                }`}
              >
                <FaFingerprint />

                {/* Laser Biometric Scanline */}
                {!reduceMotion && (
                  <motion.div
                    animate={{ y: ["-120%", "120%"] }}
                    transition={{
                      duration: loading ? 0.9 : 2.4,
                      repeat: Infinity,
                      repeatType: "reverse",
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#FF784F] to-transparent shadow-[0_0_12px_#FF784F]"
                  />
                )}
              </div>
            </div>

            <h2 className="font-['Space_Grotesk'] text-4xl font-bold leading-[1.12] tracking-tight text-white">
              Your creative
              <br />
              space.
              <br />
              <span className="bg-gradient-to-r from-[#FF784F] to-[#FF9E80] bg-clip-text text-transparent">
                Your control.
              </span>
            </h2>

            <p className="mt-5 max-w-sm font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#AAA5BB]">
              Manage your projects, showcase your achievements, update your
              profile and keep your digital presence up to date.
            </p>
          </div>

          {/* Security Telemetry Footer */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-[#A78BFA]">
                <FaShield size={13} />
              </div>
              <div>
                <p className="font-['Plus_Jakarta_Sans'] text-xs font-semibold text-white">
                  Restricted Access
                </p>
                <p className="font-['JetBrains_Mono'] text-[10px] text-[#8E88A3]">
                  Authorized administrator only
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 font-['JetBrains_Mono'] text-[9px] font-semibold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              TLS Active
            </span>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* RIGHT PANEL: AUTHENTICATION FORM                                      */}
        {/* ===================================================================== */}
        <div className="relative z-10 flex items-center justify-center p-7 sm:p-12 lg:p-14">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link
                to="/"
                className="font-['Space_Grotesk'] text-3xl font-bold text-white"
              >
                Rahul<span className="text-[#FF784F]">.</span>
              </Link>
              <span className="rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-semibold text-[#C4B5FD]">
                ADMIN OS
              </span>
            </div>

            {/* Heading */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-8"
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/25 bg-[#A78BFA]/10 px-3.5 py-1.5 font-['JetBrains_Mono'] text-[11px] font-semibold tracking-wider text-[#C4B5FD]">
                <FaLock size={10} className="text-[#FF784F]" />
                <span>SECURE ADMIN ACCESS</span>
              </div>

              <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Welcome back
                <span className="text-[#FF784F]">.</span>
              </h1>

              <p className="mt-2.5 font-['Plus_Jakarta_Sans'] text-sm leading-6 text-[#9E99B0]">
                Enter your credentials to access your portfolio control center.
              </p>
            </motion.div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Field */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="email"
                    className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#C7C2D6]"
                  >
                    Email address
                  </label>
                  {isEmailValid && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-flex items-center gap-1 font-['JetBrains_Mono'] text-[10px] text-emerald-400"
                    >
                      <FaCircleCheck size={10} />
                      Valid format
                    </motion.span>
                  )}
                </div>

                <div
                  className={`group relative flex items-center gap-3 rounded-2xl border bg-[#0A0A13]/90 px-4 transition-all duration-300 ${
                    focusedField === "email"
                      ? "border-[#A78BFA]/70 shadow-[0_0_24px_rgba(167,139,250,0.16)]"
                      : "border-white/10 hover:border-white/20"
                  }`}
                >
                  <FaEnvelope
                    className={`shrink-0 transition-colors ${
                      focusedField === "email"
                        ? "text-[#A78BFA]"
                        : "text-[#6E6980]"
                    }`}
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="username"
                    placeholder="admin@example.com"
                    value={formData.email}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField("")}
                    onChange={handleChange}
                    className="w-full bg-transparent py-4 font-['Plus_Jakarta_Sans'] text-sm text-white outline-none placeholder:text-[#555068]"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="font-['Plus_Jakarta_Sans'] text-xs font-semibold uppercase tracking-wider text-[#C7C2D6]"
                  >
                    Password
                  </label>

                  <AnimatePresence>
                    {capsLockOn && (
                      <motion.span
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-['JetBrains_Mono'] text-[10px] text-amber-300"
                      >
                        <FaTriangleExclamation size={9} />
                        Caps Lock ON
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <div
                  className={`group relative flex items-center gap-3 rounded-2xl border bg-[#0A0A13]/90 px-4 transition-all duration-300 ${
                    focusedField === "password"
                      ? "border-[#FF784F]/70 shadow-[0_0_24px_rgba(255,120,79,0.15)]"
                      : "border-white/10 hover:border-white/20"
                  }`}
                >
                  <FaKey
                    className={`shrink-0 transition-colors ${
                      focusedField === "password"
                        ? "text-[#FF784F]"
                        : "text-[#6E6980]"
                    }`}
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => {
                      setFocusedField("");
                      setCapsLockOn(false);
                    }}
                    onKeyUp={handlePasswordKeyEvent}
                    onKeyDown={handlePasswordKeyEvent}
                    onChange={handleChange}
                    className="w-full bg-transparent py-4 font-['Plus_Jakarta_Sans'] text-sm text-white outline-none placeholder:text-[#555068]"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 rounded-lg p-1.5 text-[#777187] transition hover:bg-white/[0.06] hover:text-white"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                  </button>
                </div>
              </div>

              {/* Tactile Error Alert with Spring Shake */}
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    key={errorShakeKey}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{
                      opacity: 1,
                      x: [0, -8, 8, -5, 5, 0],
                    }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.4 }}
                    className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3.5 text-xs leading-5 text-red-300"
                    role="alert"
                  >
                    <FaTriangleExclamation
                      size={14}
                      className="mt-0.5 shrink-0 text-red-400"
                    />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button with Shimmer Sweep */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={reduceMotion || loading ? {} : { y: -2, scale: 1.01 }}
                whileTap={reduceMotion || loading ? {} : { scale: 0.98 }}
                className="group/btn relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#A78BFA] via-[#B79CFF] to-[#FF784F] py-4 font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#0B0B14] shadow-[0_14px_36px_rgba(167,139,250,0.28)] transition-shadow duration-300 hover:shadow-[0_18px_44px_rgba(255,120,79,0.38)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />

                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0B0B14]/30 border-t-[#0B0B14]" />
                    <span className="relative z-10">
                      Verifying Credentials...
                    </span>
                  </>
                ) : (
                  <>
                    <span className="relative z-10">Access Dashboard</span>
                    <FaArrowRight className="relative z-10 transition-transform duration-300 group-hover/btn:translate-x-1" />
                  </>
                )}
              </motion.button>
            </form>

            {/* Footer */}
            <div className="mt-8 border-t border-white/[0.08] pt-6 text-center">
              <p className="font-['JetBrains_Mono'] text-[11px] leading-6 text-[#6E6980]">
                This area is restricted to the portfolio owner.
                <br />
                Unauthorized access is not permitted.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default AdminLogin;