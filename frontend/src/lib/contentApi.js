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
export async function fetchContent(path) {
  try {
    const response = await fetch(`${getBaseUrl()}${path}`, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      console.warn(`Content request ${path} failed with status ${response.status}.`);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.warn(`Could not reach the content API (${path}): ${error.message}`);
    return null;
  }
}
