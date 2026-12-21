"use client";

import { BoardMember } from "@/types";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Label, List } from "@prisma/client";
import { AlertCircle, Plus } from "lucide-react";
import { useLocalStorage } from "usehooks-ts";

import { BoardFilters } from "@/app/(platform)/(dashboard)/board/[boardId]/_components/board-filters";
import { BoardImportantToggle } from "@/app/(platform)/(dashboard)/board/[boardId]/_components/board-important-toggle";
import { CourseFilterBar } from "@/components/courses/course-filter-bar";
import { QuickAddBar, type QuickAddDefaults } from "@/components/my-tasks/quick-add-bar";
import { TaskDetailPanel } from "@/components/my-tasks/task-detail-panel";
import { TaskGroupSection } from "@/components/my-tasks/task-group-section";
import { TodoInsights } from "@/components/my-tasks/todo-insights";
import { ViewSkeleton } from "@/components/view-skeleton";
import { useBoardCourses } from "@/hooks/use-board-courses";
import { useGuestTour } from "@/components/onboarding/guest-tour";
import { emptyBoardFilters, useBoardFilters } from "@/hooks/use-board-filters";
import { useTodoTasks } from "@/hooks/use-my-tasks";
import { useTaskPanelParam } from "@/hooks/use-task-panel-param";
import { filterableCardMatchesBoardFilters, PERSONAL_COURSE_FILTER } from "@/lib/boards/board-filters";
import { getListStatus } from "@/lib/boards/list-status";
import { fetcher } from "@/lib/fetcher";
import { intlDateFormat, tr } from "@/lib/i18n";
import { todoTaskMatchesFilters } from "@/lib/my-tasks/todo-filters";
import {
  boardTasksQueryKey,
  type MyTask,
  type MyTaskGroup,
  type TaskListResponse,
} from "@/lib/my-tasks/types";
import { cn } from "@/lib/utils";

const TODO_GROUPS_STORAGE_KEY = "uniflow:todo-groups";

const formatToday = () =>
  intlDateFormat({
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());

type ListGroupMode = "agenda" | "list";

type BoardListViewProps = {
  boardId: string;
  boardOrgId: string;
  isTeamBoard: boolean;
  canEdit: boolean;
  currentBoardMemberId?: string;
  /** Thành viên có thể được giao (không gồm VIEWER) — cho cú pháp +tên */
  assignableMembers: { userId: string; userName: string }[];
  lists: Pick<List, "id" | "title">[];
  members: Pick<BoardMember, "id" | "userName" | "userEmail" | "role">[];
  labels: Pick<Label, "id" | "title" | "color">[];
  /** Bảng workspace mới có lọc theo môn */
  showCourseFilter?: boolean;
  initialData?: TaskListResponse;
  error?: string;
};

const matchesFilters = (
  task: MyTask,
  filters: typeof emptyBoardFilters,
  currentBoardMemberId?: string,
) =>
  filterableCardMatchesBoardFilters(
    {
      listId: task.listId,
      dueDate: task.dueDate,
      isCompleted: task.isCompleted,
      assignees: task.assignees.map((assignee) => ({ boardMemberId: assignee.boardMemberId })),
      labels: task.labelIds.map((labelId) => ({ labelId })),
      courseId: task.course?.id ?? null,
      isImportant: task.isImportant,
    },
    filters,
    currentBoardMemberId,
  );

export const BoardListView = ({
  boardId,
  boardOrgId,
  isTeamBoard,
  canEdit,
  currentBoardMemberId,
  assignableMembers,
  lists,
  labels,
  showCourseFilter,
  initialData,
  error,
}: BoardListViewProps) => {
  const groupMode: ListGroupMode = isTeamBoard ? "list" : "agenda";

  const { taskId, openTask, closeTask } = useTaskPanelParam();
  const { courseOptions } = useBoardCourses(boardId);
  const filters = useBoardFilters((state) => state.filtersByBoardId[boardId] ?? emptyBoardFilters);
  const clearFilters = useBoardFilters((state) => state.clearFilters);

  const [openByGroup, setOpenByGroup] = useLocalStorage<Record<string, boolean>>(TODO_GROUPS_STORAGE_KEY, {});
  const [adding, setAdding] = useState(false);
  const { previewCapture } = useGuestTour();

  // Một ô thêm duy nhất, vào cột "Cần làm" (hoặc cột đầu); cột "Xong" không nhận việc mới
  const addableLists = lists.filter((list) => getListStatus(list.title) !== "done");
  const addTargets = addableLists.length > 0 ? addableLists : lists;
  const targetListId = (addTargets.find((list) => getListStatus(list.title) === "todo") ?? addTargets[0])?.id;

  // Dữ liệu theo cột Kanban
  const { data: listData } = useQuery<TaskListResponse>({
    queryKey: boardTasksQueryKey(boardId),
    queryFn: () => fetcher(`/api/boards/${boardId}/tasks`),
    initialData,
    enabled: groupMode === "list",
  });

  // Dữ liệu theo thời hạn (Agenda + Việc nhóm) cho học kỳ
  const agenda = useTodoTasks(boardId, undefined, !isTeamBoard);
  const agendaData = agenda.data;

  // Lọc theo cột; nhóm Xong chỉ gom việc đã tích từ mọi cột, cột "Xong" trống thì ẩn
  const doneGroupLabel = tr("boardList.doneGroup");
  const columnGroups = useMemo(() => {
    const open: MyTaskGroup[] = [];
    const done: MyTask[] = [];
    for (const group of listData?.groups ?? []) {
      const tasks = group.tasks.filter((task) => matchesFilters(task, filters, currentBoardMemberId));
      const pending = tasks.filter((task) => !task.isCompleted);
      done.push(...tasks.filter((task) => task.isCompleted));
      if (pending.length === 0 && getListStatus(group.label) === "done") continue;
      open.push({ ...group, tasks: pending });
    }
    return [...open, { key: "done", label: doneGroupLabel, collapsed: true, tasks: done }];
  }, [listData?.groups, filters, currentBoardMemberId, doneGroupLabel]);

  // Lọc theo thời hạn
  const allAgendaGroups = useMemo(() => agendaData?.groups ?? [], [agendaData?.groups]);
  const agendaGroups = useMemo(
    () =>
      allAgendaGroups.map((group) => ({
        ...group,
        tasks: group.tasks.filter((task) => todoTaskMatchesFilters(task, filters)),
      })),
    [allAgendaGroups, filters],
  );

  const hasAnyAgendaTask = allAgendaGroups.some((group) => group.tasks.length > 0);
  const hasVisibleAgendaTask = agendaGroups.some((group) => group.tasks.length > 0);
  const pendingAgendaGroups = agendaGroups.filter((group) => group.key !== "done" && group.tasks.length > 0);
  const pendingCount = pendingAgendaGroups.reduce((sum, group) => sum + group.tasks.length, 0);
  const overdueCount = agendaGroups.find((group) => group.key === "overdue")?.tasks.length ?? 0;
  const showInsights = !isTeamBoard && !taskId && hasAnyAgendaTask;

  const selectedCourseId = filters.selectedCourseIds.length === 1 ? filters.selectedCourseIds[0] : undefined;
  const quickAddDefaults: QuickAddDefaults = {
    myDayWhenNoDue: true,
    isImportant: filters.importantOnly,
    courseId: selectedCourseId && selectedCourseId !== PERSONAL_COURSE_FILTER ? selectedCourseId : undefined,
  };

  if (!isTeamBoard && !agendaData) {
    if (agenda.isError) return (
      <div role="alert" className="p-6 text-sm text-destructive">
        {tr("route.boardLoadError")} <button type="button" className="underline" onClick={() => void agenda.refetch()}>{tr("common.retry")}</button>
      </div>
    );
    return <ViewSkeleton variant="rows" />;
  }

  return (
    <div className="personal-workspace flex h-full items-start overflow-hidden">
      <div className="h-full min-w-0 flex-1 overflow-y-auto px-4 py-6 styled-scrollbar sm:px-6 lg:px-8">
        <div
          className={cn(
            "mx-auto",
            showInsights ? "max-w-6xl xl:grid xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start xl:gap-x-8 xl:gap-y-0" : "max-w-3xl",
          )}
        >
          <header className="glass-surface col-span-full mb-6 flex flex-col gap-4 rounded-xl border border-border px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="flex items-center gap-2 text-[28px] font-semibold tracking-tight text-foreground">
                {tr("boardList.title")}
              </h1>
              <p className="mt-1 text-sm text-neutral-500">
                <span className="capitalize">{formatToday()}</span>
                {!isTeamBoard && hasAnyAgendaTask && (
                  <>
                    {" · "}
                    {tr("boardList.pendingCount", { count: pendingCount })}
                    {overdueCount > 0 && (
                      <span className="rounded bg-[#f7eee8] px-1.5 font-medium text-[#855c48] dark:bg-[#35291f] dark:text-[#dab69f]">
                        {tr("boardList.overdueCount", { count: overdueCount })}
                      </span>
                    )}
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <div className="flex items-center gap-1.5">
                {showCourseFilter && <CourseFilterBar boardId={boardId} canEdit={canEdit} tone="light" />}
                <BoardImportantToggle boardId={boardId} tone="light" />
                <BoardFilters boardId={boardId} labels={labels} tone="light" />
              </div>
            </div>
          </header>

        <div className="min-w-0 space-y-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {canEdit && (adding || previewCapture ? (
            <QuickAddBar
              key={previewCapture ? "preview" : "draft"}
              variant="card"
              boardId={boardId}
              listId={targetListId}
              courses={isTeamBoard ? undefined : courseOptions}
              members={isTeamBoard ? assignableMembers : undefined}
              defaults={groupMode === "agenda" ? quickAddDefaults : undefined}
              placeholder={tr("boardList.quickAddPlaceholder")}
              onCancel={() => setAdding(false)}
            />
          ) : (
            <button
              data-tour="add"
              type="button"
              onClick={() => setAdding(true)}
              className="glass-row flex w-full items-center gap-2 rounded-lg border border-border px-4 py-3.5 text-left text-sm text-muted-foreground transition-colors hover:border-slate-400 hover:bg-card/95 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Plus className="h-4 w-4 text-slate-600" aria-hidden="true" />
              {tr("boardList.addTaskButton")}
            </button>
          ))}

          {groupMode === "agenda" ? (
            /* --- CHẾ ĐỘ 1: THEO THỜI HẠN / HÔM NAY / VIỆC NHÓM --- */
            <>
              {!hasAnyAgendaTask ? (
                <p className="glass-row rounded-lg border border-border py-10 text-center text-sm text-neutral-600">
                  {tr("boardList.emptyAgenda")}
                </p>
              ) : !hasVisibleAgendaTask ? (
                <div className="glass-row rounded-lg border border-border py-10 text-center text-sm text-neutral-600">
                  {tr("boardList.emptyFiltered")}{" "}
                  <button
                    type="button"
                    onClick={() => clearFilters(boardId)}
                    className="font-medium text-violet-600 hover:underline"
                  >
                    {tr("boardList.clearFilters")}
                  </button>
                </div>
              ) : (
                agendaGroups.map((group) => (
                  <TaskGroupSection
                    key={group.key}
                    group={group}
                    selectedTaskId={taskId}
                    onOpen={openTask}
                    isOpen={openByGroup[group.key] ?? !group.collapsed}
                    onOpenChange={(open) => setOpenByGroup((current) => ({ ...current, [group.key]: open }))}
                  />
                ))
              )}
            </>
          ) : (
            /* --- CHẾ ĐỘ 2: THEO CỘT KANBAN --- */
            <>
              {(listData?.groups ?? []).length === 0 && (
                <p className="glass-row rounded-lg border border-border py-10 text-center text-sm text-neutral-600">
                  {tr("boardList.emptyBoardLists")}
                </p>
              )}
              {columnGroups.map((group) => (
                <TaskGroupSection
                  key={group.key}
                  group={group}
                  selectedTaskId={taskId}
                  onOpen={openTask}
                  showAssignees={isTeamBoard}
                  showBoardChip={false}
                  showWhenEmpty={group.key !== "done"}
                  isOpen={openByGroup[group.key] ?? !group.collapsed}
                  onOpenChange={(open) => setOpenByGroup((current) => ({ ...current, [group.key]: open }))}
                />
              ))}
            </>
          )}
        </div>
        {showInsights && (
          <div className="glass-surface sticky top-0 hidden rounded-xl border border-border p-5 xl:block">
            <TodoInsights boardId={boardId} groups={agendaGroups} onOpen={openTask} />
          </div>
        )}
        </div>
      </div>

      {taskId && (
        <TaskDetailPanel
          taskId={taskId}
          onClose={closeTask}
          desktopClassName="top-0 h-full rounded-none border-0 border-l shadow-none"
        />
      )}
    </div>
  );
};
