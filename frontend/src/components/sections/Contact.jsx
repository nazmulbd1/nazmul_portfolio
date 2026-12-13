"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { sendMessage } from "@/services/api";
import { cn } from "@/lib/utils";

const EMPTY_FORM = { name: "", email: "", message: "" };

// Tailwind classes shared by the form inputs.
const inputStyles =
  "w-full rounded-xl border border-fg/10 bg-fg/3 px-4 py-3 text-sm text-fg placeholder:text-fg/30 outline-none transition-colors focus:border-brand/60";

export default function Contact({ profile }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [feedback, setFeedback] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      // This calls the Express + MongoDB backend (see src/services/api.js).
      await sendMessage(form);
      setStatus("success");
      setFeedback("Thanks! Your message has been sent successfully.");
      setForm(EMPTY_FORM);
    } catch (error) {
      setStatus("error");
      setFeedback(error.message || "Could not send the message. Please try again.");
    }
  }

  const isLoading = status === "loading";

  return (
    <section id="contact" className="relative scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Contact"
            title="Let us work together"
            description="Have a project in mind or just want to say hello? Send me a message."
          />
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          {/* Contact details */}
          <Reveal className="space-y-4">
            <div className="rounded-2xl border border-fg/10 bg-fg/2 p-6">
              <h3 className="text-xs font-semibold tracking-[0.2em] text-fg/60 uppercase">
                Email
              </h3>
              <a
                href={`mailto:${profile.email}`}
                className="text-brand-soft mt-2 block text-sm transition-colors hover:text-fg"
              >
                {profile.email}
              </a>
            </div>

            <div className="rounded-2xl border border-fg/10 bg-fg/2 p-6">
              <h3 className="text-xs font-semibold tracking-[0.2em] text-fg/60 uppercase">
                Availability
              </h3>
              <p className="mt-2 text-sm text-fg/70">{profile.availability}</p>
            </div>

            <div className="rounded-2xl border border-fg/10 bg-fg/2 p-6">
              <h3 className="text-xs font-semibold tracking-[0.2em] text-fg/60 uppercase">
                Find me online
              </h3>
              <div className="mt-3 flex flex-wrap gap-4">
                {profile.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-fg/60 underline-offset-4 transition-colors hover:text-fg hover:underline"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Form */}
          <Reveal delay={120}>
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-fg/10 bg-fg/2 p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm text-fg/70">
                    Your name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={inputStyles}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="mb-2 block text-sm text-fg/70">
                    Your email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    className={inputStyles}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="mb-2 block text-sm text-fg/70">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project..."
                  className={cn(inputStyles, "resize-none")}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Button type="submit" size="lg" disabled={isLoading}>
                  {isLoading ? "Sending..." : "Send message"}
                </Button>

                {isLoading ? <Loader label="" /> : null}
              </div>

              {feedback ? (
                <p
                  className={cn(
                    "text-sm",
                    status === "success"
                      ? "text-emerald-500 dark:text-emerald-400"
                      : "text-rose-500 dark:text-rose-400",
                  )}
                >
                  {feedback}
                </p>
              ) : null}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
