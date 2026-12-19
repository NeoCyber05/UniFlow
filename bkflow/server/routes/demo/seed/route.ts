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

  try {
    const result = await seedGuestWorkspace(userId);
    return Response.json(result);
  } catch (error) {
    logger.error("[DEMO_SEED_ERROR]", error, { route: ROUTE });
    return Response.json({ error: "Không khởi tạo được dữ liệu mẫu." }, { status: 500 });
  }
}
