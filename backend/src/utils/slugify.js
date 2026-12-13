// Turns a title into a URL-friendly slug: "3D Portfolio Website" -> "3d-portfolio-website".
function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

module.exports = slugify;
