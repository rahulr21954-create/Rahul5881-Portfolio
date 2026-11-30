import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaImage,
  FaExternalLinkAlt,
  FaStar,
  FaFolderOpen,
  FaSearch,
  FaSpinner,
  FaGithub,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSortAmountDown,
  FaCloudUploadAlt,
  FaLayerGroup,
  FaBolt,
  FaEye,
  FaMagic,
  FaGlobe,
  FaChevronLeft,
  FaChevronRight,
  FaCode,
} from "react-icons/fa";
import API from "../../services/api";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0A0A13]/95 px-4 py-3 text-sm text-white outline-none placeholder:text-[#5C5770] transition-all duration-200 focus:border-[#A78BFA]/70 focus:shadow-[0_0_22px_rgba(167,139,250,0.16)]";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_GALLERY_IMAGES = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const QUICK_TECH_SUGGESTIONS = [
  "React",
  "Node.js",
  "MongoDB",
  "Tailwind CSS",
  "Python",
  "TypeScript",
  "Next.js",
  "Express",
  "Framer Motion",
];

const EMPTY_FORM = {
  title: "",
  shortDescription: "",
  description: "",
  category: "",
  techStack: "",
  githubUrl: "",
  liveUrl: "",
  featured: false,
  status: "draft",
  displayOrder: 0,
};

function getImageUrl(image) {
  if (!image) return "";

  const path =
    typeof image === "string"
      ? image
      : image.url || image.path || image.filename || "";

  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("blob:")) return path;

  return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

function normalizeProjects(response) {
  const data =
    response.data?.projects ??
    response.data?.data?.projects ??
    response.data?.data ??
    response.data;

  return Array.isArray(data) ? data : [];
}

function validateImage(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return `${file.name}: Only JPG, PNG and WEBP images are allowed.`;
  }

  if (file.size > MAX_FILE_SIZE) {
    return `${file.name}: Image size must not exceed 5 MB.`;
  }

  return "";
}

function fileSignature(file) {
  return `${file.name}_${file.size}_${file.lastModified}`;
}

// ============================================================================
// LIVE HOLOGRAPHIC PORTFOLIO CARD SIMULATOR (INSIDE ADD/EDIT MODAL)
// ============================================================================
function LiveProjectSimulator({
  form,
  techChips,
  previewImages,
  readinessScore,
}) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setSlideIdx(0);
  }, [previewImages.length]);

  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 280, damping: 25 });
  const smoothY = useSpring(mouseY, { stiffness: 280, damping: 25 });
  const smoothNormX = useSpring(normX, { stiffness: 180, damping: 20 });
  const smoothNormY = useSpring(normY, { stiffness: 180, damping: 20 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-6, 6]);

  const accent = form.featured ? "#FF784F" : "#A78BFA";
  const glareBg = useMotionTemplate`radial-gradient(280px circle at ${smoothX}px ${smoothY}px, ${
    form.featured ? "rgba(255,120,79,0.22)" : "rgba(167,139,250,0.22)"
  }, transparent 70%)`;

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

  const activeImg = previewImages[slideIdx] || "";

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#0C0C16]/90 p-5">
      <div>
        {/* Simulator Top Telemetry */}
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C4B5FD]">
            <FaEye size={11} className="text-[#FF784F]" />
            <span>Live 3D Card Simulator</span>
          </span>

          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
              form.status === "published"
                ? "border-emerald-400/35 bg-emerald-400/15 text-emerald-300"
                : "border-amber-400/35 bg-amber-400/15 text-amber-300"
            }`}
          >
            {form.status}
          </span>
        </div>

        {/* Interactive 3D Tilting Card */}
        <div style={{ perspective: 1100 }}>
          <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={
              reduceMotion
                ? undefined
                : { rotateX, rotateY, transformStyle: "preserve-3d" }
            }
            className={`group relative overflow-hidden rounded-[26px] border bg-gradient-to-b from-[#1B1A33] via-[#131322] to-[#0B0B14] shadow-[0_24px_65px_rgba(0,0,0,0.8)] transition-colors ${
              form.featured ? "border-[#FF784F]/55" : "border-[#A78BFA]/35"
            }`}
          >
            {/* Top Laser Accent */}
            <div
              className="pointer-events-none absolute inset-x-8 top-0 z-20 h-[2px]"
              style={{
                background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
              }}
            />

            {!reduceMotion && (
              <motion.div
                style={{ background: glareBg }}
                className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            )}

            {/* Simulated Browser Top Bar */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0B0B14]/90 px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#FF784F]" />
                <span className="h-2 w-2 rounded-full bg-[#A78BFA]" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
              </div>
              <span className="font-mono text-[9px] tracking-widest text-white/50">
                NODE // #{String(form.displayOrder || 0).padStart(2, "0")}
              </span>
            </div>

            {/* Viewport Image */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#121120]">
              {activeImg ? (
                <img
                  src={activeImg}
                  alt="Live preview"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-[#6E6980]">
                  <FaCode size={26} className="text-[#A78BFA]/60" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em]">
                    Upload Thumbnail to Preview
                  </span>
                </div>
              )}

              {previewImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((p) =>
                        p === 0 ? previewImages.length - 1 : p - 1
                      )
                    }
                    className="absolute left-2.5 top-1/2 z-20 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white hover:border-[#FF784F]"
                  >
                    <FaChevronLeft size={9} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((p) => (p + 1) % previewImages.length)
                    }
                    className="absolute right-2.5 top-1/2 z-20 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white hover:border-[#FF784F]"
                  >
                    <FaChevronRight size={9} />
                  </button>
                  <span className="absolute right-2.5 top-2.5 z-20 rounded bg-black/75 px-2 py-0.5 font-mono text-[9px] text-[#C4B5FD]">
                    {slideIdx + 1}/{previewImages.length}
                  </span>
                </>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-transparent to-transparent opacity-90" />

              {form.featured && (
                <span className="absolute bottom-2.5 left-3 z-20 inline-flex items-center gap-1 rounded-full border border-[#FF784F]/60 bg-[#141422]/90 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#FF9E80] shadow-[0_0_18px_rgba(255,120,79,0.45)]">
                  <FaStar size={8} className="text-[#FF784F]" />
                  Featured
                </span>
              )}
            </div>

            {/* Simulated Card Content */}
            <div className="p-5">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-[#C4B5FD]">
                {form.category.trim() || "Project Category"}
              </p>

              <h4 className="mt-1.5 line-clamp-1 font-['Space_Grotesk'] text-lg font-bold text-white">
                {form.title.trim() || "Your Project Title"}
              </h4>

              <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-[#9E99B0]">
                {form.shortDescription.trim() ||
                  "Write a crisp 1–2 line summary to hook visitors exploring your portfolio."}
              </p>

              {/* Tech Chips */}
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {(techChips.length > 0
                  ? techChips.slice(0, 4)
                  : ["React", "Node.js"]
                ).map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0B0B14]/85 px-2 py-0.5 font-mono text-[9px] text-[#D6D1E6]"
                  >
                    <span
                      className="h-1 w-1 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    {chip}
                  </span>
                ))}
                {techChips.length > 4 && (
                  <span className="rounded-lg bg-white/[0.05] px-2 py-0.5 font-mono text-[9px] text-[#FF9E80]">
                    +{techChips.length - 4}
                  </span>
                )}
              </div>

              {/* Simulated Footer Buttons */}
              <div className="mt-4 flex items-center gap-2 border-t border-white/[0.08] pt-3.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold ${
                    form.githubUrl.trim()
                      ? "border-white/15 bg-[#0B0B14] text-white"
                      : "border-white/5 bg-white/[0.02] text-[#555068]"
                  }`}
                >
                  <FaGithub size={11} />
                  Code
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] font-bold ${
                    form.liveUrl.trim()
                      ? "border-[#FF784F]/50 bg-gradient-to-r from-[#FF784F]/25 to-[#A78BFA]/20 text-white"
                      : "border-white/5 bg-white/[0.02] text-[#555068]"
                  }`}
                >
                  <FaGlobe size={10} />
                  Live Demo
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Studio Readiness Telemetry Meter */}
      <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#131320]/90 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#9892AA]">
            Build Readiness Score
          </span>
          <span
            className={`font-mono text-xs font-bold ${
              readinessScore === 100
                ? "text-emerald-400"
                : readinessScore >= 70
                ? "text-[#A78BFA]"
                : "text-[#FF9E80]"
            }`}
          >
            {readinessScore}%
          </span>
        </div>

        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            animate={{ width: `${readinessScore}%` }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#FF784F]"
          />
        </div>

        <p className="mt-2 font-mono text-[10px] text-[#6E6980]">
          {readinessScore === 100
            ? "All metadata, media & links verified. Ready to publish!"
            : "Tip: Add thumbnail, tech stack & repo/live links for 100% polish."}
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// INTERACTIVE SPOTLIGHT PROJECT STUDIO CARD (DASHBOARD LIST)
// ============================================================================
function StudioProjectCard({
  project,
  index,
  onEdit,
  onDelete,
  deletingId,
  confirmDeleteId,
  onRequestDelete,
}) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 280, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 280, damping: 26 });
  const smoothNormX = useSpring(normX, { stiffness: 180, damping: 22 });
  const smoothNormY = useSpring(normY, { stiffness: 180, damping: 22 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [3.5, -3.5]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-3.5, 3.5]);

  const accent = project.featured ? "#FF784F" : "#A78BFA";
  const spotlightBg = useMotionTemplate`radial-gradient(360px circle at ${smoothX}px ${smoothY}px, ${
    project.featured ? "rgba(255, 120, 79, 0.16)" : "rgba(167, 139, 250, 0.16)"
  }, transparent 72%)`;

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

  const techs = project.techStack || project.technologies || [];
  const isConfirmingDelete = confirmDeleteId === project._id;

  return (
    <motion.article
      ref={cardRef}
      layout
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.4 }}
      style={
        reduceMotion
          ? undefined
          : { rotateX, rotateY, transformStyle: "preserve-3d" }
      }
      className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#171726]/95 to-[#11111D]/95 shadow-[0_20px_55px_rgba(0,0,0,0.5)] transition-colors duration-300 hover:border-white/25"
    >
      <div
        className="pointer-events-none absolute inset-x-10 top-0 z-20 h-[2px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
        }}
      />

      {!reduceMotion && (
        <motion.div
          style={{ background: spotlightBg }}
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}

      <div className="relative z-10 grid sm:grid-cols-[195px_1fr]">
        <div className="relative min-h-48 overflow-hidden bg-[#0A0A13] sm:min-h-full">
          {project.thumbnail ? (
            <img
              src={getImageUrl(project.thumbnail)}
              alt={project.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 text-[#6E6980]">
              <FaImage size={28} />
              <span className="font-mono text-[9px] uppercase tracking-widest">
                No Cover
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#11111D] via-transparent to-black/30 opacity-85 sm:bg-gradient-to-r sm:from-transparent sm:to-[#141422]/90" />

          {project.featured && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#FF784F]/50 bg-[#141422]/90 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-wider text-[#FF9E80] shadow-[0_0_20px_rgba(255,120,79,0.4)] backdrop-blur-md">
              <FaStar size={9} className="text-[#FF784F]" />
              Featured
            </span>
          )}

          <span className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-[#0B0B14]/85 px-2 py-0.5 font-mono text-[10px] text-[#B9B3CC] backdrop-blur-md">
            #{String(project.displayOrder ?? 0).padStart(2, "0")}
          </span>
        </div>

        <div className="flex min-w-0 flex-col p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                  project.status === "published"
                    ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                    : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    project.status === "published"
                      ? "animate-pulse bg-emerald-400"
                      : "bg-amber-400"
                  }`}
                />
                {project.status || "draft"}
              </span>

              {project.category && (
                <span className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-[#A78BFA]">
                  {project.category}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open GitHub"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#8E88A3] transition hover:border-white/25 hover:text-white"
                >
                  <FaGithub size={12} />
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open Live Demo"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#8E88A3] transition hover:border-[#FF784F]/50 hover:text-[#FF9E80]"
                >
                  <FaExternalLinkAlt size={10} />
                </a>
              )}
            </div>
          </div>

          <h3 className="truncate font-['Space_Grotesk'] text-xl font-bold text-white transition-colors group-hover:text-[#F5F2FF]">
            {project.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-[#9892AA]">
            {project.shortDescription}
          </p>

          {techs.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {techs.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-white/[0.08] bg-[#0B0B14]/80 px-2.5 py-1 font-mono text-[10px] text-[#C7C2D6]"
                >
                  {tech}
                </span>
              ))}
              {techs.length > 4 && (
                <span className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-[#FF9E80]">
                  +{techs.length - 4}
                </span>
              )}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
            <span className="font-mono text-[11px] text-[#6E6980]">
              Order:{" "}
              <strong className="text-[#AAA5BB]">
                {project.displayOrder ?? 0}
              </strong>
            </span>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onEdit(project)}
                aria-label={`Edit ${project.title}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 px-3 text-xs font-semibold text-[#C4B5FD] transition hover:border-[#A78BFA] hover:bg-[#A78BFA]/20 hover:text-white"
              >
                <FaEdit size={12} />
                <span>Edit</span>
              </motion.button>

              {isConfirmingDelete ? (
                <motion.button
                  type="button"
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  onClick={() => onDelete(project)}
                  disabled={deletingId === project._id}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-500/50 bg-red-500/20 px-3 font-mono text-[11px] font-bold text-red-300 transition hover:bg-red-500/30 disabled:opacity-50"
                >
                  {deletingId === project._id ? (
                    <FaSpinner className="animate-spin" size={11} />
                  ) : (
                    <span>Confirm?</span>
                  )}
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onRequestDelete(project._id)}
                  disabled={deletingId === project._id}
                  aria-label={`Delete ${project.title}`}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/[0.06] text-red-400 transition hover:border-red-500/50 hover:bg-red-500/15 disabled:opacity-50"
                >
                  {deletingId === project._id ? (
                    <FaSpinner className="animate-spin" size={12} />
                  ) : (
                    <FaTrash size={12} />
                  )}
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ============================================================================
// MAIN ADMIN PROJECTS STUDIO
// ============================================================================
function AdminProjects() {
  const searchInputRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("order");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [techInput, setTechInput] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [dragTarget, setDragTarget] = useState("");

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/projects/admin/all");
      setProjects(normalizeProjects(response));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load projects. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = setTimeout(() => setConfirmDeleteId(null), 3500);
    return () => clearTimeout(timer);
  }, [confirmDeleteId]);

  useEffect(() => {
    const handleShortcut = (e) => {
      if (modalOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [modalOpen]);

  useEffect(() => {
    if (!thumbnail) {
      setThumbnailPreview("");
      return;
    }
    const url = URL.createObjectURL(thumbnail);
    setThumbnailPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbnail]);

  useEffect(() => {
    if (!galleryImages.length) {
      setGalleryPreviews([]);
      return;
    }
    const urls = galleryImages.map((f) => URL.createObjectURL(f));
    setGalleryPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [galleryImages]);

  useEffect(() => {
    if (!modalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape" && !saving) {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [modalOpen, saving]);

  const resetForm = () => {
    setForm({ ...EMPTY_FORM });
    setTechInput("");
    setThumbnail(null);
    setGalleryImages([]);
    setEditingProject(null);
  };

  const openCreateModal = () => {
    resetForm();
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);

    setForm({
      title: project.title || "",
      shortDescription: project.shortDescription || "",
      description: project.description || "",
      category: project.category || "",
      techStack: Array.isArray(project.techStack)
        ? project.techStack.join(", ")
        : Array.isArray(project.technologies)
          ? project.technologies.join(", ")
          : "",
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
      featured: Boolean(project.featured),
      status: project.status || "draft",
      displayOrder: project.displayOrder ?? 0,
    });

    setTechInput("");
    setThumbnail(null);
    setGalleryImages([]);
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    resetForm();
    setError("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const parsedTechChips = useMemo(
    () =>
      form.techStack
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [form.techStack]
  );

  const addTechChip = (raw) => {
    const cleaned = raw.replace(/,/g, "").trim();
    if (!cleaned) return;
    if (
      parsedTechChips.some((t) => t.toLowerCase() === cleaned.toLowerCase())
    ) {
      setTechInput("");
      return;
    }
    const next = [...parsedTechChips, cleaned];
    setForm((prev) => ({ ...prev, techStack: next.join(", ") }));
    setTechInput("");
  };

  const removeTechChip = (target) => {
    const next = parsedTechChips.filter((t) => t !== target);
    setForm((prev) => ({ ...prev, techStack: next.join(", ") }));
  };

  // Appends additional images to galleryImages (up to MAX_GALLERY_IMAGES) instead of overwriting
  const appendGalleryFiles = (incomingFiles) => {
    if (!incomingFiles.length) return false;

    for (const file of incomingFiles) {
      const validationError = validateImage(file);
      if (validationError) {
        setError(validationError);
        return false;
      }
    }

    const existingSigs = new Set([
      ...(thumbnail ? [fileSignature(thumbnail)] : []),
      ...galleryImages.map(fileSignature),
    ]);

    const uniqueNew = incomingFiles.filter(
      (file) => !existingSigs.has(fileSignature(file))
    );

    if (galleryImages.length + uniqueNew.length > MAX_GALLERY_IMAGES) {
      setError(
        `Maximum ${MAX_GALLERY_IMAGES} gallery images allowed (${
          MAX_GALLERY_IMAGES - galleryImages.length
        } slot(s) remaining).`
      );
      return false;
    }

    setError("");
    setGalleryImages((prev) => [...prev, ...uniqueNew]);
    return true;
  };

  // Supports selecting 1 or multiple images in Cover zone:
  // - If no thumbnail is set yet, 1st becomes thumbnail & rest append to gallery
  // - If a thumbnail already exists & user selects more, user can either promote or append extras to gallery
  const applyThumbnailFiles = (incomingFiles) => {
    if (!incomingFiles.length) return false;

    for (const file of incomingFiles) {
      const validationError = validateImage(file);
      if (validationError) {
        setError(validationError);
        return false;
      }
    }

    if (incomingFiles.length > 1) {
      const [firstCover, ...restGallery] = incomingFiles;
      const previousCover = thumbnail;
      setThumbnail(firstCover);
      const extras = previousCover
        ? [previousCover, ...restGallery]
        : restGallery;
      if (extras.length > 0) {
        appendGalleryFiles(extras);
      } else {
        setError("");
      }
      return true;
    }

    const singleFile = incomingFiles[0];
    setError("");
    setThumbnail(singleFile);
    return true;
  };

  const handleThumbnailChange = (e) => {
    const files = Array.from(e.target.files || []);
    applyThumbnailFiles(files);
    e.target.value = "";
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files || []);
    appendGalleryFiles(files);
    e.target.value = "";
  };

  const promoteGalleryToThumbnail = (idx) => {
    const target = galleryImages[idx];
    if (!target) return;
    const previousCover = thumbnail;
    setThumbnail(target);
    setGalleryImages((prev) => {
      const filtered = prev.filter((_, i) => i !== idx);
      return previousCover ? [previousCover, ...filtered] : filtered;
    });
  };

  const removeGalleryIndex = (removeIdx) => {
    setGalleryImages((prev) => prev.filter((_, idx) => idx !== removeIdx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!editingProject && !thumbnail) {
      setError("Please upload a project thumbnail.");
      return;
    }

    if (!form.title.trim()) {
      setError("Project title is required.");
      return;
    }

    if (!form.category.trim()) {
      setError("Project category is required.");
      return;
    }

    if (form.shortDescription.trim().length > 200) {
      setError("Short description must be 200 characters or less.");
      return;
    }

    const formData = new FormData();

    formData.append("title", form.title.trim());
    formData.append("shortDescription", form.shortDescription.trim());
    formData.append("description", form.description.trim());
    formData.append("category", form.category.trim());

    const technologies = [
      ...parsedTechChips,
      ...techInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ];

    formData.append("techStack", JSON.stringify([...new Set(technologies)]));
    formData.append("githubUrl", form.githubUrl.trim());
    formData.append("liveUrl", form.liveUrl.trim());
    formData.append("featured", String(form.featured));
    formData.append("status", form.status);
    formData.append(
      "displayOrder",
      String(Number(form.displayOrder) || 0)
    );

    if (thumbnail) {
      formData.append("thumbnail", thumbnail);
    }

    galleryImages.forEach((file) => {
      formData.append("images", file);
    });

    setSaving(true);

    try {
      if (editingProject) {
        await API.put(`/projects/${editingProject._id}`, formData);
        setSuccess("Project updated successfully.");
      } else {
        await API.post("/projects", formData);
        setSuccess("Project created successfully.");
      }

      setModalOpen(false);
      resetForm();

      await fetchProjects();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save project. Please check your backend validation."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    setDeletingId(project._id);
    setConfirmDeleteId(null);
    setError("");
    setSuccess("");

    try {
      await API.delete(`/projects/${project._id}`);

      setProjects((previous) =>
        previous.filter((item) => item._id !== project._id)
      );

      setSuccess("Project deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this project."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const publishedCount = useMemo(
    () => projects.filter((p) => p.status === "published").length,
    [projects]
  );

  const featuredCount = useMemo(
    () => projects.filter((p) => Boolean(p.featured)).length,
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const searchValue = search.toLowerCase();

    const list = projects.filter((project) => {
      const techs = project.techStack || project.technologies || [];
      const matchesSearch =
        project.title?.toLowerCase().includes(searchValue) ||
        project.category?.toLowerCase().includes(searchValue) ||
        project.shortDescription?.toLowerCase().includes(searchValue) ||
        techs.some((t) => String(t).toLowerCase().includes(searchValue));

      const matchesFilter =
        filter === "all"
          ? true
          : filter === "featured"
          ? Boolean(project.featured)
          : project.status === filter;

      return matchesSearch && matchesFilter;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "title") {
        return (a.title || "").localeCompare(b.title || "");
      }
      if (sortBy === "featured") {
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      }
      return (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0);
    });
  }, [projects, search, filter, sortBy]);

  const filterTabs = [
    { id: "all", label: "All", count: projects.length },
    { id: "published", label: "Published", count: publishedCount },
    {
      id: "draft",
      label: "Drafts",
      count: Math.max(0, projects.length - publishedCount),
    },
    { id: "featured", label: "Featured", count: featuredCount },
  ];

  // Combine cover + gallery previews for the live 3D card simulator
  const simulatorPreviewImages = useMemo(() => {
    const list = [];
    if (thumbnailPreview) {
      list.push(thumbnailPreview);
    } else if (editingProject?.thumbnail) {
      list.push(getImageUrl(editingProject.thumbnail));
    }
    if (galleryPreviews.length > 0) {
      list.push(...galleryPreviews);
    } else if (Array.isArray(editingProject?.images)) {
      list.push(
        ...editingProject.images.map((img) => getImageUrl(img)).filter(Boolean)
      );
    }
    return [...new Set(list.filter(Boolean))];
  }, [thumbnailPreview, galleryPreviews, editingProject]);

  // Real-time Build Readiness Score (0 - 100%)
  const readinessScore = useMemo(() => {
    let score = 0;
    if (form.title.trim()) score += 20;
    if (form.category.trim()) score += 15;
    if (form.shortDescription.trim().length >= 15) score += 15;
    if (form.description.trim().length >= 30) score += 15;
    if (thumbnail || editingProject?.thumbnail) score += 20;
    if (parsedTechChips.length > 0) score += 10;
    if (form.githubUrl.trim() || form.liveUrl.trim()) score += 5;
    return Math.min(100, score);
  }, [form, thumbnail, editingProject, parsedTechChips]);

  return (
    <div className="min-w-0">
      {/* ===================================================================== */}
      {/* STUDIO HEADER                                                         */}
      {/* ===================================================================== */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FF784F]/30 bg-[#FF784F]/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#FF9E80]">
            <FaBolt size={9} />
            <span>Content Management // Studio</span>
          </div>

          <h2 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight sm:text-4xl">
            Projects{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] to-[#FF784F] bg-clip-text text-transparent">
              Studio.
            </span>
          </h2>

          <p className="mt-2 text-sm text-[#9892AA]">
            Create, curate, and publish interactive showcases for your live
            portfolio.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={reduceMotion ? {} : { y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={openCreateModal}
          className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#A78BFA] to-[#FF784F] px-6 py-3.5 text-sm font-bold text-[#0B0B14] shadow-[0_14px_34px_rgba(167,139,250,0.28)] transition"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          <FaPlus className="relative z-10" />
          <span className="relative z-10">Add New Project</span>
        </motion.button>
      </div>

      {/* Feedback Alerts */}
      <AnimatePresence>
        {error && !modalOpen && (
          <Feedback
            key="page-error"
            type="error"
            message={error}
            onDismiss={() => setError("")}
          />
        )}

        {success && (
          <Feedback
            key="page-success"
            type="success"
            message={success}
            onDismiss={() => setSuccess("")}
          />
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* INTERACTIVE TELEMETRY SUMMARY CARDS                                   */}
      {/* ===================================================================== */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total Projects"
          value={projects.length}
          total={Math.max(projects.length, 1)}
          accent="#A78BFA"
          icon={FaFolderOpen}
          active={filter === "all"}
          onClick={() => setFilter("all")}
        />

        <SummaryCard
          label="Published Live"
          value={publishedCount}
          total={Math.max(projects.length, 1)}
          accent="#34D399"
          icon={FaExternalLinkAlt}
          active={filter === "published"}
          onClick={() =>
            setFilter((prev) => (prev === "published" ? "all" : "published"))
          }
        />

        <SummaryCard
          label="Featured Spotlight"
          value={featuredCount}
          total={Math.max(projects.length, 1)}
          accent="#FF784F"
          icon={FaStar}
          active={filter === "featured"}
          onClick={() =>
            setFilter((prev) => (prev === "featured" ? "all" : "featured"))
          }
        />
      </div>

      {/* ===================================================================== */}
      {/* COMMAND FILTER & SEARCH BAR                                           */}
      {/* ===================================================================== */}
      <div className="mb-7 flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-[#131320]/90 p-4 shadow-[0_16px_45px_rgba(0,0,0,0.4)] backdrop-blur-xl xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterTabs.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  isActive ? "text-white" : "text-[#9892AA] hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="adminProjectsFilterPill"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 28,
                    }}
                    className="absolute inset-0 rounded-xl border border-[#A78BFA]/45 bg-gradient-to-r from-[#A78BFA]/20 to-[#FF784F]/15"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className="relative z-10 rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] text-[#C4B5FD]">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <FaSearch
              size={12}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A78BFA]"
            />

            <input
              ref={searchInputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, category, tech..."
              className={`${fieldClass} py-2.5 pl-10 pr-10`}
            />

            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8E88A3] hover:text-white"
              >
                <FaTimes size={12} />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-[#777187]">
                /
              </kbd>
            )}
          </div>

          <div className="relative flex items-center">
            <FaSortAmountDown
              size={12}
              className="pointer-events-none absolute left-3.5 text-[#8E88A3]"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort projects"
              className={`${fieldClass} py-2.5 pl-9 pr-4 sm:w-44`}
            >
              <option value="order">Sort: Display Order</option>
              <option value="featured">Sort: Featured First</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* PROJECT STUDIO GRID                                                   */}
      {/* ===================================================================== */}
      {loading ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-3xl border border-white/[0.07] bg-[#141422]"
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-dashed border-white/15 bg-[#131320]/80 px-6 py-20 text-center"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-2xl text-[#A78BFA]">
            <FaFolderOpen />
          </div>

          <h3 className="mt-5 font-['Space_Grotesk'] text-xl font-bold text-white">
            No projects match your current view
          </h3>

          <p className="mt-2 text-sm text-[#8E88A3]">
            Create a new project or reset your active search &amp; status
            filters.
          </p>

          {(search || filter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
              className="mt-5 rounded-xl border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-4 py-2 font-mono text-xs text-[#C4B5FD] hover:text-white"
            >
              Reset Filters
            </button>
          )}
        </motion.div>
      ) : (
        <motion.div layout className="grid gap-5 xl:grid-cols-2">
          <AnimatePresence>
            {filteredProjects.map((project, index) => (
              <StudioProjectCard
                key={project._id}
                project={project}
                index={index}
                onEdit={openEditModal}
                onDelete={handleDelete}
                deletingId={deletingId}
                confirmDeleteId={confirmDeleteId}
                onRequestDelete={setConfirmDeleteId}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ===================================================================== */}
      {/* SPLIT-SCREEN ADD / EDIT PROJECT STUDIO MODAL                          */}
      {/* ===================================================================== */}
      {modalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto overscroll-contain bg-black/85 p-3 backdrop-blur-xl sm:p-6"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                closeModal();
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="relative my-auto flex max-h-[calc(100dvh-24px)] w-full max-w-6xl flex-col overflow-hidden rounded-[32px] border border-white/15 bg-gradient-to-b from-[#18172B] to-[#10101B] shadow-[0_38px_120px_rgba(0,0,0,0.95)] sm:max-h-[calc(100dvh-48px)]"
            >
              {/* Top Luminous Edge Beam */}
              <div className="pointer-events-none absolute inset-x-16 top-0 z-30 h-[2px] bg-gradient-to-r from-transparent via-[#A78BFA] to-transparent opacity-85" />

              {/* Modal Header */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#141424]/95 px-5 py-4 backdrop-blur-xl sm:px-8 sm:py-5">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF9E80]">
                    <FaLayerGroup size={10} />
                    <span>
                      {editingProject
                        ? "Edit Existing Build"
                        : "New Portfolio Build"}
                    </span>
                  </div>

                  <h3
                    id="project-modal-title"
                    className="mt-1 font-['Space_Grotesk'] text-xl font-bold text-white sm:text-2xl"
                  >
                    {editingProject ? "Update Project" : "Launch New Project"}
                  </h3>
                </div>

                {/* Center Live Readiness Pill */}
                <div className="hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#0B0B14]/85 px-4 py-2 md:flex">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#8E88A3]">
                    Studio Readiness
                  </span>
                  <div className="h-2 w-28 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      animate={{ width: `${readinessScore}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF784F]"
                    />
                  </div>
                  <span className="font-mono text-xs font-bold text-white">
                    {readinessScore}%
                  </span>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  aria-label="Close modal"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#AAA5BB] transition hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-300 disabled:opacity-50"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Scrollable Split-Screen Studio Body */}
              <form
                onSubmit={handleSubmit}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
              >
                <div className="grid gap-7 p-5 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
                  {/* ========================================================= */}
                  {/* LEFT COLUMN: INTERACTIVE STUDIO FORM                      */}
                  {/* ========================================================= */}
                  <div className="space-y-6">
                    {error && modalOpen && (
                      <Feedback
                        type="error"
                        message={error}
                        onDismiss={() => setError("")}
                      />
                    )}

                    {/* Section 01: Core Identity */}
                    <div className="space-y-5 rounded-3xl border border-white/[0.07] bg-[#131320]/75 p-5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#A78BFA]">
                        01 // Core Identity
                      </p>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Project title" required>
                          <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            required
                            placeholder="CampusPulse AI"
                            className={fieldClass}
                          />
                        </FormField>

                        <FormField label="Category" required>
                          <input
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            required
                            placeholder="AI / Full-Stack Web"
                            className={fieldClass}
                          />
                        </FormField>
                      </div>

                      <FormField label="Short pitch" required>
                        <textarea
                          name="shortDescription"
                          value={form.shortDescription}
                          onChange={handleChange}
                          required
                          maxLength={200}
                          rows={2}
                          placeholder="A concise 1–2 line summary shown on cards..."
                          className={`${fieldClass} resize-none`}
                        />

                        <div className="mt-1.5 flex items-center justify-between text-xs">
                          <span className="text-[#6E6980]">
                            Displayed on 3D cards &amp; grid previews
                          </span>
                          <span
                            className={`font-mono ${
                              form.shortDescription.length > 180
                                ? "text-[#FF784F]"
                                : "text-[#777187]"
                            }`}
                          >
                            {form.shortDescription.length}/200
                          </span>
                        </div>
                      </FormField>

                      <FormField label="Full case-study description" required>
                        <textarea
                          name="description"
                          value={form.description}
                          onChange={handleChange}
                          required
                          rows={4}
                          placeholder="Explain the problem statement, architecture, key features, and impact..."
                          className={`${fieldClass} resize-y`}
                        />
                      </FormField>
                    </div>

                    {/* Section 02: Tech Stack & Links */}
                    <div className="space-y-5 rounded-3xl border border-white/[0.07] bg-[#131320]/75 p-5">
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#FF9E80]">
                          02 // Tech Stack &amp; Deployments
                        </p>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#777187]">
                          <FaMagic size={9} className="text-[#A78BFA]" />
                          Click presets to add
                        </span>
                      </div>

                      <FormField label="Technologies">
                        <div className="rounded-2xl border border-white/10 bg-[#0A0A13]/95 p-3 transition-all focus-within:border-[#A78BFA]/70">
                          {parsedTechChips.length > 0 && (
                            <div className="mb-2.5 flex flex-wrap gap-1.5">
                              {parsedTechChips.map((chip) => (
                                <motion.span
                                  key={chip}
                                  initial={{ scale: 0.85, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-2.5 py-1 font-mono text-xs text-white"
                                >
                                  <span>{chip}</span>
                                  <button
                                    type="button"
                                    onClick={() => removeTechChip(chip)}
                                    aria-label={`Remove ${chip}`}
                                    className="text-[#C4B5FD] hover:text-[#FF784F]"
                                  >
                                    <FaTimes size={10} />
                                  </button>
                                </motion.span>
                              ))}
                            </div>
                          )}

                          <input
                            value={techInput}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val.endsWith(",")) {
                                addTechChip(val);
                              } else {
                                setTechInput(val);
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addTechChip(techInput);
                              } else if (
                                e.key === "Backspace" &&
                                !techInput &&
                                parsedTechChips.length > 0
                              ) {
                                removeTechChip(
                                  parsedTechChips[parsedTechChips.length - 1]
                                );
                              }
                            }}
                            onBlur={() => {
                              if (techInput.trim()) addTechChip(techInput);
                            }}
                            placeholder="Type technology and press Enter..."
                            className="w-full bg-transparent px-1 py-1 text-sm text-white outline-none placeholder:text-[#5C5770]"
                          />
                        </div>

                        {/* One-Click Quick Tech Presets */}
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {QUICK_TECH_SUGGESTIONS.filter(
                            (s) =>
                              !parsedTechChips.some(
                                (c) => c.toLowerCase() === s.toLowerCase()
                              )
                          ).map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => addTechChip(preset)}
                              className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#9892AA] transition hover:border-[#A78BFA]/50 hover:bg-[#A78BFA]/15 hover:text-white"
                            >
                              + {preset}
                            </button>
                          ))}
                        </div>
                      </FormField>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="GitHub repository URL">
                          <div className="relative">
                            <FaGithub className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777187]" />
                            <input
                              type="url"
                              name="githubUrl"
                              value={form.githubUrl}
                              onChange={handleChange}
                              placeholder="https://github.com/..."
                              className={`${fieldClass} pl-10`}
                            />
                          </div>
                        </FormField>

                        <FormField label="Live deployment URL">
                          <div className="relative">
                            <FaGlobe className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777187]" />
                            <input
                              type="url"
                              name="liveUrl"
                              value={form.liveUrl}
                              onChange={handleChange}
                              placeholder="https://..."
                              className={`${fieldClass} pl-10`}
                            />
                          </div>
                        </FormField>
                      </div>
                    </div>

                    {/* Section 03: Visual Media Deck */}
                    <div className="space-y-5 rounded-3xl border border-white/[0.07] bg-[#131320]/75 p-5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-400">
                        03 // Visual Media Deck
                      </p>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                          label="Cover thumbnail"
                          required={!editingProject}
                        >
                          <label
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragTarget("thumb");
                            }}
                            onDragLeave={() => setDragTarget("")}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragTarget("");
                              const files = Array.from(
                                e.dataTransfer.files || []
                              );
                              applyThumbnailFiles(files);
                            }}
                            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-5 text-center transition ${
                              dragTarget === "thumb"
                                ? "border-[#FF784F] bg-[#FF784F]/10"
                                : "border-white/15 bg-[#0A0A13]/95 hover:border-[#A78BFA]/60"
                            }`}
                          >
                            <FaCloudUploadAlt className="text-2xl text-[#A78BFA]" />
                            <span className="max-w-full truncate text-xs font-semibold text-white">
                              {thumbnail?.name ||
                                (editingProject
                                  ? "Replace or drop cover image(s)"
                                  : "Drop cover image(s) or browse")}
                            </span>
                            <span className="font-mono text-[10px] text-[#6E6980]">
                              MULTI-SELECT SENDS EXTRAS TO GALLERY
                            </span>

                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              multiple
                              onChange={handleThumbnailChange}
                              className="hidden"
                            />
                          </label>

                          {thumbnailPreview ? (
                            <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-[#A78BFA]/35 bg-[#0A0A13] p-2">
                              <img
                                src={thumbnailPreview}
                                alt="Cover preview"
                                className="h-12 w-16 shrink-0 rounded-lg object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-mono text-[11px] font-semibold text-white">
                                  {thumbnail?.name}
                                </p>
                                <p className="font-mono text-[9px] text-emerald-400">
                                  PRIMARY COVER READY
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setThumbnail(null)}
                                aria-label="Remove cover"
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-[#8E88A3] hover:bg-red-500/20 hover:text-red-300"
                              >
                                <FaTimes size={10} />
                              </button>
                            </div>
                          ) : (
                            editingProject?.thumbnail && (
                              <p className="mt-2 text-xs text-[#777187]">
                                Existing thumbnail will be kept.
                              </p>
                            )
                          )}
                        </FormField>

                        <FormField
                          label={`Gallery screenshots (${galleryImages.length}/${MAX_GALLERY_IMAGES})`}
                        >
                          <label
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragTarget("gallery");
                            }}
                            onDragLeave={() => setDragTarget("")}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragTarget("");
                              const files = Array.from(
                                e.dataTransfer.files || []
                              );
                              appendGalleryFiles(files);
                            }}
                            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-5 text-center transition ${
                              dragTarget === "gallery"
                                ? "border-[#FF784F] bg-[#FF784F]/10"
                                : "border-white/15 bg-[#0A0A13]/95 hover:border-[#A78BFA]/60"
                            }`}
                          >
                            <FaImage className="text-2xl text-[#FF784F]" />
                            <span className="max-w-full truncate text-xs font-semibold text-white">
                              {galleryImages.length > 0
                                ? `+ Add more screenshots (${
                                    MAX_GALLERY_IMAGES - galleryImages.length
                                  } left)`
                                : "Drop or add up to 5 screenshots"}
                            </span>
                            <span className="font-mono text-[10px] text-[#6E6980]">
                              APPENDS TO EXISTING SELECTION
                            </span>

                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              multiple
                              onChange={handleGalleryChange}
                              className="hidden"
                            />
                          </label>

                          {galleryPreviews.length > 0 && (
                            <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                              {galleryPreviews.map((src, i) => (
                                <div
                                  key={src}
                                  className="group/img relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/15"
                                >
                                  <img
                                    src={src}
                                    alt={`Gallery ${i + 1}`}
                                    className="h-full w-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => promoteGalleryToThumbnail(i)}
                                    title="Make Cover Thumbnail"
                                    className="absolute bottom-0.5 left-0.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#C4B5FD] opacity-0 transition group-hover/img:opacity-100 hover:bg-[#A78BFA] hover:text-[#0B0B14]"
                                  >
                                    Cover
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeGalleryIndex(i)}
                                    aria-label="Remove screenshot"
                                    className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/80 text-[8px] text-white opacity-0 transition group-hover/img:opacity-100 hover:bg-red-500"
                                  >
                                    <FaTimes />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </FormField>
                      </div>
                    </div>

                    {/* Section 04: Publishing & Visibility Controls */}
                    <div className="space-y-5 rounded-3xl border border-white/[0.07] bg-[#131320]/75 p-5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#C4B5FD]">
                        04 // Publishing &amp; Spotlight
                      </p>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Display order">
                          <input
                            type="number"
                            name="displayOrder"
                            value={form.displayOrder}
                            onChange={handleChange}
                            min="0"
                            className={fieldClass}
                          />
                        </FormField>

                        <FormField label="Publishing status">
                          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#0A0A13]/95 p-1">
                            {[
                              { id: "draft", label: "Draft" },
                              { id: "published", label: "Published" },
                            ].map((opt) => {
                              const active = form.status === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    setForm((prev) => ({
                                      ...prev,
                                      status: opt.id,
                                    }))
                                  }
                                  className={`relative rounded-lg py-2 text-xs font-bold transition-colors ${
                                    active
                                      ? "text-white"
                                      : "text-[#777187] hover:text-white"
                                  }`}
                                >
                                  {active && (
                                    <motion.span
                                      layoutId="projectModalStatusPill"
                                      transition={{
                                        type: "spring",
                                        stiffness: 380,
                                        damping: 28,
                                      }}
                                      className={`absolute inset-0 rounded-lg border ${
                                        opt.id === "published"
                                          ? "border-emerald-400/45 bg-emerald-400/20"
                                          : "border-amber-400/45 bg-amber-400/15"
                                      }`}
                                    />
                                  )}
                                  <span className="relative z-10">
                                    {opt.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </FormField>
                      </div>

                      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0A0A13]/95 p-4 transition hover:border-[#FF784F]/40">
                        <div className="flex items-center gap-3.5">
                          <input
                            type="checkbox"
                            name="featured"
                            checked={form.featured}
                            onChange={handleChange}
                            className="h-4 w-4 accent-[#FF784F]"
                          />

                          <div>
                            <span className="block text-sm font-semibold text-white">
                              Featured project spotlight
                            </span>

                            <span className="mt-0.5 block text-xs text-[#777187]">
                              Pin to the primary 3D orbital stage with coral
                              glow.
                            </span>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                            form.featured
                              ? "bg-[#FF784F]/20 text-[#FF9E80]"
                              : "bg-white/[0.04] text-[#6E6980]"
                          }`}
                        >
                          {form.featured ? "★ Spotlight" : "Standard"}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* ========================================================= */}
                  {/* RIGHT COLUMN: STICKY LIVE 3D CARD SIMULATOR               */}
                  {/* ========================================================= */}
                  <div className="lg:sticky lg:top-6 lg:self-start">
                    <LiveProjectSimulator
                      form={form}
                      techChips={parsedTechChips}
                      previewImages={simulatorPreviewImages}
                      readinessScore={readinessScore}
                    />
                  </div>
                </div>

                {/* Sticky Bottom Action Bar */}
                <div className="sticky bottom-0 z-30 flex flex-col-reverse gap-3 border-t border-white/[0.08] bg-[#141424]/95 px-5 py-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-8">
                  <span className="hidden font-mono text-[11px] text-[#777187] sm:inline">
                    Changes sync immediately to your portfolio API.
                  </span>

                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving}
                      className="rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-[#AAA5BB] transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <motion.button
                      type="submit"
                      disabled={saving}
                      whileHover={reduceMotion || saving ? {} : { scale: 1.02 }}
                      whileTap={reduceMotion || saving ? {} : { scale: 0.98 }}
                      className="inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF784F] px-7 py-3 text-sm font-bold text-[#0B0B14] shadow-[0_12px_32px_rgba(167,139,250,0.3)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving && <FaSpinner className="animate-spin" />}

                      {saving
                        ? "Saving Build..."
                        : editingProject
                          ? "Save Changes"
                          : "Publish Project"}
                    </motion.button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>,
          document.body
        )}
    </div>
  );
}

// ============================================================================
// INTERACTIVE TELEMETRY SUMMARY CARD
// ============================================================================
function SummaryCard({
  label,
  value,
  total,
  accent,
  icon: Icon,
  active,
  onClick,
}) {
  const ratio = Math.min(100, Math.round((value / total) * 100));

  return (
    <motion.button
      type="button"
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition-all ${
        active
          ? "border-white/25 bg-[#19192B]"
          : "border-white/[0.08] bg-[#131320]/90 hover:border-white/20"
      }`}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-35"
        style={{ backgroundColor: accent }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#9892AA]">
          {label}
        </p>
        <span
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10"
          style={{
            backgroundColor: `${accent}18`,
            color: accent,
          }}
        >
          <Icon size={14} />
        </span>
      </div>

      <div className="relative z-10 mt-4 flex items-baseline justify-between">
        <p className="font-['Space_Grotesk'] text-3xl font-bold text-white">
          {value}
        </p>
        <span className="font-mono text-[10px] text-[#777187]">
          {ratio}% share
        </span>
      </div>

      <div className="relative z-10 mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${ratio}%` }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full"
          style={{ backgroundColor: accent }}
        />
      </div>
    </motion.button>
  );
}

function FormField({ label, required, children }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
        {label}
        {required && <span className="ml-1 text-[#FF784F]">*</span>}
      </p>

      {children}
    </div>
  );
}

function Feedback({ type, message, onDismiss }) {
  const isSuccess = type === "success";

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={`mb-5 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
        isSuccess
          ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
          : "border-red-500/25 bg-red-500/10 text-red-300"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <FaCheckCircle className="shrink-0 text-emerald-400" />
        ) : (
          <FaExclamationTriangle className="shrink-0 text-red-400" />
        )}
        <span>{message}</span>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="opacity-70 transition hover:opacity-100"
        >
          <FaTimes size={12} />
        </button>
      )}
    </motion.div>
  );
}

export default AdminProjects;