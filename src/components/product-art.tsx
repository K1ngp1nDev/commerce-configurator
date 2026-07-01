"use client";

import { useId } from "react";
import type { ArtKind } from "@/lib/types";
import { shift } from "@/lib/color";

interface ProductArtProps {
  kind: ArtKind;
  color: string;
  /** ear pad / secondary material color */
  padColor?: string;
  className?: string;
  shadow?: boolean;
}

export function ProductArt({
  kind,
  color,
  padColor = "#4a3b30",
  className,
  shadow = true,
}: ProductArtProps) {
  const uid = useId().replace(/[:]/g, "");
  const g = (n: string) => `${uid}-${n}`;
  const dark = shift(color, -0.45);
  const light = shift(color, 0.25);

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label={`${kind} illustration`}
    >
      <defs>
        <linearGradient id={g("body")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <linearGradient id={g("band")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <radialGradient id={g("sheen")} cx="0.3" cy="0.25" r="0.9">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g("pad")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={shift(padColor, 0.2)} />
          <stop offset="100%" stopColor={shift(padColor, -0.35)} />
        </linearGradient>
      </defs>

      {shadow && (
        <ellipse cx="100" cy="184" rx="62" ry="8" fill="currentColor" opacity="0.12" />
      )}

      {kind === "headphones" && (
        <g>
          <path
            d="M 44 118 C 44 42, 156 42, 156 118"
            fill="none"
            stroke={`url(#${g("band")})`}
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M 44 118 C 44 50, 156 50, 156 118"
            fill="none"
            stroke={shift(padColor, -0.15)}
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.9"
          />
          <rect x="38" y="112" width="13" height="26" rx="6" fill={dark} />
          <rect x="149" y="112" width="13" height="26" rx="6" fill={dark} />
          <rect x="22" y="122" width="44" height="58" rx="20" fill={`url(#${g("body")})`} />
          <rect x="134" y="122" width="44" height="58" rx="20" fill={`url(#${g("body")})`} />
          <rect x="22" y="122" width="44" height="58" rx="20" fill={`url(#${g("sheen")})`} />
          <rect x="134" y="122" width="44" height="58" rx="20" fill={`url(#${g("sheen")})`} />
          <ellipse cx="63" cy="151" rx="7" ry="24" fill={`url(#${g("pad")})`} />
          <ellipse cx="137" cy="151" rx="7" ry="24" fill={`url(#${g("pad")})`} />
          <circle cx="40" cy="151" r="7" fill={light} opacity="0.55" />
          <circle cx="160" cy="151" r="7" fill={light} opacity="0.55" />
        </g>
      )}

      {kind === "earbuds" && (
        <g>
          <rect x="55" y="96" width="90" height="66" rx="22" fill={`url(#${g("body")})`} />
          <rect x="55" y="96" width="90" height="66" rx="22" fill={`url(#${g("sheen")})`} />
          <rect x="55" y="122" width="90" height="3" rx="1.5" fill={dark} opacity="0.6" />
          <circle cx="100" cy="142" r="5" fill={light} opacity="0.7" />
          <g>
            <path
              d="M 72 60 a 14 14 0 1 1 14 14 q -10 2 -12 14 l -8 -2 q 2 -16 6 -26 z"
              fill={`url(#${g("body")})`}
            />
            <circle cx="86" cy="60" r="6" fill={`url(#${g("pad")})`} />
          </g>
          <g>
            <path
              d="M 116 54 a 14 14 0 1 1 14 14 q -10 2 -12 14 l -8 -2 q 2 -16 6 -26 z"
              fill={`url(#${g("body")})`}
            />
            <circle cx="130" cy="54" r="6" fill={`url(#${g("pad")})`} />
          </g>
        </g>
      )}

      {kind === "stand" && (
        <g>
          <path
            d="M 70 46 q 30 -18 60 0 q 4 3 1 8 l -4 5 q -27 -15 -54 0 l -4 -5 q -3 -5 1 -8 z"
            fill={`url(#${g("body")})`}
          />
          <rect x="95" y="56" width="10" height="102" rx="5" fill={`url(#${g("band")})`} />
          <rect x="58" y="156" width="84" height="16" rx="8" fill={`url(#${g("body")})`} />
          <rect x="58" y="156" width="84" height="16" rx="8" fill={`url(#${g("sheen")})`} />
        </g>
      )}

      {kind === "case" && (
        <g>
          <rect x="38" y="66" width="124" height="100" rx="28" fill={`url(#${g("body")})`} />
          <rect x="38" y="66" width="124" height="100" rx="28" fill={`url(#${g("sheen")})`} />
          <path
            d="M 46 96 q 54 -26 108 0"
            fill="none"
            stroke={light}
            strokeWidth="3"
            strokeDasharray="2 6"
            strokeLinecap="round"
            opacity="0.8"
          />
          <rect x="84" y="52" width="32" height="18" rx="9" fill="none" stroke={dark} strokeWidth="7" />
          <circle cx="100" cy="128" r="10" fill={dark} opacity="0.55" />
        </g>
      )}

      {kind === "cable" && (
        <g>
          <path
            d="M 100 40 m -34 40 a 34 34 0 1 1 68 0 a 34 34 0 1 1 -68 0"
            fill="none"
            stroke={`url(#${g("band")})`}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 100 46 m -26 34 a 26 26 0 1 1 52 0 a 26 26 0 1 1 -52 0"
            fill="none"
            stroke={light}
            strokeWidth="4"
            opacity="0.5"
          />
          <path
            d="M 100 114 q 0 24 0 34"
            fill="none"
            stroke={`url(#${g("band")})`}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <rect x="92" y="146" width="16" height="24" rx="5" fill={dark} />
          <rect x="97" y="168" width="6" height="12" rx="3" fill={light} />
        </g>
      )}

      {kind === "dac" && (
        <g>
          <rect x="62" y="44" width="76" height="128" rx="16" fill={`url(#${g("body")})`} />
          <rect x="62" y="44" width="76" height="128" rx="16" fill={`url(#${g("sheen")})`} />
          <rect x="74" y="58" width="52" height="34" rx="6" fill={dark} />
          <text x="100" y="80" textAnchor="middle" fill={light} fontSize="13" fontFamily="monospace">
            384k
          </text>
          <circle cx="100" cy="128" r="18" fill={`url(#${g("band")})`} />
          <circle cx="100" cy="128" r="18" fill="none" stroke={light} strokeWidth="2" opacity="0.6" />
          <rect x="98" y="112" width="4" height="10" rx="2" fill={light} />
          <circle cx="82" cy="158" r="4" fill={light} opacity="0.7" />
          <circle cx="118" cy="158" r="4" fill={light} opacity="0.4" />
        </g>
      )}

      {kind === "pads" && (
        <g>
          <ellipse cx="72" cy="106" rx="34" ry="44" fill={`url(#${g("body")})`} />
          <ellipse cx="72" cy="106" rx="18" ry="26" fill={dark} />
          <ellipse cx="132" cy="118" rx="34" ry="44" fill={`url(#${g("pad")})`} />
          <ellipse cx="132" cy="118" rx="18" ry="26" fill={shift(padColor, -0.5)} />
        </g>
      )}

      {kind === "adapter" && (
        <g>
          <rect x="52" y="78" width="40" height="56" rx="10" fill={`url(#${g("body")})`} />
          <rect x="60" y="60" width="8" height="20" rx="4" fill={light} />
          <rect x="76" y="60" width="8" height="20" rx="4" fill={light} />
          <rect x="66" y="132" width="12" height="10" rx="3" fill={dark} />
          <rect x="112" y="82" width="34" height="48" rx="10" fill={`url(#${g("band")})`} />
          <rect x="124" y="54" width="10" height="30" rx="5" fill={light} />
          <rect x="124" y="128" width="10" height="14" rx="4" fill={dark} />
        </g>
      )}
    </svg>
  );
}
