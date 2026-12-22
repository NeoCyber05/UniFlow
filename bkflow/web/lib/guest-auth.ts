import { getStartPath } from "./local-prefs";
import { supabase } from "./supabase";

let seeding: Promise<{ boardId?: string }> | undefined;

// Signing in remounts the whole app (QueryProvider is keyed by user), so /try asks twice: share one request.
const seedDemo = () => {
  seeding ??= (async () => {
    const res = await fetch("/api/demo/seed", { method: "POST" });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(body?.error || "Không khởi tạo được dữ liệu mẫu.");
    }
    return (await res.json()) as { boardId?: string };
  })().finally(() => { seeding = undefined; });
  return seeding;
};

/**
 * Start (or resume) an anonymous guest demo session, seed sample workspace data,
 * and return the destination route (the task list of the seeded board when available).
 * `onSession` fires once signed in, before the seed request.
 */
export const startGuestSession = async (onSession?: () => void): Promise<{ destination: string; userId: string }> => {
  const existing = (await supabase.auth.getSession()).data.session;
  if (existing && !existing.user.is_anonymous) {
    return { destination: getStartPath(), userId: existing.user.id };
  }

  let userId = existing?.user.id;
  if (!userId) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.session) {
      throw error ?? new Error("Anonymous sign-in failed");
    }
    userId = data.session.user.id;
  }

  onSession?.();
  const payload = await seedDemo();
  return { destination: payload.boardId ? `/board/${payload.boardId}/list` : getStartPath(), userId };
};
