import type { CSSProperties } from "react";

import { Robot } from "@/components/mascot";
import { tr, useLocale } from "@/lib/i18n";

import "./auth-showcase.css";

// Class blocks on the timetable backdrop: [day column, first row, rows]. Kept near the edges, clear of the text.
const CLASS_BLOCKS = [[5, 0, 1], [6, 2, 2], [0, 5, 2], [6, 7, 2], [1, 9, 1], [4, 9, 2]];

/** Faint week timetable behind the sign-in showcase and the guest loading screen. */
export const TimetableBackdrop = () => (
  <div className="bg week" aria-hidden="true">
    {CLASS_BLOCKS.map(([day, row, rows]) => (
      <span key={`${day}-${row}`} style={{ "--d": day, "--t": row, "--h": rows } as CSSProperties} />
    ))}
  </div>
);

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const SlackMark = () => (
  <svg viewBox="0 0 24 24">
    <rect x="9.6" y="2" width="3.6" height="9" rx="1.8" fill="#36C5F0" />
    <rect x="2" y="9.6" width="9" height="3.6" rx="1.8" fill="#2EB67D" />
    <rect x="10.8" y="13" width="3.6" height="9" rx="1.8" fill="#ECB22E" />
    <rect x="13" y="9.6" width="9" height="3.6" rx="1.8" fill="#E01E5A" />
  </svg>
);

const TextIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M4 6h16M4 12h10M4 18h7" />
  </svg>
);

const PhotoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <circle cx="12" cy="12" r="3.2" />
  </svg>
);

/** Left panel of the sign-in page: animated "message / photo / apps -> AI -> tasks" flow. Decorative. */
export const AuthShowcase = ({ className = "" }: { className?: string }) => {
  useLocale((s) => s.locale); // re-render on language switch

  return (
    <section className={`auth-show ${className}`}>
      <TimetableBackdrop />

      <div className="brand">
        <img src="/logo.svg" alt="" aria-hidden="true" />
        UniFlow
      </div>

      <div className="copy">
        <h2 className="headline">
          {tr("auth.show.headline1")}
          <br />
          <em>{tr("auth.show.headline2")}</em>
        </h2>
        <p className="lede">{tr("auth.show.lede")}</p>
      </div>

      <div className="stage-wrap" aria-hidden="true">
        <div className="stage-box">
          <div className="stage">
            <svg className="wires" viewBox="0 0 640 420">
              <defs>
                <radialGradient id="as-dot">
                  <stop offset="0" stopColor="#ccfbf1" />
                  <stop offset="1" stopColor="#14b8a6" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path id="as-w1" className="wire" d="M204 61 C 244 61, 240 196, 278 200" />
              <path id="as-w2" className="wire" d="M204 208 C 236 208, 248 206, 276 206" />
              <path id="as-w3" className="wire" d="M204 340 C 244 340, 240 216, 278 212" />
              <path className="wire out" d="M366 198 C 394 194, 390 66, 420 66" />
              <path className="wire out" d="M368 206 C 392 206, 396 204, 420 204" />
              <path className="wire out" d="M366 214 C 394 218, 390 342, 420 342" />
              {["as-w1", "as-w2", "as-w3"].map((id, i) => (
                <g key={id}>
                  <circle r="7" fill="url(#as-dot)">
                    <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${i * 0.8}s`}>
                      <mpath href={`#${id}`} />
                    </animateMotion>
                  </circle>
                  <circle r="2.2" fill="#fff">
                    <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${i * 0.8}s`}>
                      <mpath href={`#${id}`} />
                    </animateMotion>
                  </circle>
                </g>
              ))}
            </svg>

            <div className="node n-text">
              <div className="node-h">
                <i><TextIcon /></i>
                {tr("auth.show.inText")}
              </div>
              <p className="msg">
                {tr("auth.show.msg1")}
                <mark>{tr("auth.show.msg2")}</mark>
                {tr("auth.show.msg3")}
                <mark>{tr("auth.show.msg4")}</mark>
                {tr("auth.show.msg5")}
                <span className="caret" />
              </p>
            </div>

            <div className="node n-img">
              <div className="node-h">
                <i><PhotoIcon /></i>
                {tr("auth.show.inImage")}
              </div>
              <div className="photo">
                <div className="paper">
                  <span className="pin" />
                  <div className="t" />
                  <div className="l" style={{ width: "88%" }} />
                  <div className="hl" />
                  <div className="l" style={{ width: "72%" }} />
                  <div className="l" style={{ width: "80%" }} />
                  <div className="l" style={{ width: "55%" }} />
                  <div className="detect" />
                </div>
                <div className="scan" />
              </div>
            </div>

            <div className="node n-apps">
              <div className="node-h">
                <i>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                  </svg>
                </i>
                {tr("auth.show.inApps")}
              </div>
              <div className="apps">
                <div className="app" title="Gmail">
                  <svg viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M2 6.5V18a1.5 1.5 0 0 0 1.5 1.5H6V11l-4-4.5z" />
                    <path fill="#34A853" d="M18 19.5h2.5A1.5 1.5 0 0 0 22 18V6.5L18 11z" />
                    <path fill="#FBBC04" d="M18 5.2V11l4-4.5V6a1.6 1.6 0 0 0-2.6-1.3z" />
                    <path fill="#EA4335" d="M6 11V5.2l6 4.5 6-4.5V11l-6 4.5z" />
                    <path fill="#C5221F" d="M2 6v.5L6 11V5.2l-1.4-1A1.6 1.6 0 0 0 2 6z" />
                  </svg>
                </div>
                <div className="app" title="Slack"><SlackMark /></div>
                <div className="app" title="Microsoft Teams">
                  <svg viewBox="0 0 24 24">
                    <circle cx="17.5" cy="6.5" r="2.5" fill="#7B83EB" />
                    <rect x="14" y="10" width="8" height="8" rx="3" fill="#7B83EB" />
                    <rect x="2" y="5" width="13" height="13" rx="2.2" fill="#5059C9" />
                    <path d="M5.2 8.6h6.6v1.7H9.4v5.6H7.6v-5.6H5.2z" fill="#fff" />
                  </svg>
                </div>
                <div className="app" title="Google Calendar">
                  <svg viewBox="0 0 24 24">
                    <rect x="3" y="3" width="18" height="18" rx="2.5" fill="#fff" stroke="#4285F4" strokeWidth="2" />
                    <rect x="3" y="3" width="18" height="5" rx="2" fill="#4285F4" />
                    <text x="12" y="17.6" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1a73e8" fontFamily="Arial">31</text>
                  </svg>
                </div>
              </div>
            </div>

            <div className="hub">
              <span className="halo" />
              <Robot />
              <div className="hub-label">
                <b>{tr("auth.show.hub")}</b>
                <span>{tr("auth.show.hubStatus")}</span>
              </div>
            </div>

            <div className="out-h">
              {tr("auth.show.outTitle")}
              <b>3</b>
            </div>
            <div className="task t1">
              <div className="course">{tr("auth.show.t1Course")}</div>
              <div className="title">{tr("auth.show.t1Title")}</div>
              <div className="meta">
                <span className="chip due"><ClockIcon />{tr("auth.show.t1Due")}</span>
                <span className="chip src"><TextIcon />{tr("auth.show.t1Source")}</span>
              </div>
            </div>
            <div className="task t2">
              <div className="course">{tr("auth.show.t2Course")}</div>
              <div className="title">{tr("auth.show.t2Title")}</div>
              <div className="meta">
                <span className="chip due"><ClockIcon />{tr("auth.show.t2Due")}</span>
                <span className="chip chk">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12l5 5L20 6" />
                  </svg>
                  0/3
                </span>
                <span className="chip src"><PhotoIcon />{tr("auth.show.t2Source")}</span>
              </div>
            </div>
            <div className="task t3">
              <div className="course">{tr("auth.show.t3Course")}</div>
              <div className="title">{tr("auth.show.t3Title")}</div>
              <div className="meta">
                <span className="chip due soft">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                  {tr("auth.show.t3Due")}
                </span>
                <span className="chip src"><SlackMark />Slack</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
