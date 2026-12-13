"use client";

import { useEffect, useState } from "react";
import Loader from "@/components/ui/Loader";
import { deleteMessage, getMessages, toggleMessageRead } from "@/services/api";
import { cn, formatDate } from "@/lib/utils";
import { Notice } from "@/components/admin/adminUi";

// Lists the contact-form messages with read/unread toggling and delete.
export default function MessagesPanel() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const data = await getMessages();
        if (!active) return;
        // The API returns { messages: [...] } but we also accept a bare array.
        setMessages(Array.isArray(data) ? data : (data?.messages ?? []));
        setStatus("success");
      } catch (requestError) {
        if (!active) return;
        setError(requestError.message || "Could not load messages.");
        setStatus("error");
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  async function handleToggleRead(id) {
    setActionError("");
    try {
      const data = await toggleMessageRead(id);
      const updated = data?.data;
      if (updated) {
        setMessages((previous) =>
          previous.map((item) => (item._id === id ? updated : item)),
        );
      }
    } catch (requestError) {
      setActionError(requestError.message || "Could not update the message.");
    }
  }

  async function handleDelete(id) {
    setActionError("");
    try {
      await deleteMessage(id);
      setMessages((previous) => previous.filter((item) => item._id !== id));
    } catch (requestError) {
      setActionError(requestError.message || "Could not delete the message.");
    }
  }

  if (status === "loading") {
    return <Loader label="Loading messages..." className="py-20" />;
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-500 dark:text-rose-300">
        {error}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm text-fg/55">{messages.length} message(s)</p>
        <Notice>{actionError}</Notice>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-fg/10 bg-fg/2 p-10 text-center text-sm text-fg/50">
          No messages yet.
        </div>
      ) : (
        <ul className="space-y-4">
          {messages.map((message) => (
            <li
              key={message._id ?? message.id ?? message.email}
              className={cn(
                "rounded-2xl border bg-fg/2 p-6",
                message.isRead ? "border-fg/10" : "border-brand/40 bg-brand/5",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold text-fg">
                    {message.name || "Unknown sender"}
                  </h3>
                  {!message.isRead ? (
                    <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-brand uppercase">
                      New
                    </span>
                  ) : null}
                </div>
                <a
                  href={`mailto:${message.email}`}
                  className="text-brand-soft text-sm hover:text-fg"
                >
                  {message.email}
                </a>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-fg/60">{message.message}</p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-fg/40">{formatDate(message.createdAt)}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(message._id)}
                    className="text-xs text-fg/60 underline-offset-4 transition-colors hover:text-fg hover:underline"
                  >
                    {message.isRead ? "Mark as unread" : "Mark as read"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(message._id)}
                    className="text-xs text-rose-500 underline-offset-4 transition-colors hover:underline dark:text-rose-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
