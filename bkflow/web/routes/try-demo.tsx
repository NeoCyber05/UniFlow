import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Circle, Loader2, RefreshCw } from "lucide-react";

import { Robot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n";

import { startGuestSession } from "../lib/guest-auth";
import { useTitle } from "../lib/use-title";
import { viewQueryOptions } from "../lib/use-view";
import { TimetableBackdrop } from "./auth-showcase";

const translateError = (msg: string): string => {
  if (msg.includes("Anonymous sign-ins are disabled")) return tr("auth.error.anonymousDisabled");
  if (msg.includes("rate limit")) return tr("auth.error.rateLimit");
  if (msg.includes("network")) return tr("auth.error.network");
  return msg;
};

const STEPS = ["auth.tryStepSession", "auth.tryStepSeed", "auth.tryStepOpen"] as const;

// Preview of the seeded board: course code, colour, and the order each card lands in.
const COLUMNS = [
  { title: "auth.tryListTodo", color: "#2563eb", cards: [["IT3190", "#6d28d9", 0], ["IT4785", "#0369a1", 4], ["IT4409", "#b45309", 7]] },
  { title: "auth.tryListDoing", color: "#f59e0b", cards: [["IT4062", "#047857", 1], ["IT4992", "#c2410c", 5]] },
  { title: "auth.tryListReview", color: "#8b5cf6", cards: [["IT3323", "#0f766e", 2], ["IT4501", "#be123c", 6]] },
  { title: "auth.tryListDone", color: "#10b981", cards: [["IT4735", "#4338ca", 3]] },
] as const;

/** Direct URL (/try) for one-click classroom demos: starts an anonymous session, seeds data, opens the board. */
export default function TryDemoRoute() {
  useTitle();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const startedRef = useRef(false);
  const mountedRef = useRef(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const launch = useCallback(async () => {
    setError(null);
    setStep(0);
    try {
      const { destination, userId } = await startGuestSession(() => setStep(1));
      // Signing in remounts this page with a new query client; only the live copy may preload and navigate.
      if (!mountedRef.current) return;
      setStep(2);
      queryClient.clear();
      // Load the board behind this screen, so it opens filled in instead of on a grey skeleton. prefetchQuery never rejects.
      if (destination.startsWith("/board/")) {
        await Promise.all([
          queryClient.prefetchQuery(viewQueryOptions("/dashboard", userId)),
          queryClient.prefetchQuery(viewQueryOptions(destination.replace(/list$/, "layout"))),
          queryClient.prefetchQuery(viewQueryOptions(destination)),
        ]);
      }
      navigate(destination, { replace: true });
    } catch (cause) {
      const raw = cause instanceof Error ? cause.message : tr("auth.error.network");
      setError(translateError(raw));
    }
  }, [navigate, queryClient]);

  useEffect(() => {
    mountedRef.current = true;
    // Guard against React StrictMode double-mount creating two anonymous users.
    if (!startedRef.current) {
      startedRef.current = true;
      void launch();
    }
    return () => { mountedRef.current = false; };
  }, [launch]);

  return (
    <main className="auth-show try-show">
      <TimetableBackdrop />
      <div className="brand">
        <img src="/logo.svg" alt="" aria-hidden="true" />
        UniFlow
      </div>

      <div className="try-main">
        {error ? (
          <div className="w-full max-w-sm space-y-4 rounded-2xl bg-card p-6 text-foreground shadow-2xl">
            <div role="alert" className="flex items-start gap-2.5 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span className="leading-relaxed">{error}</span>
            </div>
            <div className="flex flex-col gap-2">
              <Button type="button" onClick={() => void launch()} className="h-11 w-full cursor-pointer rounded-xl bg-violet-600 text-white hover:bg-violet-700">
                <RefreshCw className="mr-2 size-4" />
                {tr("auth.tryDemoRetry")}
              </Button>
              <Button asChild variant="ghost" className="h-11 w-full rounded-xl">
                <Link to="/sign-in">{tr("auth.tryDemoBackSignIn")}</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="try-scene" aria-hidden="true">
              <Robot />
              <div className="try-board">
                {COLUMNS.map((column) => (
                  <div key={column.title} className="try-col" style={{ "--c": column.color } as CSSProperties}>
                    <h2>{tr(column.title)}</h2>
                    {[0, 1, 2].map((slot) => {
                      const card = column.cards[slot];
                      return (
                        <div key={slot} className="try-slot">
                          {card && step > 0 && (
                            <div
                              className="try-card"
                              style={{ "--c": card[1], animationDelay: step > 1 ? "0s" : `${card[2] * 0.45}s` } as CSSProperties}
                            >
                              <b>{card[0]}</b>
                              <i />
                              <i />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <h1 className="try-title">{tr("auth.tryDemoTitle")}</h1>
            <p className="try-sub">{tr("auth.tryDemoSubtitle")}</p>
            <p role="status" className="sr-only">{tr(STEPS[step])}</p>
            <ol className="try-steps">
              {STEPS.map((key, index) => {
                const state = index < step ? "done" : index === step ? "active" : "todo";
                return (
                  <li key={key} data-state={state}>
                    {state === "done" ? (
                      <CheckCircle2 aria-hidden="true" />
                    ) : state === "active" ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Circle aria-hidden="true" />
                    )}
                    {tr(key)}
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </main>
  );
}
