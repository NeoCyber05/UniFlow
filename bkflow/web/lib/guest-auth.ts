import { getStartPath } from "./local-prefs";
import { supabase } from "./supabase";

/**
 * Start (or resume) an anonymous guest demo session, seed sample workspace data,
 * and return the destination route (the seeded Kanban board when available).
 */
export const startGuestSession = async (): Promise<{ destination: string }> => {
  const existing = (await supabase.auth.getSession()).data.session;
  if (existing && !existing.user.is_anonymous) {
    return { destination: getStartPath() };
  }

  if (!existing) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.session) {
      throw error ?? new Error("Anonymous sign-in failed");
    }
  }

  try {
    const res = await fetch("/api/demo/seed", { method: "POST" });
    if (res.ok) {
      const payload = (await res.json()) as { boardId?: string };
      if (payload.boardId) {
        return { destination: `/board/${payload.boardId}` };
      }
    }
  } catch {
    // Graceful fallback: the app will still create an empty workspace lazily.
  }

  return { destination: getStartPath() };
};
