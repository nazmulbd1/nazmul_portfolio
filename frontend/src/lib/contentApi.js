// Server-side helper for reading portfolio content (projects, skills, profile)
// from the Express API. It is only used inside the cached functions in
// src/data/*, never in the browser.

function getBaseUrl() {
  return (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api"
  );
}

// Returns the parsed JSON body, or null when the API is unreachable so the
// caller can fall back to its bundled defaults. That fallback is what keeps
// `next build` working even when the backend is not running.
//
// Retries transient 5xx / network errors (e.g. while a Render free instance is
// waking up) before giving up so we don't needlessly serve stale fallbacks.
export async function fetchContent(path) {
  const url = `${getBaseUrl()}${path}`;
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(12000),
      });

      if (response.ok) {
        return await response.json();
      }

      const isTransient = response.status >= 500 && response.status < 600;
      console.warn(
        `Content request ${path} failed with status ${response.status} (attempt ${attempt}/${maxAttempts}).`,
      );
      if (!isTransient || attempt === maxAttempts) {
        return null;
      }
    } catch (error) {
      console.warn(
        `Could not reach the content API (${path}, attempt ${attempt}/${maxAttempts}): ${error.message}`,
      );
      if (attempt === maxAttempts) {
        return null;
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  return null;
}
