import { revalidateTag } from "next/cache";

// Cache-revalidation webhook.
//
// The backend calls this after the admin changes content (see
// backend/src/utils/revalidate.js). It invalidates the given cache tags so the
// public pages re-render with fresh MongoDB data. Protected by a shared secret
// that must match REVALIDATE_SECRET in both .env files.
export async function POST(request) {
  const body = await request.json().catch(() => null);

  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (!expectedSecret || body?.secret !== expectedSecret) {
    return Response.json({ revalidated: false, message: "Invalid secret." }, { status: 401 });
  }

  const tags = Array.isArray(body?.tags)
    ? body.tags.filter((tag) => typeof tag === "string" && tag.length > 0)
    : [];

  if (tags.length === 0) {
    return Response.json({ revalidated: false, message: "No tags provided." }, { status: 400 });
  }

  for (const tag of tags) {
    // expire: 0 drops the cached data immediately, which is what an external
    // webhook caller needs (there is no user request to refresh).
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json({ revalidated: true, tags, now: Date.now() });
}
