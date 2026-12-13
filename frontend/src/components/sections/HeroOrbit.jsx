"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Badge icons. Each one paints itself in the badge colour via currentColor.
// ---------------------------------------------------------------------------

function StackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </svg>
  );
}

function MonitorIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M12 16v4M8 20h8" />
    </svg>
  );
}

function DatabaseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <ellipse cx="12" cy="6" rx="8" ry="3" />
      <path d="M4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6" />
      <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
    </svg>
  );
}

function CpuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
    </svg>
  );
}

function NetworkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.3 10.7 7.4-4.4M8.3 13.3l7.4 4.4" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Ring layout
// `angle` is measured clockwise from the top (0 = 12 o'clock) and `radius` is
// a multiple of --orbit-unit, so the graphic scales with the stage.
// The inner ring turns clockwise, the outer one anticlockwise.
// ---------------------------------------------------------------------------

const RINGS = [
  {
    radius: .62,
    duration: "46s",
    direction: "normal",
    counterDirection: "reverse",
    badges: [
      { label: "Full Stack", color: "#a78bfa", angle: 0, Icon: StackIcon },
      { label: "Frontend", color: "#60a5fa", angle: 152, Icon: MonitorIcon },
      { label: "Backend", color: "#34d399", angle: 238, Icon: DatabaseIcon },
    ],
  },
  {
    radius: 0.98,
    duration: "34s",
    direction: "reverse",
    counterDirection: "normal",
    badges: [
      { label: "AI", color: "#fb923c", angle: 270, Icon: CpuIcon },
      { label: "System Design", color: "#fbbf24", angle: 90, Icon: NetworkIcon },
    ],
  },
];

// Profile photo in the centre, surrounded by orbiting skill badges.
export default function HeroOrbit({ profile }) {
  const [photoReady, setPhotoReady] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const avatar = (profile?.avatar || "").trim();
  const showPhoto = Boolean(avatar) && !photoFailed;

  // Framing chosen in the admin panel, applied via CSS object-position so the
  // circular frame shows the same part of the photo the admin picked.
  const objectPosition = `${profile?.avatarPosition?.x ?? 50}% ${profile?.avatarPosition?.y ?? 50}%`;

  return (
    <div className="orbit-stage relative mx-auto aspect-square w-full max-w-[280px] select-none sm:max-w-[340px] lg:max-w-[400px]">
      {/* Soft glow behind the photo */}
      <div
        className="animate-glow pointer-events-none absolute top-1/2 left-1/2 h-1/2 w-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/25 blur-3xl"
        aria-hidden="true"
      />

      {/* The thin guide circles the badges travel along */}
      {RINGS.map((ring) => (
        <span
          key={`guide-${ring.radius}`}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-fg/10"
          style={{
            width: `calc(var(--orbit-unit) * ${ring.radius * 2})`,
            height: `calc(var(--orbit-unit) * ${ring.radius * 2})`,
          }}
          aria-hidden="true"
        />
      ))}

      {RINGS.map((ring) => (
        <div
          key={`ring-${ring.radius}`}
          className="orbit-ring absolute inset-0"
          style={{
            "--orbit-duration": ring.duration,
            "--orbit-direction": ring.direction,
            "--orbit-counter-direction": ring.counterDirection,
          }}
        >
          {ring.badges.map((badge) => (
            // Zero-size anchor sitting on the stage centre. Rotating it and
            // pushing it outwards by the radius lands the badge on the ring.
            <div
              key={badge.label}
              className="absolute top-1/2 left-1/2"
              style={{
                transform: `rotate(${badge.angle}deg) translateY(calc(var(--orbit-unit) * -${ring.radius}))`,
              }}
            >
              {/* Undo the tilt the rotation above added to the badge. */}
              <div className="absolute top-0 left-0" style={{ transform: `rotate(${-badge.angle}deg)` }}>
                {/* Cancels the ring rotation so the badge stays upright. */}
                <div className="orbit-counter absolute top-0 left-0">
                  <div className="absolute top-0 left-0 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2">
                    <span
                      className="grid h-11 w-11 place-items-center rounded-2xl border bg-surface/85 backdrop-blur-sm sm:h-12 sm:w-12"
                      style={{
                        borderColor: `${badge.color}59`,
                        color: badge.color,
                        boxShadow: `0 0 22px -8px ${badge.color}`,
                      }}
                    >
                      <badge.Icon />
                    </span>
                    <span
                      className="text-[10px] font-semibold whitespace-nowrap sm:text-[11px]"
                      style={{ color: badge.color }}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Profile photo */}
      <div className="absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <div className="relative grid h-24 w-24 place-items-center overflow-hidden rounded-full border-4 border-fg/15 bg-surface shadow-2xl sm:h-32 sm:w-32 lg:h-36 lg:w-36">
          <span className="bg-gradient-to-br from-violet-600 to-cyan-500 bg-clip-text text-2xl font-bold text-transparent sm:text-3xl">
            {profile?.initials}
          </span>

          {showPhoto ? (
            <Image
              src={avatar}
              alt={profile?.name || "Profile photo"}
              fill
              unoptimized
              sizes="(max-width: 640px) 96px, (max-width: 1024px) 128px, 144px"
              onLoad={() => setPhotoReady(true)}
              onError={() => setPhotoFailed(true)}
              style={{ objectPosition }}
              className={cn(
                "object-cover transition-opacity duration-500",
                photoReady ? "opacity-100" : "opacity-0",
              )}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
