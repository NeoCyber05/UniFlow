import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useMatch, useNavigate } from "react-router";
import { useLocalStorage, useSessionStorage } from "usehooks-ts";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useMyTasksContext } from "@/hooks/use-my-tasks";
import { tr } from "@/lib/i18n";

const steps = [
  { target: "add", page: "list", hint: "tour.addHint" },
  { target: "capture", page: "list", hint: "tour.captureHint" },
  { target: "image", page: "list", hint: "tour.imageHint" },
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
      if (!panel || !cutout) return;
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
      const key = [left, top, right, bottom, w, h, panel.scrollHeight].join();
      if (key === previous) return;
      previous = key;

      const width = panel.offsetWidth;
      const above = top - 2 * gap;
      const below = h - bottom - 2 * gap;
      const placeBelow = below >= panel.scrollHeight || below >= above;
      const available = Math.max(above, below, Math.min(136, h - gap * 2));
      const height = Math.min(panel.scrollHeight, available);
      const x = Math.max(gap, Math.min(left, w - width - gap));
      const y = Math.max(gap, Math.min(placeBelow ? bottom + gap : top - height - gap, h - height - gap));
      Object.assign(cutout.style, {
        left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px`,
      });
      Object.assign(panel.style, {
        left: `${x}px`, top: `${y}px`, maxHeight: `${available}px`, transform: "none",
      });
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
    <GuestTourContext.Provider value={{ target, previewCapture: target === "capture" || target === "image" || target === "review", replay }}>
      {children}
      <Dialog.Root open={index !== null} onOpenChange={(open) => { if (!open) close(); }}>
        <Dialog.Portal>
          <Dialog.Overlay data-guest-tour className="fixed inset-0 z-[100] overflow-hidden">
            <div key={target} ref={hole} className="absolute size-0 rounded-xl shadow-[0_0_0_3px_rgba(125,211,252,0.55),0_0_0_200vmax_rgba(15,35,52,0.32)] outline-2 outline-white/90 dark:shadow-[0_0_0_200vmax_rgba(5,14,22,0.68)] dark:outline-sky-300" />
          </Dialog.Overlay>
          <Dialog.Content
            ref={card}
            aria-live="polite"
            onPointerDownOutside={(event) => event.preventDefault()}
            className="fixed z-[101] max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[440px] overflow-y-auto rounded-[18px] bg-white text-[#10283e] shadow-[0_16px_44px_-12px_rgba(15,35,52,0.32),0_2px_6px_rgba(15,35,52,0.10)] ring-1 ring-sky-950/5 outline-none dark:bg-slate-900 dark:text-slate-50 dark:ring-sky-200/20"
            style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
          >
            <div className="relative bg-linear-to-r from-sky-50 via-[#f5fbff] to-sky-50/60 px-4 py-3 sm:px-6 sm:py-4 dark:from-sky-950 dark:via-slate-900 dark:to-slate-900">
              <Dialog.Title className="pr-8 text-base font-semibold leading-6 tracking-tight sm:text-[17px]">
                {target ? tr(`tour.${target}`) : tr("tour.welcome")}
              </Dialog.Title>
              {index !== null && index > 0 && (
                <p className="mt-1 flex items-center gap-3 text-xs font-medium text-sky-700 dark:text-sky-200">
                  {tr("tour.step", { current: index, total: steps.length })}
                  <span aria-hidden className="flex gap-1">
                    {steps.map(({ target }, i) => (
                      <span key={target} className={i < index ? "h-1 w-3 rounded-full bg-sky-600 dark:bg-sky-300" : "h-1 w-3 rounded-full bg-sky-200 dark:bg-sky-800"} />
                    ))}
                  </span>
                </p>
              )}
              <Dialog.Close asChild>
                <Button variant="ghost" size="icon" aria-label={tr("tour.close")} className="absolute right-3 top-3 text-slate-500 dark:text-slate-300">
                  <X className="size-5" />
                </Button>
              </Dialog.Close>
            </div>
            <Dialog.Description className="border-b border-slate-100 px-4 py-3 text-sm leading-[1.6] text-slate-700 sm:px-6 sm:py-4 sm:text-[15px] dark:border-slate-800 dark:text-slate-200">
              {tr(step?.hint ?? "tour.intro")}
            </Dialog.Description>
            <div className="sticky bottom-0 flex flex-wrap items-center gap-2 bg-white px-4 py-2.5 sm:px-6 sm:py-3.5 dark:bg-slate-900">
              <label className={`mr-auto ${step ? "hidden sm:flex" : "flex"} min-h-8 cursor-pointer items-center gap-2 text-[13px] text-slate-600 dark:text-slate-300`}>
                <input type="checkbox" checked={mute} onChange={e => setMute(e.target.checked)} className="size-4 accent-sky-600" />
                {tr("tour.dontShow")}
              </label>
              <div className="ml-auto flex gap-2">
                {index !== null && index > 1 && (
                  <Button variant="outline" size="lg" className="border-slate-200 bg-white px-3 text-slate-600 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 dark:text-slate-200"
                    onClick={() => goTo(index - 1)}>{tr("common.back")}</Button>
                )}
                <Button size="lg" disabled={!id} onClick={() => goTo((index ?? 0) + 1)}
                  className="bg-sky-700 px-4 font-semibold text-white shadow-sm shadow-sky-900/20 hover:bg-sky-800 active:bg-sky-900">
                  {tr(!index ? "onboarding.start" : index === steps.length ? "tour.finish" : "tour.next")}
                </Button>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </GuestTourContext.Provider>
  );
}
