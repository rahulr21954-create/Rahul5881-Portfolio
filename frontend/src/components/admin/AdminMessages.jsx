import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  FaEnvelope,
  FaEnvelopeOpen,
  FaReply,
  FaTrash,
  FaSearch,
  FaTimes,
  FaPaperPlane,
  FaChevronLeft,
  FaChevronRight,
  FaInbox,
  FaCheckCircle,
  FaClock,
  FaBolt,
  FaCopy,
  FaCheck,
  FaSyncAlt,
  FaSpinner,
  FaExclamationCircle,
  FaMagic,
} from "react-icons/fa";

import API from "../../services/api";

const STATUSES = ["unread", "read", "replied"];

const STATUS_META = {
  unread: {
    label: "Unread",
    accent: "#FBBF24",
    badge: "border-amber-400/35 bg-amber-400/15 text-amber-300",
  },
  read: {
    label: "Read",
    accent: "#38BDF8",
    badge: "border-sky-400/35 bg-sky-400/15 text-sky-300",
  },
  replied: {
    label: "Replied",
    accent: "#34D399",
    badge: "border-emerald-400/35 bg-emerald-400/15 text-emerald-300",
  },
};

const QUICK_REPLY_TEMPLATES = [
  "Hi! Thanks for reaching out—I'd love to connect and discuss this further.",
  "Thank you for your message! Are you free for a quick call this week?",
  "Appreciate you checking out my portfolio! Sharing more details shortly.",
];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0A0A13]/95 px-4 py-3 text-sm text-white outline-none transition-all duration-200 placeholder:text-[#5C5770] focus:border-[#A78BFA]/70 focus:shadow-[0_0_22px_rgba(167,139,250,0.16)]";

function formatDate(date) {
  if (!date) return "Unknown date";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelativeTime(date) {
  if (!date) return "";
  const diffMs = Date.now() - new Date(date).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "Just now";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(date);
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ============================================================================
// SIMULATED THREAD INSPECTOR PANEL (USED IN DESKTOP RIGHT PANE & MOBILE MODAL)
// ============================================================================
function MessageInspector({
  message,
  updatingId,
  deletingId,
  confirmDeleteId,
  onRequestDelete,
  onUpdateStatus,
  onDelete,
  onReply,
  onClose,
  isModal = false,
}) {
  const panelRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [replyDraft, setReplyDraft] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    setReplyDraft("");
    setCopiedEmail(false);
  }, [message?._id]);

  const mouseX = useMotionValue(-260);
  const mouseY = useMotionValue(-260);
  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 26 });
  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${smoothX}px ${smoothY}px, rgba(167, 139, 250, 0.14), transparent 72%)`;

  const handleMouseMove = (e) => {
    if (reduceMotion || !panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleCopyEmail = async () => {
    if (!message?.email) return;
    try {
      await navigator.clipboard.writeText(message.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback silent
    }
  };

  if (!message) {
    return (
      <div className="flex h-full min-h-[460px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/12 bg-[#131320]/70 p-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-2xl text-[#A78BFA]">
          <FaEnvelopeOpen />
        </div>
        <h3 className="mt-5 font-['Space_Grotesk'] text-xl font-bold text-white">
          Select a Transmission
        </h3>
        <p className="mt-2 max-w-xs text-xs leading-6 text-[#8E88A3]">
          Click any message from the inbox stream on the left to inspect the
          full thread, update its status, or compose a quick reply.
        </p>
      </div>
    );
  }

  const meta = STATUS_META[message.status] || STATUS_META.unread;
  const isConfirmingDelete = confirmDeleteId === message._id;

  return (
    <motion.div
      ref={panelRef}
      key={message._id}
      onMouseMove={handleMouseMove}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="group relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-b from-[#18172B] to-[#10101B] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.75)] sm:p-7"
    >
      {/* Top Luminous Edge */}
      <div
        className="pointer-events-none absolute inset-x-12 top-0 z-20 h-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${meta.accent}, transparent)`,
        }}
      />

      {!reduceMotion && (
        <motion.div
          style={{ background: glareBg }}
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}

      <div className="relative z-10 space-y-6">
        {/* Top Inspector Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#A78BFA]">
                Thread Inspector
              </span>
              <StatusBadge status={message.status} />
            </div>

            <h2 className="mt-2 break-words font-['Space_Grotesk'] text-xl font-bold text-white sm:text-2xl">
              {message.subject}
            </h2>
          </div>

          {isModal && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close message inspector"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#AAA5BB] transition hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-300"
            >
              <FaTimes />
            </button>
          )}
        </div>

        {/* Sender Telemetry Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0B0B14]/90 p-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#A78BFA]/35 bg-gradient-to-br from-[#A78BFA]/25 to-[#FF784F]/20 font-['Space_Grotesk'] text-base font-bold text-white">
              {getInitials(message.name)}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold text-white">
                {message.name}
              </p>

              <div className="mt-0.5 flex items-center gap-2">
                <a
                  href={`mailto:${message.email}`}
                  className="truncate font-mono text-xs text-[#C4B5FD] hover:underline"
                >
                  {message.email}
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  title="Copy email address"
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#9892AA] transition hover:border-[#A78BFA]/50 hover:text-white"
                >
                  {copiedEmail ? (
                    <>
                      <FaCheck size={9} className="text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <FaCopy size={9} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="text-right font-mono text-[11px] text-[#777187]">
            <p className="text-[#AAA5BB]">
              {formatRelativeTime(message.createdAt)}
            </p>
            <p className="mt-0.5 text-[10px]">{formatDate(message.createdAt)}</p>
          </div>
        </div>

        {/* Message Body */}
        <div>
          <p className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#8E88A3]">
            Message Transmission
          </p>

          <div className="max-h-60 min-h-32 overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-white/[0.08] bg-[#0B0B14]/90 p-5 text-sm leading-7 text-[#E2DDF0]">
            {message.message}
          </div>
        </div>

        {/* Interactive Status Pill Switcher */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#8E88A3]">
              Workflow Status
            </span>
            {updatingId === message._id && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#A78BFA]">
                <FaSpinner className="animate-spin" size={10} />
                Syncing...
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#0A0A13]/95 p-1.5">
            {STATUSES.map((status) => {
              const active = message.status === status;
              const sMeta = STATUS_META[status];
              return (
                <button
                  key={status}
                  type="button"
                  disabled={updatingId === message._id}
                  onClick={() => onUpdateStatus(message, status)}
                  className={`relative rounded-xl py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                    active ? "text-white" : "text-[#777187] hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`inspectorStatusPill-${message._id}`}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 28,
                      }}
                      className="absolute inset-0 rounded-xl border"
                      style={{
                        borderColor: `${sMeta.accent}65`,
                        backgroundColor: `${sMeta.accent}22`,
                      }}
                    />
                  )}
                  <span className="relative z-10">{sMeta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Simulated Quick-Reply Composer */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B14]/80 p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF9E80]">
              <FaMagic size={9} />
              Quick-Reply Composer
            </span>
            <span className="font-mono text-[10px] text-[#6E6980]">
              Opens pre-filled email client
            </span>
          </div>

          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK_REPLY_TEMPLATES.map((tpl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setReplyDraft(tpl)}
                className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#9892AA] transition hover:border-[#A78BFA]/45 hover:bg-[#A78BFA]/15 hover:text-white"
              >
                + Template {idx + 1}
              </button>
            ))}
          </div>

          <textarea
            value={replyDraft}
            onChange={(e) => setReplyDraft(e.target.value)}
            rows={2}
            placeholder={`Write a quick note for ${message.name}...`}
            className={`${inputClass} resize-none py-2.5 text-xs`}
          />

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onReply(message, replyDraft)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF784F] py-3 text-xs font-bold text-[#0B0B14] shadow-[0_10px_28px_rgba(167,139,250,0.28)] transition hover:opacity-95"
            >
              <FaPaperPlane size={11} />
              <span>Launch Email Reply</span>
            </motion.button>

            {isConfirmingDelete ? (
              <motion.button
                type="button"
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                onClick={() => onDelete(message)}
                disabled={deletingId === message._id}
                className="flex items-center justify-center gap-2 rounded-xl border border-red-500/50 bg-red-500/20 px-4 py-3 font-mono text-xs font-bold text-red-300 transition hover:bg-red-500/30 disabled:opacity-50"
              >
                {deletingId === message._id ? (
                  <FaSpinner className="animate-spin" size={11} />
                ) : (
                  <span>Confirm Delete?</span>
                )}
              </motion.button>
            ) : (
              <button
                type="button"
                onClick={() => onRequestDelete(message._id)}
                disabled={deletingId === message._id}
                className="flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-xs font-semibold text-red-300 transition hover:border-red-500/45 hover:bg-red-500/15 disabled:opacity-50"
              >
                <FaTrash size={11} />
                <span>Delete</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// MAIN ADMIN MESSAGES STUDIO
// ============================================================================
function AdminMessages() {
  const searchInputRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [selectedMessage, setSelectedMessage] = useState(null);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMessages = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page,
          limit: 10,
        };

        if (statusFilter !== "all") {
          params.status = statusFilter;
        }

        const response = await API.get("/contact/admin/all", {
          params,
        });

        const data = response.data?.data || [];
        const list = Array.isArray(data) ? data : [];

        setMessages(list);

        setPagination(
          response.data?.pagination || {
            total: list.length,
            page: 1,
            limit: 10,
            totalPages: 1,
          }
        );

        // Keep desktop inspector synced or auto-select first item if none active
        setSelectedMessage((prev) => {
          if (!list.length) return null;
          if (!prev) return list[0];
          const refreshed = list.find((m) => m._id === prev._id);
          return refreshed || list[0];
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load messages."
        );
      } finally {
        setLoading(false);
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    fetchMessages(1);
  }, [fetchMessages]);

  // Auto-reset two-step delete confirmation
  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = setTimeout(() => setConfirmDeleteId(null), 3500);
    return () => clearTimeout(timer);
  }, [confirmDeleteId]);

  // Keyboard "/" search focus & Escape modal close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (mobileModalOpen && e.key === "Escape") {
        setMobileModalOpen(false);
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
  }, [mobileModalOpen]);

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status === "unread").length,
    [messages]
  );

  const readCount = useMemo(
    () => messages.filter((m) => m.status === "read").length,
    [messages]
  );

  const repliedCount = useMemo(
    () => messages.filter((m) => m.status === "replied").length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const query = search.toLowerCase();

    return messages.filter(
      (message) =>
        message.name?.toLowerCase().includes(query) ||
        message.email?.toLowerCase().includes(query) ||
        message.subject?.toLowerCase().includes(query) ||
        message.message?.toLowerCase().includes(query)
    );
  }, [messages, search]);

  const updateStatus = async (message, status) => {
    try {
      setUpdatingId(message._id);
      setError("");
      setSuccess("");

      const response = await API.patch(`/contact/${message._id}/status`, {
        status,
      });

      const updatedMessage = response.data?.data;

      if (updatedMessage) {
        setMessages((prev) =>
          prev.map((item) =>
            item._id === message._id ? updatedMessage : item
          )
        );

        if (selectedMessage?._id === message._id) {
          setSelectedMessage(updatedMessage);
        }
      }

      setSuccess(`Message marked as ${status}.`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update message status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openMessage = async (message, openMobileDrawer = false) => {
    setSelectedMessage(message);
    if (openMobileDrawer) {
      setMobileModalOpen(true);
    }

    if (message.status === "unread") {
      await updateStatus(message, "read");
    }
  };

  const deleteMessage = async (message) => {
    try {
      setDeletingId(message._id);
      setConfirmDeleteId(null);
      setError("");
      setSuccess("");

      await API.delete(`/contact/${message._id}`);

      const remaining = messages.filter((item) => item._id !== message._id);
      setMessages(remaining);

      if (selectedMessage?._id === message._id) {
        setSelectedMessage(remaining[0] || null);
        setMobileModalOpen(false);
      }

      setSuccess("Message deleted successfully.");

      if (messages.length === 1 && pagination.page > 1) {
        await fetchMessages(pagination.page - 1);
      } else {
        setPagination((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
        }));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete message.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleReply = (message, customBody = "") => {
    const subject = `Re: ${message.subject}`;
    const bodyParam = customBody.trim()
      ? `&body=${encodeURIComponent(customBody.trim())}`
      : "";

    const mailto = `mailto:${message.email}?subject=${encodeURIComponent(
      subject
    )}${bodyParam}`;

    window.location.href = mailto;

    if (message.status !== "replied") {
      updateStatus(message, "replied");
    }
  };

  const statusFilterTabs = [
    { id: "all", label: "All", count: pagination.total },
    { id: "unread", label: "Unread", count: unreadCount },
    { id: "read", label: "Read", count: readCount },
    { id: "replied", label: "Replied", count: repliedCount },
  ];

  return (
    <div className="space-y-8">
      {/* ===================================================================== */}
      {/* STUDIO HEADER                                                         */}
      {/* ===================================================================== */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#C4B5FD]">
            <FaBolt size={9} className="text-[#FF784F]" />
            <span>Communication Center // Command Inbox</span>
          </div>

          <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Inbox{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] to-[#FF784F] bg-clip-text text-transparent">
              Studio.
            </span>
          </h1>

          <p className="mt-2 text-sm text-[#9892AA]">
            Triage incoming portfolio inquiries, manage thread statuses, and
            dispatch quick email replies.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={reduceMotion ? {} : { y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => fetchMessages(pagination.page)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2.5 rounded-2xl border border-[#A78BFA]/30 bg-[#151524] px-5 py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(0,0,0,0.4)] transition hover:border-[#A78BFA] hover:bg-[#1C1B30] disabled:opacity-50"
        >
          <FaSyncAlt className={loading ? "animate-spin text-[#A78BFA]" : "text-[#A78BFA]"} />
          <span>Refresh Inbox</span>
        </motion.button>
      </div>

      {/* ===================================================================== */}
      {/* NOTIFICATIONS                                                         */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {(error || success) && (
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
              aria-label="Dismiss notification"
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Transmissions"
          value={pagination.total}
          accent="#A78BFA"
          icon={FaInbox}
          active={statusFilter === "all"}
          onClick={() => setStatusFilter("all")}
        />

        <StatCard
          label="Unread On Page"
          value={unreadCount}
          accent="#FBBF24"
          icon={FaEnvelope}
          active={statusFilter === "unread"}
          onClick={() =>
            setStatusFilter((p) => (p === "unread" ? "all" : "unread"))
          }
        />

        <StatCard
          label="Replied On Page"
          value={repliedCount}
          accent="#34D399"
          icon={FaCheckCircle}
          active={statusFilter === "replied"}
          onClick={() =>
            setStatusFilter((p) => (p === "replied" ? "all" : "replied"))
          }
        />
      </div>

      {/* ===================================================================== */}
      {/* COMMAND FILTER PILLS & SEARCH BAR                                     */}
      {/* ===================================================================== */}
      <div className="flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-[#131320]/90 p-4 shadow-[0_16px_45px_rgba(0,0,0,0.4)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
        {/* Spring-Gliding Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {statusFilterTabs.map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  isActive ? "text-white" : "text-[#9892AA] hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="adminInboxStatusPill"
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

        {/* Search Input */}
        <div className="relative flex-1 lg:max-w-xs">
          <FaSearch
            size={12}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A78BFA]"
          />

          <input
            ref={searchInputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, subject, text..."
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
      </div>

      {/* ===================================================================== */}
      {/* SPLIT-PANE INBOX STREAM + LIVE THREAD INSPECTOR                       */}
      {/* ===================================================================== */}
      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        {/* LEFT PANE: MESSAGE STREAM */}
        <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#171726]/95 to-[#11111D]/95 shadow-[0_22px_60px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg font-bold text-white">
                Incoming Stream
              </h2>
              <p className="mt-0.5 text-xs text-[#8E88A3]">
                Showing {filteredMessages.length} transmission(s) on page{" "}
                {pagination.page}
              </p>
            </div>

            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-[#A78BFA]">
              <FaEnvelopeOpen size={14} />
            </span>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-[#12121E]"
                />
              ))}
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-2xl text-[#A78BFA]">
                <FaInbox />
              </div>

              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">
                No messages found
              </h3>

              <p className="mt-2 text-sm text-[#8E88A3]">
                Your inbox is clear or no messages match your active filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              <AnimatePresence>
                {filteredMessages.map((message, index) => {
                  const isSelected = selectedMessage?._id === message._id;
                  const isUnread = message.status === "unread";
                  const isConfirming = confirmDeleteId === message._id;

                  return (
                    <motion.div
                      key={message._id}
                      layout
                      initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ delay: Math.min(index * 0.03, 0.25) }}
                      className={`group relative flex flex-col gap-3 p-5 transition-colors sm:flex-row sm:items-center ${
                        isSelected
                          ? "bg-gradient-to-r from-[#A78BFA]/15 via-[#A78BFA]/[0.07] to-transparent"
                          : isUnread
                          ? "bg-[#A78BFA]/[0.03] hover:bg-white/[0.03]"
                          : "hover:bg-white/[0.025]"
                      }`}
                    >
                      {/* Active Left Indicator Bar */}
                      {isSelected && (
                        <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-gradient-to-b from-[#A78BFA] to-[#FF784F]" />
                      )}

                      <button
                        type="button"
                        onClick={() => openMessage(message, true)}
                        className="flex min-w-0 flex-1 items-start gap-3.5 text-left xl:hidden"
                      >
                        <SenderAvatar
                          name={message.name}
                          isUnread={isUnread}
                        />
                        <MessageRowBody message={message} />
                      </button>

                      <button
                        type="button"
                        onClick={() => openMessage(message, false)}
                        className="hidden min-w-0 flex-1 items-start gap-3.5 text-left xl:flex"
                      >
                        <SenderAvatar
                          name={message.name}
                          isUnread={isUnread}
                        />
                        <MessageRowBody message={message} />
                      </button>

                      {/* Quick Row Actions */}
                      <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleReply(message)}
                          title="Quick email reply"
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#9892AA] transition hover:border-emerald-400/50 hover:bg-emerald-400/15 hover:text-emerald-300"
                        >
                          <FaReply size={12} />
                        </button>

                        {isConfirming ? (
                          <button
                            type="button"
                            onClick={() => deleteMessage(message)}
                            disabled={deletingId === message._id}
                            className="h-9 rounded-xl border border-red-500/50 bg-red-500/20 px-2.5 font-mono text-[10px] font-bold text-red-300"
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(message._id)}
                            disabled={deletingId === message._id}
                            title="Delete message"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#9892AA] transition hover:border-red-500/45 hover:bg-red-500/15 hover:text-red-300 disabled:opacity-50"
                          >
                            <FaTrash size={11} />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Pagination */}
          {!loading && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-4">
              <p className="font-mono text-xs text-[#8E88A3]">
                Page <strong className="text-white">{pagination.page}</strong>{" "}
                of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fetchMessages(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  aria-label="Previous page"
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-white transition hover:border-[#A78BFA] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <FaChevronLeft size={11} />
                </button>

                <button
                  type="button"
                  onClick={() => fetchMessages(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  aria-label="Next page"
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-white transition hover:border-[#A78BFA] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <FaChevronRight size={11} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANE: STICKY LIVE THREAD INSPECTOR (DESKTOP XL+) */}
        <div className="hidden xl:sticky xl:top-6 xl:block xl:self-start">
          <MessageInspector
            message={selectedMessage}
            updatingId={updatingId}
            deletingId={deletingId}
            confirmDeleteId={confirmDeleteId}
            onRequestDelete={setConfirmDeleteId}
            onUpdateStatus={updateStatus}
            onDelete={deleteMessage}
            onReply={handleReply}
          />
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE / TABLET MESSAGE INSPECTOR MODAL (< XL)                        */}
      {/* ===================================================================== */}
      {mobileModalOpen &&
        selectedMessage &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-xl sm:p-6 xl:hidden"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setMobileModalOpen(false);
              }
            }}
          >
            <div className="my-auto w-full max-w-2xl">
              <MessageInspector
                message={selectedMessage}
                updatingId={updatingId}
                deletingId={deletingId}
                confirmDeleteId={confirmDeleteId}
                onRequestDelete={setConfirmDeleteId}
                onUpdateStatus={updateStatus}
                onDelete={deleteMessage}
                onReply={handleReply}
                onClose={() => setMobileModalOpen(false)}
                isModal
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================
function SenderAvatar({ name, isUnread }) {
  return (
    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#A78BFA]/30 bg-gradient-to-br from-[#A78BFA]/20 to-[#FF784F]/15 font-['Space_Grotesk'] text-sm font-bold text-white">
      {getInitials(name)}
      {isUnread && (
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#131320] bg-amber-400" />
      )}
    </div>
  );
}

function MessageRowBody({ message }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <h3 className="truncate font-['Space_Grotesk'] text-sm font-bold text-white">
          {message.name}
        </h3>

        <StatusBadge status={message.status} />

        <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-[#777187]">
          <FaClock size={9} />
          {formatRelativeTime(message.createdAt)}
        </span>
      </div>

      <p className="truncate font-mono text-[11px] text-[#A78BFA]">
        {message.email}
      </p>

      <p className="mt-1.5 truncate text-sm font-semibold text-[#E2DDF0]">
        {message.subject}
      </p>

      <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#9892AA]">
        {message.message}
      </p>
    </div>
  );
}

function StatusBadge({ status = "unread" }) {
  const meta = STATUS_META[status] || STATUS_META.unread;
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${meta.badge}`}
    >
      {meta.label}
    </span>
  );
}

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

export default AdminMessages;