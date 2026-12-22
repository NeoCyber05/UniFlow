import type { ReactNode } from "react";

import "./mascot.css";

type RobotProps = {
  /** Prefix of the gradient ids: each robot on the same page needs its own. */
  id?: string;
  /** What it holds instead of the check card, drawn around (117, 119) and about 54 x 46. */
  held?: ReactNode;
  /** Raise the free arm and wave. */
  wave?: boolean;
};

/** AI assistant mascot (mint): pearl head, dark visor, glowing smile. Sized with the `--bot` CSS variable. */
export const Robot = ({ id = "as", held, wave }: RobotProps) => (
  <svg className="as-bot" viewBox="0 0 160 160" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-pearl`} x1="0" y1="0" x2=".3" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".55" stopColor="#eef0f6" />
        <stop offset="1" stopColor="#c9cedb" />
      </linearGradient>
      <linearGradient id={`${id}-visor`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#262a3b" />
        <stop offset="1" stopColor="#0a0c13" />
      </linearGradient>
      <linearGradient id={`${id}-acc`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#5eead4" />
        <stop offset="1" stopColor="#10b981" />
      </linearGradient>
      <linearGradient id={`${id}-card`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#5eead4" stopOpacity=".95" />
        <stop offset="1" stopColor="#10b981" stopOpacity=".85" />
      </linearGradient>
      <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#14b8a6" floodOpacity=".45" />
      </filter>
    </defs>
    <ellipse className="shadow" cx="80" cy="150" rx="40" ry="5" fill="#000" opacity=".35" />
    <g className="float" filter={`url(#${id}-soft)`}>
      <g className="antenna">
        <path d="M80 34V20" stroke={`url(#${id}-pearl)`} strokeWidth="4" strokeLinecap="round" />
        <circle cx="80" cy="15" r="9" fill="#5eead4" opacity=".45" filter={`url(#${id}-glow)`} />
        <circle cx="80" cy="15" r="6" fill={`url(#${id}-acc)`} />
        <circle cx="78" cy="13" r="1.8" fill="#fff" opacity=".9" />
      </g>
      {!wave && <rect x="40" y="104" width="18" height="30" rx="9" fill={`url(#${id}-pearl)`} transform="rotate(14 49 119)" />}
      <rect x="54" y="100" width="52" height="40" rx="20" fill={`url(#${id}-pearl)`} />
      <circle cx="80" cy="118" r="4" fill={`url(#${id}-acc)`} opacity=".9" />
      <rect x="18" y="52" width="20" height="34" rx="10" fill={`url(#${id}-pearl)`} />
      <rect x="22" y="58" width="9" height="22" rx="4.5" fill="#5eead4" opacity=".55" filter={`url(#${id}-glow)`} />
      <rect x="22" y="58" width="9" height="22" rx="4.5" fill={`url(#${id}-acc)`} opacity=".85" />
      <rect x="122" y="52" width="20" height="34" rx="10" fill={`url(#${id}-pearl)`} />
      <rect x="129" y="58" width="9" height="22" rx="4.5" fill={`url(#${id}-acc)`} opacity=".85" />
      <rect x="30" y="30" width="100" height="78" rx="36" fill={`url(#${id}-pearl)`} />
      <path d="M44 42c10-8 30-11 44-10" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".9" />
      <rect x="42" y="44" width="76" height="50" rx="24" fill={`url(#${id}-visor)`} />
      <path d="M52 52c8-4 22-5 32-4" stroke="#fff" strokeOpacity=".14" strokeWidth="3" strokeLinecap="round" />
      <g className="eyes">
        <path d="M57 74q8-10 16 0M87 74q8-10 16 0" stroke="#5eead4" strokeWidth="7" strokeLinecap="round" opacity=".7" filter={`url(#${id}-glow)`} />
        <path d="M57 74q8-10 16 0M87 74q8-10 16 0" stroke="#5eead4" strokeWidth="4.6" strokeLinecap="round" />
      </g>
      <circle cx="56" cy="83" r="4" fill="#10b981" opacity=".35" />
      <circle cx="104" cy="83" r="4" fill="#10b981" opacity=".35" />
      {/* In front of the head, or it would hide the raised hand. */}
      {wave && <rect className="arm-wave" x="50" y="104" width="18" height="52" rx="9" fill={`url(#${id}-pearl)`} />}
      <g transform="rotate(-8 116 120)">
        {held ?? (
          <>
            <rect x="94" y="98" width="46" height="42" rx="11" fill={`url(#${id}-card)`} />
            <rect x="94" y="98" width="46" height="42" rx="11" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" />
            <path d="M98 104h22" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
            <path className="tick" pathLength={1} d="M105 120l7 7 15-15" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </g>
      <rect x="86" y="118" width="18" height="18" rx="9" fill={`url(#${id}-pearl)`} />
    </g>
  </svg>
);
