import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n";

import { startGuestSession } from "../lib/guest-auth";
import { useTitle } from "../lib/use-title";
import "./auth-showcase.css";

const translateError = (msg: string): string => {
  if (msg.includes("Anonymous sign-ins are disabled")) return tr("auth.error.anonymousDisabled");
  if (msg.includes("rate limit")) return tr("auth.error.rateLimit");
  if (msg.includes("network")) return tr("auth.error.network");
  return msg;
};

/** Direct URL (/try) for one-click classroom demos: starts an anonymous session, seeds data, opens the board. */
export default function TryDemoRoute() {
  useTitle();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const startedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const launch = useCallback(async () => {
    setError(null);
    try {
      const { destination } = await startGuestSession();
      queryClient.clear();
      navigate(destination, { replace: true });
    } catch (cause) {
      const raw = cause instanceof Error ? cause.message : tr("auth.error.network");
      setError(translateError(raw));
    }
  }, [navigate, queryClient]);

  useEffect(() => {
    // Guard against React StrictMode double-mount creating two anonymous users.
    if (startedRef.current) return;
    startedRef.current = true;
    void launch();
  }, [launch]);

  return (
    <main className="auth-wash flex min-h-dvh w-full items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-border/80 bg-card/90 p-7 text-center shadow-xl shadow-black/5 backdrop-blur-xl">
        <div className="mb-5 flex items-center justify-center gap-2">
          <img src="/logo.svg" alt="" aria-hidden="true" className="size-9" />
          <span className="text-2xl font-bold tracking-tight text-foreground">UniFlow</span>
        </div>

        {error ? (
          <div className="space-y-4">
            <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-left text-xs text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span className="leading-relaxed">{error}</span>
            </div>
            <div className="flex flex-col gap-2">
              <Button type="button" onClick={() => void launch()} className="w-full cursor-pointer rounded-xl bg-violet-600 text-white hover:bg-violet-700">
                <RefreshCw className="mr-2 size-4" />
                {tr("auth.tryDemoRetry")}
              </Button>
              <Button asChild variant="ghost" className="w-full rounded-xl">
                <Link to="/sign-in">{tr("auth.tryDemoBackSignIn")}</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <Loader2 className="mx-auto size-7 animate-spin text-violet-600" aria-hidden="true" />
            <h1 className="text-lg font-semibold text-foreground">{tr("auth.tryDemoTitle")}</h1>
            <p className="text-xs leading-relaxed text-muted-foreground">{tr("auth.tryDemoSubtitle")}</p>
          </div>
        )}
      </div>
    </main>
  );
}
