import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaSearch,
  FaCode,
  FaLayerGroup,
  FaChartLine,
  FaTools,
  FaDatabase,
  FaLaptopCode,
  FaSave,
  FaExclamationCircle,
  FaBolt,
  FaSortAmountDown,
  FaEye,
  FaStar,
  FaSpinner,
} from "react-icons/fa";

import API from "../../services/api";

const CATEGORIES = [
  "Programming",
  "Frontend",
  "Backend",
  "Database",
  "Tools",
  "Other",
];

const EMPTY_FORM = {
  name: "",
  category: "Programming",
  proficiency: 75,
  icon: "",
  displayOrder: 0,
};

const categoryIcons = {
  Programming: FaCode,
  Frontend: FaLaptopCode,
  Backend: FaLayerGroup,
  Database: FaDatabase,
  Tools: FaTools,
  Other: FaChartLine,
};

const categoryAccents = {
  Programming: "#A78BFA",
  Frontend: "#FF784F",
  Backend: "#38BDF8",
  Database: "#34D399",
  Tools: "#FBBF24",
  Other: "#F472B6",
};

const QUICK_EMOJIS = ["⚛️", "🐍", "⚡", "🟢", "🗄️", "🎨", "🐳", "🧠", "🔥"];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0A0A13]/95 px-4 py-3 text-sm text-white outline-none transition-all duration-200 placeholder:text-[#5C5770] focus:border-[#A78BFA]/70 focus:shadow-[0_0_22px_rgba(167,139,250,0.16)]";

function getMasteryTier(val) {
  const n = Number(val) || 0;
  if (n >= 90) return { label: "Mastery", color: "#FF9E80" };
  if (n >= 75) return { label: "Advanced", color: "#C4B5FD" };
  if (n >= 50) return { label: "Proficient", color: "#34D399" };
  return { label: "Foundational", color: "#9892AA" };
}

// ============================================================================
// 3D INTERACTIVE SKILL CARD (USED IN GRID & LIVE MODAL PREVIEW)
// ============================================================================
function SkillCard3D({
  skill,
  index = 0,
  onEdit,
  onDelete,
  deletingId,
  confirmDeleteId,
  onRequestDelete,
  isPreview = false,
}) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(-240);
  const mouseY = useMotionValue(-240);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 280, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 280, damping: 26 });
  const smoothNormX = useSpring(normX, { stiffness: 180, damping: 20 });
  const smoothNormY = useSpring(normY, { stiffness: 180, damping: 20 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-7, 7]);

  const accent = categoryAccents[skill.category] || "#A78BFA";
  const spotlightBg = useMotionTemplate`radial-gradient(300px circle at ${smoothX}px ${smoothY}px, ${accent}28, transparent 72%)`;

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

  const CategoryIcon = categoryIcons[skill.category] || FaCode;
  const proficiency = Math.min(100, Math.max(0, Number(skill.proficiency) || 0));
  const tier = getMasteryTier(proficiency);
  const isConfirmingDelete = !isPreview && confirmDeleteId === skill._id;

  // SVG Ring geometry
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (proficiency / 100) * circumference;

  return (
    <div style={{ perspective: 1100 }}>
      <motion.div
        ref={cardRef}
        layout={!isPreview}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={
          isPreview || reduceMotion ? false : { opacity: 0, y: 18 }
        }
        animate={{ opacity: 1, y: 0 }}
        exit={
          isPreview || reduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94 }
        }
        transition={{ delay: Math.min(index * 0.035, 0.28), duration: 0.38 }}
        style={
          reduceMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#18172B]/95 to-[#10101B]/95 p-5 shadow-[0_20px_55px_rgba(0,0,0,0.55)] transition-colors duration-300 hover:border-white/25"
      >
        {/* Top Luminous Edge */}
        <div
          className="pointer-events-none absolute inset-x-10 top-0 z-20 h-[2px] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
          }}
        />

        {/* Cursor-Tracking Spotlight Glare */}
        {!reduceMotion && (
          <motion.div
            style={{ background: spotlightBg }}
            className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}

        {/* Card Header: Icon + Name + 3D Circular Proficiency Gauge */}
        <div className="relative z-10 mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 text-xl shadow-inner transition-transform duration-300 group-hover:scale-105"
              style={{
                backgroundColor: `${accent}18`,
                color: accent,
              }}
            >
              {skill.icon ? <span>{skill.icon}</span> : <CategoryIcon />}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-['Space_Grotesk'] text-lg font-bold text-white">
                  {skill.name || "Untitled Skill"}
                </h3>
              </div>

              <div className="mt-1 flex items-center gap-2">
                <span
                  className="rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${accent}18`,
                    color: accent,
                  }}
                >
                  {skill.category}
                </span>
                <span className="font-mono text-[10px] text-[#6E6980]">
                  #{String(skill.displayOrder ?? 0).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>

          {/* Animated SVG Circular Ring */}
          <div className="relative flex h-13 w-13 shrink-0 items-center justify-center">
            <svg className="h-13 w-13 -rotate-90" viewBox="0 0 52 52">
              <circle
                cx="26"
                cy="26"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="4"
              />
              <motion.circle
                cx="26"
                cy="26"
                r={radius}
                fill="none"
                stroke={accent}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <span className="absolute font-mono text-[11px] font-bold text-white">
              {proficiency}%
            </span>
          </div>
        </div>

        {/* Mastery Telemetry Bar */}
        <div className="relative z-10">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#8E88A3]">
              Proficiency Tier
            </span>

            <span
              className="font-mono text-[10px] font-bold uppercase tracking-wider"
              style={{ color: tier.color }}
            >
              {tier.label} • {proficiency}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${proficiency}%` }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${accent}, #FF784F)`,
              }}
            />
          </div>
        </div>

        {/* Action Controls (Hidden in Live Modal Preview) */}
        {!isPreview && (
          <div className="relative z-10 mt-5 flex gap-2 border-t border-white/[0.08] pt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onEdit(skill)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#A78BFA]/20 bg-[#A78BFA]/10 py-2.5 text-xs font-semibold text-[#C4B5FD] transition hover:border-[#A78BFA]/60 hover:bg-[#A78BFA]/20 hover:text-white"
            >
              <FaEdit size={11} />
              Edit
            </motion.button>

            {isConfirmingDelete ? (
              <motion.button
                type="button"
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                onClick={() => onDelete(skill)}
                disabled={deletingId === skill._id}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-500/50 bg-red-500/20 py-2.5 font-mono text-[11px] font-bold text-red-300 transition hover:bg-red-500/30 disabled:opacity-50"
              >
                {deletingId === skill._id ? (
                  <FaSpinner className="animate-spin" size={11} />
                ) : (
                  <span>Confirm?</span>
                )}
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onRequestDelete(skill._id)}
                disabled={deletingId === skill._id}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.05] py-2.5 text-xs font-semibold text-red-300/90 transition hover:border-red-500/45 hover:bg-red-500/15 disabled:opacity-50"
              >
                {deletingId === skill._id ? (
                  <FaSpinner className="animate-spin" size={11} />
                ) : (
                  <>
                    <FaTrash size={11} />
                    Delete
                  </>
                )}
              </motion.button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ============================================================================
// MAIN ADMIN SKILLS 3D STUDIO
// ============================================================================
function AdminSkills() {
  const searchInputRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("order"); // "order" | "proficiency" | "name"

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSkills = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/skills");

      const data = response.data?.skills || response.data?.data || [];

      setSkills(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load skills.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  // Auto-reset two-step delete confirmation
  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = setTimeout(() => setConfirmDeleteId(null), 3500);
    return () => clearTimeout(timer);
  }, [confirmDeleteId]);

  // Keyboard "/" shortcut to focus search & Escape to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isModalOpen) {
        if (e.key === "Escape" && !saving) closeModal();
        return;
      }
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, saving]);

  const filteredSkills = useMemo(() => {
    const list = skills.filter((skill) => {
      const matchesSearch =
        skill.name?.toLowerCase().includes(search.toLowerCase()) ||
        skill.category?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" || skill.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "proficiency") {
        return (Number(b.proficiency) || 0) - (Number(a.proficiency) || 0);
      }
      if (sortBy === "name") {
        return (a.name || "").localeCompare(b.name || "");
      }
      return (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0);
    });
  }, [skills, search, categoryFilter, sortBy]);

  const categoryCount = useMemo(() => {
    return CATEGORIES.reduce((acc, category) => {
      acc[category] = skills.filter(
        (skill) => skill.category === category
      ).length;

      return acc;
    }, {});
  }, [skills]);

  const avgProficiency = useMemo(() => {
    if (!skills.length) return 0;
    const sum = skills.reduce((acc, s) => acc + (Number(s.proficiency) || 0), 0);
    return Math.round(sum / skills.length);
  }, [skills]);

  const expertSkillsCount = useMemo(
    () => skills.filter((s) => (Number(s.proficiency) || 0) >= 85).length,
    [skills]
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (skill) => {
    setEditingId(skill._id);

    setForm({
      name: skill.name || "",
      category: skill.category || "Programming",
      proficiency: skill.proficiency ?? 50,
      icon: skill.icon || "",
      displayOrder: skill.displayOrder ?? 0,
    });

    setError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a skill name.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      proficiency: Number(form.proficiency),
      icon: form.icon.trim(),
      displayOrder: Number(form.displayOrder),
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await API.put(`/skills/${editingId}`, payload);
        setSuccess("Skill updated successfully.");
      } else {
        await API.post("/skills", payload);
        setSuccess("Skill added successfully.");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      await fetchSkills();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (skill) => {
    try {
      setDeletingId(skill._id);
      setConfirmDeleteId(null);
      setError("");
      setSuccess("");

      await API.delete(`/skills/${skill._id}`);

      setSkills((prev) => prev.filter((item) => item._id !== skill._id));

      setSuccess("Skill deleted successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete skill.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* ===================================================================== */}
      {/* STUDIO HEADER                                                         */}
      {/* ===================================================================== */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#C4B5FD]">
            <FaBolt size={9} className="text-[#FF784F]" />
            <span>Portfolio Management // 3D Matrix</span>
          </div>

          <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Skills{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] to-[#FF784F] bg-clip-text text-transparent">
              Studio.
            </span>
          </h1>

          <p className="mt-2 text-sm text-[#9892AA]">
            Manage the interactive technologies, proficiency tiers, and 3D skill
            nodes displayed on your portfolio.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={reduceMotion ? {} : { y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={openAddModal}
          className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#A78BFA] to-[#FF784F] px-6 py-3.5 text-sm font-bold text-[#0B0B14] shadow-[0_14px_34px_rgba(167,139,250,0.28)] transition"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          <FaPlus className="relative z-10" />
          <span className="relative z-10">Add New Skill</span>
        </motion.button>
      </div>

      {/* ===================================================================== */}
      {/* ALERTS                                                                */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {(error || success) && !isModalOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-sm ${
              error
                ? "border-red-500/25 bg-red-500/10 text-red-300"
                : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {error ? (
              <FaExclamationCircle className="shrink-0 text-red-400" />
            ) : (
              <FaSave className="shrink-0 text-emerald-400" />
            )}
            <span>{error || success}</span>
            <button
              type="button"
              onClick={() => {
                setError("");
                setSuccess("");
              }}
              aria-label="Dismiss alert"
              className="ml-auto opacity-75 hover:opacity-100"
            >
              <FaTimes />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* INTERACTIVE TELEMETRY STAT CARDS                                      */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Skills"
          value={skills.length}
          suffix=""
          accent="#A78BFA"
          icon={FaCode}
          active={categoryFilter === "All"}
          onClick={() => setCategoryFilter("All")}
        />

        <StatCard
          label="Avg Proficiency"
          value={avgProficiency}
          suffix="%"
          accent="#FF784F"
          icon={FaChartLine}
          active={false}
          onClick={() => setSortBy("proficiency")}
        />

        <StatCard
          label="Active Domains"
          value={CATEGORIES.filter((c) => categoryCount[c] > 0).length}
          suffix={`/${CATEGORIES.length}`}
          accent="#38BDF8"
          icon={FaLayerGroup}
          active={false}
        />

        <StatCard
          label="Expert Stack (85%+)"
          value={expertSkillsCount}
          suffix=""
          accent="#34D399"
          icon={FaStar}
          active={false}
          onClick={() => setSortBy("proficiency")}
        />
      </div>

      {/* ===================================================================== */}
      {/* COMMAND CATEGORY PILLS, SEARCH & SORT BAR                             */}
      {/* ===================================================================== */}
      <div className="flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-[#131320]/90 p-4 shadow-[0_16px_45px_rgba(0,0,0,0.4)] backdrop-blur-xl xl:flex-row xl:items-center xl:justify-between">
        {/* Spring-Gliding Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...CATEGORIES].map((category) => {
            const isActive = categoryFilter === category;
            const count =
              category === "All" ? skills.length : categoryCount[category] || 0;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setCategoryFilter(category)}
                className={`relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  isActive ? "text-white" : "text-[#9892AA] hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="adminSkillsCategoryPill"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 28,
                    }}
                    className="absolute inset-0 rounded-xl border border-[#A78BFA]/45 bg-gradient-to-r from-[#A78BFA]/20 to-[#FF784F]/15"
                  />
                )}
                <span className="relative z-10">{category}</span>
                <span className="relative z-10 rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] text-[#C4B5FD]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-60">
            <FaSearch
              size={12}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A78BFA]"
            />

            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills..."
              className={`${inputClass} py-2.5 pl-10 pr-10`}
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
              aria-label="Sort skills"
              className={`${inputClass} py-2.5 pl-9 pr-4 sm:w-44`}
            >
              <option value="order">Sort: Display Order</option>
              <option value="proficiency">Sort: Highest Mastery</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3D SKILLS MATRIX GRID                                                 */}
      {/* ===================================================================== */}
      <div>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-['Space_Grotesk'] text-xl font-bold text-white">
            Your 3D Skill Nodes
          </h2>

          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-[#AAA5BB]">
            {filteredSkills.length} active node(s)
          </span>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-3xl border border-white/[0.07] bg-[#141422]"
              />
            ))}
          </div>
        ) : filteredSkills.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-dashed border-white/15 bg-[#131320]/80 py-16 text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-2xl text-[#A78BFA]">
              <FaCode />
            </div>

            <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">
              No skills match your filters
            </h3>

            <p className="mt-2 text-sm text-[#8E88A3]">
              Add a new skill or reset your active search &amp; category filters.
            </p>

            {(search || categoryFilter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("All");
                }}
                className="mt-5 rounded-xl border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-4 py-2 font-mono text-xs text-[#C4B5FD] hover:text-white"
              >
                Reset Filters
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence>
              {filteredSkills.map((skill, index) => (
                <SkillCard3D
                  key={skill._id}
                  skill={skill}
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
      </div>

      {/* ===================================================================== */}
      {/* ADD / EDIT SKILL MODAL WITH LIVE 3D CARD SIMULATOR                    */}
      {/* ===================================================================== */}
      {isModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-xl sm:p-6"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 22 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="relative my-auto w-full max-w-4xl overflow-hidden rounded-[32px] border border-white/15 bg-gradient-to-b from-[#18172B] to-[#10101B] p-6 shadow-[0_38px_120px_rgba(0,0,0,0.95)] sm:p-8"
            >
              {/* Top Luminous Edge */}
              <div className="pointer-events-none absolute inset-x-16 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#A78BFA] to-transparent opacity-85" />

              <div className="mb-7 flex items-center justify-between border-b border-white/[0.08] pb-5">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF9E80]">
                    Skill Node Configuration
                  </p>

                  <h2 className="mt-1 font-['Space_Grotesk'] text-2xl font-bold text-white">
                    {editingId ? "Edit Skill Node" : "Create Skill Node"}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  aria-label="Close modal"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#AAA5BB] transition hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-300"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="grid gap-7 lg:grid-cols-[1.15fr_0.85fr]">
                {/* Left Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                      Skill Name <span className="text-[#FF784F]">*</span>
                    </label>

                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. React.js"
                      className={inputClass}
                      required
                    />
                  </div>

                  {/* Interactive Category Selector Pills */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                      Category <span className="text-[#FF784F]">*</span>
                    </label>

                    <div className="grid grid-cols-3 gap-2">
                      {CATEGORIES.map((category) => {
                        const active = form.category === category;
                        const accent = categoryAccents[category] || "#A78BFA";
                        return (
                          <button
                            key={category}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, category }))
                            }
                            className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                              active
                                ? "border-white/30 bg-white/10 text-white"
                                : "border-white/[0.08] bg-[#0A0A13]/80 text-[#8E88A3] hover:text-white"
                            }`}
                            style={
                              active
                                ? {
                                    borderColor: `${accent}80`,
                                    backgroundColor: `${accent}22`,
                                  }
                                : undefined
                            }
                          >
                            {category}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Proficiency Slider + Mastery Presets */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A13]/85 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                        Proficiency Level
                      </label>

                      <span className="font-mono text-sm font-bold text-[#A78BFA]">
                        {form.proficiency}% •{" "}
                        <span className="text-[#FF9E80]">
                          {getMasteryTier(form.proficiency).label}
                        </span>
                      </span>
                    </div>

                    <input
                      type="range"
                      name="proficiency"
                      min="0"
                      max="100"
                      value={form.proficiency}
                      onChange={handleChange}
                      className="w-full cursor-pointer accent-[#A78BFA]"
                    />

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {[40, 65, 80, 95].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              proficiency: preset,
                            }))
                          }
                          className={`flex-1 rounded-lg border py-1 font-mono text-[10px] font-bold transition ${
                            Number(form.proficiency) === preset
                              ? "border-[#A78BFA]/60 bg-[#A78BFA]/20 text-white"
                              : "border-white/[0.07] bg-white/[0.02] text-[#777187] hover:text-white"
                          }`}
                        >
                          {preset}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                        Icon / Emoji
                      </label>

                      <input
                        name="icon"
                        value={form.icon}
                        onChange={handleChange}
                        placeholder="e.g. ⚛️"
                        className={inputClass}
                      />

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {QUICK_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, icon: emoji }))
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-sm transition hover:border-[#A78BFA]/50 hover:bg-[#A78BFA]/15"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                        Display Order
                      </label>

                      <input
                        type="number"
                        name="displayOrder"
                        value={form.displayOrder}
                        onChange={handleChange}
                        min="0"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {error && <p className="text-sm text-red-400">{error}</p>}

                  <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving}
                      className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-semibold text-[#AAA5BB] transition hover:bg-white/5 hover:text-white"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF784F] py-3 text-sm font-bold text-[#0B0B14] shadow-[0_12px_30px_rgba(167,139,250,0.28)] transition hover:opacity-95 disabled:opacity-50"
                    >
                      <FaSave />
                      {saving
                        ? "Saving..."
                        : editingId
                          ? "Update Skill"
                          : "Save Skill"}
                    </button>
                  </div>
                </form>

                {/* Right Live 3D Skill Card Simulator */}
                <div className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#0B0B14]/85 p-5">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C4B5FD]">
                        <FaEye className="text-[#FF784F]" />
                        Live 3D Node Preview
                      </span>
                      <span className="font-mono text-[10px] text-[#6E6980]">
                        Hover to tilt
                      </span>
                    </div>

                    <SkillCard3D skill={form} isPreview />
                  </div>

                  <p className="mt-4 text-center font-mono text-[10px] leading-5 text-[#6E6980]">
                    Interactive circular gauge &amp; accent glow adapt
                    automatically to category and proficiency.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>,
          document.body
        )}
    </div>
  );
}

// ============================================================================
// INTERACTIVE TELEMETRY STAT CARD
// ============================================================================
function StatCard({
  label,
  value,
  suffix = "",
  accent = "#A78BFA",
  icon: Icon,
  active = false,
  onClick,
}) {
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
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-35"
        style={{ backgroundColor: accent }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <span
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10"
          style={{
            backgroundColor: `${accent}18`,
            color: accent,
          }}
        >
          <Icon size={15} />
        </span>
      </div>

      <p className="relative z-10 mt-4 font-['Space_Grotesk'] text-3xl font-bold text-white">
        {value}
        {suffix && (
          <span className="ml-0.5 text-lg font-semibold text-[#8E88A3]">
            {suffix}
          </span>
        )}
      </p>

      <p className="relative z-10 mt-1 text-xs font-medium text-[#9892AA]">
        {label}
      </p>
    </motion.button>
  );
}

export default AdminSkills;