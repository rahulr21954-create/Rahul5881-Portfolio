import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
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
  FaBars,
  FaFolderOpen,
  FaUser,
  FaCode,
  FaTrophy,
  FaEnvelope,
  FaArrowRight,
  FaLayerGroup,
  FaChevronRight,
  FaChevronLeft,
  FaBolt,
  FaShieldHalved,
  FaCircle,
  FaArrowUpRightFromSquare,
  FaGear,
  FaRocket,
  FaKeyboard,
  FaMagnifyingGlass,
  FaChevronDown,
  FaWaveSquare,
} from "react-icons/fa6";
import {
  FaExternalLinkSquareAlt,
  FaHome,
  FaSignOutAlt,
  FaTimes,
} from "react-icons/fa";

import API from "../services/api";

import AdminProjects from "../components/admin/AdminProjects";
import AdminProfile from "../components/admin/AdminProfile";
import AdminSkills from "../components/admin/AdminSkills";
import AdminAchievements from "../components/admin/AdminAchievements";
import AdminMessages from "../components/admin/AdminMessages";

const navigation = [
  {
    name: "Overview",
    icon: FaHome,
    value: "overview",
    number: "01",
    shortcut: "1",
    accent: "#C4B5FD",
    desc: "System telemetry & quick launchpad",
  },
  {
    name: "Projects",
    icon: FaFolderOpen,
    value: "projects",
    number: "02",
    shortcut: "2",
    accent: "#A78BFA",
    desc: "3D showcase cards & case studies",
  },
  {
    name: "Profile",
    icon: FaUser,
    value: "profile",
    number: "03",
    shortcut: "3",
    accent: "#FF784F",
    desc: "Hero identity, avatar & resume URL",
  },
  {
    name: "Skills",
    icon: FaCode,
    value: "skills",
    number: "04",
    shortcut: "4",
    accent: "#38BDF8",
    desc: "3D proficiency gauges & tech matrix",
  },
  {
    name: "Achievements",
    icon: FaTrophy,
    value: "achievements",
    number: "05",
    shortcut: "5",
    accent: "#FBBF24",
    desc: "Hackathon wins, awards & timeline",
  },
  {
    name: "Messages",
    icon: FaEnvelope,
    value: "messages",
    number: "06",
    shortcut: "6",
    accent: "#34D399",
    desc: "Inbox triage & quick-reply threads",
  },
];

const pageVariants = {
  initial: {
    opacity: 0,
    y: 18,
    filter: "blur(6px)",
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.06,
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: "blur(4px)",
    transition: { duration: 0.18 },
  },
};

const particles = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 37 + 9) % 100}%`,
  top: `${(i * 53 + 13) % 100}%`,
  duration: 4 + (i % 4),
}));

function AdminDashboard() {
  const navigate = useNavigate();
  const profileMenuRef = useRef(null);

  const [admin, setAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Live workspace telemetry counters for Sidebar & Overview
  const [telemetry, setTelemetry] = useState({
    projects: 0,
    skills: 0,
    achievements: 0,
    unreadMessages: 0,
  });

  useEffect(() => {
    let isMounted = true;

    const verifyAdmin = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin/login", { replace: true });
        return;
      }

      try {
        const response = await API.get("/auth/me");

        const adminData =
          response.data?.data || response.data?.admin || response.data;

        if (isMounted) {
          setAdmin(adminData);
        }
      } catch {
        localStorage.removeItem("adminToken");
        navigate("/admin/login", { replace: true });
      } finally {
        if (isMounted) {
          setCheckingAuth(false);
        }
      }
    };

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // Fetch lightweight telemetry counts for sidebar badge & overview bar
  useEffect(() => {
    if (!admin) return;
    let mounted = true;

    const loadTelemetry = async () => {
      try {
        const [projRes, skillRes, achRes, msgRes] = await Promise.allSettled([
          API.get("/projects/admin/all"),
          API.get("/skills"),
          API.get("/achievements"),
          API.get("/contact/admin/all", {
            params: { status: "unread", limit: 1 },
          }),
        ]);

        if (!mounted) return;

        const projectsList =
          projRes.status === "fulfilled"
            ? projRes.value.data?.projects ||
              projRes.value.data?.data ||
              []
            : [];
        const skillsList =
          skillRes.status === "fulfilled"
            ? skillRes.value.data?.skills || skillRes.value.data?.data || []
            : [];
        const achList =
          achRes.status === "fulfilled"
            ? achRes.value.data?.achievements ||
              achRes.value.data?.data ||
              []
            : [];
        const unreadTotal =
          msgRes.status === "fulfilled"
            ? msgRes.value.data?.pagination?.total ??
              (msgRes.value.data?.data || []).length
            : 0;

        setTelemetry({
          projects: Array.isArray(projectsList) ? projectsList.length : 0,
          skills: Array.isArray(skillsList) ? skillsList.length : 0,
          achievements: Array.isArray(achList) ? achList.length : 0,
          unreadMessages: Number(unreadTotal) || 0,
        });
      } catch {
        // Non-blocking telemetry
      }
    };

    loadTelemetry();
    return () => {
      mounted = false;
    };
  }, [admin, activeTab]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl + K for Command Launcher, 1-6 for quick tab switch
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandQuery("");
        setCommandOpen((prev) => !prev);
        return;
      }

      if (e.key === "Escape") {
        setCommandOpen(false);
        setProfileMenuOpen(false);
        return;
      }

      if (commandOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const matched = navigation.find((item) => item.shortcut === e.key);
      if (matched) {
        e.preventDefault();
        handleNavigation(matched.value);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [commandOpen]);

  // Close profile menu on outside click
  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutside = (e) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target)
      ) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [profileMenuOpen]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login", { replace: true });
  };

  const handleNavigation = (value) => {
    setActiveTab(value);
    setSidebarOpen(false);
    setCommandOpen(false);
    setProfileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeItem = navigation.find((item) => item.value === activeTab);

  const adminName = admin?.name || admin?.username || "Administrator";

  const filteredCommandItems = useMemo(() => {
    const q = commandQuery.toLowerCase().trim();
    const extraActions = [
      {
        name: "View Live Portfolio",
        value: "__portfolio__",
        icon: FaExternalLinkSquareAlt,
        accent: "#FF784F",
        desc: "Open public portfolio showcase",
        shortcut: "↗",
      },
      {
        name: "Sign Out of Console",
        value: "__logout__",
        icon: FaSignOutAlt,
        accent: "#F87171",
        desc: "Terminate current admin session",
        shortcut: "⏻",
      },
    ];
    const all = [...navigation, ...extraActions];
    if (!q) return all;
    return all.filter(
      (i) =>
        i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)
    );
  }, [commandQuery]);

  if (checkingAuth) {
    return <AuthLoadingScreen />;
  }

  if (!admin) return null;

  const sidebarWidthClass = sidebarCollapsed ? "lg:w-[92px]" : "lg:w-[288px]";
  const mainPaddingClass = sidebarCollapsed
    ? "lg:pl-[92px]"
    : "lg:pl-[288px]";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#080810] text-[#F5F2FF]">
      {/* ==================================================
          GLOBAL BACKGROUND ATMOSPHERE
      ================================================== */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-[#A78BFA]/[0.07] blur-[150px]" />
        <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-[#FF784F]/[0.055] blur-[150px]" />

        <div
          className="absolute inset-0 opacity-[0.11]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            maskImage: "linear-gradient(to bottom, black, transparent 95%)",
          }}
        />

        {particles.map((particle) => (
          <motion.span
            key={particle.id}
            className="absolute h-1 w-1 rounded-full bg-[#A78BFA]"
            style={{
              left: particle.left,
              top: particle.top,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.1, 0.5, 0.1],
              scale: [0.7, 1.3, 0.7],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: particle.id * 0.15,
            }}
          />
        ))}
      </div>

      {/* ==================================================
          MOBILE SIDEBAR OVERLAY
      ================================================== */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.button
            key="sidebar-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* ==================================================
          ADVANCED COLLAPSIBLE GLASS SIDEBAR
      ================================================== */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[288px] flex-col border-r border-white/[0.08] bg-gradient-to-b from-[#121220]/95 via-[#0E0E18]/95 to-[#0A0A12]/95 shadow-[24px_0_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${sidebarWidthClass} ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Top Luminous Edge */}
        <div className="pointer-events-none absolute inset-x-6 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#A78BFA]/70 to-transparent" />

        {/* Ambient Glow */}
        <div className="pointer-events-none absolute right-0 top-24 h-52 w-52 rounded-full bg-[#A78BFA]/[0.08] blur-[90px]" />

        {/* Desktop Collapse Toggle Handle */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          aria-label={
            sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          className="absolute -right-3.5 top-[70px] z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#171728] text-[#C4B5FD] shadow-[0_6px_18px_rgba(0,0,0,0.6)] transition hover:scale-110 hover:border-[#A78BFA] hover:text-white lg:flex"
        >
          {sidebarCollapsed ? (
            <FaChevronRight size={10} />
          ) : (
            <FaChevronLeft size={10} />
          )}
        </button>

        {/* Brand Header */}
        <div
          className={`relative flex h-[82px] shrink-0 items-center border-b border-white/[0.07] ${
            sidebarCollapsed ? "justify-center px-3" : "justify-between px-6"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <motion.div
              whileHover={{ rotate: 12, scale: 1.08 }}
              onClick={() => handleNavigation("overview")}
              className="relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-[#A78BFA]/40 bg-gradient-to-br from-[#A78BFA]/20 to-[#FF784F]/15 text-xl text-[#C4B5FD] shadow-[0_0_28px_rgba(167,139,250,0.18)]"
            >
              <FaCode />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#FF784F]" />
            </motion.div>

            {!sidebarCollapsed && (
              <div>
                <div className="font-['Space_Grotesk'] text-2xl font-bold tracking-tight">
                  Rahul<span className="text-[#FF784F]">.</span>
                </div>
                <p className="font-mono text-[9px] tracking-[0.22em] text-[#777187]">
                  ADMIN STUDIO v2.6
                </p>
              </div>
            )}
          </motion.div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-[#AAA5BB] transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Admin Identity Card */}
        <div className={`relative mt-5 ${sidebarCollapsed ? "px-3" : "px-4"}`}>
          <div
            className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.05] to-white/[0.015] ${
              sidebarCollapsed ? "flex justify-center p-3" : "p-4"
            }`}
          >
            <div className="absolute -right-7 -top-8 h-24 w-24 rounded-full bg-[#A78BFA]/15 blur-2xl" />

            <div className="relative flex items-center gap-3">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#A78BFA]/40 bg-gradient-to-br from-[#A78BFA]/25 to-[#FF784F]/15 font-['Space_Grotesk'] text-lg font-bold text-white shadow-inner">
                {adminName.charAt(0).toUpperCase()}
                <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#10101B] bg-emerald-400" />
              </div>

              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">
                    {adminName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#8E88A3]">
                    Portfolio Administrator
                  </p>
                </div>
              )}
            </div>

            {!sidebarCollapsed && (
              <div className="relative mt-3.5 flex items-center justify-between border-t border-white/[0.07] pt-3">
                <span className="font-mono text-[9px] tracking-wider text-[#777187]">
                  CLEARANCE
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                  <FaShieldHalved size={9} />
                  ROOT ACCESS
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <div
          className={`relative flex-1 overflow-y-auto pt-7 ${
            sidebarCollapsed ? "px-3" : "px-4"
          }`}
        >
          {!sidebarCollapsed && (
            <div className="mb-3.5 flex items-center justify-between px-3">
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.25em] text-[#6E6980]">
                Studio Modules
              </p>
              <span className="font-mono text-[9px] text-[#6E6980]">
                KEYS 1–6
              </span>
            </div>
          )}

          <nav className="space-y-1.5">
            {navigation.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeTab === item.value;
              const isMessages = item.value === "messages";
              const unreadBadge =
                isMessages && telemetry.unreadMessages > 0
                  ? telemetry.unreadMessages
                  : null;

              return (
                <motion.button
                  key={item.value}
                  type="button"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + index * 0.045 }}
                  whileHover={sidebarCollapsed ? { scale: 1.04 } : { x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleNavigation(item.value)}
                  title={
                    sidebarCollapsed
                      ? `${item.name} (Press ${item.shortcut})`
                      : undefined
                  }
                  className={`group relative flex w-full items-center overflow-hidden rounded-2xl text-left text-sm transition-colors duration-300 ${
                    sidebarCollapsed
                      ? "justify-center p-3"
                      : "gap-3.5 px-3.5 py-3"
                  } ${
                    isActive
                      ? "text-white"
                      : "text-[#938DA4] hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-sidebar-bg"
                      className="absolute inset-0 rounded-2xl border border-[#A78BFA]/30 bg-gradient-to-r from-[#A78BFA]/20 via-[#A78BFA]/10 to-[#FF784F]/[0.06] shadow-[0_8px_24px_rgba(167,139,250,0.12)]"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 30,
                      }}
                    />
                  )}

                  {isActive && (
                    <motion.span
                      layoutId="active-sidebar-line"
                      className="absolute bottom-2.5 left-0 top-2.5 w-[3.5px] rounded-r-full bg-gradient-to-b from-[#A78BFA] to-[#FF784F] shadow-[0_0_14px_#A78BFA]"
                    />
                  )}

                  <span
                    className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all ${
                      isActive
                        ? "border-[#A78BFA]/40 bg-[#A78BFA]/20 text-white"
                        : "border-white/[0.06] bg-white/[0.03] text-[#9892AA] group-hover:border-white/15 group-hover:text-white"
                    }`}
                  >
                    <Icon size={15} />
                    {sidebarCollapsed && unreadBadge && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF784F] px-1 font-mono text-[9px] font-bold text-[#0B0B14]">
                        {unreadBadge}
                      </span>
                    )}
                  </span>

                  {!sidebarCollapsed && (
                    <>
                      <div className="relative z-10 min-w-0 flex-1">
                        <span className="block truncate font-semibold">
                          {item.name}
                        </span>
                      </div>

                      {unreadBadge ? (
                        <span className="relative z-10 rounded-full bg-[#FF784F] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0B0B14] shadow-[0_0_12px_rgba(255,120,79,0.5)]">
                          {unreadBadge}
                        </span>
                      ) : (
                        <kbd className="relative z-10 rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] text-[#6E6980] group-hover:text-[#AAA5BB]">
                          {item.shortcut}
                        </kbd>
                      )}
                    </>
                  )}
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Controls */}
        <div
          className={`relative shrink-0 border-t border-white/[0.07] ${
            sidebarCollapsed ? "p-3" : "p-4"
          }`}
        >
          {!sidebarCollapsed && (
            <div className="mb-3.5 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.04] p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  <span className="font-mono text-[9px] font-bold tracking-wider text-emerald-300">
                    API CLUSTER ONLINE
                  </span>
                </div>
                <FaWaveSquare size={10} className="text-emerald-400/70" />
              </div>
              <p className="mt-1.5 text-[10px] leading-4 text-[#777187]">
                {telemetry.projects} projects • {telemetry.skills} skills synced
              </p>
            </div>
          )}

          <motion.button
            type="button"
            whileHover={sidebarCollapsed ? { scale: 1.05 } : { x: 3 }}
            onClick={() => navigate("/")}
            title={sidebarCollapsed ? "View Live Portfolio" : undefined}
            className={`group mb-2 flex w-full items-center rounded-xl text-sm text-[#AAA5BB] transition hover:bg-white/[0.06] hover:text-white ${
              sidebarCollapsed ? "justify-center p-3" : "gap-3 px-4 py-2.5"
            }`}
          >
            <FaExternalLinkSquareAlt size={14} className="shrink-0" />
            {!sidebarCollapsed && (
              <>
                <span className="flex-1 text-left font-medium">
                  View Portfolio
                </span>
                <FaArrowUpRightFromSquare className="text-[10px] opacity-60 transition group-hover:opacity-100" />
              </>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileHover={sidebarCollapsed ? { scale: 1.05 } : { x: 3 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            title={sidebarCollapsed ? "Logout" : undefined}
            className={`group flex w-full items-center rounded-xl border border-transparent text-sm text-[#FF9E80] transition hover:border-[#FF784F]/25 hover:bg-[#FF784F]/[0.1] ${
              sidebarCollapsed ? "justify-center p-3" : "gap-3 px-4 py-2.5"
            }`}
          >
            <FaSignOutAlt size={15} className="shrink-0" />
            {!sidebarCollapsed && (
              <>
                <span className="flex-1 text-left font-semibold">Logout</span>
                <FaArrowRight className="text-[10px] opacity-60 transition group-hover:translate-x-1 group-hover:opacity-100" />
              </>
            )}
          </motion.button>
        </div>
      </aside>

      {/* ==================================================
          MAIN CONTENT SHELL
      ================================================== */}
      <main
        className={`relative z-10 min-h-screen transition-all duration-300 ${mainPaddingClass}`}
      >
        {/* ================================================
            ADVANCED GLASS TOP NAVBAR
        ================================================ */}
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between gap-4 border-b border-white/[0.08] bg-[#090912]/80 px-5 backdrop-blur-2xl sm:px-8 lg:px-10">
          {/* Bottom Subtle Gradient Hairline */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#A78BFA]/35 to-transparent" />

          {/* Left: Mobile Drawer Button + Dynamic Breadcrumb */}
          <div className="flex min-w-0 items-center gap-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#AAA5BB] transition hover:border-[#A78BFA]/40 hover:text-white lg:hidden"
              aria-label="Open navigation"
            >
              <FaBars />
            </motion.button>

            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavigation("overview")}
                  className="font-mono text-[9px] tracking-[0.17em] text-[#777187] transition hover:text-[#C4B5FD]"
                >
                  CONSOLE
                </button>
                <FaChevronRight className="text-[7px] text-[#625D70]" />
                <span className="truncate font-mono text-[9px] font-bold tracking-wider text-[#A78BFA]">
                  {activeItem?.name?.toUpperCase() || "DASHBOARD"}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.h1
                  key={activeTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="truncate font-['Space_Grotesk'] text-lg font-bold sm:text-xl"
                >
                  {activeItem?.name || "Dashboard"}
                </motion.h1>
              </AnimatePresence>
            </div>
          </div>

          {/* Center: Command Palette Launcher Pill (Cmd/Ctrl + K) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => {
              setCommandQuery("");
              setCommandOpen(true);
            }}
            className="hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#12121F]/90 px-4 py-2.5 text-xs text-[#8E88A3] shadow-inner transition hover:border-[#A78BFA]/45 hover:text-white md:flex lg:w-72 xl:w-80"
          >
            <FaMagnifyingGlass size={11} className="text-[#A78BFA]" />
            <span className="flex-1 text-left">
              Quick jump to studio or action...
            </span>
            <kbd className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#C4B5FD]">
              ⌘K
            </kbd>
          </motion.button>

          {/* Right: Live System Clock, Quick Portfolio Button & Profile Dropdown */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Mobile Command Search Trigger */}
            <button
              type="button"
              onClick={() => {
                setCommandQuery("");
                setCommandOpen(true);
              }}
              aria-label="Open command launcher"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-[#AAA5BB] transition hover:border-[#A78BFA]/40 hover:text-white md:hidden"
            >
              <FaMagnifyingGlass size={13} />
            </button>

            {/* Live Clock & Date */}
            <div className="hidden text-right sm:block">
              <p className="font-mono text-xs font-bold tabular-nums text-[#E2DDF0]">
                {currentTime.toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-[#6E6980]">
                {currentTime.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="hidden h-8 w-px bg-white/10 sm:block" />

            {/* Interactive Admin Profile Dropdown */}
            <div ref={profileMenuRef} className="relative">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 pr-3 transition hover:border-[#A78BFA]/40 hover:bg-white/[0.06]"
              >
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#A78BFA]/35 bg-gradient-to-br from-[#A78BFA]/25 to-[#FF784F]/15 font-['Space_Grotesk'] font-bold text-white">
                  {adminName.charAt(0).toUpperCase()}
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#090912] bg-emerald-400" />
                </div>

                <div className="hidden text-left sm:block">
                  <p className="max-w-[130px] truncate text-xs font-bold text-white">
                    {adminName}
                  </p>
                  <p className="text-[10px] text-[#8E88A3]">Administrator</p>
                </div>

                <FaChevronDown
                  size={10}
                  className={`hidden text-[#8E88A3] transition-transform sm:block ${
                    profileMenuOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </motion.button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2.5 w-60 overflow-hidden rounded-2xl border border-white/15 bg-[#141424]/95 p-2 shadow-[0_24px_65px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
                  >
                    <div className="border-b border-white/[0.08] px-3 py-2.5">
                      <p className="truncate text-xs font-bold text-white">
                        {adminName}
                      </p>
                      <p className="truncate font-mono text-[10px] text-[#8E88A3]">
                        {admin?.email || "Authorized Session"}
                      </p>
                    </div>

                    <div className="py-1.5">
                      <button
                        type="button"
                        onClick={() => handleNavigation("profile")}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#D8D3E5] transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <FaUser className="text-[#A78BFA]" />
                        <span>Edit Portfolio Identity</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavigation("messages")}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#D8D3E5] transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <span className="flex items-center gap-2.5">
                          <FaEnvelope className="text-emerald-400" />
                          <span>Inbox Studio</span>
                        </span>
                        {telemetry.unreadMessages > 0 && (
                          <span className="rounded-full bg-[#FF784F] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0B0B14]">
                            {telemetry.unreadMessages}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#D8D3E5] transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <FaExternalLinkSquareAlt className="text-[#FF784F]" />
                        <span>Open Live Site</span>
                      </button>
                    </div>

                    <div className="border-t border-white/[0.08] pt-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/15"
                      >
                        <FaSignOutAlt />
                        <span>Logout Session</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* ================================================
            PAGE CONTENT
        ================================================ */}
        <div className="mx-auto min-h-[calc(100vh-82px)] max-w-[1600px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-11">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="min-h-[60vh]"
            >
              {activeTab === "overview" && (
                <Overview
                  admin={admin}
                  telemetry={telemetry}
                  onNavigate={handleNavigation}
                />
              )}

              {activeTab === "projects" && <AdminProjects />}
              {activeTab === "profile" && <AdminProfile />}
              {activeTab === "skills" && <AdminSkills />}
              {activeTab === "achievements" && <AdminAchievements />}
              {activeTab === "messages" && <AdminMessages />}

              {!navigation.some((item) => item.value === activeTab) && (
                <SectionPlaceholder activeItem={activeItem} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ==================================================
          COMMAND LAUNCHER PALETTE (CMD/CTRL + K)
      ================================================== */}
      {commandOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-start justify-center bg-black/80 p-4 pt-20 backdrop-blur-xl sm:pt-28"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setCommandOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-[#141424] shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4">
                <FaMagnifyingGlass className="text-[#A78BFA]" />
                <input
                  autoFocus
                  value={commandQuery}
                  onChange={(e) => setCommandQuery(e.target.value)}
                  placeholder="Jump to studio, module, or action..."
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#6E6980]"
                />
                <kbd className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#8E88A3]">
                  ESC
                </kbd>
              </div>

              <div className="max-h-80 overflow-y-auto p-2.5">
                {filteredCommandItems.length === 0 ? (
                  <p className="py-10 text-center text-xs text-[#777187]">
                    No matching workspace command found.
                  </p>
                ) : (
                  filteredCommandItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          if (item.value === "__portfolio__") {
                            setCommandOpen(false);
                            navigate("/");
                          } else if (item.value === "__logout__") {
                            setCommandOpen(false);
                            handleLogout();
                          } else {
                            handleNavigation(item.value);
                          }
                        }}
                        className="flex w-full items-center gap-3.5 rounded-2xl px-3.5 py-3 text-left transition hover:bg-white/[0.06]"
                      >
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10"
                          style={{
                            backgroundColor: `${item.accent}18`,
                            color: item.accent,
                          }}
                        >
                          <Icon size={14} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-white">
                            {item.name}
                          </p>
                          <p className="truncate text-xs text-[#8E88A3]">
                            {item.desc}
                          </p>
                        </div>
                        <kbd className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#AAA5BB]">
                          {item.shortcut}
                        </kbd>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>,
          document.body
        )}
    </div>
  );
}

/* ============================================================
   AUTHENTICATION LOADING SCREEN
============================================================ */
function AuthLoadingScreen() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080810] text-[#F5F2FF]">
      <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#A78BFA]/10 blur-[130px]" />
      <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#FF784F]/10 blur-[130px]" />

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative flex h-32 w-32 items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-dashed border-[#A78BFA]/40"
          />

          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-4 rounded-full border-r-2 border-t-2 border-[#FF784F]/70"
          />

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 text-3xl text-[#C4B5FD] shadow-[0_0_35px_rgba(167,139,250,0.2)]">
            <FaShieldHalved />
          </div>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 font-['Space_Grotesk'] text-2xl font-bold"
        >
          Verifying administrator
        </motion.h2>

        <p className="mt-3 text-xs text-[#858095]">
          Establishing secure workspace connection...
        </p>

        <div className="mt-7 h-[3px] w-52 overflow-hidden rounded-full bg-white/[0.08]">
          <motion.div
            animate={{ x: ["-100%", "210%"] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF784F]"
          />
        </div>

        <p className="mt-5 font-mono text-[9px] tracking-[0.2em] text-[#625D70]">
          AUTHENTICATION GATEWAY / 01
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   3D QUICK ACTION CARD
============================================================ */
function QuickActionCard3D({ action, index, onNavigate }) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(-220);
  const mouseY = useMotionValue(-220);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 25 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 25 });
  const smoothNormX = useSpring(normX, { stiffness: 180, damping: 20 });
  const smoothNormY = useSpring(normY, { stiffness: 180, damping: 20 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-6, 6]);

  const glareBg = useMotionTemplate`radial-gradient(280px circle at ${smoothX}px ${smoothY}px, ${action.color}28, transparent 72%)`;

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

  const Icon = action.icon;

  return (
    <div style={{ perspective: 1100 }}>
      <motion.button
        ref={cardRef}
        type="button"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          delay: index * 0.06,
          duration: 0.42,
          ease: [0.22, 1, 0.36, 1],
        }}
        whileHover={reduceMotion ? {} : { y: -5 }}
        whileTap={{ scale: 0.98 }}
        style={
          reduceMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        onClick={() => onNavigate(action.value)}
        className="group relative isolate min-h-[225px] w-full overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#171726]/95 to-[#10101B]/95 p-6 text-left shadow-[0_20px_55px_rgba(0,0,0,0.5)] transition-colors duration-300 hover:border-white/25"
      >
        {!reduceMotion && (
          <motion.div
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}

        <div className="relative z-10 flex items-start justify-between">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-105"
            style={{
              color: action.color,
              borderColor: `${action.color}40`,
              backgroundColor: `${action.color}16`,
            }}
          >
            <Icon className="text-2xl" />
          </div>

          <div className="flex items-center gap-2">
            {action.count !== undefined && (
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] font-bold text-white">
                {action.count}
              </span>
            )}
            <span className="font-mono text-[10px] text-[#6E6980]">
              {action.number}
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-7">
          <span
            className="font-mono text-[9px] font-bold tracking-[0.2em]"
            style={{ color: action.color }}
          >
            {action.tag}
          </span>

          <div className="mt-2 flex items-center justify-between gap-3">
            <h4 className="font-['Space_Grotesk'] text-lg font-bold text-white">
              {action.title}
            </h4>

            <span
              className="text-sm transition-transform duration-300 group-hover:translate-x-1"
              style={{ color: action.color }}
            >
              <FaArrowRight />
            </span>
          </div>

          <p className="mt-2 max-w-[280px] text-xs leading-6 text-[#8E88A3]">
            {action.description}
          </p>
        </div>

        <div
          className="absolute bottom-0 left-0 h-[2px] w-1/4 transition-all duration-300 group-hover:w-full"
          style={{ backgroundColor: action.color }}
        />
      </motion.button>
    </div>
  );
}

/* ============================================================
   OVERVIEW PAGE
============================================================ */
function Overview({ admin, telemetry, onNavigate }) {
  const adminName = admin?.name || admin?.username || "Admin";

  const quickActions = [
    {
      title: "Manage Projects",
      description: "Create, edit and publish your 3D portfolio showcases.",
      icon: FaFolderOpen,
      value: "projects",
      number: "01",
      color: "#A78BFA",
      tag: "CONTENT",
      count: telemetry.projects,
    },
    {
      title: "Update Profile",
      description: "Manage your hero identity, portrait and resume URL.",
      icon: FaUser,
      value: "profile",
      number: "02",
      color: "#FF784F",
      tag: "IDENTITY",
    },
    {
      title: "Manage Skills",
      description: "Organize your technical proficiency gauges & stack.",
      icon: FaCode,
      value: "skills",
      number: "03",
      color: "#38BDF8",
      tag: "EXPERTISE",
      count: telemetry.skills,
    },
    {
      title: "Achievements",
      description: "Showcase hackathon wins, awards & milestones.",
      icon: FaTrophy,
      value: "achievements",
      number: "04",
      color: "#FBBF24",
      tag: "MILESTONES",
      count: telemetry.achievements,
    },
    {
      title: "Messages",
      description: "Triage visitor inquiries and dispatch quick replies.",
      icon: FaEnvelope,
      value: "messages",
      number: "05",
      color: "#34D399",
      tag: "COMMUNICATION",
      count:
        telemetry.unreadMessages > 0
          ? `${telemetry.unreadMessages} new`
          : 0,
    },
  ];

  return (
    <div className="space-y-10">
      {/* ==================================================
          WELCOME HEADER
      ================================================== */}
      <motion.div
        variants={{
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
        }}
        className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end"
      >
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[#FF784F]" />
            <span className="font-mono text-[10px] font-bold tracking-[0.25em] text-[#FF9E80]">
              CONTROL CENTER / OVERVIEW
            </span>
          </div>

          <h2 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight sm:text-4xl xl:text-5xl">
            Welcome back,
            <br className="sm:hidden" />{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#FF9E80] bg-clip-text text-transparent">
              {adminName}.
            </span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#8E88A3]">
            Your digital workspace is synchronized. Manage your 3D showcases,
            refine your portfolio identity, and respond to incoming inquiries.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#131320]/90 px-4 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A78BFA]/15 text-[#C4B5FD]">
            <FaShieldHalved />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Admin Workspace</p>
            <p className="mt-0.5 text-[10px] text-[#8E88A3]">
              Authorized session • Press ⌘K
            </p>
          </div>
          <FaCircle className="ml-3 animate-pulse text-[8px] text-emerald-400" />
        </div>
      </motion.div>

      {/* ==================================================
          HERO COMMAND PANEL
      ================================================== */}
      <motion.section
        variants={{
          initial: { opacity: 0, y: 25 },
          animate: { opacity: 1, y: 0 },
        }}
        className="group relative isolate overflow-hidden rounded-[28px] border border-[#A78BFA]/25 bg-gradient-to-br from-[#211B37] via-[#171525] to-[#11111D] p-7 sm:p-10 xl:p-12"
      >
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#A78BFA]/15 blur-[100px]" />
          <div className="absolute bottom-[-100px] left-1/3 h-64 w-64 rounded-full bg-[#FF784F]/10 blur-[90px]" />

          <div
            className="absolute inset-0 opacity-[0.1]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "42px 42px",
            }}
          />
        </div>

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1fr_270px]">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/25 bg-[#A78BFA]/10 px-4 py-2">
              <motion.span
                animate={{ scale: [1, 1.5, 1], opacity: [1, 0.4, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="h-2 w-2 rounded-full bg-[#A78BFA]"
              />
              <span className="font-mono text-[9px] tracking-[0.2em] text-[#C4B5FD]">
                YOUR PORTFOLIO COMMAND CENTER
              </span>
            </div>

            <h3 className="font-['Space_Grotesk'] text-3xl font-bold leading-tight sm:text-4xl xl:text-5xl">
              Your work deserves
              <br />
              <span className="bg-gradient-to-r from-[#FF9E80] via-[#FF784F] to-[#D9A2FF] bg-clip-text text-transparent">
                the spotlight.
              </span>
            </h3>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#AAA5BB]">
              Every project tells a story. Every skill represents progress. Keep
              your portfolio updated and let your engineering craft speak for
              itself.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate("projects")}
                className="group flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF784F] px-6 py-3.5 text-sm font-bold text-[#0B0B14] shadow-[0_12px_32px_rgba(167,139,250,0.28)] transition hover:opacity-95"
              >
                <FaRocket />
                Manage your work
                <FaArrowRight className="transition-transform group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate("profile")}
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-[#DDD8EA] transition hover:border-[#FF784F]/40 hover:bg-[#FF784F]/10 hover:text-white"
              >
                <FaUser />
                Edit profile
              </motion.button>
            </div>
          </div>

          {/* Orbital visual */}
          <div className="relative mx-auto hidden h-64 w-64 items-center justify-center lg:flex">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-dashed border-[#A78BFA]/30"
            >
              <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-[#FF784F] shadow-[0_0_20px_#FF784F]" />
            </motion.div>

            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              className="absolute inset-7 rounded-full border border-[#FF784F]/20"
            >
              <span className="absolute bottom-5 right-2 h-2.5 w-2.5 rounded-full bg-[#A78BFA] shadow-[0_0_15px_#A78BFA]" />
            </motion.div>

            <motion.div
              animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute inset-14 rounded-full border border-[#A78BFA]/25"
            />

            <motion.div
              animate={{
                y: [0, -9, 0],
                rotateY: [0, 12, 0, -12, 0],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex h-28 w-28 items-center justify-center rounded-[30px] border border-[#A78BFA]/40 bg-gradient-to-br from-[#A78BFA]/25 to-[#FF784F]/10 shadow-[0_0_60px_rgba(167,139,250,0.2)] backdrop-blur-xl"
            >
              <FaKeyboard className="text-5xl text-[#D8CCFF]" />

              <div className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-xl border border-[#FF784F]/30 bg-[#211B37] text-[#FF9E80]">
                <FaBolt />
              </div>
            </motion.div>

            <span className="absolute -bottom-3 font-mono text-[9px] tracking-[0.25em] text-[#858095]">
              CONTROL / CREATE / EVOLVE
            </span>
          </div>
        </div>

        <div className="relative mt-10 h-px w-full bg-gradient-to-r from-[#A78BFA]/40 via-white/10 to-transparent" />
      </motion.section>

      {/* ==================================================
          3D QUICK ACTIONS
      ================================================== */}
      <section>
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <FaLayerGroup className="text-xs text-[#A78BFA]" />
              <span className="font-mono text-[9px] tracking-[0.2em] text-[#A78BFA]">
                WORKSPACE MODULES
              </span>
            </div>

            <h3 className="font-['Space_Grotesk'] text-2xl font-bold sm:text-3xl">
              Quick access
            </h3>

            <p className="mt-2 text-sm text-[#777187]">
              Jump directly into the studio you want to manage.
            </p>
          </div>

          <span className="font-mono text-[10px] tracking-wider text-[#625D70]">
            {quickActions.length.toString().padStart(2, "0")} MODULES AVAILABLE
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action, index) => (
            <QuickActionCard3D
              key={action.value}
              action={action}
              index={index}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      {/* ==================================================
          BOTTOM WORKSPACE INFO
      ================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="grid gap-4 border-t border-white/[0.07] pt-8 md:grid-cols-2"
      >
        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A78BFA]/10 text-[#C4B5FD]">
            <FaShieldHalved />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              Protected workspace
            </p>
            <p className="mt-1 text-xs text-[#777187]">
              Administrator authentication is active.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF784F]/10 text-[#FF9E80]">
            <FaGear />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              Content management
            </p>
            <p className="mt-1 text-xs text-[#777187]">
              Keep your portfolio content fresh and organized.
            </p>
          </div>
        </div>
      </motion.section>
    </div>
  );
}

/* ============================================================
   FALLBACK SECTION
============================================================ */
function SectionPlaceholder({ activeItem }) {
  const Icon = activeItem?.icon || FaLayerGroup;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex min-h-[60vh] flex-col items-center justify-center text-center"
    >
      <motion.div
        animate={{ rotate: [0, 5, -5, 0], y: [0, -5, 0] }}
        transition={{ duration: 5, repeat: Infinity }}
        className="mb-7 flex h-24 w-24 items-center justify-center rounded-[28px] border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-4xl text-[#C4B5FD] shadow-[0_0_50px_rgba(167,139,250,0.12)]"
      >
        <Icon />
      </motion.div>

      <span className="font-mono text-[10px] tracking-[0.25em] text-[#A78BFA]">
        WORKSPACE MODULE
      </span>

      <h2 className="mt-4 font-['Space_Grotesk'] text-3xl font-bold">
        {activeItem?.name || "Section not found"}
      </h2>

      <p className="mt-3 max-w-md text-sm leading-7 text-[#858095]">
        This workspace section is currently unavailable.
      </p>
    </motion.div>
  );
}

export default AdminDashboard;