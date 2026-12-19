import { APP_READ_TOOLS, type ConnectorApp } from "./composio";

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const vnDateParts = (base: Date, dayOffset = 0) => {
  const shifted = new Date(base.getTime() + VN_OFFSET_MS + dayOffset * DAY_MS);
  const dateStr = shifted.toISOString().slice(0, 10);
  const [year, month, day] = dateStr.split("-").map(Number);
  return { dateStr, year, month, day };
};

const vnIso = (base: Date, dayOffset: number, time = "09:00") =>
  `${vnDateParts(base, dayOffset).dateStr}T${time}:00+07:00`;

const utcIso = (base: Date, dayOffset: number, time = "09:00") =>
  new Date(vnIso(base, dayOffset, time)).toISOString();

const unixTs = (base: Date, dayOffset: number, time = "09:00") =>
  String(Math.floor(Date.parse(vnIso(base, dayOffset, time)) / 1000)) + ".000100";

export const GUEST_DEMO_CONNECTED_APPS: Record<ConnectorApp, boolean> = {
  gmail: true,
  slack: true,
  google_classroom: true,
  googlecalendar: true,
  notion: true,
  googletasks: true,
  outlook: false,
  microsoft_teams: false,
  jira: false,
  trello: false,
};

type DemoEmail = {
  messageId: string;
  threadId: string;
  messageTimestamp: string;
  sender: string;
  subject: string;
  preview: { body: string };
  messageText: string;
};

const buildDemoEmails = (now: Date): DemoEmail[] => [
  {
    messageId: "demo-mail-1",
    threadId: "demo-thread-1",
    messageTimestamp: utcIso(now, -1, "10:15"),
    sender: "Ryo Kimura <ryo.kimura@hust.edu.vn>",
    subject: "[ITSS Japanese 2] Nhắc nộp URL bản MVP (Phase 1) & checklist kiểm thử",
    preview: { body: "Hạn nộp là 13:10 ngày mai (1 giờ trước giờ vào lớp). Các nhóm nhớ kiểm tra server miễn phí..." },
    messageText: [
      "Chào các em lớp ITSS Japanese 2,",
      "",
      `Thầy nhắc lịch nộp URL bản MVP (Phase 1) trước ${vnDateParts(now, 1).day}/${vnDateParts(now, 1).month} lúc 13:10 (1 tiếng trước giờ vào lớp).`,
      "Mỗi nhóm gửi: (1) Link demo có thể dùng thử ngay không cần đăng ký, (2) Checklist các tính năng đã chạy được, (3) Ghi chú về dữ liệu mẫu.",
      "Lưu ý nếu dùng server miễn phí thì nhớ kiểm tra thời gian ngủ của server trước giờ chấm.",
      "",
      "Trân trọng,\nRyo Kimura",
    ].join("\n"),
  },
  {
    messageId: "demo-mail-2",
    threadId: "demo-thread-2",
    messageTimestamp: utcIso(now, 0, "08:30"),
    sender: "TS. Nguyễn Minh Tuấn <tuan.nm@soict.hust.edu.vn>",
    subject: "[IT3090 - CSDL] Gia hạn & tiêu chí chấm báo cáo thiết kế ERD",
    preview: { body: "Báo cáo thiết kế CSDL hệ thống thư viện gia hạn đến 23:59 sau 3 ngày nữa. Yêu cầu chuẩn hóa 3NF..." },
    messageText: [
      "Chào các nhóm học phần Cơ sở dữ liệu (IT3090),",
      "",
      `Deadline nộp báo cáo thiết kế ERD được gia hạn đến 23:59 ngày ${vnDateParts(now, 3).day}/${vnDateParts(now, 3).month}.`,
      "Tiêu chí chấm điểm:",
      "- Sơ đồ ERD đầy đủ thực thể, bản số, khóa chính/khóa ngoại (3 điểm)",
      "- Giải thích chuẩn hóa đạt tối thiểu 3NF (4 điểm)",
      "- Kèm 5 câu truy vấn mẫu có phân tích Index bằng EXPLAIN ANALYZE (3 điểm)",
      "",
      "Thầy Tuấn",
    ].join("\n"),
  },
  {
    messageId: "demo-mail-3",
    threadId: "demo-thread-3",
    messageTimestamp: utcIso(now, -1, "16:40"),
    sender: "Phòng Đào tạo HUST <daotao@hust.edu.vn>",
    subject: "Thông báo lịch thi giữa kỳ Giải tích 2 (MI1121) — Học kỳ 2026.1",
    preview: { body: "Lịch thi giữa kỳ môn MI1121: 09:00 tại phòng D3-201. Sinh viên mang thẻ SV và có mặt trước 15 phút..." },
    messageText: [
      "Phòng Đào tạo thông báo lịch thi giữa kỳ học phần Giải tích 2 (MI1121):",
      `- Thời gian: 09:00 - 10:30 ngày ${vnDateParts(now, 9).day}/${vnDateParts(now, 9).month}/${vnDateParts(now, 9).year}`,
      "- Phòng thi: D3-201",
      "- Hình thức: Tự luận 90 phút, không được sử dụng tài liệu.",
      "Sinh viên vui lòng mang theo thẻ sinh viên và có mặt trước giờ thi 15 phút.",
    ].join("\n"),
  },
  {
    messageId: "demo-mail-4",
    threadId: "demo-thread-4",
    messageTimestamp: utcIso(now, 0, "11:05"),
    sender: "Trần Hải Nam <nam.th@sis.hust.edu.vn>",
    subject: "Chốt giờ họp review slide & chạy thử demo tối nay",
    preview: { body: "Tối nay 20:00 nhóm mình họp nhanh 30 phút qua Google Meet để duyệt kịch bản demo 3 phút nhé..." },
    messageText: [
      "Mọi người ơi,",
      "Tối nay 20:00 - 20:30 nhóm mình họp nhanh qua Google Meet để:",
      "1. Chạy thử luồng Guest Mode trên điện thoại.",
      "2. Chốt người bấm slide và người trả lời câu hỏi phản biện.",
      "Link Meet: https://meet.google.com/uni-flow-demo",
    ].join("\n"),
  },
  {
    messageId: "demo-mail-5",
    threadId: "demo-thread-5",
    messageTimestamp: utcIso(now, -2, "14:20"),
    sender: "CLB Sáng tạo Sinh viên <clb@hust.edu.vn>",
    subject: "[Bản tin] Mời tham gia workshop chụp ảnh phim cuối tuần",
    preview: { body: "Đăng ký tham gia workshop nhiếp ảnh miễn phí vào chiều Chủ Nhật tại sân C2..." },
    messageText: "Thân mời các bạn sinh viên tham gia workshop nhiếp ảnh cuối tuần (sự kiện ngoại khóa tự chọn, không bắt buộc).",
  },
];

const buildDemoSlackMatches = (now: Date) => [
  {
    permalink: "https://hust-demo.slack.com/archives/C07ITSS2K68/p1762926780000100",
    username: "Ryo Kimura",
    channel: { name: "hust_itssinjapanese2-k68" },
    ts: unixTs(now, -1, "12:58"),
    text: `<!channel> Đây là thread nộp URL bản MVP (Phase 1). Hạn nộp: 13:10 ngày ${vnDateParts(now, 1).day}/${vnDateParts(now, 1).month} (1 tiếng trước giờ vào lớp). Nhóm nào thêm nút dùng thử Guest thì nhớ ghi chú để các bạn khác test nhanh!`,
  },
  {
    permalink: "https://hust-demo.slack.com/archives/C08CSDL3090/p1762940000000200",
    username: "Lê Thu Hà",
    channel: { name: "nhom-do-an-csdl" },
    ts: unixTs(now, 0, "09:42"),
    text: `Mình vừa đẩy schema ERD bản v2 lên nhánh main rồi nhé. Nhờ bạn kiểm tra lại ràng buộc khóa ngoại bảng PhieuMuon và viết thêm test case SQL trước thứ Sáu (${vnDateParts(now, 2).day}/${vnDateParts(now, 2).month}) 21:00 giúp nhóm.`,
  },
  {
    permalink: "https://hust-demo.slack.com/archives/C09CTDL3011/p1762951000000300",
    username: "Trợ giảng IT3011",
    channel: { name: "it3011-ctdl-k68" },
    ts: unixTs(now, 0, "10:15"),
    text: `<!here> Nhắc các bạn nộp báo cáo benchmark cây AVL vs Red-Black Tree trước 23:59 ngày ${vnDateParts(now, 6).day}/${vnDateParts(now, 6).month}. Định dạng PDF, tối đa 6 trang.`,
  },
  {
    permalink: "https://hust-demo.slack.com/archives/C07ITSS2K68/p1762962000000400",
    username: "Nguyễn Hồng Diễm",
    channel: { name: "hust_itssinjapanese2-k68" },
    ts: unixTs(now, -1, "17:30"),
    text: "<!channel> Lớp mình bạn nào để quên sạc laptop trắng ở D9-401 thì mai qua bàn trực tầng 1 lấy lại nhé.",
  },
];

const buildDemoCourses = () => [
  { id: "cls-it3100", name: "IT3100 — Lập trình hướng đối tượng", section: "K68-CNTT", alternateLink: "https://classroom.google.com/c/cls-it3100" },
  { id: "cls-it3011", name: "IT3011 — Cấu trúc dữ liệu & Giải thuật", section: "K68-CNTT", alternateLink: "https://classroom.google.com/c/cls-it3011" },
  { id: "cls-it3090", name: "IT3090 — Cơ sở dữ liệu", section: "K68-SoICT", alternateLink: "https://classroom.google.com/c/cls-it3090" },
];

const toClassroomDue = (now: Date, dayOffset: number, hours: number, minutes: number) => {
  const { year, month, day } = vnDateParts(now, dayOffset);
  return {
    dueDate: { year, month, day },
    dueTime: { hours, minutes },
  };
};

const buildDemoCoursework = (now: Date) => [
  {
    id: "cw-oop-1",
    courseId: "cls-it3100",
    title: "Lab 3: Thiết kế PaymentMethod bằng Interface",
    description: "Nộp link GitHub Classroom và ảnh kết quả chạy JUnit test.",
    ...toClassroomDue(now, 0, 16, 59),
    alternateLink: "https://classroom.google.com/c/cls-it3100/a/cw-oop-1",
  },
  {
    id: "cw-oop-2",
    courseId: "cls-it3100",
    title: "Quiz trực tuyến: Exception Handling & Generics",
    description: "Bài trắc nghiệm 25 phút trên Classroom, chỉ làm 1 lần.",
    ...toClassroomDue(now, 4, 14, 0),
    alternateLink: "https://classroom.google.com/c/cls-it3100/a/cw-oop-2",
  },
  {
    id: "cw-ctdl-1",
    courseId: "cls-it3011",
    title: "Bài tập code: Cài đặt cây Đỏ-Đen",
    description: "So sánh thời gian tìm kiếm trên tập 100k phần tử.",
    ...toClassroomDue(now, 3, 16, 59),
    alternateLink: "https://classroom.google.com/c/cls-it3011/a/cw-ctdl-1",
  },
  {
    id: "cw-db-1",
    courseId: "cls-it3090",
    title: "Báo cáo thiết kế ERD & chuẩn hóa 3NF",
    description: "Đính kèm file PDF mô tả nghiệp vụ và script DDL PostgreSQL.",
    ...toClassroomDue(now, 3, 16, 59),
    alternateLink: "https://classroom.google.com/c/cls-it3090/a/cw-db-1",
  },
];

const buildDemoCalendarEvents = (now: Date) => [
  {
    id: "evt-1",
    summary: "Lớp ITSS Japanese 2 — D9-401",
    location: "D9-401",
    start: { dateTime: vnIso(now, 0, "09:15") },
    end: { dateTime: vnIso(now, 0, "11:45") },
    htmlLink: "https://calendar.google.com/event?eid=evt-1",
  },
  {
    id: "evt-2",
    summary: "Họp nhóm UniFlow review demo",
    location: "Google Meet",
    start: { dateTime: vnIso(now, 0, "20:00") },
    end: { dateTime: vnIso(now, 0, "20:30") },
    htmlLink: "https://calendar.google.com/event?eid=evt-2",
  },
  {
    id: "evt-3",
    summary: "Thực hành Cơ sở dữ liệu — TC-304",
    location: "TC-304",
    start: { dateTime: vnIso(now, 1, "13:30") },
    end: { dateTime: vnIso(now, 1, "16:00") },
    htmlLink: "https://calendar.google.com/event?eid=evt-3",
  },
  {
    id: "evt-4",
    summary: "Lý thuyết Giải tích 2 — D3-102",
    location: "D3-102",
    start: { dateTime: vnIso(now, 2, "07:00") },
    end: { dateTime: vnIso(now, 2, "09:30") },
    htmlLink: "https://calendar.google.com/event?eid=evt-4",
  },
  {
    id: "evt-5",
    summary: "Luyện Speaking Tiếng Anh chuyên ngành",
    location: "Thư viện Tạ Quang Bửu",
    start: { dateTime: vnIso(now, 3, "15:00") },
    end: { dateTime: vnIso(now, 3, "16:30") },
    htmlLink: "https://calendar.google.com/event?eid=evt-5",
  },
  {
    id: "evt-6",
    summary: "Tự học & ôn đề cương CTDL&GT",
    location: "Phòng tự học B1",
    start: { dateTime: vnIso(now, 4, "19:00") },
    end: { dateTime: vnIso(now, 4, "21:00") },
    htmlLink: "https://calendar.google.com/event?eid=evt-6",
  },
];

const buildDemoNotionPages = (now: Date) => [
  {
    id: "notion-page-1",
    object: "page",
    url: "https://www.notion.so/uniflow-mvp-spec",
    last_edited_time: utcIso(now, 0, "08:00"),
    properties: {
      title: { title: [{ plain_text: "Đặc tả dự án UniFlow MVP" }] },
    },
  },
  {
    id: "notion-page-2",
    object: "page",
    url: "https://www.notion.so/ctdl-gt-review-notes",
    last_edited_time: utcIso(now, -1, "21:15"),
    properties: {
      title: { title: [{ plain_text: "Tài liệu ôn tập CTDL & Giải thuật" }] },
    },
  },
];

const buildDemoNotionBlocks = (blockId: string) => {
  if (blockId === "notion-page-2") {
    return {
      results: [
        { id: "nb-2-1", type: "heading_2", heading_2: { rich_text: [{ plain_text: "Điểm cần nhớ trước khi nộp benchmark" }] } },
        { id: "nb-2-2", type: "to_do", to_do: { checked: true, rich_text: [{ plain_text: "So sánh chiều cao tối đa của cây AVL vs Red-Black Tree" }] } },
        { id: "nb-2-3", type: "to_do", to_do: { checked: false, rich_text: [{ plain_text: "Chạy test với mảng đã sắp xếp tăng dần 100.000 phần tử" }] } },
        { id: "nb-2-4", type: "paragraph", paragraph: { rich_text: [{ plain_text: "Lưu ý: ghi rõ cấu hình máy và phiên bản compiler g++ trong báo cáo." }] } },
      ],
      has_more: false,
    };
  }
  return {
    results: [
      { id: "nb-1-1", type: "heading_2", heading_2: { rich_text: [{ plain_text: "Mục tiêu bản demo Phase 1" }] } },
      { id: "nb-1-2", type: "to_do", to_do: { checked: true, rich_text: [{ plain_text: "Chế độ dùng thử Guest 1 chạm, tự nạp dữ liệu mẫu" }] } },
      { id: "nb-1-3", type: "to_do", to_do: { checked: false, rich_text: [{ plain_text: "Kiểm thử tích hợp Trợ lý AI với dữ liệu Gmail/Slack/Calendar" }] } },
      { id: "nb-1-4", type: "paragraph", paragraph: { rich_text: [{ plain_text: "Phạm vi Phase 2: mở rộng đồng bộ thời khóa biểu trực tiếp từ CTT HUST." }] } },
    ],
    has_more: false,
  };
};

const buildDemoGoogleTasks = (now: Date) => [
  {
    id: "gt-1",
    title: "Đăng ký học phần bổ sung kỳ 2026.2",
    notes: "Kiểm tra lại điều kiện tiên quyết môn Mạng máy tính trên CTT.",
    due: utcIso(now, 2, "00:00"),
    status: "needsAction",
  },
  {
    id: "gt-2",
    title: "In báo cáo thực hành Vật lý đại cương",
    notes: "In màu trang đồ thị và kẹp bìa xanh.",
    due: utcIso(now, 1, "00:00"),
    status: "needsAction",
  },
  {
    id: "gt-3",
    title: "Gia hạn thẻ thư viện Tạ Quang Bửu",
    notes: "Đem theo thẻ sinh viên lên quầy tầng 1.",
    due: utcIso(now, 5, "00:00"),
    status: "needsAction",
  },
];

/**
 * Return realistic sample data for Guest demo sessions without calling Composio or real user accounts.
 * Shapes match the real Composio MCP responses consumed by `lib/ai/assistant/app-tools.ts` and `chat-ui.ts`.
 */
export const callGuestDemoTool = (
  slug: string,
  args: Record<string, unknown>,
  now = new Date(),
): unknown => {
  switch (slug) {
    case APP_READ_TOOLS.gmailList: {
      const emails = buildDemoEmails(now);
      const limit = typeof args.max_results === "number" ? args.max_results : 10;
      return {
        messages: emails
          .slice(0, limit)
          .map(({ messageId, threadId, messageTimestamp, sender, subject, preview }) => ({
            messageId,
            threadId,
            messageTimestamp,
            sender,
            subject,
            preview,
          })),
        _demo: true,
      };
    }
    case APP_READ_TOOLS.gmailMessage: {
      const emails = buildDemoEmails(now);
      const targetId = typeof args.message_id === "string" ? args.message_id : "";
      const found = emails.find((item) => item.messageId === targetId) ?? emails[0];
      return { message: found, _demo: true };
    }
    case APP_READ_TOOLS.slackSearch: {
      const rawQuery = typeof args.query === "string" ? args.query.toLowerCase().trim() : "";
      const all = buildDemoSlackMatches(now);
      // Light keyword filter when query contains concrete tokens; otherwise return all sample messages so AI never misses context.
      const tokens = rawQuery.split(/\s+/).filter((t) => t.length >= 2 && !t.includes(":"));
      const filtered = tokens.length
        ? all.filter((m) => tokens.some((t) => `${m.text} ${m.username} ${m.channel.name}`.toLowerCase().includes(t)))
        : all;
      const matches = filtered.length > 0 ? filtered : all;
      return { data: { messages: { matches } }, _demo: true };
    }
    case APP_READ_TOOLS.classroomCourses:
      return { courses: buildDemoCourses(), _demo: true };
    case APP_READ_TOOLS.classroomCoursework: {
      const all = buildDemoCoursework(now);
      const courseId = typeof args.courseId === "string" ? args.courseId : "";
      const filtered = courseId ? all.filter((item) => item.courseId === courseId) : all;
      return { courseWork: filtered.length > 0 ? filtered : all, _demo: true };
    }
    case APP_READ_TOOLS.calendarEvents:
      return { items: buildDemoCalendarEvents(now), _demo: true };
    case APP_READ_TOOLS.calendarBusy: {
      const events = buildDemoCalendarEvents(now);
      return {
        calendars: {
          primary: {
            busy: events.map((evt) => ({ start: evt.start.dateTime, end: evt.end.dateTime })),
          },
        },
        _demo: true,
      };
    }
    case APP_READ_TOOLS.notionSearch:
      return { results: buildDemoNotionPages(now), has_more: false, _demo: true };
    case APP_READ_TOOLS.notionBlocks:
      return { ...buildDemoNotionBlocks(typeof args.block_id === "string" ? args.block_id : ""), _demo: true };
    case APP_READ_TOOLS.taskLists:
      return { items: [{ id: "@default", title: "Việc cá nhân" }], _demo: true };
    case APP_READ_TOOLS.tasksList:
      return { items: buildDemoGoogleTasks(now), _demo: true };
    default:
      throw new Error("Ứng dụng này chưa được kết nối trong dữ liệu mẫu dùng thử.");
  }
};
