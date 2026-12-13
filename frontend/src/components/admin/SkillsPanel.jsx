"use client";

import { useCallback, useState } from "react";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { useAdminData } from "@/components/admin/useAdminData";
import { Field, Notice, cardStyles, inputStyles } from "@/components/admin/adminUi";
import {
  createSkillGroup,
  deleteSkillGroup,
  getContentSkills,
  updateSkillGroup,
} from "@/services/api";

const EMPTY_GROUP = {
  title: "",
  description: "",
  accent: "from-violet-500 to-indigo-500",
  status: "",
  order: 0,
  skills: [{ name: "", short: "" }],
};

function toForm(group) {
  return {
    title: group.title ?? "",
    description: group.description ?? "",
    accent: group.accent ?? "from-violet-500 to-indigo-500",
    status: group.status ?? "",
    order: group.order ?? 0,
    skills:
      Array.isArray(group.skills) && group.skills.length > 0
        ? group.skills.map((skill) => ({ name: skill.name ?? "", short: skill.short ?? "" }))
        : [{ name: "", short: "" }],
  };
}

function toPayload(form) {
  return {
    title: form.title,
    description: form.description,
    accent: form.accent,
    status: form.status,
    order: Number(form.order) || 0,
    skills: form.skills
      .map((skill) => ({ name: skill.name.trim(), short: skill.short.trim() }))
      .filter((skill) => skill.name),
  };
}

// Create, edit and delete skill groups (for example "Frontend" / "Backend").
export default function SkillsPanel() {
  const loadGroups = useCallback(async () => {
    const data = await getContentSkills();
    return Array.isArray(data?.skillGroups) ? data.skillGroups : [];
  }, []);

  const { data: groups, status, error, reload } = useAdminData(loadGroups);

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_GROUP);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  function update(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function updateSkill(index, key, value) {
    setForm((previous) => ({
      ...previous,
      skills: previous.skills.map((skill, position) =>
        position === index ? { ...skill, [key]: value } : skill,
      ),
    }));
  }

  function addSkill() {
    setForm((previous) => ({ ...previous, skills: [...previous.skills, { name: "", short: "" }] }));
  }

  function removeSkill(index) {
    setForm((previous) => ({
      ...previous,
      skills: previous.skills.filter((_, position) => position !== index),
    }));
  }

  function startCreate() {
    setForm(EMPTY_GROUP);
    setFormError("");
    setNotice("");
    setEditing({ id: null });
  }

  function startEdit(group) {
    setForm(toForm(group));
    setFormError("");
    setNotice("");
    setEditing({ id: group._id });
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
        await updateSkillGroup(editing.id, payload);
        setNotice("Skill group updated.");
      } else {
        await createSkillGroup(payload);
        setNotice("Skill group created.");
      }
      setEditing(null);
      await reload();
    } catch (requestError) {
      setFormError(requestError.message || "Could not save the skill group.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(group) {
    if (!window.confirm(`Delete the "${group.title}" skill group?`)) return;

    setActionError("");
    setNotice("");
    try {
      await deleteSkillGroup(group._id);
      setNotice("Skill group deleted.");
      await reload();
    } catch (requestError) {
      setActionError(requestError.message || "Could not delete the skill group.");
    }
  }

  if (status === "loading") {
    return <Loader label="Loading skills..." className="py-20" />;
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
          {editing.id ? `Edit: ${form.title || "skill group"}` : "New skill group"}
        </h3>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Title">
            <input
              className={inputStyles}
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Frontend"
              required
            />
          </Field>

          <Field label="Status badge" hint="Optional, e.g. Learning.">
            <input
              className={inputStyles}
              value={form.status}
              onChange={(event) => update("status", event.target.value)}
            />
          </Field>

          <Field label="Description" className="sm:col-span-2">
            <textarea
              className={`${inputStyles} resize-none`}
              rows={2}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
          </Field>

          <Field label="Accent classes" hint="Tailwind gradient classes for the badges.">
            <input
              className={inputStyles}
              value={form.accent}
              onChange={(event) => update("accent", event.target.value)}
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
        </div>

        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-fg/70">Skills</span>
            <Button type="button" variant="outline" onClick={addSkill}>
              Add skill
            </Button>
          </div>

          <div className="space-y-3">
            {form.skills.map((skill, index) => (
              <div key={index} className="flex flex-wrap items-center gap-3">
                <input
                  className={`${inputStyles} flex-1`}
                  value={skill.name}
                  onChange={(event) => updateSkill(index, "name", event.target.value)}
                  placeholder="Skill name (e.g. React.js)"
                />
                <input
                  className={`${inputStyles} w-24`}
                  value={skill.short}
                  onChange={(event) => updateSkill(index, "short", event.target.value)}
                  placeholder="Re"
                  maxLength={4}
                />
                <button
                  type="button"
                  onClick={() => removeSkill(index)}
                  className="text-xs text-rose-500 underline-offset-4 transition-colors hover:underline dark:text-rose-400"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? "Saving..." : "Save group"}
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
        <p className="text-sm text-fg/55">{groups.length} skill group(s)</p>
        <Button onClick={startCreate}>New group</Button>
      </div>

      <div className="mb-4 space-y-1">
        <Notice>{actionError}</Notice>
        <Notice type="success">{notice}</Notice>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-2xl border border-fg/10 bg-fg/2 p-10 text-center text-sm text-fg/50">
          No skill groups yet.
        </div>
      ) : (
        <ul className="space-y-4">
          {groups.map((group) => (
            <li
              key={group._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-fg/10 bg-fg/2 p-5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-fg">{group.title}</h3>
                  {group.status ? (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[11px] text-emerald-500 dark:text-emerald-300">
                      {group.status}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-fg/45">
                  {group.skills?.length ?? 0} skill(s)
                </p>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => startEdit(group)}
                  className="text-xs text-fg/70 underline-offset-4 transition-colors hover:text-fg hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(group)}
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
