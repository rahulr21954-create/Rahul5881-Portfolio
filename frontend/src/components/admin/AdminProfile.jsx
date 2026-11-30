
import { useEffect, useMemo, useRef, useState } from "react";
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
  FaUser,
  FaSave,
  FaFilePdf,
  FaEye,
  FaExclamationCircle,
  FaCheckCircle,
  FaSpinner,
  FaUpload,
  FaTrash,
  FaBolt,
  FaCloudUploadAlt,
  FaUndo,
  FaExternalLinkAlt,
  FaMagic,
  FaIdBadge,
  FaImage,
  FaLink,
} from "react-icons/fa";
import API from "../../services/api";

const initialForm = {
  name: "",
  headline: "",
  bio: "",
  profileImage: "",
  heroImage: "",
  resumeUrl: "",
};

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http") || image.startsWith("blob:")) return image;
  return `${API_ORIGIN}${image.startsWith("/") ? "" : "/"}${image}`;
};

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0A0A13]/95 py-3.5 text-sm text-white outline-none transition-all duration-200 placeholder:text-[#5C5770] focus:border-[#A78BFA]/70 focus:shadow-[0_0_22px_rgba(167,139,250,0.16)]";

// ============================================================================
// LIVE 3D HOLOGRAPHIC PORTFOLIO HERO CARD SIMULATOR
// ============================================================================
function LiveHeroSimulator({
  form,
  displayedHeroImage,
  completenessScore,
  hasUnsavedChanges,
}) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [expandedBio, setExpandedBio] = useState(false);

  const mouseX = useMotionValue(-220);
  const mouseY = useMotionValue(-220);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 280, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 280, damping: 26 });
  const smoothNormX = useSpring(normX, { stiffness: 180, damping: 22 });
  const smoothNormY = useSpring(normY, { stiffness: 180, damping: 22 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [5.5, -5.5]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-5.5, 5.5]);

  const glareBg = useMotionTemplate`radial-gradient(300px circle at ${smoothX}px ${smoothY}px, rgba(167, 139, 250, 0.22), transparent 72%)`;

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

  const roleBadges = useMemo(() => {
    const raw = form.headline.trim();

    if (!raw) return ["Full-Stack Developer", "AI Builder"];

    return raw
      .split(/[|•/]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
  }, [form.headline]);

  return (
    <motion.aside
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="h-fit space-y-5 xl:sticky xl:top-6"
    >
      <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#171726]/95 to-[#10101B]/95 p-5 shadow-[0_24px_65px_rgba(0,0,0,0.6)]">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#C4B5FD]">
            <FaEye className="text-[#FF784F]" />
            <span>Live 3D Hero Simulator</span>
          </span>

          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
              hasUnsavedChanges
                ? "border-amber-400/35 bg-amber-400/15 text-amber-300"
                : "border-emerald-400/35 bg-emerald-400/15 text-emerald-300"
            }`}
          >
            {hasUnsavedChanges ? "Draft Preview" : "Synced Live"}
          </span>
        </div>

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
            className="group relative overflow-hidden rounded-[26px] border border-[#A78BFA]/35 bg-gradient-to-b from-[#1B1A33] via-[#121220] to-[#0A0A12] p-6 shadow-[0_22px_60px_rgba(0,0,0,0.85)]"
          >
            <div className="pointer-events-none absolute inset-x-10 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-[#A78BFA] to-transparent opacity-90" />

            {!reduceMotion && (
              <motion.div
                style={{ background: glareBg }}
                className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            )}

            <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#FF784F]/15 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-[#A78BFA]/15 blur-2xl" />

            <div className="relative z-10 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Portfolio Identity Active
              </span>
            </div>

            {/* HERO IMAGE PREVIEW */}
            <div className="relative z-10 mx-auto mt-5 h-28 w-28">
              <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#A78BFA] via-[#FF784F] to-[#A78BFA] opacity-80 blur-[2px] transition-transform duration-700 group-hover:rotate-180" />

              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-[#0B0B14] bg-[#161527] text-3xl font-bold text-[#A78BFA]">
                {displayedHeroImage ? (
                  <img
                    src={displayedHeroImage}
                    alt="Hero section image preview"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <FaImage className="text-2xl" />
                    <span className="text-[8px] font-mono">NO HERO IMAGE</span>
                  </div>
                )}
              </div>
            </div>

            <div className="relative z-10 mt-5 text-center">
              <h4 className="font-['Space_Grotesk'] text-2xl font-bold tracking-tight text-white">
                {form.name.trim() || "Your Full Name"}
              </h4>

              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {roleBadges.map((role, i) => (
                  <span
                    key={`${role}-${i}`}
                    className="rounded-lg border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#D8CEFF]"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative z-10 mt-5 rounded-2xl border border-white/[0.06] bg-[#0B0B14]/75 p-4">
              <p
                className={`text-center text-xs leading-6 text-[#9E99B0] ${
                  expandedBio ? "" : "line-clamp-5"
                }`}
              >
                {form.bio.trim() ||
                  "Your biography introduction will render here. Share your engineering craft, core stack, and mission."}
              </p>

              {(form.bio || "").length > 220 && (
                <button
                  type="button"
                  onClick={() => setExpandedBio((prev) => !prev)}
                  className="mx-auto mt-2 block font-mono text-[10px] font-bold text-[#FF9E80] hover:underline"
                >
                  {expandedBio ? "Show Less ↑" : "Read Full Bio ↓"}
                </button>
              )}
            </div>

            <div className="relative z-10 mt-5">
              {form.resumeUrl.trim() ? (
                <a
                  href={form.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#FF784F]/45 bg-gradient-to-r from-[#FF784F]/20 to-[#A78BFA]/20 px-4 py-3 text-xs font-bold text-white transition hover:border-[#FF784F]"
                >
                  <FaFilePdf className="text-[#FF784F]" />
                  <span>View Attached Resume</span>
                  <FaExternalLinkAlt size={9} className="opacity-75" />
                </a>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-3 font-mono text-[10px] text-[#625D70]">
                  <FaFilePdf />
                  <span>No Resume Link Configured</span>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#0C0C16]/90 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#9892AA]">
              Identity Strength
            </span>

            <span
              className={`font-mono text-xs font-bold ${
                completenessScore === 100
                  ? "text-emerald-400"
                  : completenessScore >= 75
                    ? "text-[#A78BFA]"
                    : "text-[#FF9E80]"
              }`}
            >
              {completenessScore}%
            </span>
          </div>

          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              animate={{ width: `${completenessScore}%` }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] via-[#C4B5FD] to-[#FF784F]"
            />
          </div>

          <p className="mt-2.5 text-[11px] leading-5 text-[#777187]">
            Hero preview updates instantly as you edit your identity or change
            the Hero image URL. Save changes to push live.
          </p>
        </div>
      </div>
    </motion.aside>
  );
}

// ============================================================================
// MAIN ADMIN PROFILE STUDIO
// ============================================================================
function AdminProfile() {
  const reduceMotion = useReducedMotion();

  const [form, setForm] = useState(initialForm);
  const [savedSnapshot, setSavedSnapshot] = useState(initialForm);

  const [profileImageFile, setProfileImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [feedback, setFeedback] = useState({
    type: "",
    message: "",
  });

  // --------------------------------------------------------------------------
  // FETCH PROFILE
  // --------------------------------------------------------------------------
  useEffect(() => {
    let mounted = true;

    const fetchProfile = async () => {
      try {
        const response = await API.get("/profile");

        const profile =
          response.data?.profile ||
          response.data?.data ||
          response.data;

        if (!mounted) return;

        const loaded = {
          name: profile?.name || "",
          headline: profile?.headline || "",
          bio: profile?.bio || "",
          profileImage: profile?.profileImage || "",
          heroImage: profile?.heroImage || "",
          resumeUrl: profile?.resumeUrl || "",
        };

        setForm(loaded);
        setSavedSnapshot(loaded);
      } catch (error) {
        if (mounted) {
          setFeedback({
            type: "error",
            message:
              error.response?.data?.message ||
              "Unable to load profile information.",
          });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      mounted = false;
    };
  }, []);

  // --------------------------------------------------------------------------
  // PROFILE IMAGE TEMPORARY PREVIEW
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!profileImageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(profileImageFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [profileImageFile]);

  // --------------------------------------------------------------------------
  // FORM HANDLERS
  // --------------------------------------------------------------------------
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFeedback({ type: "", message: "" });
  };

  const applyPhotoFile = (file) => {
    if (!file) return false;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setFeedback({
        type: "error",
        message: "Only JPG, PNG and WEBP images are allowed.",
      });
      return false;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFeedback({
        type: "error",
        message: "Image size must be less than 5 MB.",
      });
      return false;
    }

    setProfileImageFile(file);
    setFeedback({ type: "", message: "" });
    return true;
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!applyPhotoFile(file)) {
      event.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    setProfileImageFile(null);

    setForm((previous) => ({
      ...previous,
      profileImage: "",
    }));

    setFeedback({
      type: "",
      message: "Profile portrait removed from preview. Save changes to apply.",
    });
  };

  const handleRemoveHeroImage = () => {
    setForm((previous) => ({
      ...previous,
      heroImage: "",
    }));

    setFeedback({
      type: "",
      message: "Hero image URL cleared. Save changes to apply.",
    });
  };

  const handleResetUnsaved = () => {
    setForm(savedSnapshot);
    setProfileImageFile(null);
    setFeedback({ type: "", message: "" });
  };

  // --------------------------------------------------------------------------
  // SAVE PROFILE
  // --------------------------------------------------------------------------
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Validate Hero Image URL when provided.
    if (form.heroImage.trim()) {
      try {
        const parsedUrl = new URL(form.heroImage.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        setFeedback({
          type: "error",
          message: "Please enter a valid Hero image URL starting with https://",
        });
        return;
      }
    }

    // Validate Resume URL when provided.
    if (form.resumeUrl.trim()) {
      try {
        const parsedUrl = new URL(form.resumeUrl.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        setFeedback({
          type: "error",
          message: "Please enter a valid Resume URL.",
        });
        return;
      }
    }

    setSaving(true);
    setFeedback({ type: "", message: "" });

    try {
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("headline", form.headline);
      formData.append("bio", form.bio);
      formData.append("heroImage", form.heroImage.trim());
      formData.append("resumeUrl", form.resumeUrl);

      if (profileImageFile) {
        formData.append("profileImage", profileImageFile);
      }

      const response = await API.put("/profile", formData);

      const updatedProfile = response.data?.profile;

      const nextForm = {
        ...form,
        profileImage:
          updatedProfile?.profileImage ?? form.profileImage,
        heroImage:
          updatedProfile?.heroImage ?? form.heroImage,
      };

      setForm(nextForm);
      setSavedSnapshot(nextForm);
      setProfileImageFile(null);

      setFeedback({
        type: "success",
        message: "Profile updated successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to update profile. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------------------------------
  // DERIVED VALUES
  // --------------------------------------------------------------------------
  const displayedImage =
    imagePreview ||
    (form.profileImage ? getImageUrl(form.profileImage) : "");

  const displayedHeroImage = form.heroImage.trim()
    ? getImageUrl(form.heroImage.trim())
    : "";

  const hasUnsavedChanges = useMemo(() => {
    if (profileImageFile) return true;

    return (
      form.name !== savedSnapshot.name ||
      form.headline !== savedSnapshot.headline ||
      form.bio !== savedSnapshot.bio ||
      form.profileImage !== savedSnapshot.profileImage ||
      form.heroImage !== savedSnapshot.heroImage ||
      form.resumeUrl !== savedSnapshot.resumeUrl
    );
  }, [form, savedSnapshot, profileImageFile]);

  const completenessScore = useMemo(() => {
    let score = 0;

    if (form.name.trim()) score += 20;
    if (form.headline.trim()) score += 20;
    if (form.bio.trim().length >= 40) score += 25;
    if (displayedHeroImage || displayedImage) score += 20;
    if (form.resumeUrl.trim()) score += 15;

    return Math.min(100, score);
  }, [form, displayedImage, displayedHeroImage]);

  const bioWordCount = useMemo(() => {
    const trimmed = form.bio.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [form.bio]);

  // --------------------------------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------------------------------
  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-24 w-2/3 animate-pulse rounded-3xl border border-white/[0.07] bg-[#141422]" />

        <div className="grid gap-7 xl:grid-cols-[1fr_370px]">
          <div className="h-[560px] animate-pulse rounded-3xl border border-white/[0.07] bg-[#141422]" />
          <div className="h-[460px] animate-pulse rounded-3xl border border-white/[0.07] bg-[#141422]" />
        </div>
      </div>
    );
  }

  // ==========================================================================
  // MAIN UI
  // ==========================================================================
  return (
    <div className="space-y-8">
      {/* STUDIO HEADER */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FF784F]/30 bg-[#FF784F]/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[#FF9E80]">
            <FaBolt size={9} />
            <span>Personal Information // Identity Studio</span>
          </div>

          <h2 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight sm:text-4xl">
            Profile{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] to-[#FF784F] bg-clip-text text-transparent">
              Management.
            </span>
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-7 text-[#9892AA]">
            Curate your public identity, headline role tags, profile portrait,
            dedicated hero image and resume link with real-time 3D simulation.
          </p>
        </div>

        <AnimatePresence>
          {hasUnsavedChanges && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex items-center gap-3 self-start rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 lg:self-end"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />

              <span className="font-mono text-xs font-semibold text-amber-200">
                Unsaved edits
              </span>

              <button
                type="button"
                onClick={handleResetUnsaved}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1 font-mono text-[10px] font-bold text-white transition hover:bg-white/10"
              >
                <FaUndo size={9} />
                Reset
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SPLIT-SCREEN WORKSPACE */}
      <div className="grid gap-7 xl:grid-cols-[1fr_370px]">
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#171726]/95 to-[#11111D]/95 p-6 shadow-[0_24px_65px_rgba(0,0,0,0.55)] sm:p-8"
        >
          <div className="pointer-events-none absolute inset-x-12 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#A78BFA]/75 to-transparent" />

          {/* SECTION 01: BASIC INFORMATION */}
          <div className="mb-8 flex items-center justify-between border-b border-white/[0.08] pb-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#A78BFA]/30 bg-[#A78BFA]/15 text-lg text-[#C4B5FD]">
                <FaIdBadge />
              </div>

              <div>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-white">
                  Basic Information
                </h3>

                <p className="mt-0.5 text-xs text-[#8E88A3]">
                  Your primary portfolio identity and story
                </p>
              </div>
            </div>

            <span className="hidden font-mono text-[10px] uppercase tracking-widest text-[#6E6980] sm:inline">
              01 // IDENTITY
            </span>
          </div>

          <div className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <FormField
                label="Full name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                required
              />

              <FormField
                label="Professional headline"
                name="headline"
                value={form.headline}
                onChange={handleChange}
                placeholder="Developer | AI Enthusiast | Robotics"
                hint="Separate roles with | to render interactive pills"
                required
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="profile-bio"
                  className="text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]"
                >
                  About / Bio <span className="text-[#FF784F]">*</span>
                </label>

                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8E88A3]">
                  <FaMagic size={9} className="text-[#A78BFA]" />
                  {bioWordCount} words • ~
                  {Math.max(1, Math.ceil(bioWordCount / 180))} min read
                </span>
              </div>

              <textarea
                id="profile-bio"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows={7}
                maxLength={3000}
                placeholder="Write something compelling about your engineering journey, projects, and vision..."
                required
                className={`${fieldClass} resize-y px-4 py-4 leading-7`}
              />

              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-[#6E6980]">
                  Appears in your hero and about showcase
                </span>

                <span
                  className={`font-mono ${
                    form.bio.length > 2700
                      ? "text-[#FF784F]"
                      : "text-[#777187]"
                  }`}
                >
                  {form.bio.length}/3000
                </span>
              </div>
            </div>

            {/* SECTION 02: MEDIA & RESOURCES */}
            <div className="border-t border-white/[0.08] pt-7">
              <div className="mb-5 flex items-center justify-between">
                <h4 className="font-['Space_Grotesk'] text-lg font-bold text-white">
                  Media &amp; Resources
                </h4>

                <span className="font-mono text-[10px] uppercase tracking-widest text-[#6E6980]">
                  02 // ASSETS
                </span>
              </div>

              {/* PROFILE PORTRAIT UPLOAD */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                    Profile Portrait
                  </label>

                  <span className="rounded-full border border-[#A78BFA]/20 bg-[#A78BFA]/10 px-2.5 py-1 font-mono text-[9px] text-[#C4B5FD]">
                    ABOUT SECTION
                  </span>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingPhoto(true);
                  }}
                  onDragLeave={() => setIsDraggingPhoto(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingPhoto(false);

                    const file = e.dataTransfer.files?.[0];
                    applyPhotoFile(file);
                  }}
                  className={`flex flex-col gap-5 rounded-2xl border border-dashed p-5 transition-all sm:flex-row sm:items-center ${
                    isDraggingPhoto
                      ? "border-[#FF784F] bg-[#FF784F]/10"
                      : "border-white/15 bg-[#0A0A13]/95 hover:border-[#A78BFA]/50"
                  }`}
                >
                  <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#A78BFA]/35 bg-[#A78BFA]/10 shadow-inner">
                    {displayedImage ? (
                      <img
                        src={displayedImage}
                        alt="Profile portrait"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FaUser className="text-3xl text-[#A78BFA]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <FaCloudUploadAlt className="text-[#A78BFA]" />

                      <p className="text-sm font-semibold text-white">
                        Drop your portrait here or browse
                      </p>
                    </div>

                    <p className="mt-1.5 text-xs leading-6 text-[#8E88A3]">
                      Supports JPG, PNG or WEBP up to 5 MB. This image is
                      intended for your About section.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <label
                        htmlFor="profile-image-upload"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF784F] px-4 py-2.5 text-xs font-bold text-[#0B0B14] shadow-[0_8px_22px_rgba(167,139,250,0.25)] transition hover:opacity-95"
                      >
                        <FaUpload />
                        {displayedImage ? "Change Image" : "Choose Image"}
                      </label>

                      {displayedImage && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="inline-flex items-center gap-2 rounded-xl border border-red-400/25 bg-red-400/[0.06] px-4 py-2.5 text-xs font-bold text-red-300 transition hover:border-red-400/50 hover:bg-red-400/15"
                        >
                          <FaTrash />
                          Remove
                        </button>
                      )}
                    </div>

                    <input
                      id="profile-image-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />

                    {profileImageFile && (
                      <p className="mt-3 truncate font-mono text-xs text-emerald-300">
                        ✓ Ready to upload: {profileImageFile.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* HERO IMAGE URL SECTION */}
              <div className="mt-7">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]">
                    Hero Section Image
                  </label>

                  <span className="rounded-full border border-[#FF784F]/25 bg-[#FF784F]/10 px-2.5 py-1 font-mono text-[9px] text-[#FF9E80]">
                    HOMEPAGE HERO
                  </span>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#A78BFA]/20 bg-[#0A0A13]/95">
                  <div className="relative flex items-center gap-3 border-b border-white/[0.07] bg-gradient-to-r from-[#A78BFA]/10 to-[#FF784F]/10 px-4 py-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 text-[#C4B5FD]">
                      <FaImage />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-white">
                        Dedicated Hero Visual
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#89839D]">
                        Separate from your About profile portrait
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 p-4">
                    <div>
                      <label
                        htmlFor="profile-heroImage"
                        className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#9E98B0]"
                      >
                        Image URL
                      </label>

                      <div className="relative">
                        <FaLink className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#777187]" />

                        <input
                          id="profile-heroImage"
                          type="url"
                          name="heroImage"
                          value={form.heroImage}
                          onChange={handleChange}
                          placeholder="https://example.com/your-hero-image.png"
                          className={`${fieldClass} pl-11 pr-4`}
                        />
                      </div>

                      <p className="mt-2 text-[11px] leading-5 text-[#777187]">
                        Paste a publicly accessible HTTPS image URL. Use a
                        high-quality image for the best result.
                      </p>
                    </div>

                    {/* HERO IMAGE LIVE PREVIEW */}
                    <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#11111D]">
                      <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2">
                        <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#89839D]">
                          Hero Image Preview
                        </span>

                        <span
                          className={`flex items-center gap-1.5 font-mono text-[9px] ${
                            displayedHeroImage
                              ? "text-emerald-300"
                              : "text-[#777187]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              displayedHeroImage
                                ? "bg-emerald-400"
                                : "bg-[#777187]"
                            }`}
                          />
                          {displayedHeroImage ? "URL ADDED" : "NO IMAGE"}
                        </span>
                      </div>

                      <div className="relative flex min-h-[170px] items-center justify-center overflow-hidden p-4">
                        {displayedHeroImage ? (
                          <img
                            src={displayedHeroImage}
                            alt="Hero section image"
                            className="max-h-64 w-full rounded-lg object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              e.currentTarget.nextElementSibling?.classList.remove(
                                "hidden"
                              );
                            }}
                          />
                        ) : null}

                        <div
                          className={`flex flex-col items-center justify-center gap-2 text-center ${
                            displayedHeroImage ? "hidden" : ""
                          }`}
                        >
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#A78BFA]/20 bg-[#A78BFA]/10 text-xl text-[#A78BFA]">
                            <FaImage />
                          </div>

                          <p className="text-xs font-semibold text-[#A7A1B7]">
                            No Hero Image Selected
                          </p>

                          <p className="max-w-[230px] text-[10px] leading-5 text-[#69647A]">
                            Add an image URL above to preview your homepage
                            hero visual.
                          </p>
                        </div>
                      </div>
                    </div>

                    {form.heroImage.trim() && (
                      <button
                        type="button"
                        onClick={handleRemoveHeroImage}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-400/20 bg-red-400/[0.06] px-3 py-2 text-[10px] font-bold text-red-300 transition hover:border-red-400/40 hover:bg-red-400/10"
                      >
                        <FaTrash size={10} />
                        Clear Hero Image URL
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* RESUME URL */}
              <div className="mt-6">
                <FormField
                  label="Resume URL"
                  name="resumeUrl"
                  value={form.resumeUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/resume.pdf"
                  type="url"
                  icon={<FaFilePdf />}
                />
              </div>
            </div>
          </div>

          {/* FEEDBACK */}
          <AnimatePresence>
            {feedback.message && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                role="status"
                aria-live="polite"
                className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${
                  feedback.type === "success"
                    ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                    : feedback.type === "error"
                      ? "border-red-400/25 bg-red-400/10 text-red-300"
                      : "border-white/10 bg-white/5 text-[#AAA5BB]"
                }`}
              >
                {feedback.type === "success" ? (
                  <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-400" />
                ) : (
                  <FaExclamationCircle className="mt-0.5 shrink-0 text-red-400" />
                )}

                <p>{feedback.message}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SAVE ACTIONS */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
            <span className="font-mono text-[11px] text-[#6E6980]">
              {hasUnsavedChanges
                ? "● Unsaved modifications pending"
                : "✓ All changes synced"}
            </span>

            <motion.button
              type="submit"
              disabled={saving}
              whileHover={
                reduceMotion || saving ? {} : { y: -2, scale: 1.02 }
              }
              whileTap={
                reduceMotion || saving ? {} : { scale: 0.98 }
              }
              className="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#A78BFA] to-[#FF784F] px-7 py-3.5 text-sm font-bold text-[#0B0B14] shadow-[0_12px_32px_rgba(167,139,250,0.28)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave />
                  Save Changes
                </>
              )}
            </motion.button>
          </div>
        </motion.form>

        {/* LIVE 3D HERO SIMULATOR */}
        <LiveHeroSimulator
          form={form}
          displayedHeroImage={displayedHeroImage}
          completenessScore={completenessScore}
          hasUnsavedChanges={hasUnsavedChanges}
        />
      </div>
    </div>
  );
}

// ============================================================================
// REUSABLE FORM FIELD
// ============================================================================
function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  icon,
  hint,
  required = false,
}) {
  return (
    <div>
      <label
        htmlFor={`profile-${name}`}
        className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#B9B3CC]"
      >
        {label}
        {required && <span className="ml-1 text-[#FF784F]">*</span>}
      </label>

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#777187]">
            {icon}
          </span>
        )}

        <input
          id={`profile-${name}`}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          maxLength={name === "name" ? 100 : 200}
          className={`${fieldClass} ${icon ? "pl-11 pr-4" : "px-4"}`}
        />
      </div>

      {hint && (
        <p className="mt-1.5 font-mono text-[10px] text-[#6E6980]">
          {hint}
        </p>
      )}
    </div>
  );
}

export default AdminProfile;
