import { Navigate, useParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

import type { loadBoardGraph } from "@/server/views/board-graph";
import { BoardCardModalFromUrl } from "@/app/(platform)/(dashboard)/board/[boardId]/_components/board-card-modal-from-url";
import { BoardGraphView } from "@/app/(platform)/(dashboard)/board/[boardId]/graph/_components/board-graph-view";
import { useGuestTour } from "@/components/onboarding/guest-tour";
import { ViewSkeleton } from "@/components/view-skeleton";
import type { GraphPlan } from "@/lib/boards/graph-plan";
import { tr } from "@/lib/i18n";

import { useView, viewQueryOptions } from "../lib/use-view";
import { isUnavailableViewError } from "@/lib/fetcher";

type View = Awaited<ReturnType<typeof loadBoardGraph>>;

export default function BoardGraphRoute() {
  const { boardId } = useParams<{ boardId: string }>();
  const queryClient = useQueryClient();
  const previewPlan = useGuestTour().target === "plan";
  const { data, isError, error, refetch } = useView<View>(`/board/${boardId}/graph`);
  const updatePlan = (plan: GraphPlan) => {
    const { queryKey } = viewQueryOptions<View>(`/board/${boardId}/graph`);
    // Giữ kế hoạch mới khi quay lại tab, kể cả lúc request lưu chưa hoàn tất.
    void queryClient.cancelQueries({ queryKey, exact: true });
    queryClient.setQueryData<View>(queryKey, (current) =>
      current && !current.redirect ? { ...current, plan } : current,
    );
  };

  if (isError && (!data || isUnavailableViewError(error))) {
    return (
      <div role="alert" className="p-4">
        <p className="text-sm text-neutral-700">{tr("route.graphLoadError")}</p>
        <button type="button" className="mt-3 text-sm underline" onClick={() => void refetch()}>
          {tr("route.retry")}
        </button>
      </div>
    );
  }
  if (!data) return <ViewSkeleton variant="canvas" />;
  if (data.redirect) return <Navigate to={data.redirect} replace />;

  // The guest tour shows the day-by-day plan without saving it.
  const plan: GraphPlan | null = previewPlan
    ? { arranged: data.plan?.arranged ?? "auto", range: "week", aiOrder: data.plan?.aiOrder ?? null }
    : data.plan;

  return (
    <div className="h-full p-4">
      <BoardCardModalFromUrl />
      <BoardGraphView
        boardId={data.boardId}
        boardTitle={data.boardTitle}
        plan={plan}
        onPlanChange={updatePlan}
        lists={data.lists}
        boardMembers={data.boardMembers}
        currentUserId={data.currentUserId}
        currentBoardMemberId={data.currentBoardMemberId}
        currentMemberRole={data.currentMemberRole}
      />
    </div>
  );
}
