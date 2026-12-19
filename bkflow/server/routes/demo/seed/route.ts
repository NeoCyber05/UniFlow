import { auth } from "@/server/auth";
import { seedGuestWorkspace } from "@/lib/demo/seed-guest";
import { logger } from "@/lib/logger";

const ROUTE = "/api/demo/seed";

/** Seed rich sample workspace data for anonymous guest demo sessions (idempotent). */
export async function POST() {
  const { userId, user } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });
  if (!user?.isAnonymous) {
    return Response.json({ error: "Chỉ khả dụng cho chế độ dùng thử." }, { status: 403 });
  }

  const startedAt = Date.now();
  try {
    const result = await seedGuestWorkspace(userId);
    console.info("[DEMO_SEED]", { userId, seeded: result.seeded, ms: Date.now() - startedAt });
    return Response.json(result);
  } catch (error) {
    logger.error("[DEMO_SEED_ERROR]", error, { route: ROUTE, ms: Date.now() - startedAt });
    return Response.json({ error: "Không khởi tạo được dữ liệu mẫu." }, { status: 500 });
  }
}
