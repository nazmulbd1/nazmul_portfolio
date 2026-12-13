"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import SectionHeading from "@/components/ui/SectionHeading";
import { clearToken, getMe, getToken, login, setToken } from "@/services/api";
import { inputStyles, Notice, cardStyles } from "@/components/admin/adminUi";
import MessagesPanel from "@/components/admin/MessagesPanel";
import ProjectsPanel from "@/components/admin/ProjectsPanel";
import SkillsPanel from "@/components/admin/SkillsPanel";
import ProfilePanel from "@/components/admin/ProfilePanel";
import { cn } from "@/lib/utils";

// The sections of the dashboard. Each one is its own component so its data is
// only fetched when its tab is opened.
const TABS = [
  { id: "messages", label: "Messages", Panel: MessagesPanel },
  { id: "projects", label: "Projects", Panel: ProjectsPanel },
  { id: "skills", label: "Skills", Panel: SkillsPanel },
  { id: "profile", label: "Profile", Panel: ProfilePanel },
];

// Admin dashboard.
// - Shows a login form until the admin signs in (the backend protects the API).
// - Once signed in, it opens the content panels (messages, projects, skills,
//   profile) as tabs.
export default function AdminPage() {
  // "checking" -> "loggedIn" | "loggedOut"
  const [authState, setAuthState] = useState("checking");
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("messages");

  // On first load, check whether a stored token is still valid.
  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      if (!getToken()) {
        if (isMounted) setAuthState("loggedOut");
        return;
      }

      try {
        await getMe();
        if (isMounted) setAuthState("loggedIn");
      } catch {
        clearToken();
        if (isMounted) setAuthState("loggedOut");
      }
    }

    checkSession();
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setIsLoggingIn(true);
    setLoginError("");

    try {
      const data = await login(credentials.email, credentials.password);
      setToken(data.token);
      setActiveTab("messages");
      setAuthState("loggedIn");
    } catch (requestError) {
      setLoginError(requestError.message || "Login failed.");
    } finally {
      setIsLoggingIn(false);
    }
  }

  function handleLogout() {
    clearToken();
    setCredentials({ email: "", password: "" });
    setAuthState("loggedOut");
  }

  const activePanel = TABS.find((tab) => tab.id === activeTab) ?? TABS[0];
  const ActivePanel = activePanel.Panel;

  return (
    <section className="px-5 pt-32 pb-20 sm:px-8 sm:pt-36 sm:pb-28">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          align="left"
          eyebrow="Admin"
          title="Dashboard"
          description="Manage the messages and the content shown on the public site."
        />

        {authState === "checking" ? (
          <Loader label="Checking session..." className="py-20" />
        ) : null}

        {/* Login form */}
        {authState === "loggedOut" ? (
          <form onSubmit={handleLogin} className={cn(cardStyles, "mt-10 max-w-md space-y-5")}>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm text-fg/70">
                Admin email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={credentials.email}
                onChange={(event) =>
                  setCredentials((previous) => ({ ...previous, email: event.target.value }))
                }
                placeholder="you@example.com"
                className={inputStyles}
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm text-fg/70">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={credentials.password}
                  onChange={(event) =>
                    setCredentials((previous) => ({ ...previous, password: event.target.value }))
                  }
                  placeholder="••••••••"
                  className={inputStyles}
                  style={{ paddingRight: "3rem" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-fg/45 transition-colors hover:text-fg"
                >
                  {showPassword ? (
                    // Eye-off: click to hide the password
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.53 13.53 0 0 0 2 11s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" y1="2" x2="22" y2="22" />
                    </svg>
                  ) : (
                    // Eye: click to show the password
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" size="lg" disabled={isLoggingIn}>
                {isLoggingIn ? "Signing in..." : "Sign in"}
              </Button>
              {isLoggingIn ? <Loader label="" /> : null}
            </div>

            <Notice>{loginError}</Notice>
          </form>
        ) : null}

        {/* Dashboard */}
        {authState === "loggedIn" ? (
          <div className="mt-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      tab.id === activeTab
                        ? "bg-brand/15 text-brand"
                        : "text-fg/60 hover:bg-fg/5 hover:text-fg",
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Sign out
              </Button>
            </div>

            <ActivePanel />
          </div>
        ) : null}
      </div>
    </section>
  );
}
