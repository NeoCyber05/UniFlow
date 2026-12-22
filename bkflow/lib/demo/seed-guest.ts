import "server-only";

import { randomUUID } from "node:crypto";
import { BoardType, CardKind, Prisma } from "@prisma/client";

import { defaultImages } from "@/constants/images";
import { toTaskDeadlineStorage, toTaskScheduleStorage } from "@/lib/cards/task-schedule-storage";
import type { CourseColorKey } from "@/lib/courses/course-colors";
import { db } from "@/lib/db";
import { serializeNoteBlocks, type NoteBlock } from "@/lib/notes/blocks";
import { extractNoteDeadlines } from "@/lib/notes/deadlines";
import { DEFAULT_WORKSPACE_TITLE } from "@/lib/workspaces";

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** YYYY-MM-DD in Asia/Ho_Chi_Minh regardless of server timezone. */
const vnDateKey = (base: Date, dayOffset = 0): string =>
  new Date(base.getTime() + VN_OFFSET_MS + dayOffset * DAY_MS).toISOString().slice(0, 10);

/** ISO datetime string with explicit +07:00 offset. */
const vnIso = (base: Date, dayOffset: number, time = "23:59"): string =>
  `${vnDateKey(base, dayOffset)}T${time}:00+07:00`;

const DEMO_COURSES: { name: string; code: string; credits: number; color: CourseColorKey }[] = [
  { name: "Học máy", code: "IT3190", credits: 3, color: "violet" },
  { name: "Lập trình Mobile", code: "IT4785", credits: 3, color: "sky" },
  { name: "Lập trình mạng", code: "IT4062", credits: 2, color: "emerald" },
  { name: "Công nghệ web", code: "IT4409", credits: 3, color: "amber" },
  { name: "Chương trình dịch", code: "IT3323", credits: 3, color: "teal" },
  { name: "IoT", code: "IT4735", credits: 3, color: "indigo" },
  { name: "Báo cáo nghiên cứu tốt nghiệp 2", code: "IT4992", credits: 4, color: "orange" },
  { name: "ITSS bằng tiếng Nhật 2", code: "IT4501", credits: 3, color: "rose" },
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
    key: "overdue-net",
    title: "Cấu hình socket đa luồng TCP/UDP (Lập trình mạng)",
    listIndex: 0,
    courseCode: "IT4062",
    description: "Xử lý đồng thời nhiều client kết nối và ghi log gói tin bằng Wireshark.",
    labels: ["Gấp", "Thực hành"],
    dueInDays: -1,
    dueTime: "23:59",
    isImportant: true,
  },
  {
    key: "overdue-ml-baseline",
    title: "Chạy lại baseline CNN cho tập dữ liệu ảnh",
    listIndex: 0,
    courseCode: "IT3190",
    description: "Cập nhật learning rate và lưu lại biểu đồ loss/accuracy để so sánh với MobileNet.",
    labels: ["Gấp", "Đồ án"],
    dueInDays: -2,
    dueTime: "18:00",
  },

  // --- Today (4) ---
  {
    key: "today-mvp-demo",
    title: "Hoàn thiện slide & demo MVP UniFlow (最終発表)",
    listIndex: 1,
    courseCode: "IT4501",
    description: [
      "Chuẩn bị bài thuyết trình **3 phút** trên lớp với kịch bản trải nghiệm nhanh.",
      "",
      "- Đặt tên slide theo mẫu `最終発表_火2_ABC`",
      "- Kiểm tra link `/try` để cả lớp vào thẳng bản dùng thử không cần đăng nhập",
      "- Demo Trợ lý AI hỏi `@Gmail`, `@Outlook`, `@Slack`, `@Teams`",
    ].join("\n"),
    labels: ["Gấp", "Đồ án"],
    startInDays: -1,
    dueInDays: 0,
    dueTime: "17:00",
    schedule: { inDays: 0, start: "14:00", end: "16:00" },
    isImportant: true,
    pinMyDay: true,
    checklist: {
      title: "Kịch bản demo 3 phút",
      items: [
        { title: "Kiểm tra nút dùng thử Guest & link `/try`", done: true },
        { title: "Chuẩn bị dữ liệu mẫu trên Gmail, Outlook, Slack, Teams", done: true },
        { title: "Hoàn thiện slide 最終発表_火2_ABC", done: false },
        { title: "Test hỏi AI: @Slack hạn nộp cuối kỳ là khi nào?", done: false },
      ],
    },
  },
  {
    key: "today-mobile-apk",
    title: "Đóng gói APK checkpoint & cache offline",
    listIndex: 0,
    courseCode: "IT4785",
    description: "Kiểm tra luồng mất mạng trên emulator và quay video dự phòng 2 phút.",
    labels: ["Thực hành"],
    dueInDays: 0,
    dueTime: "23:59",
    schedule: { inDays: 0, start: "10:00", end: "11:30" },
    pinMyDay: true,
    checklist: {
      title: "Yêu cầu checkpoint",
      items: [
        { title: "Build release APK trên Flutter", done: true },
        { title: "Kiểm tra cache cục bộ khi tắt Wi-Fi", done: false },
        { title: "Quay video demo 2 phút dự phòng", done: false },
      ],
    },
  },
  {
    key: "today-iot-wiring",
    title: "Test mạch cảm biến DHT22 & gửi dữ liệu MQTT",
    listIndex: 0,
    courseCode: "IT4735",
    description: "Kiểm tra sơ đồ nối dây ESP32 + DHT22 và xem dữ liệu nhảy realtime trên dashboard.",
    labels: ["Thực hành"],
    dueInDays: 0,
    dueTime: "21:30",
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
    key: "upcoming-itss-submit",
    title: "Báo cáo 最終発表 lên thread Slack (Slide + MVP + FB URL)",
    listIndex: 2,
    courseCode: "IT4501",
    description: "Nộp theo template của Vu Quang Nhat (20235800) trước 08:00 AM ngày 22/12. Không sửa slide sau khi nộp.",
    labels: ["Gấp", "Nhóm"],
    dueInDays: 3,
    dueTime: "08:00",
    isImportant: true,
    pinMyDay: true,
  },
  {
    key: "upcoming-ml-report",
    title: "Nộp báo cáo thực nghiệm Học máy (CNN vs MobileNet)",
    listIndex: 1,
    courseCode: "IT3190",
    description: "Tổng hợp precision/recall/F1-score, confusion matrix và link Jupyter Notebook.",
    labels: ["Đồ án"],
    startInDays: -1,
    dueInDays: 2,
    dueTime: "23:59",
    isImportant: true,
    checklist: {
      title: "Nội dung báo cáo",
      items: [
        { title: "Huấn luyện baseline CNN", done: true },
        { title: "Fine-tune MobileNetV2", done: true },
        { title: "Vẽ confusion matrix & phân tích lỗi", done: false },
        { title: "Xuất PDF và gắn link notebook", done: false },
      ],
    },
  },
  {
    key: "upcoming-compiler",
    title: "Hoàn thiện Lexer & Recursive Descent Parser",
    listIndex: 1,
    courseCode: "IT3323",
    description: "Nộp assignment Chương trình dịch lên Microsoft Teams, chuẩn bị tối thiểu 10 test case.",
    labels: ["Thực hành"],
    startInDays: -2,
    dueInDays: 3,
    dueTime: "23:59",
    checklist: {
      title: "Test cases",
      items: [
        { title: "Hoàn thành Lexer tokenizing từ khóa & toán tử", done: true },
        { title: "Viết 5 test case hợp lệ", done: false },
        { title: "Viết 5 test case báo lỗi cú pháp", done: false },
      ],
    },
  },
  {
    key: "upcoming-web-api",
    title: "Deploy Backend REST API & tài liệu Swagger",
    listIndex: 0,
    courseCode: "IT4409",
    description: "Kiểm tra CORS, validate đầu vào phía server và xác thực JWT cho các endpoint chính.",
    labels: ["Đồ án"],
    startInDays: 1,
    dueInDays: 4,
    dueTime: "23:59",
  },
  {
    key: "upcoming-grad-research",
    title: "Nộp bản thảo Báo cáo nghiên cứu tốt nghiệp 2",
    listIndex: 0,
    courseCode: "IT4992",
    description: "Xuất PDF bản thảo có chữ ký GVHD, rà soát trùng lặp và trích dẫn chuẩn IEEE.",
    labels: ["Ôn thi", "Đồ án"],
    startInDays: 0,
    dueInDays: 5,
    dueTime: "17:00",
    isImportant: true,
  },
  {
    key: "upcoming-iot-video",
    title: "Quay video demo hệ thống IoT ESP32 + MQTT Dashboard",
    listIndex: 0,
    courseCode: "IT4735",
    description: "Nộp assignment IoT trên Teams kèm sơ đồ nối dây và firmware.",
    labels: ["Nhóm"],
    startInDays: 2,
    dueInDays: 4,
    dueTime: "23:59",
  },
  {
    key: "upcoming-net-wireshark",
    title: "Hoàn thành báo cáo phân tích Wireshark & nộp Teams",
    listIndex: 0,
    courseCode: "IT4062",
    description: "Nén source code + file `.pcapng` theo định dạng `MSSV_NhomX.zip`.",
    labels: ["Thực hành"],
    startInDays: 0,
    dueInDays: 2,
    dueTime: "23:59",
  },

  // --- Class Events (2) ---
  {
    key: "event-mobile-cp",
    title: "Chấm checkpoint Mobile (IT4785) — B1-302",
    listIndex: 0,
    courseCode: "IT4785",
    kind: CardKind.EVENT,
    description: "Demo APK & xử lý offline cache trực tiếp với giảng viên.",
    schedule: { inDays: 1, start: "13:30", end: "15:30" },
  },
  {
    key: "event-itss-final",
    title: "Thuyết trình cuối kỳ ITSS Japanese 2 — D9-401",
    listIndex: 0,
    courseCode: "IT4501",
    kind: CardKind.EVENT,
    description: "最終発表 — mỗi nhóm có 3 phút cho cả lớp dùng thử MVP.",
    schedule: { inDays: 3, start: "09:15", end: "11:45" },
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
    key: "done-ml-dataset",
    title: "Tiền xử lý & chia tập train/val/test môn Học máy",
    listIndex: 3,
    courseCode: "IT3190",
    labels: ["Thực hành"],
    dueInDays: -3,
    dueTime: "23:59",
    isCompleted: true,
  },
  {
    key: "done-web-ui",
    title: "Hoàn thành giao diện frontend Công nghệ web",
    listIndex: 3,
    courseCode: "IT4409",
    labels: ["Đồ án"],
    dueInDays: -1,
    dueTime: "23:59",
    isCompleted: true,
  },
];

const DEMO_DEPENDENCIES: [string, string][] = [
  ["today-mvp-demo", "upcoming-itss-submit"],
  ["today-iot-wiring", "upcoming-iot-video"],
  ["overdue-net", "upcoming-net-wireshark"],
];

type SeedRowsInput = {
  userId: string;
  boardId: string;
  now: Date;
  labelIdByTitle: Map<string, string>;
  courseIdByCode: Map<string, string>;
  existingListIds?: string[];
};

const buildSeedRows = ({
  userId,
  boardId,
  now,
  labelIdByTitle,
  courseIdByCode,
  existingListIds,
}: SeedRowsInput) => {
  const listRows = existingListIds?.length
    ? existingListIds.map((id, index) => ({
        id,
        boardId,
        title: DEMO_LISTS[index] ?? `Cột ${index + 1}`,
        order: index + 1,
      }))
    : DEMO_LISTS.map((title, index) => ({
        id: randomUUID(),
        boardId,
        title,
        order: index + 1,
      }));
  const listIdAt = (index: number) => listRows[Math.min(index, listRows.length - 1)].id;

  const cardRows: Prisma.CardCreateManyInput[] = [];
  const cardLabelRows: Prisma.CardLabelCreateManyInput[] = [];
  const cardUserStateRows: Prisma.CardUserStateCreateManyInput[] = [];
  const checklistRows: Prisma.ChecklistCreateManyInput[] = [];
  const checklistItemRows: Prisma.ChecklistItemCreateManyInput[] = [];
  const cardIdByKey = new Map<string, string>();
  const orderByList = new Map<number, number>();

  for (const card of DEMO_CARDS) {
    const nextOrder = (orderByList.get(card.listIndex) ?? 0) + 1;
    orderByList.set(card.listIndex, nextOrder);

    const cardId = randomUUID();
    cardIdByKey.set(card.key, cardId);

    const deadline = card.dueInDays !== undefined
      ? toTaskDeadlineStorage({
          dueDate: vnIso(now, card.dueInDays, card.dueTime ?? "23:59"),
          deadlineOn: null,
        })
      : { dueDate: null, deadlineOn: null };

    const schedule = card.schedule
      ? toTaskScheduleStorage({
          scheduledOn: null,
          scheduledStartAt: vnIso(now, card.schedule.inDays, card.schedule.start),
          scheduledEndAt: vnIso(now, card.schedule.inDays, card.schedule.end),
        })
      : { scheduledOn: null, scheduledStartAt: null, scheduledEndAt: null };

    cardRows.push({
      id: cardId,
      title: card.title,
      listId: listIdAt(card.listIndex),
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
    });

    if (card.labels?.length) {
      for (const title of card.labels) {
        const labelId = labelIdByTitle.get(title);
        if (labelId) {
          cardLabelRows.push({ cardId, labelId });
        }
      }
    }

    if (card.isImportant || card.pinMyDay) {
      cardUserStateRows.push({
        cardId,
        userId,
        isImportant: Boolean(card.isImportant),
        myDayAt: card.pinMyDay ? now : null,
      });
    }

    if (card.checklist) {
      const checklistId = randomUUID();
      checklistRows.push({
        id: checklistId,
        cardId,
        title: card.checklist.title,
        order: 1,
      });
      card.checklist.items.forEach((item, idx) => {
        checklistItemRows.push({
          checklistId,
          title: item.title,
          isCompleted: Boolean(item.done),
          order: idx + 1,
        });
      });
    }
  }

  const dependencyRows: Prisma.CardDependencyCreateManyInput[] = [];
  for (const [blockerKey, blockedKey] of DEMO_DEPENDENCIES) {
    const blockerCardId = cardIdByKey.get(blockerKey);
    const blockedCardId = cardIdByKey.get(blockedKey);
    if (blockerCardId && blockedCardId) {
      dependencyRows.push({ blockerCardId, blockedCardId });
    }
  }

  const mvpCardId = cardIdByKey.get("today-mvp-demo");
  const mlCardId = cardIdByKey.get("upcoming-ml-report");

  const noteDefinitions: { title: string; icon: string; isFavorite: boolean; blocks: NoteBlock[] }[] = [
    {
      title: "Kế hoạch Demo MVP UniFlow (ITSS 2)",
      icon: "🚀",
      isFavorite: true,
      blocks: [
        { id: "mvp-h1", type: "heading", level: 1, text: "Kịch bản trải nghiệm 3 phút trên lớp" },
        {
          id: "mvp-callout",
          type: "callout",
          text: "Hạn báo cáo lên thread Slack của Vu Quang Nhat (20235800): 12/22 lúc 08:00 AM. Không chỉnh sửa slide sau khi nộp.",
        },
        { id: "mvp-todo-1", type: "todo", checked: true, text: "Đặt tên slide: 最終発表_火2_ABC" },
        { id: "mvp-todo-2", type: "todo", checked: true, text: "Chuẩn bị dữ liệu mẫu cho Gmail, Outlook, Slack, Teams" },
        { id: "mvp-todo-3", type: "todo", checked: false, text: "Mở Trợ lý AI và hỏi @Slack / @Teams / @Gmail deadline tuần này" },
        { id: "mvp-todo-4", type: "todo", checked: false, text: "Bấm Đồng ý để AI tạo thẻ deadline trực tiếp vào bảng" },
        ...(mvpCardId ? [{ id: "mvp-task-link", type: "task" as const, taskId: mvpCardId }] : []),
        { id: "mvp-b1", type: "bullet", text: "Gmail & Outlook chứa các môn Việt Nam; Slack chứa các môn Nhật; Teams chứa assignment." },
      ],
    },
    {
      title: "Đề cương Báo cáo nghiên cứu tốt nghiệp 2",
      icon: "📑",
      isFavorite: true,
      blocks: [
        { id: "tn2-h1", type: "heading", level: 1, text: "Mốc hoàn thành trước bảo vệ" },
        { id: "tn2-b1", type: "bullet", text: "Chương 1: Tổng quan bài toán & các hướng tiếp cận liên quan" },
        { id: "tn2-b2", type: "bullet", text: "Chương 2: Thiết kế phương pháp & thực nghiệm so sánh baseline" },
        { id: "tn2-b3", type: "bullet", text: "Chương 3: Phân tích lỗi, kết luận & hướng phát triển" },
        { id: "tn2-callout", type: "callout", text: "Nhớ in bản nháp mang gặp GVHD tại B1-805 và kiểm tra trích dẫn IEEE." },
        {
          id: "tn2-deadline",
          type: "deadline",
          text: "Nộp bản thảo PDF Báo cáo nghiên cứu tốt nghiệp 2",
          dueAt: vnIso(now, 5, "17:00"),
          reminder: "1440",
          checked: false,
        },
      ],
    },
    {
      title: "Ghi chú thực nghiệm Học máy (IT3190)",
      icon: "🤖",
      isFavorite: false,
      blocks: [
        { id: "ml-h1", type: "heading", level: 1, text: "So sánh mô hình phân loại ảnh" },
        { id: "ml-n1", type: "numbered", text: "Baseline CNN: nhanh, dễ huấn luyện nhưng dễ overfitting." },
        { id: "ml-n2", type: "numbered", text: "MobileNetV2: nhẹ, phù hợp tích hợp lên ứng dụng Mobile." },
        { id: "ml-n3", type: "numbered", text: "Đánh giá đủ Precision, Recall, F1-score và Confusion Matrix." },
        ...(mlCardId ? [{ id: "ml-task-link", type: "task" as const, taskId: mlCardId }] : []),
        { id: "ml-quote", type: "quote", text: "Luôn ghi rõ seed ngẫu nhiên và hyperparameter để tái lập kết quả thực nghiệm." },
      ],
    },
  ];

  const notePageRows: Prisma.NotePageCreateManyInput[] = [];
  const noteDeadlineRows: Prisma.NoteDeadlineCreateManyInput[] = [];
  for (const page of noteDefinitions) {
    const pageId = randomUUID();
    const content = serializeNoteBlocks(page.blocks);
    notePageRows.push({
      id: pageId,
      userId,
      title: page.title,
      icon: page.icon,
      isFavorite: page.isFavorite,
      content,
    });
    for (const deadline of extractNoteDeadlines(content)) {
      noteDeadlineRows.push({ ...deadline, userId, pageId });
    }
  }

  return {
    listRows,
    cardRows,
    cardLabelRows,
    cardUserStateRows,
    checklistRows,
    checklistItemRows,
    dependencyRows,
    notePageRows,
    noteDeadlineRows,
    routineData: {
      userId,
      title: "Bản tin deadline sáng 07:30",
      prompt: "Tổng hợp các việc quá hạn, deadline hôm nay và đề xuất 3 việc nên ưu tiên trước.",
      minuteOfDay: 450,
      weekdays: [1, 2, 3, 4, 5],
      timeZone: "Asia/Ho_Chi_Minh",
      enabled: false,
    },
  };
};

const boardImageData = () => {
  const image = defaultImages[0];
  return {
    imageId: image.id,
    imageThumbUrl: image.urls.thumb,
    imageFullUrl: image.urls.full,
    imageUserName: image.user.name,
    imageLinkHTML: image.links.html,
  };
};

/**
 * Seed a rich, diverse demo workspace for an anonymous guest user using bulk inserts.
 * Uses pre-generated UUIDs + non-interactive batch `$transaction` so seeding completes
 * in a handful of DB round-trips instead of ~80 sequential queries.
 */
export const seedGuestWorkspace = async (
  userId: string,
  now = new Date(),
): Promise<{ boardId: string; seeded: boolean }> => {
  const existingWorkspace = await db.workspace.findFirst({
    where: { userId },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      board: { select: { id: true } },
    },
  });

  // Fast path: brand-new anonymous user -> 1 nested create + 1 batch transaction.
  if (!existingWorkspace) {
    const boardId = randomUUID();
    const labelEntries = Object.entries(LABEL_TITLES_BY_COLOR).map(([color, title]) => ({
      id: randomUUID(),
      color,
      title,
    }));
    const courseEntries = DEMO_COURSES.map((course, index) => ({
      id: randomUUID(),
      ...course,
      order: index + 1,
    }));

    const labelIdByTitle = new Map(labelEntries.map((item) => [item.title, item.id]));
    const courseIdByCode = new Map(courseEntries.map((item) => [item.code, item.id]));
    const rows = buildSeedRows({ userId, boardId, now, labelIdByTitle, courseIdByCode });

    try {
      // One transaction: a concurrent call must see no workspace or a full board, or it would seed the cards twice.
      await db.$transaction([
        db.workspace.create({
          data: {
            userId,
            title: DEFAULT_WORKSPACE_TITLE,
            color: "violet",
            isCurrent: true,
            board: {
              create: {
                id: boardId,
                userId,
                title: DEFAULT_WORKSPACE_TITLE,
                boardType: BoardType.WORKSPACE,
                ...boardImageData(),
                labels: { createMany: { data: labelEntries } },
                courses: { createMany: { data: courseEntries } },
                lists: { createMany: { data: rows.listRows.map(({ id, title, order }) => ({ id, title, order })) } },
              },
            },
          },
        }),
        db.card.createMany({ data: rows.cardRows }),
        db.cardLabel.createMany({ data: rows.cardLabelRows, skipDuplicates: true }),
        db.cardUserState.createMany({ data: rows.cardUserStateRows, skipDuplicates: true }),
        db.checklist.createMany({ data: rows.checklistRows }),
        db.checklistItem.createMany({ data: rows.checklistItemRows }),
        db.cardDependency.createMany({ data: rows.dependencyRows, skipDuplicates: true }),
        db.notePage.createMany({ data: rows.notePageRows }),
        db.noteDeadline.createMany({ data: rows.noteDeadlineRows, skipDuplicates: true }),
        db.agentRoutine.create({ data: rows.routineData }),
      ]);

      return { boardId, seeded: true };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const retry = await db.board.findFirst({ where: { userId }, select: { id: true } });
        if (retry) return { boardId: retry.id, seeded: false };
      }
      throw error;
    }
  }

  // Existing workspace without a board yet.
  let boardId = existingWorkspace.board?.id;
  if (!boardId) {
    const newBoardId = randomUUID();
    const labelEntries = Object.entries(LABEL_TITLES_BY_COLOR).map(([color, title]) => ({
      id: randomUUID(),
      color,
      title,
    }));
    const courseEntries = DEMO_COURSES.map((course, index) => ({
      id: randomUUID(),
      ...course,
      order: index + 1,
    }));
    const labelIdByTitle = new Map(labelEntries.map((item) => [item.title, item.id]));
    const courseIdByCode = new Map(courseEntries.map((item) => [item.code, item.id]));
    const rows = buildSeedRows({ userId, boardId: newBoardId, now, labelIdByTitle, courseIdByCode });

    try {
      await db.$transaction([
        db.board.create({
          data: {
            id: newBoardId,
            userId,
            title: existingWorkspace.title,
            workspaceId: existingWorkspace.id,
            boardType: BoardType.WORKSPACE,
            ...boardImageData(),
            labels: { createMany: { data: labelEntries } },
            courses: { createMany: { data: courseEntries } },
            lists: { createMany: { data: rows.listRows.map(({ id, title, order }) => ({ id, title, order })) } },
          },
        }),
        db.card.createMany({ data: rows.cardRows }),
        db.cardLabel.createMany({ data: rows.cardLabelRows, skipDuplicates: true }),
        db.cardUserState.createMany({ data: rows.cardUserStateRows, skipDuplicates: true }),
        db.checklist.createMany({ data: rows.checklistRows }),
        db.checklistItem.createMany({ data: rows.checklistItemRows }),
        db.cardDependency.createMany({ data: rows.dependencyRows, skipDuplicates: true }),
        db.notePage.createMany({ data: rows.notePageRows }),
        db.noteDeadline.createMany({ data: rows.noteDeadlineRows, skipDuplicates: true }),
        db.agentRoutine.create({ data: rows.routineData }),
      ]);
      return { boardId: newBoardId, seeded: true };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const retry = await db.board.findUnique({ where: { workspaceId: existingWorkspace.id }, select: { id: true } });
        if (retry) boardId = retry.id;
        else throw error;
      } else {
        throw error;
      }
    }
  }

  // Existing board: skip only if it already has cards; recover cleanly if lists were created without cards.
  const [existingCardCount, existingLists, existingLabels, existingCourses] = await Promise.all([
    db.card.count({ where: { list: { boardId } } }),
    db.list.findMany({ where: { boardId, archivedAt: null }, orderBy: { order: "asc" }, select: { id: true } }),
    db.label.findMany({ where: { boardId }, select: { id: true, color: true, title: true } }),
    db.course.findMany({ where: { boardId }, select: { id: true, code: true, name: true } }),
  ]);

  if (existingCardCount > 0) {
    return { boardId, seeded: false };
  }

  const labelRowsToCreate: Prisma.LabelCreateManyInput[] = [];
  const labelIdByTitle = new Map<string, string>();
  for (const label of existingLabels) {
    if (label.title) labelIdByTitle.set(label.title, label.id);
  }
  const hasUntitledOnly = existingLabels.length > 0 && existingLabels.every((label) => !label.title);
  if (hasUntitledOnly) {
    for (const [color, title] of Object.entries(LABEL_TITLES_BY_COLOR)) {
      const id = randomUUID();
      labelRowsToCreate.push({ id, boardId, color, title });
      labelIdByTitle.set(title, id);
    }
  } else {
    for (const [color, title] of Object.entries(LABEL_TITLES_BY_COLOR)) {
      if (!labelIdByTitle.has(title)) {
        const id = randomUUID();
        labelRowsToCreate.push({ id, boardId, color, title });
        labelIdByTitle.set(title, id);
      }
    }
  }

  const courseRowsToCreate: Prisma.CourseCreateManyInput[] = [];
  const courseIdByCode = new Map<string, string>();
  for (const existing of existingCourses) {
    if (existing.code) courseIdByCode.set(existing.code, existing.id);
  }
  DEMO_COURSES.forEach((course, index) => {
    if (!courseIdByCode.has(course.code)) {
      const id = randomUUID();
      courseRowsToCreate.push({ id, boardId, ...course, order: index + 1 });
      courseIdByCode.set(course.code, id);
    }
  });

  const existingListIds = existingLists.map((list) => list.id);
  const rows = buildSeedRows({
    userId,
    boardId,
    now,
    labelIdByTitle,
    courseIdByCode,
    existingListIds: existingListIds.length > 0 ? existingListIds : undefined,
  });

  const ops: Prisma.PrismaPromise<unknown>[] = [];
  if (hasUntitledOnly) {
    ops.push(db.label.deleteMany({ where: { boardId, title: "" } }));
  }
  if (labelRowsToCreate.length) {
    ops.push(db.label.createMany({ data: labelRowsToCreate }));
  }
  if (courseRowsToCreate.length) {
    ops.push(db.course.createMany({ data: courseRowsToCreate, skipDuplicates: true }));
  }
  if (existingListIds.length === 0) {
    ops.push(db.list.createMany({ data: rows.listRows }));
  }
  ops.push(
    db.card.createMany({ data: rows.cardRows }),
    db.cardLabel.createMany({ data: rows.cardLabelRows, skipDuplicates: true }),
    db.cardUserState.createMany({ data: rows.cardUserStateRows, skipDuplicates: true }),
    db.checklist.createMany({ data: rows.checklistRows }),
    db.checklistItem.createMany({ data: rows.checklistItemRows }),
    db.cardDependency.createMany({ data: rows.dependencyRows, skipDuplicates: true }),
    db.notePage.createMany({ data: rows.notePageRows }),
    db.noteDeadline.createMany({ data: rows.noteDeadlineRows, skipDuplicates: true }),
    db.agentRoutine.create({ data: rows.routineData }),
  );

  try {
    await db.$transaction(ops);
    return { boardId, seeded: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { boardId, seeded: false };
    }
    throw error;
  }
};
