"use client";

import { useCallback, useState } from "react";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { useAdminData } from "@/components/admin/useAdminData";
import { Field, Notice, cardStyles, inputStyles } from "@/components/admin/adminUi";
import {
  createProject,
  deleteProject,
  getContentProjects,
  updateProject,
} from "@/services/api";

const EMPTY_PROJECT = {
  slug: "",
  title: "",
  category: "Frontend",
  year: "",
  status: "In progress",
  summary: "",
  description: "",
  tech: "",
  features: "",
  gradient: "from-violet-600 via-indigo-600 to-cyan-500",
  image: "",
  live: "",
  github: "",
  order: 0,
};

// The API returns arrays for tech/features/links; the form edits them as text.
function toForm(project) {
  return {
    slug: project.slug ?? "",
    title: project.title ?? "",
    category: project.category ?? "Frontend",
    year: project.year ?? "",
    status: project.status ?? "In progress",
    summary: project.summary ?? "",
    description: project.description ?? "",
    tech: Array.isArray(project.tech) ? project.tech.join(", ") : "",
    features: Array.isArray(project.features) ? project.features.join("\n") : "",
    gradient: project.gradient ?? "",
    image: project.image ?? "",
    live: project.links?.live ?? "",
    github: project.links?.github ?? "",
    order: project.order ?? 0,
  };
}

function toPayload(form) {
  return {
    slug: form.slug.trim() || undefined,
    title: form.title,
    category: form.category,
    year: form.year,
    status: form.status,
    summary: form.summary,
    description: form.description,
    tech: form.tech.split(",").map((item) => item.trim()).filter(Boolean),
    features: form.features.split("\n").map((item) => item.trim()).filter(Boolean),
    gradient: form.gradient,
    image: form.image,
    links: { live: form.live, github: form.github },
    order: Number(form.order) || 0,
  };
}

// Create, edit and delete portfolio projects.
export default function ProjectsPanel() {
  const loadProjects = useCallback(async () => {
    const data = await getContentProjects();
    return Array.isArray(data?.projects) ? data.projects : [];
  }, []);

  const { data: projects, status, error, reload } = useAdminData(loadProjects);

  // null = list view, otherwise { id } (id is null when creating).
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  function update(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function startCreate() {
    setForm(EMPTY_PROJECT);
    setFormError("");
    setNotice("");
    setEditing({ id: null });
  }

  function startEdit(project) {
    setForm(toForm(project));
    setFormError("");
    setNotice("");
    setEditing({ id: project._id });
  }

  function cancelEdit() {
    setEditing(null);
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      const payload = toPayload(form);
      if (editing.id) {
        await updateProject(editing.id, payload);
        setNotice("Project updated.");
      } else {
        await createProject(payload);
        setNotice("Project created.");
      }
      setEditing(null);
      await reload();
    } catch (requestError) {
      setFormError(requestError.message || "Could not save the project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project) {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;

    setActionError("");
    setNotice("");
    try {
      await deleteProject(project._id);
      setNotice("Project deleted.");
      await reload();
    } catch (requestError) {
      setActionError(requestError.message || "Could not delete the project.");
    }
  }

  if (status === "loading") {
    return <Loader label="Loading projects..." className="py-20" />;
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-500 dark:text-rose-300">
        {error}
      </div>
    );
  }

  if (editing) {
    return (
      <form onSubmit={handleSubmit} className={cardStyles}>
        <h3 className="text-lg font-semibold text-fg">
          {editing.id ? `Edit: ${form.title || "project"}` : "New project"}
        </h3>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <input
              className={inputStyles}
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="3D Portfolio Website"
              required
            />
          </Field>

          <Field label="Slug" hint="Leave blank to generate it from the title.">
            <input
              className={inputStyles}
              value={form.slug}
              onChange={(event) => update("slug", event.target.value)}
              placeholder="portfolio-website"
            />
          </Field>

          <Field label="Category">
            <input
              className={inputStyles}
              value={form.category}
              onChange={(event) => update("category", event.target.value)}
              placeholder="Frontend"
            />
          </Field>

          <Field label="Year">
            <input
              className={inputStyles}
              value={form.year}
              onChange={(event) => update("year", event.target.value)}
              placeholder="2026"
            />
          </Field>

          <Field label="Status">
            <input
              className={inputStyles}
              value={form.status}
              onChange={(event) => update("status", event.target.value)}
              placeholder="In progress"
            />
          </Field>

          <Field label="Display order" hint="Lower numbers show first.">
            <input
              className={inputStyles}
              type="number"
              value={form.order}
              onChange={(event) => update("order", event.target.value)}
            />
          </Field>

          <Field label="Summary" className="sm:col-span-2">
            <textarea
              className={`${inputStyles} resize-none`}
              rows={2}
              value={form.summary}
              onChange={(event) => update("summary", event.target.value)}
            />
          </Field>

          <Field label="Description" className="sm:col-span-2">
            <textarea
              className={`${inputStyles} resize-none`}
              rows={4}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
          </Field>

          <Field label="Tech" hint="Comma separated, e.g. Next.js, React.js" className="sm:col-span-2">
            <input
              className={inputStyles}
              value={form.tech}
              onChange={(event) => update("tech", event.target.value)}
            />
          </Field>

          <Field label="Features" hint="One feature per line." className="sm:col-span-2">
            <textarea
              className={`${inputStyles} resize-none`}
              rows={4}
              value={form.features}
              onChange={(event) => update("features", event.target.value)}
            />
          </Field>

          <Field label="Gradient classes" hint="Tailwind classes used when there is no image.">
            <input
              className={inputStyles}
              value={form.gradient}
              onChange={(event) => update("gradient", event.target.value)}
            />
          </Field>

          <Field label="Image" hint="e.g. /images/todo.png or a full URL.">
            <input
              className={inputStyles}
              value={form.image}
              onChange={(event) => update("image", event.target.value)}
            />
          </Field>

          <Field label="Live URL">
            <input
              className={inputStyles}
              value={form.live}
              onChange={(event) => update("live", event.target.value)}
              placeholder="https://..."
            />
          </Field>

          <Field label="Source URL">
            <input
              className={inputStyles}
              value={form.github}
              onChange={(event) => update("github", event.target.value)}
              placeholder="https://github.com/..."
            />
          </Field>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? "Saving..." : "Save project"}
          </Button>
          <Button type="button" variant="ghost" onClick={cancelEdit}>
            Cancel
          </Button>
          <Notice>{formError}</Notice>
        </div>
      </form>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-fg/55">{projects.length} project(s)</p>
        <Button onClick={startCreate}>New project</Button>
      </div>

      <div className="mb-4 space-y-1">
        <Notice>{actionError}</Notice>
        <Notice type="success">{notice}</Notice>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-fg/10 bg-fg/2 p-10 text-center text-sm text-fg/50">
          No projects yet. Create your first one.
        </div>
      ) : (
        <ul className="space-y-4">
          {projects.map((project) => (
            <li
              key={project._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-fg/10 bg-fg/2 p-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-fg">{project.title}</h3>
                  <span className="text-xs text-fg/40">/{project.slug}</span>
                </div>
                <p className="mt-1 text-xs text-fg/45">
                  {project.category} · {project.year || "—"} · {project.status}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => startEdit(project)}
                  className="text-xs text-fg/70 underline-offset-4 transition-colors hover:text-fg hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project)}
                  className="text-xs text-rose-500 underline-offset-4 transition-colors hover:underline dark:text-rose-400"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
