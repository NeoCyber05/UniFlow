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

  const res = await fetch("/api/demo/seed", { method: "POST" });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || "Không khởi tạo được dữ liệu mẫu.");
  }

  const payload = (await res.json()) as { boardId?: string };
  return { destination: payload.boardId ? `/board/${payload.boardId}` : getStartPath() };
};
