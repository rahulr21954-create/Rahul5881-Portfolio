
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaGithub,
  FaExternalLinkAlt,
  FaStar,
  FaImage,
  FaFolderOpen,
  FaUpload,
  FaSearch,
} from "react-icons/fa";
import API from "../../services/api";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const initialForm = {
  title: "",
  shortDescription: "",
  description: "",
  category: "",
  techStack: "",
  liveUrl: "",
  githubUrl: "",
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
  if (path.startsWith("http")) return path;

  return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

function ProjectManager() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(initialForm);
  const [thumbnail, setThumbnail] = useState(null);
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await API.get("/projects/admin/all");

      const data =
        response.data?.projects ||
        response.data?.data?.projects ||
        [];

      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load projects. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateModal = () => {
    setEditingProject(null);
    setForm(initialForm);
    setThumbnail(null);
    setImages([]);
    setError("");
    setNotice("");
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
        : "",
      liveUrl: project.liveUrl || "",
      githubUrl: project.githubUrl || "",
      featured: Boolean(project.featured),
      status: project.status || "draft",
      displayOrder: project.displayOrder ?? 0,
    });

    setThumbnail(null);
    setImages([]);
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingProject(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!editingProject && !thumbnail) {
      setError("Please select a project thumbnail.");
      return;
    }

    const formData = new FormData();

    formData.append("title", form.title.trim());
    formData.append("shortDescription", form.shortDescription.trim());
    formData.append("description", form.description.trim());
    formData.append("category", form.category.trim());

    const technologies = form.techStack
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    formData.append("techStack", JSON.stringify(technologies));
    formData.append("liveUrl", form.liveUrl.trim());
    formData.append("githubUrl", form.githubUrl.trim());
    formData.append("featured", String(form.featured));
    formData.append("status", form.status);
    formData.append("displayOrder", String(form.displayOrder));

    if (thumbnail) {
      formData.append("thumbnail", thumbnail);
    }

    images.forEach((image) => {
      formData.append("images", image);
    });

    try {
      setSaving(true);

      if (editingProject) {
        await API.put(
          `/projects/${editingProject._id}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        setNotice("Project updated successfully.");
      } else {
        await API.post("/projects", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        setNotice("Project created successfully.");
      }

      setModalOpen(false);
      setEditingProject(null);
      setForm(initialForm);
      setThumbnail(null);
      setImages([]);

      await fetchProjects();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save project. Please check the form and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleting(project._id);
      setError("");

      await API.delete(`/projects/${project._id}`);

      setProjects((previous) =>
        previous.filter((item) => item._id !== project._id)
      );

      setNotice("Project deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete this project."
      );
    } finally {
      setDeleting("");
    }
  };

  const filteredProjects = projects.filter((project) =>
    `${project.title} ${project.category} ${
      project.techStack?.join(" ") || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const publishedCount = projects.filter(
    (project) => project.status === "published"
  ).length;

  const featuredCount = projects.filter(
    (project) => project.featured
  ).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#FF784F]">
            Portfolio Content
          </p>

          <h2 className="font-['Space_Grotesk'] text-3xl font-bold">
            Projects
          </h2>

          <p className="mt-2 text-sm text-[#AAA5BB]">
            Manage and showcase the work you have built.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#A78BFA] px-5 py-3 font-semibold text-[#0B0B14] transition hover:-translate-y-1 hover:bg-[#FF784F]"
        >
          <FaPlus />
          Add Project
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Projects", value: projects.length },
          { label: "Published", value: publishedCount },
          { label: "Featured", value: featuredCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/[0.08] bg-[#151522] p-5"
          >
            <p className="text-sm text-[#8F899F]">{item.label}</p>
            <p className="mt-3 font-['Space_Grotesk'] text-3xl font-bold">
              {loading ? "—" : item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Feedback */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {notice && (
        <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          {notice}
        </div>
      )}

      {/* Search */}
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-white/10 bg-[#151522] px-4">
        <FaSearch className="text-[#777187]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects by title, category or technology..."
          className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-[#777187]"
        />
      </div>

      {/* Project list */}
      {loading ? (
        <div className="py-20 text-center text-[#AAA5BB]">
          Loading projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#151522] px-6 py-20 text-center">
          <FaFolderOpen className="mx-auto text-4xl text-[#777187]" />
          <h3 className="mt-5 text-xl font-bold">
            {search ? "No matching projects" : "No projects yet"}
          </h3>
          <p className="mt-2 text-sm text-[#777187]">
            {search
              ? "Try another search term."
              : "Add your first project to start building your portfolio."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <motion.article
              key={project._id}
              layout
              className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151522] transition hover:border-[#A78BFA]/30"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#0B0B14]">
                {project.thumbnail ? (
                  <img
                    src={getImageUrl(project.thumbnail)}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl text-[#777187]">
                    <FaImage />
                  </div>
                )}

                <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      project.status === "published"
                        ? "bg-green-500/15 text-green-400"
                        : "bg-yellow-500/15 text-yellow-400"
                    }`}
                  >
                    {project.status || "draft"}
                  </span>

                  {project.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FF784F] px-3 py-1 text-[10px] font-bold uppercase text-[#0B0B14]">
                      <FaStar />
                      Featured
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
                  {project.category}
                </p>

                <h3 className="mt-2 font-['Space_Grotesk'] text-xl font-bold">
                  {project.title}
                </h3>

                <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#8F899F]">
                  {project.shortDescription}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {(project.techStack || []).slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-[#AAA5BB]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                  <div className="flex gap-3 text-[#777187]">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="GitHub"
                        className="transition hover:text-white"
                      >
                        <FaGithub />
                      </a>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Live project"
                        className="transition hover:text-[#A78BFA]"
                      >
                        <FaExternalLinkAlt />
                      </a>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(project)}
                      aria-label="Edit project"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#A78BFA] transition hover:bg-[#A78BFA]/10"
                    >
                      <FaEdit />
                    </button>

                    <button
                      onClick={() => handleDelete(project)}
                      disabled={deleting === project._id}
                      aria-label="Delete project"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {deleting === project._id ? "..." : <FaTrash />}
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:p-8"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              className="my-auto w-full max-w-3xl rounded-3xl border border-white/10 bg-[#151522] p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-7 flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A78BFA]">
                    Project Manager
                  </p>
                  <h3 className="mt-2 font-['Space_Grotesk'] text-2xl font-bold">
                    {editingProject ? "Edit Project" : "Create Project"}
                  </h3>
                </div>

                <button
                  onClick={closeModal}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-[#AAA5BB] hover:bg-white/10"
                >
                  <FaTimes />
                </button>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Project title">
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      required
                      placeholder="CampusPulse AI"
                      className="admin-input"
                    />
                  </Field>

                  <Field label="Category">
                    <input
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                      placeholder="AI / Web Development"
                      className="admin-input"
                    />
                  </Field>
                </div>

                <Field label="Short description (max 200 characters)">
                  <textarea
                    name="shortDescription"
                    value={form.shortDescription}
                    onChange={handleChange}
                    maxLength={200}
                    rows={2}
                    required
                    placeholder="A short introduction to your project..."
                    className="admin-input resize-none"
                  />
                  <p className="mt-1 text-right text-xs text-[#777187]">
                    {form.shortDescription.length}/200
                  </p>
                </Field>

                <Field label="Full description">
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={5}
                    required
                    placeholder="Explain the problem, solution and features..."
                    className="admin-input resize-y"
                  />
                </Field>

                <Field label="Technologies (comma separated)">
                  <input
                    name="techStack"
                    value={form.techStack}
                    onChange={handleChange}
                    placeholder="React, Node.js, MongoDB, Python"
                    className="admin-input"
                  />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="GitHub URL">
                    <input
                      type="url"
                      name="githubUrl"
                      value={form.githubUrl}
                      onChange={handleChange}
                      placeholder="https://github.com/..."
                      className="admin-input"
                    />
                  </Field>

                  <Field label="Live project URL">
                    <input
                      type="url"
                      name="liveUrl"
                      value={form.liveUrl}
                      onChange={handleChange}
                      placeholder="https://..."
                      className="admin-input"
                    />
                  </Field>
                </div>

                {/* Thumbnail */}
                <Field label="Project thumbnail">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#0B0B14] p-6 text-center transition hover:border-[#A78BFA]/60">
                    <FaUpload className="mb-3 text-2xl text-[#A78BFA]" />
                    <span className="text-sm font-medium">
                      {thumbnail
                        ? thumbnail.name
                        : editingProject?.thumbnail
                          ? "Choose a new thumbnail (optional)"
                          : "Choose thumbnail image"}
                    </span>
                    <span className="mt-2 text-xs text-[#777187]">
                      JPEG, PNG or WEBP · Maximum 5 MB
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        setThumbnail(e.target.files?.[0] || null)
                      }
                    />
                  </label>
                </Field>

                {/* Gallery */}
                <Field label="Additional project images (up to 5)">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/20 bg-[#0B0B14] p-4 transition hover:border-[#A78BFA]/60">
                    <FaImage className="text-xl text-[#A78BFA]" />
                    <span className="text-sm text-[#AAA5BB]">
                      {images.length
                        ? `${images.length} image(s) selected`
                        : "Choose additional images"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="hidden"
                      onChange={(e) =>
                        setImages(Array.from(e.target.files || []).slice(0, 5))
                      }
                    />
                  </label>
                  <p className="mt-2 text-xs text-[#777187]">
                    Selecting new images uploads them as additional gallery
                    images. Existing gallery images are not removed here.
                  </p>
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Display order">
                    <input
                      type="number"
                      name="displayOrder"
                      value={form.displayOrder}
                      onChange={handleChange}
                      min="0"
                      className="admin-input"
                    />
                  </Field>

                  <Field label="Visibility">
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="admin-input"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </Field>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#0B0B14] p-4">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={form.featured}
                    onChange={handleChange}
                    className="h-4 w-4 accent-[#A78BFA]"
                  />
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <FaStar className="text-[#FF784F]" />
                      Featured project
                    </p>
                    <p className="mt-1 text-xs text-[#777187]">
                      Highlight this project in your portfolio.
                    </p>
                  </div>
                </label>

                <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-[#AAA5BB] transition hover:bg-white/5"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#A78BFA] px-7 py-3 text-sm font-bold text-[#0B0B14] transition hover:bg-[#FF784F] disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingProject
                        ? "Save Changes"
                        : "Create Project"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#AAA5BB]">
        {label}
      </label>
      {children}
    </div>
  );
}

export default ProjectManager;
