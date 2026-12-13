import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Social icon row.
// Renders the profile's email + social profiles as a row of round icon
// buttons. Each label is matched to its platform so the right logo shows, and
// hovering tints the button with that platform's brand colour (see the
// `.social-link` rule in globals.css) and reveals a small tooltip.
// The API only stores { label, href }, so any label we do not recognise falls
// back to a generic link icon instead of disappearing.
// ---------------------------------------------------------------------------

// Brand icons. Every one paints itself with currentColor and sits in a 24x24
// box, so they stay the same size as the row scales.
function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M23.953 4.57a10 10 0 0 1-2.825.775 4.958 4.958 0 0 0 2.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 0 0-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 0 0-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 0 1-2.228-.616v.06a4.923 4.923 0 0 0 3.946 4.827 4.996 4.996 0 0 1-2.212.085 4.936 4.936 0 0 0 4.604 3.417 9.867 9.867 0 0 1-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 0 0 7.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0 0 24 4.59z" />
    </svg>
  );
}

function WhatsappIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2m0 4-8 5-8-5V6l8 5 8-5z" />
    </svg>
  );
}

// Fallback for a social the app does not recognise by name.
function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d="M10.59 13.41c.41.39.41 1.03 0 1.42-.39.39-1.03.39-1.42 0a5.003 5.003 0 0 1 0-7.07l3.54-3.54a5.003 5.003 0 0 1 7.07 0 5.003 5.003 0 0 1 0 7.07l-1.49 1.49c.01-.82-.12-1.64-.4-2.42l.47-.48a2.982 2.982 0 0 0 0-4.24 2.982 2.982 0 0 0-4.24 0l-3.53 3.53a2.982 2.982 0 0 0 0 4.24m2.82-4.24c.39-.39 1.03-.39 1.42 0a5.003 5.003 0 0 1 0 7.07l-3.54 3.54a5.003 5.003 0 0 1-7.07 0 5.003 5.003 0 0 1 0-7.07l1.49-1.49c-.01.82.12 1.64.4 2.42l-.47.48a2.982 2.982 0 0 0 0 4.24 2.982 2.982 0 0 0 4.24 0l3.53-3.53a2.982 2.982 0 0 0 0-4.24c-.39-.39-.39-1.03 0-1.42Z" />
    </svg>
  );
}

// Order is deliberate: email first, then the profiles the hero shows.
const MAIL = { label: "Email", color: "#ea4335", aliases: ["mail", "email", "gmail"], Icon: MailIcon };

const PLATFORMS = [
  { label: "GitHub", color: "#8b949e", aliases: ["github"], Icon: GithubIcon },
  { label: "LinkedIn", color: "#0a66c2", aliases: ["linkedin"], Icon: LinkedinIcon },
  { label: "Facebook", color: "#1877f2", aliases: ["facebook", "fb"], Icon: FacebookIcon },
  { label: "Twitter", color: "#1da1f2", aliases: ["twitter", "x"], Icon: TwitterIcon },
  { label: "WhatsApp", color: "#25d366", aliases: ["whatsapp", "wa"], Icon: WhatsappIcon },
];

const GENERIC_COLOR = "#7c5cff";

// Does a label ("my-linkedin") match one of a platform's names ("linkedin")?
function matches(label, aliases) {
  const value = String(label || "")
    .trim()
    .toLowerCase();
  if (!value) return false;
  if (aliases.includes(value)) return true;
  return aliases.some((alias) => alias.length > 2 && value.includes(alias));
}

// Flattens the profile's email + socials into the row we render.
function buildItems(socials, email) {
  const items = [];
  const used = new Set();

  // Always lead with the email, taken from the dedicated `email` field.
  const mail = String(email || "").trim();
  if (mail) {
    items.push({
      key: "mail",
      label: MAIL.label,
      href: `mailto:${mail}`,
      color: MAIL.color,
      Icon: MAIL.Icon,
      external: false,
    });
  }

  // Then the known platforms, in the order declared above.
  for (const platform of PLATFORMS) {
    const match = socials.find((social) => !used.has(social) && matches(social.label, platform.aliases));
    if (!match || !match.href) continue;
    used.add(match);
    items.push({
      key: platform.label,
      label: platform.label,
      href: match.href,
      color: platform.color,
      Icon: platform.Icon,
      external: true,
    });
  }

  // Finally anything else the admin added, with a neutral icon.
  socials.forEach((social) => {
    if (used.has(social) || !social?.href) return;
    if (matches(social.label, MAIL.aliases)) return;
    items.push({
      key: `extra-${items.length}`,
      label: social.label || "Link",
      href: social.href,
      color: GENERIC_COLOR,
      Icon: LinkIcon,
      external: true,
    });
  });

  return items;
}

export default function SocialLinks({ socials = [], email = "", className = "" }) {
  const items = buildItems(Array.isArray(socials) ? socials : [], email);
  if (items.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-2.5", className)}>
      {items.map((item) => (
        <li key={item.key} className="group relative">
          <a
            href={item.href}
            {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={item.label}
            className="social-link grid h-10 w-10 place-items-center rounded-full border outline-none transition-all duration-300 hover:-translate-y-1 focus-visible:-translate-y-1"
            style={{ "--social": item.color }}
          >
            <item.Icon />
          </a>

          {/* Label that fades in on hover / keyboard focus. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 rounded-md border border-fg/10 bg-surface px-2 py-1 text-[11px] font-medium whitespace-nowrap text-fg/80 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
          >
            {item.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
