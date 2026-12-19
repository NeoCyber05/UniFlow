import "server-only";

import { CardKind, Prisma } from "@prisma/client";

import { toTaskDeadlineStorage, toTaskScheduleStorage } from "@/lib/cards/task-schedule-storage";
import type { CourseColorKey } from "@/lib/courses/course-colors";
import { db } from "@/lib/db";
import { resolveCurrentWorkspaceBoardId } from "@/lib/my-tasks/current-workspace-board";
import { serializeNoteBlocks, type NoteBlock } from "@/lib/notes/blocks";
import { syncNoteDeadlines } from "@/lib/notes/server";

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** YYYY-MM-DD in Asia/Ho_Chi_Minh regardless of server timezone. */
const vnDateKey = (base: Date, dayOffset = 0): string =>
  new Date(base.getTime() + VN_OFFSET_MS + dayOffset * DAY_MS).toISOString().slice(0, 10);

/** ISO datetime string with explicit +07:00 offset. */
const vnIso = (base: Date, dayOffset: number, time = "23:59"): string =>
  `${vnDateKey(base, dayOffset)}T${time}:00+07:00`;

const DEMO_COURSES: { name: string; code: string; credits: number; color: CourseColorKey }[] = [
  { name: "Giải tích 2", code: "MI1121", credits: 3, color: "violet" },
  { name: "Lập trình hướng đối tượng", code: "IT3100", credits: 2, color: "sky" },
  { name: "Cấu trúc dữ liệu & Giải thuật", code: "IT3011", credits: 2, color: "emerald" },
  { name: "ITSS bằng tiếng Nhật 2", code: "IT4501", credits: 3, color: "rose" },
  { name: "Cơ sở dữ liệu", code: "IT3090", credits: 3, color: "amber" },
  { name: "Tiếng Anh chuyên ngành", code: "FL1100", credits: 3, color: "teal" },
];

const LABEL_TITLES_BY_COLOR: Record<string, string> = {
  "#f87171": "Gấp",
  "#fb923c": "Đồ án",
  "#facc15": "Ôn thi",
  "#4ade80": "Thực hành",
  "#c084fc": "Nhóm",
  "#60a5fa": "Cá nhân",
};

const DEMO_LISTS = ["Cần làm", "Đang làm", "Chờ nộp / Duyệt", "Hoàn thành"] as const;

type DemoChecklist = { title: string; items: { title: string; done?: boolean }[] };

type DemoCard = {
  key: string;
  title: string;
  listIndex: number;
  courseCode: string | null;
  kind?: CardKind;
  description?: string;
  labels?: string[];
  startInDays?: number;
  dueInDays?: number;
  dueTime?: string;
  schedule?: { inDays: number; start: string; end: string };
  isCompleted?: boolean;
  isImportant?: boolean;
  pinMyDay?: boolean;
  repeatUnit?: string;
  repeatEvery?: number;
  checklist?: DemoChecklist;
};

const DEMO_CARDS: DemoCard[] = [
  // --- Overdue (2) ---
  {
    key: "overdue-recursion",
    title: "Nộp bài tập đệ quy & quay lui",
    listIndex: 0,
    courseCode: "IT3011",
    description: "Hoàn thành 3 bài toán N-Queens, Sudoku và sinh hoán vị. Nộp file `.cpp` kèm giải thích độ phức tạp thời gian.",
    labels: ["Gấp", "Thực hành"],
    dueInDays: -2,
    dueTime: "23:59",
    isImportant: true,
  },
  {
    key: "overdue-usecase",
    title: "Chỉnh sửa sơ đồ Use Case tuần 6",
    listIndex: 0,
    courseCode: "IT4501",
    description: "Cập nhật luồng Guest Demo Mode và bổ sung actor *Khách dùng thử* theo góp ý của thầy.",
    labels: ["Gấp", "Nhóm"],
    dueInDays: -1,
    dueTime: "18:00",
  },

  // --- Today (4) ---
  {
    key: "today-mvp-demo",
    title: "Hoàn thiện slide & demo MVP UniFlow",
    listIndex: 1,
    courseCode: "IT4501",
    description: [
      "Chuẩn bị bài thuyết trình **3 phút** trên lớp với kịch bản trải nghiệm nhanh cho mọi người.",
      "",
      "- Mở link `/try` để vào thẳng bản dùng thử không cần đăng nhập",
      "- Trình diễn Kanban, Lịch, Sơ đồ phụ thuộc & Ghi chú liên kết task",
      "- Demo Trợ lý AI hỏi `@Gmail` / `@Slack` / `@Calendar` từ dữ liệu mẫu",
    ].join("\n"),
    labels: ["Gấp", "Đồ án"],
    startInDays: -1,
    dueInDays: 0,
    dueTime: "16:30",
    schedule: { inDays: 0, start: "14:00", end: "16:00" },
    isImportant: true,
    pinMyDay: true,
    checklist: {
      title: "Kịch bản demo 3 phút",
      items: [
        { title: "Kiểm tra link dùng thử `/try` trên điện thoại & laptop", done: true },
        { title: "Chuẩn bị dữ liệu mẫu đa dạng (môn học, lịch, ghi chú)", done: true },
        { title: "Tập nói phần tổng quan & điểm khác biệt (45 giây)", done: false },
        { title: "Test hỏi AI: @Gmail tuần này có deadline gì?", done: false },
      ],
    },
  },
  {
    key: "today-oop-lab3",
    title: "Nộp Lab 3 - Đa hình & Interface",
    listIndex: 0,
    courseCode: "IT3100",
    description: "Thiết kế hệ thống thanh toán đa phương thức bằng Java `interface` và `abstract class`.",
    labels: ["Thực hành"],
    dueInDays: 0,
    dueTime: "23:59",
    schedule: { inDays: 0, start: "10:00", end: "11:30" },
    pinMyDay: true,
    checklist: {
      title: "Yêu cầu nộp bài",
      items: [
        { title: "Cài đặt PaymentMethod interface & 3 lớp con", done: true },
        { title: "Viết unit test với JUnit cho các trường hợp biên", done: false },
        { title: "Đẩy code lên GitHub Classroom và kiểm tra CI", done: false },
      ],
    },
  },
  {
    key: "today-calculus-review",
    title: "Ôn công thức tích phân bội & đường",
    listIndex: 0,
    courseCode: "MI1121",
    description: "Tóm tắt công thức đổi biến tọa độ cực/trụ và làm 5 bài mẫu từ đề thi các năm trước.",
    labels: ["Ôn thi"],
    dueInDays: 0,
    dueTime: "22:00",
    schedule: { inDays: 0, start: "19:30", end: "21:00" },
  },
  {
    key: "today-jogging",
    title: "Chạy bộ 30 phút quanh hồ Bách Khoa",
    listIndex: 0,
    courseCode: null,
    description: "Giữ sức khỏe và thư giãn sau giờ học.",
    labels: ["Cá nhân"],
    dueInDays: 0,
    dueTime: "18:30",
    schedule: { inDays: 0, start: "17:30", end: "18:00" },
    repeatUnit: "weekday",
    repeatEvery: 1,
  },

  // --- Upcoming (7) ---
  {
    key: "upcoming-mvp-url",
    title: "Nộp URL bản MVP Phase 1 lên Slack thầy Kimura",
    listIndex: 2,
    courseCode: "IT4501",
    description: "Gửi link deploy bản MVP vào thread nộp bài trên kênh `#hust_itssinjapanese2-k68` trước giờ vào lớp 1 tiếng.",
    labels: ["Gấp", "Nhóm"],
    dueInDays: 1,
    dueTime: "13:10",
    isImportant: true,
    pinMyDay: true,
  },
  {
    key: "upcoming-db-erd",
    title: "Thiết kế ERD & chuẩn hóa 3NF hệ thống thư viện",
    listIndex: 1,
    courseCode: "IT3090",
    description: "Xác định thực thể, khóa chính/ngoại và giải thích vì sao lược đồ đạt chuẩn 3NF.",
    labels: ["Đồ án"],
    startInDays: -1,
    dueInDays: 2,
    dueTime: "23:59",
    isImportant: true,
    checklist: {
      title: "Các bước thiết kế",
      items: [
        { title: "Thu thập yêu cầu nghiệp vụ mượn/trả sách", done: true },
        { title: "Vẽ sơ đồ ERD trên dbdiagram.io", done: true },
        { title: "Kiểm tra phụ thuộc hàm & chuẩn hóa 3NF", done: false },
        { title: "Xuất script DDL tạo bảng PostgreSQL", done: false },
      ],
    },
  },
  {
    key: "upcoming-rbtree",
    title: "Cài đặt cây Đỏ-Đen & benchmark tốc độ",
    listIndex: 1,
    courseCode: "IT3011",
    description: "So sánh thời gian chèn/tìm kiếm với 100.000 phần tử ngẫu nhiên và tăng dần.",
    labels: ["Thực hành"],
    startInDays: -2,
    dueInDays: 3,
    dueTime: "23:59",
    checklist: {
      title: "Test cases",
      items: [
        { title: "Cài đặt thao tác xoay trái / xoay phải", done: true },
        { title: "Kiểm tra bất biến màu sau khi xóa node", done: false },
        { title: "Xuất biểu đồ so sánh thời gian chạy", done: false },
      ],
    },
  },
  {
    key: "upcoming-speaking",
    title: "Luyện Speaking chủ đề AI in Education",
    listIndex: 0,
    courseCode: "FL1100",
    description: "Chuẩn bị dàn ý 2 phút + 5 từ vựng học thuật chủ đề công nghệ giáo dục.",
    labels: ["Ôn thi"],
    dueInDays: 4,
    dueTime: "20:00",
  },
  {
    key: "upcoming-db-sql",
    title: "Viết truy vấn SQL & tối ưu Index",
    listIndex: 0,
    courseCode: "IT3090",
    description: "Hoàn thành 10 câu truy vấn nâng cao (JOIN, Window Function, CTE) và đọc `EXPLAIN ANALYZE`.",
    labels: ["Đồ án"],
    startInDays: 2,
    dueInDays: 5,
    dueTime: "23:59",
  },
  {
    key: "upcoming-tree-report",
    title: "Viết báo cáo so sánh AVL vs Red-Black Tree",
    listIndex: 0,
    courseCode: "IT3011",
    description: "Tổng hợp số liệu benchmark, vẽ bảng so sánh chiều cao cây và trường hợp ứng dụng thực tế.",
    labels: ["Thực hành"],
    startInDays: 3,
    dueInDays: 6,
    dueTime: "23:59",
  },
  {
    key: "upcoming-calculus-outline",
    title: "Tổng hợp đề cương giữa kỳ Giải tích 2",
    listIndex: 0,
    courseCode: "MI1121",
    description: "Gom lý thuyết, dạng bài trọng tâm và danh sách lỗi sai thường gặp khi tính cận tích phân.",
    labels: ["Ôn thi"],
    startInDays: 1,
    dueInDays: 8,
    dueTime: "21:00",
  },

  // --- Class Events (2) ---
  {
    key: "event-itss",
    title: "Lớp ITSS Japanese 2 — D9-401",
    listIndex: 0,
    courseCode: "IT4501",
    kind: CardKind.EVENT,
    description: "Buổi trình bày và góp ý chéo bản MVP (Phase 1).",
    schedule: { inDays: 0, start: "09:15", end: "11:45" },
  },
  {
    key: "event-db-lab",
    title: "Thực hành Cơ sở dữ liệu — TC-304",
    listIndex: 0,
    courseCode: "IT3090",
    kind: CardKind.EVENT,
    description: "Chấm tiến độ sơ đồ ERD và thực hành tối ưu truy vấn.",
    schedule: { inDays: 1, start: "13:30", end: "16:00" },
  },

  // --- Completed (3) ---
  {
    key: "done-repo-setup",
    title: "Khởi tạo repo & cấu trúc dự án UniFlow",
    listIndex: 3,
    courseCode: "IT4501",
    labels: ["Đồ án"],
    dueInDays: -5,
    dueTime: "23:59",
    isCompleted: true,
  },
  {
    key: "done-calculus-ch1",
    title: "Hoàn thành bài tập chương 1 - Giới hạn",
    listIndex: 3,
    courseCode: "MI1121",
    labels: ["Ôn thi"],
    dueInDays: -3,
    dueTime: "23:59",
    isCompleted: true,
  },
  {
    key: "done-oop-lab2",
    title: "Lab 2 - Kế thừa & đóng gói",
    listIndex: 3,
    courseCode: "IT3100",
    labels: ["Thực hành"],
    dueInDays: -1,
    dueTime: "23:59",
    isCompleted: true,
  },
];

const DEMO_DEPENDENCIES: [string, string][] = [
  ["today-mvp-demo", "upcoming-mvp-url"],
  ["upcoming-db-erd", "upcoming-db-sql"],
  ["upcoming-rbtree", "upcoming-tree-report"],
];

/**
 * Seed a rich, diverse demo workspace for an anonymous guest user.
 * Idempotent: returns `{ boardId, seeded: false }` if the board already has any list.
 */
export const seedGuestWorkspace = async (
  userId: string,
  now = new Date(),
): Promise<{ boardId: string; seeded: boolean }> => {
  const boardId = await resolveCurrentWorkspaceBoardId(userId);
  if (!boardId) {
    throw new Error("Không thể khởi tạo bảng làm việc cho chế độ dùng thử.");
  }

  const existingLists = await db.list.count({ where: { boardId } });
  if (existingLists > 0) {
    return { boardId, seeded: false };
  }

  try {
    const seeded = await db.$transaction(async (tx) => {
      // Re-check inside transaction to avoid duplicate seeding on parallel requests.
      if ((await tx.list.count({ where: { boardId } })) > 0) {
        return false;
      }

      // 1. Update existing default board labels with meaningful Vietnamese titles.
      const existingLabels = await tx.label.findMany({ where: { boardId } });
      const labelIdByTitle = new Map<string, string>();
      for (const label of existingLabels) {
        const title = LABEL_TITLES_BY_COLOR[label.color.toLowerCase()];
        if (title) {
          await tx.label.update({ where: { id: label.id }, data: { title } });
          labelIdByTitle.set(title, label.id);
        } else if (label.title) {
          labelIdByTitle.set(label.title, label.id);
        }
      }
      for (const [color, title] of Object.entries(LABEL_TITLES_BY_COLOR)) {
        if (!labelIdByTitle.has(title)) {
          const created = await tx.label.create({ data: { boardId, color, title } });
          labelIdByTitle.set(title, created.id);
        }
      }

      // 2. Upsert 6 demo courses.
      const courseIdByCode = new Map<string, string>();
      for (const [index, course] of DEMO_COURSES.entries()) {
        const saved = await tx.course.upsert({
          where: { boardId_name: { boardId, name: course.name } },
          update: {},
          create: { ...course, boardId, order: index + 1 },
        });
        courseIdByCode.set(course.code, saved.id);
      }

      // 3. Create 4 Kanban lists.
      const listIds: string[] = [];
      for (const [index, title] of DEMO_LISTS.entries()) {
        const list = await tx.list.create({
          data: { boardId, title, order: index + 1 },
          select: { id: true },
        });
        listIds.push(list.id);
      }

      // 4. Create 18 diverse cards with deadlines, schedules, labels, checklists, and user state.
      const cardIdByKey = new Map<string, string>();
      const orderByList = new Map<number, number>();

      for (const card of DEMO_CARDS) {
        const nextOrder = (orderByList.get(card.listIndex) ?? 0) + 1;
        orderByList.set(card.listIndex, nextOrder);

        const deadline = card.dueInDays !== undefined
          ? toTaskDeadlineStorage({
              dueDate: vnIso(now, card.dueInDays, card.dueTime ?? "23:59"),
              deadlineOn: vnDateKey(now, card.dueInDays),
            })
          : { dueDate: null, deadlineOn: null };

        const schedule = card.schedule
          ? toTaskScheduleStorage({
              scheduledOn: vnDateKey(now, card.schedule.inDays),
              scheduledStartAt: vnIso(now, card.schedule.inDays, card.schedule.start),
              scheduledEndAt: vnIso(now, card.schedule.inDays, card.schedule.end),
            })
          : { scheduledOn: null, scheduledStartAt: null, scheduledEndAt: null };

        const created = await tx.card.create({
          data: {
            title: card.title,
            listId: listIds[card.listIndex],
            order: nextOrder,
            kind: card.kind ?? CardKind.TASK,
            description: card.description ?? null,
            courseId: card.courseCode ? courseIdByCode.get(card.courseCode) ?? null : null,
            startDate: card.startInDays !== undefined ? new Date(vnIso(now, card.startInDays, "08:00")) : null,
            ...deadline,
            ...schedule,
            isCompleted: card.isCompleted ?? false,
            repeatUnit: card.repeatUnit ?? null,
            repeatEvery: card.repeatEvery ?? null,
          },
          select: { id: true },
        });
        cardIdByKey.set(card.key, created.id);

        if (card.labels?.length) {
          const labelRows = card.labels
            .map((title) => labelIdByTitle.get(title))
            .filter((id): id is string => Boolean(id))
            .map((labelId) => ({ cardId: created.id, labelId }));
          if (labelRows.length) {
            await tx.cardLabel.createMany({ data: labelRows, skipDuplicates: true });
          }
        }

        if (card.isImportant || card.pinMyDay) {
          await tx.cardUserState.create({
            data: {
              cardId: created.id,
              userId,
              isImportant: Boolean(card.isImportant),
              myDayAt: card.pinMyDay ? now : null,
            },
          });
        }

        if (card.checklist) {
          const checklist = await tx.checklist.create({
            data: { cardId: created.id, title: card.checklist.title, order: 1 },
            select: { id: true },
          });
          await tx.checklistItem.createMany({
            data: card.checklist.items.map((item, idx) => ({
              checklistId: checklist.id,
              title: item.title,
              isCompleted: Boolean(item.done),
              order: idx + 1,
            })),
          });
        }
      }

      // 5. Create 3 card dependencies for the Graph / Sơ đồ view.
      for (const [blockerKey, blockedKey] of DEMO_DEPENDENCIES) {
        const blockerCardId = cardIdByKey.get(blockerKey);
        const blockedCardId = cardIdByKey.get(blockedKey);
        if (blockerCardId && blockedCardId) {
          await tx.cardDependency.create({
            data: { blockerCardId, blockedCardId },
          });
        }
      }

      // 6. Seed 3 rich NotePages (linked tasks + synced deadline block).
      const mvpCardId = cardIdByKey.get("today-mvp-demo");
      const erdCardId = cardIdByKey.get("upcoming-db-erd");

      const notePages: { title: string; icon: string; isFavorite: boolean; blocks: NoteBlock[] }[] = [
        {
          title: "Kế hoạch Demo MVP UniFlow (ITSS 2)",
          icon: "🚀",
          isFavorite: true,
          blocks: [
            { id: "mvp-h1", type: "heading", level: 1, text: "Kịch bản trải nghiệm 3 phút trên lớp" },
            {
              id: "mvp-callout",
              type: "callout",
              text: "Mục tiêu: giúp cả lớp bấm 1 link là dùng thử ngay, không mất thời gian đăng nhập và thấy trọn vẹn giá trị AI + đồng bộ công việc.",
            },
            { id: "mvp-todo-1", type: "todo", checked: true, text: "Gửi link /try để mọi người vào thẳng bảng Kanban mẫu" },
            { id: "mvp-todo-2", type: "todo", checked: true, text: "Xem nhanh Lịch, Dòng thời gian (Timeline) và Sơ đồ phụ thuộc (Graph)" },
            { id: "mvp-todo-3", type: "todo", checked: false, text: "Mở Trợ lý AI và hỏi @Gmail hoặc @Slack tuần này có deadline gì" },
            { id: "mvp-todo-4", type: "todo", checked: false, text: "Bấm Đồng ý để AI tạo thẻ deadline trực tiếp vào bảng" },
            ...(mvpCardId ? [{ id: "mvp-task-link", type: "task" as const, taskId: mvpCardId }] : []),
            { id: "mvp-b1", type: "bullet", text: "Điểm mạnh: dữ liệu riêng từng Guest, không đè nhau khi cả lớp cùng test." },
            { id: "mvp-b2", type: "bullet", text: "Trợ lý AI chạy thật trên Gemini, đọc dữ liệu mẫu từ 6 ứng dụng kết nối." },
          ],
        },
        {
          title: "Đề cương ôn giữa kỳ Giải tích 2",
          icon: "📐",
          isFavorite: true,
          blocks: [
            { id: "gt2-h1", type: "heading", level: 1, text: "Nội dung trọng tâm MI1121" },
            { id: "gt2-b1", type: "bullet", text: "Chương 1: Hàm nhiều biến, đạo hàm riêng, vi phân toàn phần & cực trị" },
            { id: "gt2-b2", type: "bullet", text: "Chương 2: Tích phân bội hai, đổi biến tọa độ cực" },
            { id: "gt2-b3", type: "bullet", text: "Chương 3: Tích phân đường loại 1 và loại 2, công thức Green" },
            { id: "gt2-callout", type: "callout", text: "Lưu ý: Thi giữa kỳ phòng D3-201 lúc 09:00, mang máy tính cầm tay và thẻ sinh viên." },
            {
              id: "gt2-deadline",
              type: "deadline",
              text: "Hoàn tất đề cương & làm thử 2 đề giữa kỳ MI1121",
              dueAt: vnIso(now, 8, "21:00"),
              reminder: "1440",
              checked: false,
            },
          ],
        },
        {
          title: "Ghi chú thiết kế CSDL & SQL (IT3090)",
          icon: "🗄️",
          isFavorite: false,
          blocks: [
            { id: "db-h1", type: "heading", level: 1, text: "Checklist chuẩn hóa 3NF cho đồ án thư viện" },
            { id: "db-n1", type: "numbered", text: "1NF: Mỗi ô chỉ chứa giá trị nguyên tử, không có nhóm lặp." },
            { id: "db-n2", type: "numbered", text: "2NF: Loại bỏ phụ thuộc bộ phận vào một phần khóa chính." },
            { id: "db-n3", type: "numbered", text: "3NF: Loại bỏ phụ thuộc bắc cầu giữa các thuộc tính không khóa." },
            ...(erdCardId ? [{ id: "db-task-link", type: "task" as const, taskId: erdCardId }] : []),
            { id: "db-quote", type: "quote", text: "Đừng quên chạy EXPLAIN ANALYZE trước và sau khi đánh composite index cho bảng Phiếu mượn." },
          ],
        },
      ];

      for (const page of notePages) {
        const content = serializeNoteBlocks(page.blocks);
        const createdPage = await tx.notePage.create({
          data: {
            userId,
            title: page.title,
            icon: page.icon,
            isFavorite: page.isFavorite,
            content,
          },
          select: { id: true },
        });
        await syncNoteDeadlines(tx, { userId, pageId: createdPage.id, content });
      }

      // 7. Seed 1 sample recurring assistant routine (disabled by default).
      await tx.agentRoutine.create({
        data: {
          userId,
          title: "Bản tin deadline sáng 07:30",
          prompt: "Tổng hợp các việc quá hạn, deadline hôm nay và đề xuất 3 việc nên ưu tiên trước.",
          minuteOfDay: 450,
          weekdays: [1, 2, 3, 4, 5],
          timeZone: "Asia/Ho_Chi_Minh",
          enabled: false,
        },
      });

      return true;
    }, { timeout: 20_000 });

    return { boardId, seeded };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { boardId, seeded: false };
    }
    throw error;
  }
};
