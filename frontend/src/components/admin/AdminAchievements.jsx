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
  FaTrophy,
  FaMedal,
  FaCertificate,
  FaAward,
  FaExternalLinkAlt,
  FaSave,
  FaCalendarAlt,
  FaBolt,
  FaSortAmountDown,
  FaEye,
  FaThLarge,
  FaStream,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

import API from "../../services/api";

const TYPES = ["Certificate", "Competition", "Award", "Other"];

const EMPTY_FORM = {
  title: "",
  organization: "",
  description: "",
  date: "",
  certificateUrl: "",
  image: "",
  type: "Other",
  displayOrder: 0,
};

const typeIcons = {
  Certificate: FaCertificate,
  Competition: FaTrophy,
  Award: FaAward,
  Other: FaMedal,
};

const typeAccents = {
  Competition: "#FF784F",
  Certificate: "#A78BFA",
  Award: "#34D399",
  Other: "#38BDF8",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0A0A13]/95 px-4 py-3 text-sm text-white outline-none transition-all duration-200 placeholder:text-[#5C5770] focus:border-[#A78BFA]/70 focus:shadow-[0_0_22px_rgba(167,139,250,0.16)]";

function formatDate(date) {
  if (!date) return "Date not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Invalid date";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ============================================================================
// 3D INTERACTIVE MILESTONE CARD (USED IN VAULT GRID & LIVE MODAL PREVIEW)
// ============================================================================
function MilestoneCard3D({
  item,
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
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [item.image]);

  const mouseX = useMotionValue(-240);
  const mouseY = useMotionValue(-240);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 280, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 280, damping: 26 });
  const smoothNormX = useSpring(normX, { stiffness: 180, damping: 20 });
  const smoothNormY = useSpring(normY, { stiffness: 180, damping: 20 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-6, 6]);

  const accent = typeAccents[item.type] || "#A78BFA";
  const spotlightBg = useMotionTemplate`radial-gradient(320px circle at ${smoothX}px ${smoothY}px, ${accent}28, transparent 72%)`;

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

  const TypeIcon = typeIcons[item.type] || FaMedal;
  const isConfirmingDelete = !isPreview && confirmDeleteId === item._id;
  const hasValidImage = Boolean(item.image?.trim()) && !imgFailed;

  return (
    <div style={{ perspective: 1100 }}>
      <motion.article
        ref={cardRef}
        layout={!isPreview}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={isPreview || reduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={
          isPreview || reduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94 }
        }
        transition={{ delay: Math.min(index * 0.04, 0.28), duration: 0.4 }}
        style={
          reduceMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#18172B]/95 to-[#10101B]/95 shadow-[0_22px_60px_rgba(0,0,0,0.58)] transition-colors duration-300 hover:border-white/25"
      >
        {/* Top Luminous Edge */}
        <div
          className="pointer-events-none absolute inset-x-10 top-0 z-20 h-[2px] opacity-70 transition-opacity duration-300 group-hover:opacity-100"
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

        {/* Visual Media Header */}
        <div className="relative h-44 overflow-hidden bg-[#0B0B14]">
          {hasValidImage ? (
            <img
              src={item.image}
              alt={item.title || "Achievement"}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              className="relative flex h-full w-full items-center justify-center overflow-hidden"
              style={{
                background: `radial-gradient(circle at 50% 35%, ${accent}28, #0B0B14 75%)`,
              }}
            >
              {/* Subtle Orbital Ring */}
              <div
                className="absolute h-28 w-28 rounded-full border opacity-25 transition-transform duration-700 group-hover:scale-125"
                style={{ borderColor: accent }}
              />
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-[#141422]/90 text-3xl shadow-lg"
                style={{ color: accent }}
              >
                <TypeIcon />
              </div>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131222] via-transparent to-black/30 opacity-90" />

          {/* Floating Type Badge */}
          <span
            className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border bg-[#0B0B14]/85 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider backdrop-blur-md"
            style={{
              borderColor: `${accent}55`,
              color: accent,
            }}
          >
            <TypeIcon size={10} />
            {item.type || "Other"}
          </span>

          {/* Order Node Pill */}
          <span className="absolute right-3.5 top-3.5 rounded-lg border border-white/10 bg-[#0B0B14]/85 px-2.5 py-1 font-mono text-[10px] text-[#B9B3CC] backdrop-blur-md">
            #{String(item.displayOrder ?? 0).padStart(2, "0")}
          </span>
        </div>

        {/* Card Content */}
        <div className="relative z-10 flex flex-1 flex-col p-5">
          <p
            className="font-mono text-[11px] font-bold uppercase tracking-wider"
            style={{ color: accent }}
          >
            {item.organization.trim() || "Issuing Organization"}
          </p>

          <h3 className="mt-1.5 font-['Space_Grotesk'] text-lg font-bold leading-snug text-white">
            {item.title.trim() || "Milestone Title"}
          </h3>

          <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-6 text-[#9892AA]">
            {item.description?.trim() ||
              (isPreview
                ? "Highlight your rank, impact, or technical accomplishment here."
                : "Verified portfolio milestone and recognition.")}
          </p>

          {/* Date & Certificate Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8E88A3]">
              <FaCalendarAlt size={10} style={{ color: accent }} />
              {formatDate(item.date)}
            </span>

            {item.certificateUrl?.trim() && (
              <a
                href={item.certificateUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF784F]/35 bg-[#FF784F]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#FF9E80] transition hover:border-[#FF784F] hover:bg-[#FF784F]/20 hover:text-white"
              >
                <span>Credential</span>
                <FaExternalLinkAlt size={9} />
              </a>
            )}
          </div>

          {/* Action Buttons (Hidden in Live Preview) */}
          {!isPreview && (
            <div className="mt-4 flex gap-2 border-t border-white/[0.08] pt-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onEdit(item)}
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
                  onClick={() => onDelete(item)}
                  disabled={deletingId === item._id}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-500/50 bg-red-500/20 py-2.5 font-mono text-[11px] font-bold text-red-300 transition hover:bg-red-500/30 disabled:opacity-50"
                >
                  {deletingId === item._id ? (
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
                  onClick={() => onRequestDelete(item._id)}
                  disabled={deletingId === item._id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.05] py-2.5 text-xs font-semibold text-red-300/90 transition hover:border-red-500/45 hover:bg-red-500/15 disabled:opacity-50"
                >
                  {deletingId === item._id ? (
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
        </div>
      </motion.article>
    </div>
  );
}

// ============================================================================
// MAIN ADMIN ACHIEVEMENTS 3D VAULT
// ============================================================================
function AdminAchievements() {
  const searchInputRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [achievements, setAchievements] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);

  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("order"); // "order" | "date" | "title"
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "timeline"

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/achievements");

      const data =
        response.data?.achievements || response.data?.data || [];

      setAchievements(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load achievements."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  // Auto-clear two-step delete confirmation
  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = setTimeout(() => setConfirmDeleteId(null), 3500);
    return () => clearTimeout(timer);
  }, [confirmDeleteId]);

  // Keyboard "/" shortcut & Escape handler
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

  const filteredAchievements = useMemo(() => {
    const query = search.toLowerCase();

    const list = achievements.filter((item) => {
      const matchesSearch =
        item.title?.toLowerCase().includes(query) ||
        item.organization?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query);

      const matchesType =
        typeFilter === "All" || item.type === typeFilter;

      return matchesSearch && matchesType;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "date") {
        const da = a.date ? new Date(a.date).getTime() : 0;
        const db = b.date ? new Date(b.date).getTime() : 0;
        return db - da;
      }
      if (sortBy === "title") {
        return (a.title || "").localeCompare(b.title || "");
      }
      return (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0);
    });
  }, [achievements, search, typeFilter, sortBy]);

  const typeCounts = useMemo(() => {
    return TYPES.reduce((acc, type) => {
      acc[type] = achievements.filter((item) => item.type === type).length;

      return acc;
    }, {});
  }, [achievements]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);

    setForm({
      title: item.title || "",
      organization: item.organization || "",
      description: item.description || "",
      date: item.date ? item.date.slice(0, 10) : "",
      certificateUrl: item.certificateUrl || "",
      image: item.image || "",
      type: item.type || "Other",
      displayOrder: item.displayOrder ?? 0,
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

    if (!form.title.trim() || !form.organization.trim()) {
      setError("Title and organization are required.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      organization: form.organization.trim(),
      description: form.description.trim(),
      date: form.date || null,
      certificateUrl: form.certificateUrl.trim(),
      image: form.image.trim(),
      type: form.type,
      displayOrder: Number(form.displayOrder),
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await API.put(`/achievements/${editingId}`, payload);
        setSuccess("Achievement updated successfully.");
      } else {
        await API.post("/achievements", payload);
        setSuccess("Achievement added successfully.");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      await fetchAchievements();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save achievement."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    try {
      setDeletingId(item._id);
      setConfirmDeleteId(null);
      setError("");
      setSuccess("");

      await API.delete(`/achievements/${item._id}`);

      setAchievements((prev) =>
        prev.filter((achievement) => achievement._id !== item._id)
      );

      setSuccess("Achievement deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete achievement."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* ===================================================================== */}
      {/* VAULT HEADER                                                          */}
      {/* ===================================================================== */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FF784F]/30 bg-[#FF784F]/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#FF9E80]">
            <FaBolt size={9} />
            <span>Portfolio Management // Milestone Vault</span>
          </div>

          <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Achievements{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] to-[#FF784F] bg-clip-text text-transparent">
              Vault.
            </span>
          </h1>

          <p className="mt-2 text-sm text-[#9892AA]">
            Curate your hackathon wins, verified certifications, awards, and
            interactive timeline milestones.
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
          <span className="relative z-10">Add Achievement</span>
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
              <FaCheckCircle className="shrink-0 text-emerald-400" />
            )}
            <span>{error || success}</span>

            <button
              type="button"
              onClick={() => {
                setError("");
                setSuccess("");
              }}
              aria-label="Dismiss message"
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
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Total Milestones"
          value={achievements.length}
          accent="#A78BFA"
          icon={FaTrophy}
          active={typeFilter === "All"}
          onClick={() => setTypeFilter("All")}
        />

        <StatCard
          label="Certificates"
          value={typeCounts.Certificate || 0}
          accent={typeAccents.Certificate}
          icon={FaCertificate}
          active={typeFilter === "Certificate"}
          onClick={() =>
            setTypeFilter((p) => (p === "Certificate" ? "All" : "Certificate"))
          }
        />

        <StatCard
          label="Competitions"
          value={typeCounts.Competition || 0}
          accent={typeAccents.Competition}
          icon={FaMedal}
          active={typeFilter === "Competition"}
          onClick={() =>
            setTypeFilter((p) => (p === "Competition" ? "All" : "Competition"))
          }
        />

        <StatCard
          label="Awards"
          value={typeCounts.Award || 0}
          accent={typeAccents.Award}
          icon={FaAward}
          active={typeFilter === "Award"}
          onClick={() =>
            setTypeFilter((p) => (p === "Award" ? "All" : "Award"))
          }
        />
      </div>

      {/* ===================================================================== */}
      {/* COMMAND FILTER, SEARCH, SORT & VIEW MODE BAR                          */}
      {/* ===================================================================== */}
      <div className="flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-[#131320]/90 p-4 shadow-[0_16px_45px_rgba(0,0,0,0.4)] backdrop-blur-xl xl:flex-row xl:items-center xl:justify-between">
        {/* Spring-Gliding Type Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...TYPES].map((type) => {
            const isActive = typeFilter === type;
            const count =
              type === "All" ? achievements.length : typeCounts[type] || 0;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  isActive ? "text-white" : "text-[#9892AA] hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="adminAchievementsTypePill"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 28,
                    }}
                    className="absolute inset-0 rounded-xl border border-[#A78BFA]/45 bg-gradient-to-r from-[#A78BFA]/20 to-[#FF784F]/15"
                  />
                )}
                <span className="relative z-10">{type}</span>
                <span className="relative z-10 rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] text-[#C4B5FD]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Sort + Grid/Timeline Toggle */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-56">
            <FaSearch
              size={12}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A78BFA]"
            />

            <input
              ref={searchInputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or issuer..."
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
              aria-label="Sort achievements"
              className={`${inputClass} py-2.5 pl-9 pr-4 sm:w-44`}
            >
              <option value="order">Sort: Display Order</option>
              <option value="date">Sort: Most Recent</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>

          {/* Grid / Timeline Switcher */}
          <div className="inline-flex rounded-xl border border-white/10 bg-[#0A0A13] p-1">
            {[
              { id: "grid", label: "3D Grid", icon: FaThLarge },
              { id: "timeline", label: "Timeline", icon: FaStream },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewMode(mode.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                    active ? "text-white" : "text-[#777187] hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="achievementsViewSwitch"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 28,
                      }}
                      className="absolute inset-0 rounded-lg border border-[#A78BFA]/40 bg-[#A78BFA]/20"
                    />
                  )}
                  <Icon size={10} className="relative z-10" />
                  <span className="relative z-10">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* ACHIEVEMENTS DISPLAY (3D VAULT GRID OR CHRONOLOGICAL TIMELINE)        */}
      {/* ===================================================================== */}
      <div>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-['Space_Grotesk'] text-xl font-bold text-white">
            {viewMode === "timeline"
              ? "Chronological Milestone Track"
              : "Your Vault Milestones"}
          </h2>

          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-[#AAA5BB]">
            {filteredAchievements.length} milestone(s)
          </span>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-3xl border border-white/[0.07] bg-[#141422]"
              />
            ))}
          </div>
        ) : filteredAchievements.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-dashed border-white/15 bg-[#131320]/80 py-16 text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-2xl text-[#A78BFA]">
              <FaTrophy />
            </div>

            <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">
              No achievements match your current view
            </h3>

            <p className="mt-2 text-sm text-[#8E88A3]">
              Add a new milestone or reset your search &amp; category filters.
            </p>

            {(search || typeFilter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("All");
                }}
                className="mt-5 rounded-xl border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-4 py-2 font-mono text-xs text-[#C4B5FD] hover:text-white"
              >
                Reset Filters
              </button>
            )}
          </motion.div>
        ) : viewMode === "timeline" ? (
          /* Animated Vertical Timeline View */
          <div className="relative space-y-6 pl-6 before:absolute before:bottom-2 before:left-2.5 before:top-2 before:w-[2px] before:bg-gradient-to-b before:from-[#A78BFA] before:via-[#FF784F] before:to-transparent sm:pl-10 sm:before:left-4">
            <AnimatePresence>
              {filteredAchievements.map((item, index) => {
                const accent = typeAccents[item.type] || "#A78BFA";
                const TypeIcon = typeIcons[item.type] || FaMedal;
                const isConfirming = confirmDeleteId === item._id;

                return (
                  <motion.div
                    key={item._id}
                    layout
                    initial={reduceMotion ? false : { opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ delay: Math.min(index * 0.04, 0.25) }}
                    className="relative rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#18172B]/95 to-[#11111D]/95 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.45)] transition hover:border-white/20 sm:p-6"
                  >
                    {/* Glowing Timeline Node */}
                    <span
                      className="absolute -left-[22px] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#0B0B14] sm:-left-[32px]"
                      style={{
                        backgroundColor: accent,
                        boxShadow: `0 0 16px ${accent}`,
                      }}
                    />

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase"
                            style={{
                              backgroundColor: `${accent}18`,
                              color: accent,
                            }}
                          >
                            <TypeIcon size={10} />
                            {item.type}
                          </span>
                          <span className="font-mono text-xs text-[#8E88A3]">
                            {formatDate(item.date)}
                          </span>
                          <span className="font-mono text-[10px] text-[#6E6980]">
                            • Order #{item.displayOrder ?? 0}
                          </span>
                        </div>

                        <h3 className="font-['Space_Grotesk'] text-xl font-bold text-white">
                          {item.title}
                        </h3>

                        <p
                          className="text-sm font-semibold"
                          style={{ color: accent }}
                        >
                          {item.organization}
                        </p>

                        {item.description && (
                          <p className="max-w-3xl pt-1 text-sm leading-6 text-[#9892AA]">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {item.certificateUrl && (
                          <a
                            href={item.certificateUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF784F]/35 bg-[#FF784F]/10 px-3 py-2 font-mono text-xs font-bold text-[#FF9E80] hover:bg-[#FF784F]/20 hover:text-white"
                          >
                            Credential
                            <FaExternalLinkAlt size={10} />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 px-3 py-2 text-xs font-semibold text-[#C4B5FD] hover:bg-[#A78BFA]/20 hover:text-white"
                        >
                          <FaEdit size={11} />
                          Edit
                        </button>

                        {isConfirming ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            disabled={deletingId === item._id}
                            className="rounded-xl border border-red-500/50 bg-red-500/20 px-3 py-2 font-mono text-xs font-bold text-red-300"
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item._id)}
                            disabled={deletingId === item._id}
                            aria-label={`Delete ${item.title}`}
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/[0.06] text-red-400 hover:bg-red-500/15"
                          >
                            <FaTrash size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          /* 3D Perspective Vault Grid */
          <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence>
              {filteredAchievements.map((item, index) => (
                <MilestoneCard3D
                  key={item._id}
                  item={item}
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
      {/* SPLIT-SCREEN ADD / EDIT MODAL WITH LIVE 3D CARD SIMULATOR             */}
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
              className="relative my-auto max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-[32px] border border-white/15 bg-gradient-to-b from-[#18172B] to-[#10101B] p-6 shadow-[0_38px_120px_rgba(0,0,0,0.95)] sm:p-8"
            >
              {/* Top Luminous Edge */}
              <div className="pointer-events-none absolute inset-x-16 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#A78BFA] to-transparent opacity-85" />

              <div className="mb-7 flex items-center justify-between border-b border-white/[0.08] pb-5">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF9E80]">
                    Milestone Configuration
                  </p>

                  <h2 className="mt-1 font-['Space_Grotesk'] text-2xl font-bold text-white">
                    {editingId ? "Edit Achievement" : "Add Achievement"}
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
                      Achievement Title <span className="text-[#FF784F]">*</span>
                    </label>

                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Smart India Hackathon 2026 Finalist"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                      Organization / Issuer{" "}
                      <span className="text-[#FF784F]">*</span>
                    </label>

                    <input
                      name="organization"
                      value={form.organization}
                      onChange={handleChange}
                      placeholder="e.g. Government of India"
                      className={inputClass}
                      required
                    />
                  </div>

                  {/* Interactive Type Selector Pills */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                      Milestone Type
                    </label>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {TYPES.map((type) => {
                        const active = form.type === type;
                        const accent = typeAccents[type] || "#A78BFA";
                        const Icon = typeIcons[type] || FaMedal;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, type }))
                            }
                            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                              active
                                ? "text-white"
                                : "border-white/[0.08] bg-[#0A0A13]/80 text-[#8E88A3] hover:text-white"
                            }`}
                            style={
                              active
                                ? {
                                    borderColor: `${accent}85`,
                                    backgroundColor: `${accent}24`,
                                  }
                                : undefined
                            }
                          >
                            <Icon size={11} style={{ color: accent }} />
                            <span>{type}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                      Description
                    </label>

                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Describe your achievement, rank, or key outcome..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                        Achievement Date
                      </label>

                      <input
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                        Display Order
                      </label>

                      <input
                        type="number"
                        name="displayOrder"
                        min="0"
                        value={form.displayOrder}
                        onChange={handleChange}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                        Certificate URL
                      </label>

                      <input
                        type="url"
                        name="certificateUrl"
                        value={form.certificateUrl}
                        onChange={handleChange}
                        placeholder="https://example.com/certificate"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                        Achievement Image URL
                      </label>

                      <input
                        type="url"
                        name="image"
                        value={form.image}
                        onChange={handleChange}
                        placeholder="https://example.com/image.jpg"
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
                          ? "Update Achievement"
                          : "Save Achievement"}
                    </button>
                  </div>
                </form>

                {/* Right Live 3D Milestone Card Simulator */}
                <div className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#0B0B14]/85 p-5">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C4B5FD]">
                        <FaEye className="text-[#FF784F]" />
                        Live 3D Card Simulator
                      </span>
                      <span className="font-mono text-[10px] text-[#6E6980]">
                        Hover to tilt
                      </span>
                    </div>

                    <MilestoneCard3D item={form} isPreview />
                  </div>

                  <p className="mt-4 text-center font-mono text-[10px] leading-5 text-[#6E6980]">
                    Card aura, badge color, and visual banner update live as
                    you configure your milestone.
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
      </p>

      <p className="relative z-10 mt-1 text-xs font-medium text-[#9892AA]">
        {label}
      </p>
    </motion.button>
  );
}

export default AdminAchievements;