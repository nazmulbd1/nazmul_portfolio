// Every backend request goes through this file, so components never call fetch()
// directly. Change the API address in .env.local (NEXT_PUBLIC_API_URL).

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// The JWT is kept in localStorage so it survives page reloads. It is only read
// inside the browser, which is why every access is guarded with a window check.
const TOKEN_KEY = "portfolio_admin_token";

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

// Small wrapper around fetch that handles JSON, auth headers and error messages
// in one place. Pass `auth: true` for endpoints that require the admin token.
async function request(path, { method = "GET", body, auth = false, cache = "no-store" } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    cache,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Some responses (for example a 204) have no JSON body.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // An expired or invalid token should not be kept around.
    if (response.status === 401) clearToken();
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data;
}

// --- Public ---

// Sends a new contact message to the backend.
export function sendMessage(payload) {
  return request("/messages", { method: "POST", body: payload });
}

// --- Admin (token required) ---

// Exchanges the admin email + password for a JWT.
export function login(email, password) {
  return request("/auth/login", { method: "POST", body: { email, password } });
}

// Confirms a stored token is still valid and returns the admin profile.
export function getMe() {
  return request("/auth/me", { auth: true });
}

// Loads all stored contact messages (used by the admin page).
export function getMessages() {
  return request("/messages", { auth: true });
}

// Toggles a message between read and unread.
export function toggleMessageRead(id) {
  return request(`/messages/${id}/read`, { method: "PATCH", auth: true });
}

// Deletes a message permanently.
export function deleteMessage(id) {
  return request(`/messages/${id}`, { method: "DELETE", auth: true });
}

// --- Content: public reads ---

export function getContentProjects() {
  return request("/content/projects");
}

export function getContentSkills() {
  return request("/content/skills");
}

export function getContentProfile() {
  return request("/content/profile");
}

// --- Content: admin writes (token required) ---

export function createProject(payload) {
  return request("/content/projects", { method: "POST", body: payload, auth: true });
}

export function updateProject(id, payload) {
  return request(`/content/projects/${id}`, { method: "PUT", body: payload, auth: true });
}

export function deleteProject(id) {
  return request(`/content/projects/${id}`, { method: "DELETE", auth: true });
}

export function createSkillGroup(payload) {
  return request("/content/skills", { method: "POST", body: payload, auth: true });
}

export function updateSkillGroup(id, payload) {
  return request(`/content/skills/${id}`, { method: "PUT", body: payload, auth: true });
}

export function deleteSkillGroup(id) {
  return request(`/content/skills/${id}`, { method: "DELETE", auth: true });
}

export function updateProfile(payload) {
  return request("/content/profile", { method: "PUT", body: payload, auth: true });
}

// --- Uploads (token required) ---

// Uploads a file (profile photo or resume) and returns { url, name, type, size }.
// Kept separate from request() on purpose: a multipart body must NOT carry the
// JSON Content-Type header, because the browser has to set the multipart
// boundary itself. `type` is "image" or "resume" and selects the server rules.
export async function uploadFile(file, type = "image") {
  const formData = new FormData();
  formData.append("file", file);

  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/upload?type=${encodeURIComponent(type)}`, {
    method: "POST",
    headers,
    body: formData,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) clearToken();
    throw new Error(data?.message || `Upload failed with status ${response.status}`);
  }

  return data;
}

export { API_BASE_URL };
