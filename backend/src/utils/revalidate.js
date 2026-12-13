// Asks the Next.js frontend to refresh cached content after the admin changes
// something. The frontend exposes POST /api/revalidate, which calls
// revalidateTag() for each tag we send (see frontend/src/app/api/revalidate).
//
// This never throws on purpose: a revalidation problem must not fail the
// admin request that triggered it.

const env = require("../config/env");

async function revalidateFrontend(tags) {
  if (!env.revalidateSecret) return;

  try {
    const response = await fetch(`${env.clientUrl}/api/revalidate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tags, secret: env.revalidateSecret }),
    });

    if (!response.ok) {
      console.warn(`Revalidation request failed with status ${response.status}.`);
    }
  } catch (error) {
    console.warn(`Could not reach the frontend revalidation endpoint: ${error.message}`);
  }
}

module.exports = revalidateFrontend;
