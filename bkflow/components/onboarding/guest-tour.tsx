import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useMatch, useNavigate } from "react-router";
import { useLocalStorage, useSessionStorage } from "usehooks-ts";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";

import { Robot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import { useMyTasksContext } from "@/hooks/use-my-tasks";
import { tr } from "@/lib/i18n";

import { TOUR_PROPS, TourChip } from "./tour-props";
import "./tour.css";

const steps = [
  { target: "capture", page: "list", hint: "tour.captureHint" },
  { target: "review", page: "list", hint: "tour.reviewHint" },
  { target: "timeline", page: "timeline", hint: "tour.timelineHint" },
  { target: "mail", page: "assistant", hint: "tour.mailHint" },
  { target: "priority", page: "graph", hint: "tour.priorityHint" },
  { target: "schedule", page: "calendar", hint: "tour.scheduleHint" },
] as const;

type Target = typeof steps[number]["target"];
const GuestTourContext = createContext<{
  target?: Target;
  previewCapture: boolean;
  replay?: () => void;
}>({ previewCapture: false });

export const useGuestTour = () => useContext(GuestTourContext);

// The board tabs load asynchronously and can move while their sidebars animate.
function useSpotlight(target?: Target) {
  const card = useRef<HTMLDivElement>(null);
  const hole = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!target) return;
    let frame: number;
    let anchor: HTMLElement | null = null;
    let previous = "";
    const position = () => {
      frame = requestAnimationFrame(position);
      const panel = card.current;
      const cutout = hole.current;
      // The card itself never scrolls, so its natural height is read from the scroller inside it.
      const body = panel?.querySelector<HTMLElement>("[data-tour-body]");
      if (!panel || !cutout || !body) return;
      if (!anchor?.isConnected) {
        anchor = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
        anchor?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      }
      const rect = anchor?.getBoundingClientRect();
      if (!rect?.width || !rect.height) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const gap = 12;
      const left = Math.max(4, rect.left - 7);
      const top = Math.max(4, rect.top - 7);
      const right = Math.min(w - 4, rect.right + 7);
      const bottom = Math.min(h - 4, rect.bottom + 7);
      const key = [left, top, right, bottom, w, h, body.scrollHeight].join();
      if (key === previous) return;
      previous = key;

      const width = panel.offsetWidth;
      const above = top - 2 * gap;
      const below = h - bottom - 2 * gap;
      const placeBelow = below >= body.scrollHeight || below >= above;
      const available = Math.max(above, below, Math.min(136, h - gap * 2));
      const height = Math.min(body.scrollHeight, available);
      const x = Math.max(gap, Math.min(left, w - width - gap));
      const y = Math.max(gap, Math.min(placeBelow ? bottom + gap : top - height - gap, h - height - gap));
      Object.assign(cutout.style, {
        left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px`,
      });
      Object.assign(panel.style, {
        left: `${x}px`, top: `${y}px`, maxHeight: `${available}px`, transform: "none",
      });
      // Arrow from the card to the middle of the target.
      panel.dataset.side = placeBelow ? "below" : "above";
      panel.style.setProperty("--arrow", `${Math.max(30, Math.min((left + right) / 2 - x, width - 30))}px`);
    };
    position();
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return { card, hole };
}

export function GuestTour({ userId, children }: { userId: string; children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const currentBoard = useMatch("/board/:boardId/*")?.params.boardId;
  const { data } = useMyTasksContext();
  const [boardId, setBoardId] = useState(currentBoard);
  const [mute, setMute] = useLocalStorage("uniflow:guest-tour:mute", false);
  const [seen, setSeen] = useSessionStorage(`uniflow:guest-tour:v2:${userId}`, false);
  const [index, setIndex] = useState<number | null>(() => !mute && !seen && currentBoard ? 0 : null);
  const step = index ? steps[index - 1] : undefined;
  const target = step?.target;
  const id = boardId ?? data?.board?.id;
  const pathFor = (page: string) => page === "assistant" ? "/assistant" : `/board/${id}/${page}`;
  const { card, hole } = useSpotlight(step && pathname === pathFor(step.page) ? target : undefined);

  const close = () => {
    setSeen(true);
    setIndex(null);
  };
  const goTo = (next: number) => {
    const page = steps[next - 1]?.page;
    if (!page) return close();
    const path = pathFor(page);
    if (path !== pathname) void navigate(path, { replace: true });
    setIndex(next);
  };
  const replay = () => {
    setBoardId(currentBoard ?? data?.board?.id);
    setIndex(0);
  };

  return (
    <GuestTourContext.Provider value={{ target, previewCapture: target === "capture" || target === "review", replay }}>
      {children}
      <Dialog.Root open={index !== null} onOpenChange={(open) => { if (!open) close(); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[100] overflow-hidden">
            <div key={target} ref={hole} className="tour-hole" />
          </Dialog.Overlay>
          <Dialog.Content
            ref={card}
            aria-live="polite"
            onPointerDownOutside={(event) => event.preventDefault()}
            className={`tour-card fixed z-[101] flex max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] flex-col outline-none ${step ? "max-w-[600px]" : "max-w-[480px]"}`}
            style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
          >
            {step && <span aria-hidden="true" className="tour-arrow" />}
            <div data-tour-body className={`relative min-h-0 overflow-y-auto rounded-3xl bg-card text-foreground ${step ? "grid grid-cols-[164px_1fr]" : ""}`}>
              {step ? (
                <div className="tour-scene tour-scene-step" aria-hidden="true">
                  <Robot id="tour" held={<g key={target} className="ob-pop">{TOUR_PROPS[step.target]}</g>} />
                </div>
              ) : (
                <div className="tour-scene tour-scene-welcome" aria-hidden="true">
                  {steps.map(({ target }) => <TourChip key={target} prop={target} />)}
                  <Robot id="tour" wave />
                </div>
              )}

              <div className={`flex min-w-0 flex-col ${step ? "p-5 pl-6" : "px-7 pb-6 pt-6"}`}>
                <div key={index} className="tour-text">
                  {index !== null && index > 0 && (
                    <p className="mb-2 flex h-7 items-center gap-3 pr-9 text-[13px] font-medium text-blue-700 dark:text-blue-300">
                      {tr("tour.step", { current: index, total: steps.length })}
                      <span aria-hidden className="flex gap-1">
                        {steps.map(({ target }, i) => (
                          <span key={target} className={`h-1.5 rounded-full ${i + 1 === index ? "w-5 bg-blue-600 dark:bg-blue-400" : i < index ? "w-1.5 bg-blue-600 dark:bg-blue-400" : "w-1.5 bg-blue-200 dark:bg-blue-900"}`} />
                        ))}
                      </span>
                    </p>
                  )}
                  <Dialog.Title className={`text-balance font-bold leading-snug tracking-tight ${step ? "text-lg" : "text-center text-2xl"}`}>
                    {target ? tr(`tour.${target}`) : tr("tour.welcome")}
                  </Dialog.Title>
                  <Dialog.Description className={`mt-1.5 text-[15px] leading-relaxed text-muted-foreground ${step ? "" : "text-balance text-center"}`}>
                    {tr(step?.hint ?? "tour.intro")}
                  </Dialog.Description>
                </div>

                <div className={`mt-auto flex items-center gap-2 ${step ? "pt-4" : "flex-col gap-3 pt-6"}`}>
                  <label className={`flex min-h-8 cursor-pointer items-center gap-2 text-[13px] text-muted-foreground ${step ? "mr-auto" : "order-last"}`}>
                    <input type="checkbox" checked={mute} onChange={e => setMute(e.target.checked)} className="size-4 accent-blue-600" />
                    {tr("tour.dontShow")}
                  </label>
                  {index !== null && index > 1 && (
                    <Button variant="ghost" size="lg" className="h-10 rounded-xl px-3 text-muted-foreground" onClick={() => goTo(index - 1)}>{tr("common.back")}</Button>
                  )}
                  <Button autoFocus size="lg" disabled={!id} onClick={() => goTo((index ?? 0) + 1)}
                    className={`rounded-xl bg-blue-600 font-semibold text-white hover:bg-blue-700 ${step ? "h-10 px-4" : "h-11 w-full"}`}>
                    {tr(!index ? "onboarding.start" : index === steps.length ? "tour.finish" : "tour.next")}
                  </Button>
                </div>
              </div>

              <Dialog.Close asChild>
                <Button variant="ghost" size="icon" aria-label={tr("tour.close")} className={`absolute right-3.5 top-3.5 rounded-full ${step ? "text-muted-foreground" : "text-white hover:bg-white/15 hover:text-white"}`}>
                  <X className="size-5" />
                </Button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </GuestTourContext.Provider>
  );
}
