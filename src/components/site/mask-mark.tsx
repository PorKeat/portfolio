"use client";

import { useId } from "react";

type MaskMarkProps = {
  className?: string;
  /** draw the obsidian tile behind the mask (default) or the bare mask glyph */
  tile?: boolean;
  title?: string;
};

/**
 * Brand mark: an obsidian squircle with a warm ember underglow and an ivory
 * faceplate. The vermilion visor is one continuous angular line with a small
 * diamond nose, a sleeker take on the original mask glyph.
 */
export function MaskMark({ className = "size-8", tile = true, title }: MaskMarkProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (part: string) => `${uid}-${part}`;

  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={id("fire")}
          x1="13"
          y1="19"
          x2="35"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ff9a60" />
          <stop offset=".45" stopColor="#ff4a1c" />
          <stop offset="1" stopColor="#ff5b26" />
        </linearGradient>
        <filter id={id("glow")} x="-30%" y="-70%" width="160%" height="240%">
          <feDropShadow dx="0" dy="0" stdDeviation="1.05" floodColor="#ff4a1c" floodOpacity=".55" />
        </filter>
      </defs>

      {tile ? (
        <>
          <defs>
            <linearGradient
              id={id("tile")}
              x1="7"
              y1="3"
              x2="41"
              y2="46"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#2c2e37" />
              <stop offset=".45" stopColor="#14151a" />
              <stop offset="1" stopColor="#07080a" />
            </linearGradient>
            <radialGradient
              id={id("ember")}
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(24 43) rotate(-90) scale(30 24)"
            >
              <stop offset="0" stopColor="#ff4a1c" stopOpacity=".42" />
              <stop offset=".55" stopColor="#ff4a1c" stopOpacity=".08" />
              <stop offset="1" stopColor="#ff4a1c" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id={id("rim")}
              x1="24"
              y1="2"
              x2="24"
              y2="46"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#fff" stopOpacity=".34" />
              <stop offset=".45" stopColor="#fff" stopOpacity=".08" />
              <stop offset="1" stopColor="#fff" stopOpacity=".03" />
            </linearGradient>
            <linearGradient
              id={id("paper")}
              x1="13"
              y1="11"
              x2="35"
              y2="37"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#fdfcf8" />
              <stop offset=".55" stopColor="#f1ede4" />
              <stop offset="1" stopColor="#d7d0c1" />
            </linearGradient>
            <linearGradient
              id={id("shade")}
              x1="24"
              y1="12"
              x2="36"
              y2="34"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#0d0e11" stopOpacity=".01" />
              <stop offset="1" stopColor="#0d0e11" stopOpacity=".15" />
            </linearGradient>
          </defs>

          <rect x="2" y="2" width="44" height="44" rx="14" fill={`url(#${id("tile")})`} />
          <rect x="2" y="2" width="44" height="44" rx="14" fill={`url(#${id("ember")})`} />
          <rect
            x="2.75"
            y="2.75"
            width="42.5"
            height="42.5"
            rx="13.25"
            stroke={`url(#${id("rim")})`}
            strokeWidth="1.5"
          />

          {/* Ivory faceplate with a folded right facet and top bevel highlight */}
          <path
            d="M12.8 12.3 H35.2 L38 21 L33.7 29.2 L24 36.9 L14.3 29.2 L10 21 Z"
            fill={`url(#${id("paper")})`}
          />
          <path
            d="M24 12.3 H35.2 L38 21 L33.7 29.2 L24 36.9 Z"
            fill={`url(#${id("shade")})`}
          />
          <path
            d="M14 13.15 H34"
            stroke="#fff"
            strokeOpacity=".75"
            strokeWidth=".9"
            strokeLinecap="round"
          />

          <g
            filter={`url(#${id("glow")})`}
            stroke={`url(#${id("fire")})`}
            strokeWidth="3.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M13.5 19.7 L18.8 22.6 L24 20.4 L29.2 22.6 L34.5 19.7" />
          </g>
          <rect
            x="22.5"
            y="25.2"
            width="3"
            height="3"
            rx=".7"
            transform="rotate(45 24 26.7)"
            fill="#ff4a1c"
          />
        </>
      ) : (
        <>
          <defs>
            <linearGradient
              id={id("ink")}
              x1="12"
              y1="10"
              x2="36"
              y2="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#2a2c34" />
              <stop offset=".5" stopColor="#121317" />
              <stop offset="1" stopColor="#07080a" />
            </linearGradient>
          </defs>
          <g transform="translate(24 24) scale(1.14) translate(-24 -24)">
            <path
              d="M12.8 12.3 H35.2 L38 21 L33.7 29.2 L24 36.9 L14.3 29.2 L10 21 Z"
              fill={`url(#${id("ink")})`}
            />
            <path d="M24 12.3 H35.2 L38 21 L33.7 29.2 L24 36.9 Z" fill="#000" fillOpacity=".26" />
            <path
              d="M14 13.15 H34"
              stroke="#fff"
              strokeOpacity=".2"
              strokeWidth=".9"
              strokeLinecap="round"
            />
            <g
              filter={`url(#${id("glow")})`}
              stroke={`url(#${id("fire")})`}
              strokeWidth="3.15"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M13.5 19.7 L18.8 22.6 L24 20.4 L29.2 22.6 L34.5 19.7" />
            </g>
            <rect
              x="22.5"
              y="25.2"
              width="3"
              height="3"
              rx=".7"
              transform="rotate(45 24 26.7)"
              fill="#ff4a1c"
            />
          </g>
        </>
      )}
    </svg>
  );
}
