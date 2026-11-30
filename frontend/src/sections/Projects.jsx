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
  FaGithub,
  FaArrowUpRightFromSquare,
  FaFolderOpen,
  FaCode,
  FaMagnifyingGlass,
  FaXmark,
  FaStar,
  FaBolt,
  FaExpand,
  FaTerminal,
  FaChevronLeft,
  FaChevronRight,
  FaWandMagicSparkles,
  FaGrip,
  FaCube,
  FaImages,
  FaMicrochip,
  FaCopy,
  FaCheck,
  FaPlay,
  FaPause,
  FaCompass,
  FaArrowsRotate,
  FaLayerGroup,
} from "react-icons/fa6";
import API from "../services/api";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function getImageUrl(image) {
  if (!image) return "";
  const imagePath =
    typeof image === "string"
      ? image
      : image.url || image.path || image.filename || "";
  if (!imagePath) return "";
  if (imagePath.startsWith("http")) return imagePath;
  return `${API_ORIGIN}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
}

function getAllProjectImages(project) {
  const raw = [];
  if (project.thumbnail) raw.push(project.thumbnail);
  if (project.coverImage) raw.push(project.coverImage);
  if (Array.isArray(project.images)) raw.push(...project.images);
  if (project.image) raw.push(project.image);
  return [...new Set(raw.map(getImageUrl).filter(Boolean))];
}

function getTechLabel(tech) {
  if (!tech) return "";
  return typeof tech === "string" ? tech : tech.name || "";
}

// ============================================================================
// 1. LIVE 3D NEURAL CONSTELLATION & DEPTH PARTICLE CANVAS
// ============================================================================
function SpatialStarfieldCanvas({ reduceMotion }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frameId;
    let stars = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(115, Math.max(48, Math.floor(width / 11)));
      stars = Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * width * 1.5,
        y: (Math.random() - 0.5) * height * 1.5,
        z: Math.random() * 950 + 80,
        color: i % 3 === 0 ? "#FF784F" : i % 2 === 0 ? "#A78BFA" : "#FFFFFF",
      }));
    };

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 105,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 105,
      };
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const projected = [];

      stars.forEach((star) => {
        if (!reduceMotion) {
          star.z -= 1.5;
          if (star.z <= 25) {
            star.z = 1000;
            star.x = (Math.random() - 0.5) * width * 1.5;
            star.y = (Math.random() - 0.5) * height * 1.5;
          }
        }

        const perspective = 340 / star.z;
        const sx = cx + (star.x - pointerRef.current.x) * perspective;
        const sy = cy + (star.y - pointerRef.current.y) * perspective;
        const radius = Math.max(0.45, (1 - star.z / 1000) * 2.6);
        const alpha = Math.max(0.08, (1 - star.z / 1000) * 0.72);

        if (sx >= 0 && sx <= width && sy >= 0 && sy <= height) {
          projected.push({ sx, sy, color: star.color });
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fillStyle = star.color;
          ctx.globalAlpha = alpha;
          ctx.fill();
        }
      });

      for (let i = 0; i < projected.length; i += 2) {
        for (let j = i + 1; j < projected.length; j += 3) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.strokeStyle = projected[i].color;
            ctx.globalAlpha = (1 - dist / 110) * 0.16;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      if (!reduceMotion) {
        frameId = requestAnimationFrame(render);
      }
    };

    resize();
    render();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handleMove);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handleMove);
    };
  }, [reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-85"
    />
  );
}

// ============================================================================
// 2. KINETIC MASKED HEADLINE REVEAL
// ============================================================================
function MaskedTextLine({ children, delay = 0, className = "" }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className="block overflow-hidden pb-1">
      <motion.span
        initial={{ y: "108%", opacity: 0, rotateX: 25 }}
        whileInView={{ y: "0%", opacity: 1, rotateX: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{
          duration: 0.8,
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
// 3. MULTI-PLANE 3D HOLOGRAPHIC PROJECT CARD
// ============================================================================
function HolographicProjectCard({
  project,
  index,
  isCenter = true,
  isWideBento = false,
  onInspect,
  onSelectTech,
  activeTech,
}) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const imageUrls = useMemo(() => getAllProjectImages(project), [project]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [cardTab, setCardTab] = useState("summary");

  const technologies = Array.isArray(project.technologies)
    ? project.technologies
    : [];

  const isFeatured = Boolean(project.featured);
  const accent = isFeatured ? "#FF784F" : "#A78BFA";

  useEffect(() => {
    if (!autoPlay || !isCenter || imageUrls.length <= 1 || reduceMotion) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % imageUrls.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [autoPlay, isCenter, imageUrls.length, reduceMotion]);

  // 3D Gyroscope Tilt & Multi-Plane Parallax
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 300, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 300, damping: 26 });
  const smoothNormX = useSpring(normX, { stiffness: 180, damping: 20 });
  const smoothNormY = useSpring(normY, { stiffness: 180, damping: 20 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [7.5, -7.5]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-7.5, 7.5]);
  const badgeShiftX = useTransform(smoothNormX, [-0.5, 0.5], [-12, 12]);
  const badgeShiftY = useTransform(smoothNormY, [-0.5, 0.5], [-8, 8]);
  const inspectShiftX = useTransform(smoothNormX, [-0.5, 0.5], [10, -10]);

  const spotlightBg = useMotionTemplate`radial-gradient(480px circle at ${smoothX}px ${smoothY}px, ${
    isFeatured ? "rgba(255, 120, 79, 0.30)" : "rgba(167, 139, 250, 0.30)"
  }, transparent 72%)`;

  const foilGlareBg = useMotionTemplate`radial-gradient(300px circle at ${smoothX}px ${smoothY}px, rgba(255, 255, 255, 0.18), transparent 70%)`;

  const handleMouseMove = (e) => {
    if (reduceMotion || !isCenter || !cardRef.current) return;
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

  const nextSlide = (e) => {
    e.stopPropagation();
    setAutoPlay(false);
    setActiveSlide((prev) => (prev + 1) % imageUrls.length);
  };

  const prevSlide = (e) => {
    e.stopPropagation();
    setAutoPlay(false);
    setActiveSlide((prev) =>
      prev === 0 ? imageUrls.length - 1 : prev - 1
    );
  };

  const currentImageUrl = imageUrls[activeSlide] || "";

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        reduceMotion || !isCenter
          ? undefined
          : {
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }
      }
      className={`group relative overflow-hidden rounded-[32px] border bg-gradient-to-b from-[#1B1A33]/95 via-[#121222]/95 to-[#0B0B15]/95 shadow-[0_36px_110px_rgba(0,0,0,0.9)] backdrop-blur-2xl transition-colors duration-300 ${
        isCenter
          ? isFeatured
            ? "border-[#FF784F]/55 hover:border-[#FF784F]"
            : "border-[#A78BFA]/45 hover:border-[#A78BFA]"
          : "border-white/[0.08]"
      } ${
        isWideBento
          ? "md:col-span-2 lg:grid lg:grid-cols-[1.15fr_0.85fr]"
          : "flex h-full flex-col"
      }`}
    >
      {/* Top Laser Edge Accent */}
      <div
        className="pointer-events-none absolute inset-x-10 top-0 z-30 h-[2px] opacity-85 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
        }}
      />

      {/* Rotating Conic Plasma Rim on Active Hover */}
      {isCenter && (
        <div className="pointer-events-none absolute -inset-[1px] -z-10 rounded-[32px] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          <motion.div
            animate={reduceMotion ? {} : { rotate: 360 }}
            transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-[100%] bg-[conic-gradient(from_0deg,transparent_0deg,#FF784F_90deg,#A78BFA_180deg,transparent_270deg)] opacity-60"
          />
        </div>
      )}

      {/* 2-Axis Precision CAD Crosshair + Holographic Specular Glare */}
      {!reduceMotion && isCenter && (
        <div className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <motion.div
            style={{ background: spotlightBg }}
            className="absolute inset-0"
          />
          <motion.div
            style={{ background: foilGlareBg }}
            className="absolute inset-0"
          />
          <motion.div
            style={{ top: smoothY }}
            className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
          <motion.div
            style={{ left: smoothX }}
            className="absolute inset-y-0 w-[1px] bg-gradient-to-b from-transparent via-white/20 to-transparent"
          />
          <motion.div
            style={{ left: smoothX, top: smoothY }}
            className="h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/60 shadow-[0_0_14px_rgba(255,255,255,0.85)]"
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEWPORT PREVIEW WITH MULTI-IMAGE CAROUSEL                            */}
      {/* ===================================================================== */}
      <div
        onClick={() => isCenter && onInspect(project)}
        className={`relative overflow-hidden bg-gradient-to-br from-[#231D38] via-[#171426] to-[#0E0E18] ${
          isWideBento
            ? "aspect-[16/9] lg:aspect-auto lg:h-full"
            : "aspect-[16/9]"
        } ${isCenter ? "cursor-pointer" : ""}`}
      >
        {/* Top HUD Browser Bar */}
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between border-b border-white/[0.08] bg-[#0B0B14]/85 px-4 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#FF784F]/90" />
            <span className="h-2 w-2 rounded-full bg-[#A78BFA]/90" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
          </div>

          <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-[10px] tracking-widest text-white/65">
            {imageUrls.length > 1 && isCenter && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAutoPlay((p) => !p);
                  }}
                  aria-label={autoPlay ? "Pause slideshow" : "Auto-play"}
                  className="inline-flex items-center gap-1 rounded bg-white/[0.08] px-1.5 py-0.5 text-[9px] text-[#FF9E80] transition hover:bg-white/15"
                >
                  {autoPlay ? <FaPause size={7} /> : <FaPlay size={7} />}
                </button>
                <span className="inline-flex items-center gap-1 rounded bg-white/[0.07] px-1.5 py-0.5 text-[9px] text-[#C4B5FD]">
                  <FaImages size={8} />
                  {activeSlide + 1}/{imageUrls.length}
                </span>
              </>
            )}
            <span>NODE // {String(index + 1).padStart(2, "0")}</span>
          </div>
        </div>

        {/* Slide Image */}
        {currentImageUrl ? (
          <AnimatePresence mode="wait">
            <motion.img
              key={currentImageUrl}
              src={currentImageUrl}
              alt={project.title || "Project preview"}
              loading="lazy"
              initial={
                reduceMotion ? { opacity: 1 } : { opacity: 0.35, scale: 1.05 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0.35 }}
              transition={{ duration: 0.38, ease: "easeOut" }}
              className="h-full w-full object-cover pt-8 transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </AnimatePresence>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 pt-8 text-[#C4B5FD]/70">
            <motion.div
              animate={
                reduceMotion
                  ? {}
                  : { y: [0, -6, 0], rotate: [0, 4, -4, 0] }
              }
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05] shadow-[0_0_30px_rgba(167,139,250,0.2)]"
            >
              <FaCode size={28} />
            </motion.div>
            <span className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.22em]">
              3D Architecture Module
            </span>
          </div>
        )}

        {/* Hover Laser Scanline Sweep */}
        {!reduceMotion && isCenter && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <motion.div
              animate={{ y: ["-100%", "400%"] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
              className="h-20 w-full bg-gradient-to-b from-transparent via-white/[0.11] to-transparent"
            />
          </div>
        )}

        {/* Carousel Controls */}
        {imageUrls.length > 1 && isCenter && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous screenshot"
              className="absolute left-3 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0B0B14]/85 text-white opacity-0 backdrop-blur-md transition hover:border-[#FF784F] hover:bg-[#FF784F]/25 group-hover:opacity-100"
            >
              <FaChevronLeft size={10} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next screenshot"
              className="absolute right-3 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0B0B14]/85 text-white opacity-0 backdrop-blur-md transition hover:border-[#FF784F] hover:bg-[#FF784F]/25 group-hover:opacity-100"
            >
              <FaChevronRight size={10} />
            </button>
          </>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B15] via-transparent to-transparent opacity-90" />

        {/* Multi-Plane Floating Featured Badge */}
        {isFeatured && (
          <motion.span
            style={
              reduceMotion || !isCenter
                ? undefined
                : { x: badgeShiftX, y: badgeShiftY }
            }
            className="absolute bottom-3.5 left-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#FF784F]/60 bg-[#141422]/90 px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF9E80] shadow-[0_0_26px_rgba(255,120,79,0.45)] backdrop-blur-xl"
          >
            <FaStar size={9} className="text-[#FF784F]" />
            Featured
          </motion.span>
        )}

        {/* Floating Inspect Pill */}
        {isCenter && (
          <motion.button
            type="button"
            style={
              reduceMotion ? undefined : { x: inspectShiftX, y: badgeShiftY }
            }
            whileHover={reduceMotion ? {} : { scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onInspect(project);
            }}
            className="absolute bottom-3.5 right-4 z-20 inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-[#0B0B14]/90 px-3 py-1.5 font-['JetBrains_Mono'] text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.6)] backdrop-blur-xl transition hover:border-[#FF784F]/70 hover:bg-[#FF784F]/20"
          >
            <FaExpand size={10} className="text-[#FF9E80]" />
            <span>Inspect</span>
          </motion.button>
        )}
      </div>

      {/* ===================================================================== */}
      {/* CARD BODY                                                             */}
      {/* ===================================================================== */}
      <div className="relative z-20 flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C4B5FD]">
              Project / {String(index + 1).padStart(2, "0")}
              {project.category ? ` • ${project.category}` : ""}
            </p>

            {technologies.length > 0 && isCenter && (
              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0B0B14]/85 p-0.5">
                {[
                  { id: "summary", label: "Overview" },
                  { id: "stack", label: `Stack (${technologies.length})` },
                ].map((t) => {
                  const activeT = cardTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCardTab(t.id)}
                      className={`relative rounded-md px-2.5 py-1 font-['JetBrains_Mono'] text-[9px] font-semibold uppercase tracking-wider transition-colors ${
                        activeT
                          ? "text-white"
                          : "text-[#8E88A3] hover:text-white"
                      }`}
                    >
                      {activeT && (
                        <motion.span
                          layoutId={`stageCardTab-${project._id || index}`}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 28,
                          }}
                          className="absolute inset-0 rounded-md border border-[#A78BFA]/45 bg-[#A78BFA]/20"
                        />
                      )}
                      <span className="relative z-10">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <h3
            onClick={() => isCenter && onInspect(project)}
            className={`mt-2.5 font-['Syne'] text-2xl font-extrabold tracking-tight text-[#F5F2FF] transition-colors group-hover:text-white sm:text-[26px] ${
              isCenter ? "cursor-pointer" : ""
            }`}
          >
            {project.title}
          </h3>

          <AnimatePresence mode="wait">
            {cardTab === "summary" ? (
              <motion.div
                key="summary"
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <p className="mt-2.5 line-clamp-3 font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#AAA5BB]">
                  {project.shortDescription ||
                    project.description ||
                    "A project built with a focus on practical problem-solving and clean software architecture."}
                </p>

                {technologies.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {technologies.slice(0, 5).map((tech, techIndex) => {
                      const label = getTechLabel(tech);
                      const selected = activeTech === label;
                      return (
                        <motion.button
                          type="button"
                          key={`${label}-${techIndex}`}
                          whileHover={
                            reduceMotion || !isCenter ? {} : { y: -2, scale: 1.04 }
                          }
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isCenter) onSelectTech(label);
                          }}
                          className={`group/chip relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl border px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-medium transition ${
                            selected
                              ? "border-[#FF784F] bg-[#FF784F]/20 text-white"
                              : "border-white/[0.09] bg-[#0B0B14]/80 text-[#D6D1E6] hover:border-[#A78BFA]/50 hover:text-white"
                          }`}
                        >
                          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover/chip:translate-x-full" />
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                          <span>{label}</span>
                        </motion.button>
                      );
                    })}
                    {technologies.length > 5 && isCenter && (
                      <button
                        type="button"
                        onClick={() => setCardTab("stack")}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] text-[#FF9E80]"
                      >
                        +{technologies.length - 5}
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="stack"
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-3.5"
              >
                <p className="mb-2 flex items-center gap-1.5 font-['JetBrains_Mono'] text-[10px] uppercase tracking-widest text-[#9D97B2]">
                  <FaMicrochip style={{ color: accent }} />
                  <span>Full Stack Matrix</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {technologies.map((tech, techIndex) => {
                    const label = getTechLabel(tech);
                    return (
                      <button
                        type="button"
                        key={`${label}-all-${techIndex}`}
                        onClick={() => onSelectTech(label)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0B0B14]/90 px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-semibold text-white hover:border-[#FF784F]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: accent }}
                        />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Links */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {project.githubUrl && (
              <motion.a
                whileHover={reduceMotion || !isCenter ? {} : { y: -2 }}
                whileTap={{ scale: 0.96 }}
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => !isCenter && e.preventDefault()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#0B0B14]/85 px-3.5 py-2 font-['Plus_Jakarta_Sans'] text-xs font-semibold text-[#D6D1E6] transition hover:border-[#A78BFA]/50 hover:bg-[#A78BFA]/15 hover:text-white"
              >
                <FaGithub size={14} />
                <span>Code</span>
              </motion.a>
            )}

            {project.liveUrl && (
              <motion.a
                whileHover={reduceMotion || !isCenter ? {} : { y: -2 }}
                whileTap={{ scale: 0.96 }}
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => !isCenter && e.preventDefault()}
                className="group/btn relative inline-flex items-center gap-2 overflow-hidden rounded-xl border border-[#FF784F]/50 bg-gradient-to-r from-[#FF784F]/25 to-[#A78BFA]/20 px-4 py-2 font-['Plus_Jakarta_Sans'] text-xs font-bold text-white transition hover:border-[#FF784F] hover:shadow-[0_0_24px_rgba(255,120,79,0.35)]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
                <span>Live Demo</span>
                <FaArrowUpRightFromSquare size={10} className="text-[#FF9E80]" />
              </motion.a>
            )}
          </div>

          {isCenter && (
            <button
              type="button"
              onClick={() => onInspect(project)}
              className="inline-flex items-center gap-1.5 font-['JetBrains_Mono'] text-[11px] font-semibold text-[#9D97B2] transition-colors hover:text-[#FF9E80]"
            >
              <span>Case Study</span>
              <span>→</span>
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

// ============================================================================
// 4. INTERACTIVE 3D SPATIAL STAGE WITH AUTO-ORBIT RING & MOUSE-WHEEL SPIN
// ============================================================================
function Spatial3DCarouselStage({
  projects,
  activeIndex,
  onChangeIndex,
  onInspect,
  onSelectTech,
  activeTech,
  autoOrbit,
  onToggleAutoOrbit,
  reduceMotion,
}) {
  const total = projects.length;
  const wheelLockRef = useRef(0);
  const [isStageHovered, setIsStageHovered] = useState(false);

  const stepPrev = useCallback(() => {
    onChangeIndex((prev) => (prev - 1 + total) % total);
  }, [onChangeIndex, total]);

  const stepNext = useCallback(() => {
    onChangeIndex((prev) => (prev + 1) % total);
  }, [onChangeIndex, total]);

  const isOrbitRunning =
    autoOrbit && !isStageHovered && total > 1 && !reduceMotion;

  // Auto-Orbit Interval
  useEffect(() => {
    if (!isOrbitRunning) return;
    const interval = setInterval(() => {
      stepNext();
    }, 4500);
    return () => clearInterval(interval);
  }, [isOrbitRunning, stepNext]);

  // Keyboard Left / Right navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") stepPrev();
      if (e.key === "ArrowRight") stepNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepPrev, stepNext]);

  // Horizontal Mouse-Wheel / Trackpad Swipe Spin
  const handleWheel = (e) => {
    if (total <= 1) return;
    const dominantDelta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey
        ? e.deltaY
        : 0;

    if (Math.abs(dominantDelta) < 18) return;

    e.preventDefault();
    const now = Date.now();
    if (now - wheelLockRef.current < 360) return;
    wheelLockRef.current = now;

    if (dominantDelta > 0) stepNext();
    else stepPrev();
  };

  const getCircularOffset = (idx) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const currentProject = projects[activeIndex] || projects[0];
  const activeAccent = currentProject?.featured ? "#FF784F" : "#A78BFA";

  return (
    <div
      onMouseEnter={() => setIsStageHovered(true)}
      onMouseLeave={() => setIsStageHovered(false)}
      onWheel={handleWheel}
      className="relative"
    >
      {/* 3D Perspective Stage Container */}
      <div
        style={{ perspective: "1950px" }}
        className="relative flex h-[575px] w-full items-center justify-center overflow-visible sm:h-[615px]"
      >
        {/* Dynamic Holographic Floor Spotlight & Dual Counter-Rotating Orbital Rings */}
        <div
          style={{
            transform: "rotateX(76deg) translateY(225px)",
            background: `radial-gradient(circle, ${
              currentProject?.featured
                ? "rgba(255,120,79,0.24)"
                : "rgba(167,139,250,0.24)"
            }, transparent 68%)`,
          }}
          className="pointer-events-none absolute h-[540px] w-[540px] rounded-full border border-dashed border-white/20 transition-all duration-700 sm:h-[740px] sm:w-[740px]"
        >
          <motion.div
            animate={reduceMotion ? {} : { rotate: 360 }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
            className="absolute inset-8 rounded-full border border-dotted border-[#FF784F]/40"
          />
          <motion.div
            animate={reduceMotion ? {} : { rotate: -360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute inset-20 rounded-full border border-dashed border-[#A78BFA]/30"
          />
        </div>

        {/* Render Visible 3D Orbiting Cards */}
        {projects.map((project, idx) => {
          const offset = getCircularOffset(idx);
          const absOffset = Math.abs(offset);

          if (absOffset > 2) return null;

          const isCenter = offset === 0;
          const xShift = offset * 340;
          const zShift = -absOffset * 185;
          const rotateY = offset * -26;
          const scale = isCenter ? 1 : absOffset === 1 ? 0.83 : 0.65;
          const opacity = isCenter ? 1 : absOffset === 1 ? 0.6 : 0.22;

          return (
            <motion.div
              key={project._id || project.slug || project.title || idx}
              drag={isCenter && total > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) stepNext();
                else if (info.offset.x > 60) stepPrev();
              }}
              onClick={() => {
                if (!isCenter) onChangeIndex(idx);
              }}
              initial={false}
              animate={{
                x: xShift,
                z: zShift,
                rotateY: reduceMotion ? 0 : rotateY,
                scale,
                opacity,
              }}
              transition={{
                type: "spring",
                stiffness: 235,
                damping: 26,
                mass: 0.9,
              }}
              style={{
                zIndex: 40 - absOffset * 10,
                transformStyle: "preserve-3d",
              }}
              className={`absolute w-[90%] max-w-[545px] ${
                isCenter
                  ? "cursor-grab active:cursor-grabbing"
                  : "cursor-pointer select-none"
              }`}
            >
              {!isCenter && (
                <div className="absolute inset-0 z-40 rounded-[32px] bg-[#0B0B14]/35 backdrop-blur-[1px] transition-opacity hover:bg-transparent" />
              )}

              <HolographicProjectCard
                project={project}
                index={idx}
                isCenter={isCenter}
                onInspect={onInspect}
                onSelectTech={onSelectTech}
                activeTech={activeTech}
              />
            </motion.div>
          );
        })}

        {/* Floating Left / Right 3D Stage Controls */}
        {total > 1 && (
          <>
            <motion.button
              type="button"
              whileHover={{ scale: 1.08, x: -2 }}
              whileTap={{ scale: 0.92 }}
              onClick={stepPrev}
              aria-label="Previous project"
              className="absolute left-0 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-2xl border border-white/15 bg-[#141424]/90 text-white shadow-[0_12px_35px_rgba(0,0,0,0.75)] backdrop-blur-xl transition hover:border-[#FF784F] hover:text-[#FF9E80] sm:left-3"
            >
              <FaChevronLeft size={14} />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.08, x: 2 }}
              whileTap={{ scale: 0.92 }}
              onClick={stepNext}
              aria-label="Next project"
              className="absolute right-0 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-2xl border border-white/15 bg-[#141424]/90 text-white shadow-[0_12px_35px_rgba(0,0,0,0.75)] backdrop-blur-xl transition hover:border-[#FF784F] hover:text-[#FF9E80] sm:right-3"
            >
              <FaChevronRight size={14} />
            </motion.button>
          </>
        )}
      </div>

      {/* Bottom 3D Filmstrip Dock + Live Radial Progress Ring */}
      {total > 1 && (
        <div className="mt-6 flex flex-col items-center gap-3.5">
          <div className="flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#131320]/90 p-2 shadow-[0_14px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl">
            {/* Auto-Orbit Toggle with Live SVG Radial Countdown */}
            <button
              type="button"
              onClick={onToggleAutoOrbit}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-wider transition ${
                autoOrbit
                  ? "border-[#FF784F]/60 bg-[#FF784F]/20 text-[#FF9E80]"
                  : "border-white/10 bg-white/[0.04] text-[#8E88A3] hover:text-white"
              }`}
            >
              <span className="relative flex h-4 w-4 items-center justify-center">
                <svg className="h-4 w-4 -rotate-90" viewBox="0 0 20 20">
                  <circle
                    cx="10"
                    cy="10"
                    r="7.5"
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="2"
                  />
                  {isOrbitRunning && (
                    <motion.circle
                      key={`${activeIndex}-${autoOrbit}`}
                      cx="10"
                      cy="10"
                      r="7.5"
                      fill="none"
                      stroke="#FF784F"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={47.1}
                      initial={{ strokeDashoffset: 47.1 }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{ duration: 4.5, ease: "linear" }}
                    />
                  )}
                </svg>
                <FaArrowsRotate size={7} className="absolute" />
              </span>
              <span>{autoOrbit ? "Orbit On" : "Auto-Orbit"}</span>
            </button>

            <div className="h-5 w-[1px] bg-white/10" />

            {/* Project Nodes */}
            <div className="flex max-w-full items-center gap-1.5 overflow-x-auto">
              {projects.map((p, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={p._id || p.title || idx}
                    type="button"
                    onClick={() => onChangeIndex(idx)}
                    className={`relative flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 font-['JetBrains_Mono'] text-[11px] font-semibold transition-colors ${
                      active ? "text-white" : "text-[#8E88A3] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="spatialDockPill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 28,
                        }}
                        className="absolute inset-0 rounded-xl border border-[#FF784F]/55 bg-gradient-to-r from-[#FF784F]/25 to-[#A78BFA]/25"
                      />
                    )}
                    <span
                      className="relative z-10 h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: active ? activeAccent : "#55506A",
                      }}
                    />
                    <span className="relative z-10 max-w-[130px] truncate">
                      {p.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <span className="font-['JetBrains_Mono'] text-[10px] tracking-[0.2em] text-white/35">
            DRAG CARD • HORIZONTAL SCROLL • CLICK SIDE NODES • ← → KEYS
          </span>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. FULL INTERACTIVE CASE-STUDY INSPECTOR MODAL
// ============================================================================
function ProjectInspectModal({ project, onClose, onNavigate, hasMultiple }) {
  const reduceMotion = useReducedMotion();
  const imageUrls = useMemo(
    () => (project ? getAllProjectImages(project) : []),
    [project]
  );
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [copiedRepo, setCopiedRepo] = useState(false);

  useEffect(() => {
    setSelectedImgIdx(0);
    setCopiedRepo(false);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && hasMultiple) onNavigate(1);
      if (e.key === "ArrowLeft" && hasMultiple) onNavigate(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [project, onClose, onNavigate, hasMultiple]);

  if (!project) return null;

  const activeImageUrl = imageUrls[selectedImgIdx] || "";
  const technologies = Array.isArray(project.technologies)
    ? project.technologies
    : [];

  const handleCopyRepo = async () => {
    if (!project.githubUrl) return;
    try {
      await navigator.clipboard.writeText(project.githubUrl);
      setCopiedRepo(true);
      setTimeout(() => setCopiedRepo(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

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
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[32px] border border-white/15 bg-gradient-to-b from-[#18172B] to-[#0E0E18] shadow-[0_35px_110px_rgba(0,0,0,0.9)]"
      >
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#141424]/90 px-6 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF784F]" />
            <span className="font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8CCFF]">
              Project Case Study
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasMultiple && (
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B14]/80 p-1">
                <button
                  type="button"
                  onClick={() => onNavigate(-1)}
                  aria-label="Previous project"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#AAA5BB] hover:bg-white/10 hover:text-white"
                >
                  <FaChevronLeft size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(1)}
                  aria-label="Next project"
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

        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#121220]">
          {activeImageUrl ? (
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImageUrl}
                src={activeImageUrl}
                alt={project.title}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.25 }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-[#C4B5FD]/60">
              <FaCode size={42} />
              <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-widest">
                Project Preview
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121220] via-transparent to-transparent opacity-85" />
        </div>

        {imageUrls.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto border-b border-white/10 bg-[#0E0E18] px-6 py-3">
            {imageUrls.map((url, idx) => (
              <button
                key={url}
                type="button"
                onClick={() => setSelectedImgIdx(idx)}
                className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border transition-all ${
                  selectedImgIdx === idx
                    ? "border-[#FF784F] ring-2 ring-[#FF784F]/35"
                    : "border-white/10 opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={url}
                  alt={`Screenshot ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5">
            {project.featured && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF784F]/40 bg-[#FF784F]/15 px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-wider text-[#FF9E80]">
                <FaStar size={9} /> Featured Project
              </span>
            )}
            {project.category && (
              <span className="rounded-full border border-[#A78BFA]/35 bg-[#A78BFA]/10 px-3 py-1 font-['JetBrains_Mono'] text-[10px] uppercase tracking-wider text-[#C4B5FD]">
                {project.category}
              </span>
            )}
          </div>

          <h3 className="mt-4 font-['Syne'] text-2xl font-extrabold text-white sm:text-3xl">
            {project.title}
          </h3>

          <p className="mt-4 font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#C2BDD4]">
            {project.description ||
              project.shortDescription ||
              "Built with a strong focus on engineering quality, performance, and user experience."}
          </p>

          {technologies.length > 0 && (
            <div className="mt-6">
              <p className="mb-3 flex items-center gap-2 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9D97B2]">
                <FaWandMagicSparkles className="text-[#A78BFA]" />
                <span>Technologies &amp; Stack</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {technologies.map((tech, i) => {
                  const label = getTechLabel(tech);
                  return (
                    <span
                      key={`${label}-${i}`}
                      className="rounded-xl border border-white/10 bg-[#0B0B14]/85 px-3.5 py-1.5 font-['JetBrains_Mono'] text-xs text-[#E2D9FF]"
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center gap-3">
              {project.githubUrl && (
                <>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 font-['Plus_Jakarta_Sans'] text-xs font-bold text-white transition hover:border-[#A78BFA]/50 hover:bg-[#A78BFA]/15"
                  >
                    <FaGithub size={15} />
                    <span>View Source Code</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyRepo}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B0B14]/80 px-4 py-3 font-['JetBrains_Mono'] text-xs text-[#AAA5BB] transition hover:border-white/30 hover:text-white"
                  >
                    {copiedRepo ? (
                      <>
                        <FaCheck size={12} className="text-emerald-400" />
                        <span className="text-emerald-300">Copied URL</span>
                      </>
                    ) : (
                      <>
                        <FaCopy size={12} />
                        <span>Copy Repo</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF784F] to-[#A78BFA] px-5 py-3 font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#0B0B14] shadow-[0_10px_30px_rgba(255,120,79,0.3)] transition hover:opacity-95"
              >
                <span>Launch Live Demo</span>
                <FaArrowUpRightFromSquare size={11} />
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================================
// MAIN PROJECTS SECTION
// ============================================================================
function Projects() {
  const searchRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Interactive Controls
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [activeTech, setActiveTech] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid3d"); // "stage3d" | "bento" | "grid3d"
  const [stageIndex, setStageIndex] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [inspectedProject, setInspectedProject] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await API.get("/projects");
        const data =
          response.data?.data ||
          response.data?.projects ||
          response.data;

        setProjects(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load projects at the moment."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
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

  const sortedProjects = useMemo(() => {
    return [...projects].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    );
  }, [projects]);

  const featuredCount = useMemo(
    () => sortedProjects.filter((p) => Boolean(p.featured)).length,
    [sortedProjects]
  );

  const topTechnologies = useMemo(() => {
    const freq = new Map();
    sortedProjects.forEach((p) => {
      if (Array.isArray(p.technologies)) {
        p.technologies.forEach((t) => {
          const label = getTechLabel(t).trim();
          if (label) {
            freq.set(label, (freq.get(label) || 0) + 1);
          }
        });
      }
    });
    return Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name]) => name);
  }, [sortedProjects]);

  const filterTabs = useMemo(() => {
    const tabs = [{ id: "ALL", label: "All Builds" }];
    if (featuredCount > 0) {
      tabs.push({ id: "FEATURED", label: "Featured" });
    }
    const categorySet = new Set();
    sortedProjects.forEach((p) => {
      if (p.category && typeof p.category === "string") {
        categorySet.add(p.category.trim());
      }
    });
    categorySet.forEach((cat) => {
      tabs.push({ id: `CAT:${cat}`, label: cat });
    });
    return tabs;
  }, [sortedProjects, featuredCount]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return sortedProjects.filter((project) => {
      if (activeFilter === "FEATURED" && !project.featured) return false;
      if (activeFilter.startsWith("CAT:")) {
        const targetCat = activeFilter.slice(4);
        if ((project.category || "").trim() !== targetCat) return false;
      }

      if (activeTech) {
        const hasTech =
          Array.isArray(project.technologies) &&
          project.technologies.some(
            (t) =>
              getTechLabel(t).trim().toLowerCase() === activeTech.toLowerCase()
          );
        if (!hasTech) return false;
      }

      if (!q) return true;

      const titleMatch = (project.title || "").toLowerCase().includes(q);
      const descMatch = (
        project.shortDescription ||
        project.description ||
        ""
      )
        .toLowerCase()
        .includes(q);
      const techMatch = Array.isArray(project.technologies)
        ? project.technologies.some((t) =>
            getTechLabel(t).toLowerCase().includes(q)
          )
        : false;

      return titleMatch || descMatch || techMatch;
    });
  }, [sortedProjects, activeFilter, activeTech, searchQuery]);

  useEffect(() => {
    setStageIndex(0);
  }, [activeFilter, activeTech, searchQuery]);

  const handleToggleTech = (techName) => {
    setActiveTech((prev) => (prev === techName ? "" : techName));
  };

  const handleModalNavigate = (direction) => {
    if (!inspectedProject || filteredProjects.length <= 1) return;
    const idx = filteredProjects.findIndex(
      (p) =>
        (p._id && p._id === inspectedProject._id) ||
        p.title === inspectedProject.title
    );
    if (idx === -1) return;
    const nextIdx =
      (idx + direction + filteredProjects.length) % filteredProjects.length;
    setInspectedProject(filteredProjects[nextIdx]);
    setStageIndex(nextIdx);
  };

  return (
    <section
      id="projects"
      className="relative isolate overflow-hidden bg-[#0B0B14] px-5 pt-14 pb-24 sm:px-10 sm:pt-16 lg:px-16"
    >
      {/* LIVE 3D NEURAL CONSTELLATION & DEPTH PARTICLE CANVAS */}
      <SpatialStarfieldCanvas reduceMotion={reduceMotion} />

      {/* BREATHING AURORA GLOW ORBS & ARCHITECTURAL GRID */}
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
              : { scale: [1, 1.12, 1], opacity: [0.1, 0.16, 0.1] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-36 top-16 h-[460px] w-[460px] rounded-full bg-[#A78BFA] blur-[150px]"
        />
        <motion.div
          animate={
            reduceMotion
              ? {}
              : { scale: [1.1, 1, 1.1], opacity: [0.09, 0.15, 0.09] }
          }
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-36 bottom-12 h-[460px] w-[460px] rounded-full bg-[#FF784F] blur-[150px]"
        />
      </div>

      <div className="relative mx-auto max-w-[1320px]">
        {/* ===================================================================== */}
        {/* EDITORIAL SECTION HEADER                                              */}
        {/* ===================================================================== */}
        <div className="mb-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, x: -18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-3 rounded-full border border-[#FF784F]/30 bg-[#141421]/90 px-4 py-1.5 backdrop-blur-xl"
            >
              <FaCompass
                className="animate-spin text-[#FF784F]"
                size={12}
                style={{ animationDuration: "10s" }}
              />
              <span className="font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.25em] text-[#FF9E80]">
                3D Spatial Showcase // Archive
              </span>
            </motion.div>

            {!loading && !error && projects.length > 0 && (
              <div className="flex items-center gap-2.5 font-['JetBrains_Mono'] text-xs text-[#AAA5BB]">
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#131320]/90 px-3.5 py-1.5">
                  <FaTerminal size={10} className="text-[#A78BFA]" />
                  <strong className="text-white">{projects.length}</strong>{" "}
                  Builds
                </span>
                {featuredCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF784F]/25 bg-[#FF784F]/10 px-3.5 py-1.5 text-[#FF9E80]">
                    <FaStar size={10} />
                    <strong>{featuredCount}</strong> Featured
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <h2 className="font-['Syne'] text-4xl font-extrabold leading-[1.04] tracking-[-0.04em] text-[#F5F2FF] sm:text-5xl lg:text-[62px]">
              <MaskedTextLine delay={0.05}>
                Ideas turned into
              </MaskedTextLine>
              <MaskedTextLine
                delay={0.18}
                className="bg-gradient-to-r from-[#C4B5FD] via-white to-[#FF9E80] bg-clip-text text-transparent"
              >
                real projects.
              </MaskedTextLine>
            </h2>

            <div className="relative rounded-2xl border border-white/[0.08] bg-[#131320]/75 p-4 backdrop-blur-xl lg:justify-self-end">
              <div className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-gradient-to-b from-[#A78BFA] to-[#FF784F]" />
              <p className="pl-3 font-['Plus_Jakarta_Sans'] text-sm leading-7 text-[#B9B3CC]">
                Orbit through my builds in interactive 3D space or switch
                layouts.{" "}
                <span className="font-semibold text-white">
                  Click any build to launch its full case study.
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* INTERACTIVE COMMAND BAR                                               */}
        {/* ===================================================================== */}
        {!loading && !error && projects.length > 0 && (
          <div className="mb-8 space-y-3 rounded-3xl border border-white/[0.09] bg-[#131320]/85 p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {filterTabs.map((tab) => {
                  const active = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`relative rounded-xl px-4 py-2 font-['Plus_Jakarta_Sans'] text-xs font-bold transition-colors ${
                        active
                          ? "text-white"
                          : "text-[#AAA5BB] hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="projects3DFilterPill"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 28,
                          }}
                          className="absolute inset-0 rounded-xl border border-[#FF784F]/50 bg-gradient-to-r from-[#FF784F]/25 to-[#A78BFA]/20"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Right Controls: 3D Stage / Bento / Grid + Search */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B14]/85 p-1">
                  {[
                    { id: "grid3d", label: "Grid", icon: FaGrip },
                    { id: "stage3d", label: "3D Stage", icon: FaCube },
                    { id: "bento", label: "Spotlight", icon: FaLayerGroup },
                    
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
                            layoutId="projectsViewModePill"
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
                    placeholder="Search project or tech..."
                    className="w-full rounded-xl border border-white/10 bg-[#0B0B14]/85 py-2.5 pl-9 pr-11 font-['Plus_Jakarta_Sans'] text-xs text-white placeholder-[#777286] transition-all focus:border-[#A78BFA]/60 focus:outline-none"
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
            </div>

            {/* Tech-Stack Quick-Filter Ribbon */}
            {topTechnologies.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto border-t border-white/[0.06] pt-3">
                <span className="shrink-0 font-['JetBrains_Mono'] text-[9px] uppercase tracking-[0.2em] text-[#8E88A3]">
                  Stack:
                </span>
                {topTechnologies.map((techName) => {
                  const selected = activeTech === techName;
                  return (
                    <button
                      key={techName}
                      type="button"
                      onClick={() => handleToggleTech(techName)}
                      className={`shrink-0 rounded-lg border px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-medium transition ${
                        selected
                          ? "border-[#FF784F] bg-[#FF784F]/20 text-white"
                          : "border-white/[0.07] bg-white/[0.025] text-[#B9B3CC] hover:border-white/20 hover:text-white"
                      }`}
                    >
                      {techName}
                    </button>
                  );
                })}
                {activeTech && (
                  <button
                    type="button"
                    onClick={() => setActiveTech("")}
                    className="shrink-0 font-['JetBrains_Mono'] text-[10px] text-[#FF9E80] hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* LOADING / ERROR / EMPTY STATES                                        */}
        {/* ===================================================================== */}
        {loading && (
          <div className="mx-auto h-[520px] max-w-xl animate-pulse rounded-[32px] border border-white/10 bg-[#131320]" />
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-[#FF784F]/30 bg-[#FF784F]/10 p-6 font-['Plus_Jakarta_Sans'] text-sm text-[#FF9E80]">
            {error}
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-[#131320] px-6 py-20 text-center">
            <FaFolderOpen className="mx-auto text-4xl text-[#C4B5FD]" />
            <h3 className="mt-5 font-['Syne'] text-2xl font-bold text-[#F5F2FF]">
              Something is being built.
            </h3>
            <p className="mt-3 font-['Plus_Jakarta_Sans'] text-sm text-[#AAA5BB]">
              Projects will appear here once you add them through the admin
              dashboard.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          projects.length > 0 &&
          filteredProjects.length === 0 && (
            <div className="rounded-3xl border border-white/10 bg-[#131320]/85 px-6 py-16 text-center">
              <p className="font-['Syne'] text-xl font-bold text-white">
                No matching projects found
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilter("ALL");
                  setActiveTech("");
                }}
                className="mt-5 rounded-xl border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-4 py-2 font-['JetBrains_Mono'] text-xs text-[#C4B5FD] hover:text-white"
              >
                Reset Filters
              </button>
            </div>
          )}

        {/* ===================================================================== */}
        {/* MAIN SHOWCASE: 3D STAGE / BENTO SPOTLIGHT / 3D GRID                   */}
        {/* ===================================================================== */}
        {!loading && !error && filteredProjects.length > 0 && (
          <AnimatePresence mode="wait">
            {viewMode === "stage3d" ? (
              <motion.div
                key="stage3d-view"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35 }}
              >
                <Spatial3DCarouselStage
                  projects={filteredProjects}
                  activeIndex={stageIndex}
                  onChangeIndex={setStageIndex}
                  onInspect={setInspectedProject}
                  onSelectTech={handleToggleTech}
                  activeTech={activeTech}
                  autoOrbit={autoOrbit}
                  onToggleAutoOrbit={() => setAutoOrbit((prev) => !prev)}
                  reduceMotion={reduceMotion}
                />
              </motion.div>
            ) : (
              <motion.div
                key={viewMode}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.35 }}
                style={{ perspective: 1600 }}
                className="grid gap-7 md:grid-cols-2"
              >
                {filteredProjects.map((project, index) => (
                  <HolographicProjectCard
                    key={project._id || project.slug || project.title || index}
                    project={project}
                    index={index}
                    isCenter={true}
                    isWideBento={
                      viewMode === "bento" &&
                      index === 0 &&
                      Boolean(project.featured) &&
                      filteredProjects.length >= 2
                    }
                    onInspect={setInspectedProject}
                    onSelectTech={handleToggleTech}
                    activeTech={activeTech}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* ===================================================================== */}
        {/* BOTTOM FOOTER BAR                                                     */}
        {/* ===================================================================== */}
        {!loading && !error && projects.length > 0 && (
          <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.08] pt-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-['JetBrains_Mono'] text-xs text-[#8E88A3]">
              Showing{" "}
              <strong className="text-white">{filteredProjects.length}</strong>{" "}
              of {projects.length} project{projects.length !== 1 ? "s" : ""}
            </p>

            <span className="inline-flex items-center gap-2 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C4B5FD]">
              <FaBolt size={11} className="text-[#FF784F]" />
              <span>Built with curiosity</span>
            </span>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* INTERACTIVE CASE-STUDY INSPECTOR MODAL                                */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {inspectedProject && (
          <ProjectInspectModal
            project={inspectedProject}
            onClose={() => setInspectedProject(null)}
            onNavigate={handleModalNavigate}
            hasMultiple={filteredProjects.length > 1}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

export default Projects;