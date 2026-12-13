"use client";

import { useCallback, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { useAdminData } from "@/components/admin/useAdminData";
import { Field, Notice, cardStyles, inputStyles } from "@/components/admin/adminUi";
import { getContentProfile, updateProfile, uploadFile } from "@/services/api";

const DEFAULT_ACCENT = "from-violet-500 to-indigo-500";

const EMPTY_PROFILE = {
  name: "",
  initials: "",
  role: "",
  tagline: "",
  description: "",
  availability: "",
  email: "",
  resumeUrl: "",
  avatar: "",
  avatarPosition: { x: 50, y: 50 },
  socials: [{ label: "", href: "" }],
  aboutParagraphs: "",
  aboutHighlights: [{ title: "", text: "", accent: DEFAULT_ACCENT }],
};

// The API stores arrays; the form edits a couple of them as plain text.
function toForm(profile) {
  if (!profile) return EMPTY_PROFILE;

  return {
    name: profile.name ?? "",
    initials: profile.initials ?? "",
    role: profile.role ?? "",
    tagline: profile.tagline ?? "",
    description: profile.description ?? "",
    availability: profile.availability ?? "",
    email: profile.email ?? "",
    resumeUrl: profile.resumeUrl ?? "",
    avatar: profile.avatar ?? "",
    avatarPosition: {
      x: profile.avatarPosition?.x ?? 50,
      y: profile.avatarPosition?.y ?? 50,
    },
    socials:
      Array.isArray(profile.socials) && profile.socials.length > 0
        ? profile.socials.map((social) => ({
            label: social.label ?? "",
            href: social.href ?? "",
          }))
        : [{ label: "", href: "" }],
    aboutParagraphs: Array.isArray(profile.aboutParagraphs)
      ? profile.aboutParagraphs.join("\n")
      : "",
    aboutHighlights:
      Array.isArray(profile.aboutHighlights) && profile.aboutHighlights.length > 0
        ? profile.aboutHighlights.map((item) => ({
            title: item.title ?? "",
            text: item.text ?? "",
            accent: item.accent ?? DEFAULT_ACCENT,
          }))
        : [{ title: "", text: "", accent: DEFAULT_ACCENT }],
  };
}

function toPayload(form) {
  return {
    name: form.name,
    initials: form.initials,
    role: form.role,
    tagline: form.tagline,
    description: form.description,
    availability: form.availability,
    email: form.email,
    resumeUrl: form.resumeUrl,
    avatar: form.avatar,
    avatarPosition: { x: form.avatarPosition.x, y: form.avatarPosition.y },
    socials: form.socials
      .map((social) => ({ label: social.label.trim(), href: social.href.trim() }))
      .filter((social) => social.label && social.href),
    aboutParagraphs: form.aboutParagraphs
      .split("\n")
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    aboutHighlights: form.aboutHighlights
      .map((item) => ({
        title: item.title.trim(),
        text: item.text.trim(),
        accent: item.accent,
      }))
      .filter((item) => item.title && item.text),
  };
}

// Edits the single profile document used across the whole site.
export default function ProfilePanel() {
  const loadProfile = useCallback(async () => {
    const data = await getContentProfile();
    return data?.profile ?? null;
  }, []);

  const { data: profile, status, error, reload } = useAdminData(loadProfile);

  if (status === "loading") {
    return <Loader label="Loading profile..." className="py-20" />;
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-500 dark:text-rose-300">
        {error}
      </div>
    );
  }

  // The form owns its own draft state, seeded from the loaded profile when it
  // mounts. Using the profile id as the key resets the form after the first
  // save (when the document is created for the first time).
  return <ProfileForm key={profile?._id ?? "new"} profile={profile} onSaved={reload} />;
}

// A text input for a file URL, paired with an "Upload" button that sends the
// chosen file to the backend and drops the returned URL into the same field.
function UploadField({ label, hint, accept, uploadType, value, onChange, className }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow picking the same file again
    if (!file) return;

    setBusy(true);
    setError("");

    try {
      const data = await uploadFile(file, uploadType);
      onChange(data.url);
    } catch (requestError) {
      setError(requestError.message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Field label={label} hint={hint} className={className}>
      <span className="flex flex-wrap items-center gap-3">
        <input
          className={`${inputStyles} flex-1`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Upload a file or paste a URL"
        />
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? "Uploading..." : "Upload"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={handleFile}
        />
      </span>

      <Notice>{error}</Notice>
    </Field>
  );
}

// Keeps a value inside the 0-100 percentage range.
function clampPercent(value) {
  return Math.min(Math.max(value, 0), 100);
}

// A live circular preview of the profile photo that can be dragged to choose
// which part the avatar frame shows. Mirrors the public hero avatar, and the
// chosen x/y percentages are saved with the profile (CSS object-position).
function AvatarEditor({ src, position, onChange, name, initials }) {
  const boxRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const x = position?.x ?? 50;
  const y = position?.y ?? 50;

  function handlePointerDown(event) {
    if (!imgRef.current || !boxRef.current) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: x,
      startY: y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    const image = imgRef.current;
    const box = boxRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !image || !box) return;

    const rect = box.getBoundingClientRect();
    const naturalWidth = image.naturalWidth || rect.width;
    const naturalHeight = image.naturalHeight || rect.height;

    // object-fit: cover scales the photo so both sides fill the frame.
    const scale = Math.max(rect.width / naturalWidth, rect.height / naturalHeight);
    const overflowX = Math.max(naturalWidth * scale - rect.width, 0);
    const overflowY = Math.max(naturalHeight * scale - rect.height, 0);

    const dx = event.clientX - drag.startClientX;
    const dy = event.clientY - drag.startClientY;

    // Dragging the photo right reveals its left side, so object-position
    // moves the opposite way. 1px maps to 100/overflow percent.
    const nextX = overflowX > 0 ? clampPercent(drag.startX - (dx / overflowX) * 100) : 50;
    const nextY = overflowY > 0 ? clampPercent(drag.startY - (dy / overflowY) * 100) : 50;

    onChange({ x: Math.round(nextX), y: Math.round(nextY) });
  }

  function endDrag(event) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-6">
      <div
        ref={boxRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{ touchAction: "none" }}
        className={`relative grid h-40 w-40 shrink-0 select-none place-items-center overflow-hidden rounded-full border-4 border-fg/15 bg-surface shadow-2xl ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <span className="bg-gradient-to-br from-violet-600 to-cyan-500 bg-clip-text text-2xl font-bold text-transparent">
          {initials}
        </span>

        {/* Uploaded URLs can point at any host, so a plain <img> is used here
            instead of next/image (which would need remotePatterns). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={src}
          alt={name || "Profile photo"}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `${x}% ${y}%` }}
        />
      </div>

      <div className="text-sm text-fg/60">
        <p>Drag the photo to choose which part the circle shows.</p>
        <p className="mt-1 text-xs text-fg/40">
          This is exactly how the avatar looks on the site.
        </p>
        <div className="mt-3 flex items-center gap-3">
          <span className="rounded-lg bg-fg/5 px-2 py-1 text-xs text-fg/70">
            {Math.round(x)}% / {Math.round(y)}%
          </span>
          <button
            type="button"
            onClick={() => onChange({ x: 50, y: 50 })}
            className="text-xs text-brand underline-offset-4 transition-colors hover:underline"
          >
            Reset to center
          </button>
        </div>
      </div>
    </div>
  );
}

function ProfileForm({ profile, onSaved }) {
  const [form, setForm] = useState(() => toForm(profile));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  function update(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function updateItem(key, index, field, value) {
    setForm((previous) => ({
      ...previous,
      [key]: previous[key].map((item, position) =>
        position === index ? { ...item, [field]: value } : item,
      ),
    }));
  }

  function addItem(key, value) {
    setForm((previous) => ({ ...previous, [key]: [...previous[key], value] }));
  }

  function removeItem(key, index) {
    setForm((previous) => ({
      ...previous,
      [key]: previous[key].filter((_, position) => position !== index),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    setNotice("");

    try {
      await updateProfile(toPayload(form));
      setNotice("Profile saved. The public pages will refresh shortly.");
      await onSaved();
    } catch (requestError) {
      setFormError(requestError.message || "Could not save the profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cardStyles}>
      <h3 className="text-lg font-semibold text-fg">Profile</h3>
      <p className="mt-1 text-sm text-fg/50">
        Shown in the hero, footer, navbar and about section.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Name">
          <input
            className={inputStyles}
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Nazmul Sheikh Nahid"
            required
          />
        </Field>

        <Field label="Initials" hint="Used by the logo. Auto-generated when blank.">
          <input
            className={inputStyles}
            value={form.initials}
            onChange={(event) => update("initials", event.target.value)}
            placeholder="NSN"
            maxLength={4}
          />
        </Field>

        <Field label="Role">
          <input
            className={inputStyles}
            value={form.role}
            onChange={(event) => update("role", event.target.value)}
            placeholder="Frontend Developer"
          />
        </Field>

        <Field label="Availability">
          <input
            className={inputStyles}
            value={form.availability}
            onChange={(event) => update("availability", event.target.value)}
            placeholder="Open to freelance & remote work"
          />
        </Field>

        <Field label="Email">
          <input
            className={inputStyles}
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@example.com"
          />
        </Field>

        <UploadField
          label="Resume"
          hint="PDF, up to 10 MB. Upload a file or paste a URL."
          accept="application/pdf"
          uploadType="resume"
          value={form.resumeUrl}
          onChange={(next) => update("resumeUrl", next)}
        />

        <UploadField
          label="Profile photo"
          hint="PNG, JPG, WebP, GIF or SVG, up to 5 MB. Upload a file or paste a URL."
          accept="image/*"
          uploadType="image"
          value={form.avatar}
          onChange={(next) => update("avatar", next)}
          className="sm:col-span-2"
        />

        {form.avatar ? (
          <div className="sm:col-span-2">
            <span className="block text-sm text-fg/70">Photo framing</span>
            <AvatarEditor
              src={form.avatar}
              position={form.avatarPosition}
              onChange={(next) => update("avatarPosition", next)}
              name={form.name}
              initials={form.initials}
            />
          </div>
        ) : null}

        <Field label="Tagline" className="sm:col-span-2">
          <input
            className={inputStyles}
            value={form.tagline}
            onChange={(event) => update("tagline", event.target.value)}
          />
        </Field>

        <Field label="Short description" className="sm:col-span-2">
          <textarea
            className={`${inputStyles} resize-none`}
            rows={3}
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
          />
        </Field>
      </div>

      {/* Social links */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-fg/70">Social links</span>
          <Button
            type="button"
            variant="outline"
            onClick={() => addItem("socials", { label: "", href: "" })}
          >
            Add link
          </Button>
        </div>

        <div className="space-y-3">
          {form.socials.map((social, index) => (
            <div key={index} className="flex flex-wrap items-center gap-3">
              <input
                className={`${inputStyles} sm:w-40`}
                value={social.label}
                onChange={(event) => updateItem("socials", index, "label", event.target.value)}
                placeholder="GitHub"
              />
              <input
                className={`${inputStyles} flex-1`}
                value={social.href}
                onChange={(event) => updateItem("socials", index, "href", event.target.value)}
                placeholder="https://github.com/..."
              />
              <button
                type="button"
                onClick={() => removeItem("socials", index)}
                className="text-xs text-rose-500 underline-offset-4 transition-colors hover:underline dark:text-rose-400"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* About paragraphs */}
      <div className="mt-8">
        <Field label="About paragraphs" hint="One paragraph per line.">
          <textarea
            className={`${inputStyles} resize-none`}
            rows={5}
            value={form.aboutParagraphs}
            onChange={(event) => update("aboutParagraphs", event.target.value)}
          />
        </Field>
      </div>

      {/* About highlights */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-fg/70">About highlights</span>
          <Button
            type="button"
            variant="outline"
            onClick={() => addItem("aboutHighlights", { title: "", text: "", accent: DEFAULT_ACCENT })}
          >
            Add highlight
          </Button>
        </div>

        <div className="space-y-4">
          {form.aboutHighlights.map((highlight, index) => (
            <div key={index} className="rounded-2xl border border-fg/10 bg-fg/2 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className={inputStyles}
                  value={highlight.title}
                  onChange={(event) => updateItem("aboutHighlights", index, "title", event.target.value)}
                  placeholder="Frontend"
                />
                <input
                  className={inputStyles}
                  value={highlight.accent}
                  onChange={(event) => updateItem("aboutHighlights", index, "accent", event.target.value)}
                  placeholder="from-violet-500 to-indigo-500"
                />
                <textarea
                  className={`${inputStyles} resize-none sm:col-span-2`}
                  rows={2}
                  value={highlight.text}
                  onChange={(event) => updateItem("aboutHighlights", index, "text", event.target.value)}
                  placeholder="Short description"
                />
              </div>
              <div className="mt-3 text-right">
                <button
                  type="button"
                  onClick={() => removeItem("aboutHighlights", index)}
                  className="text-xs text-rose-500 underline-offset-4 transition-colors hover:underline dark:text-rose-400"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save profile"}
        </Button>
        <Notice type="success">{notice}</Notice>
        <Notice>{formError}</Notice>
      </div>
    </form>
  );
}
