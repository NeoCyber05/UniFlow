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
  outlook: true,
  slack: true,
  microsoft_teams: true,
  google_classroom: true,
  googlecalendar: true,
  notion: true,
  googletasks: true,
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

/**
 * Gmail sample emails: Vietnamese HUST courses (Học máy, Mobile, Lập trình mạng, Công nghệ web,
 * Báo cáo nghiên cứu tốt nghiệp 2, Chương trình dịch, IoT). No Kimura here — Japanese courses live on Slack.
 */
const buildDemoGmail = (now: Date): DemoEmail[] => [
  {
    messageId: "demo-gmail-1",
    threadId: "demo-gmail-thread-1",
    messageTimestamp: utcIso(now, 0, "08:20"),
    sender: "TS. Nguyễn Văn Hùng <hung.nv@soict.hust.edu.vn>",
    subject: "[Học máy - IT3190] Nhắc nộp báo cáo thực nghiệm mô hình phân loại ảnh",
    preview: { body: "Hạn nộp báo cáo & notebook thực nghiệm Học máy là 23:59 sau 2 ngày nữa. Ghi rõ F1-score và confusion matrix..." },
    messageText: [
      "Chào các em lớp Học máy (IT3190),",
      "",
      `Thầy nhắc hạn nộp báo cáo thực nghiệm mô hình phân loại ảnh vào lúc 23:59 ngày ${vnDateParts(now, 2).day}/${vnDateParts(now, 2).month}.`,
      "Yêu cầu: so sánh ít nhất 2 mô hình (CNN baseline vs MobileNet/ResNet), trình bày precision/recall/F1-score, confusion matrix và đính kèm link Jupyter Notebook.",
      "",
      "Thầy Hùng",
    ].join("\n"),
  },
  {
    messageId: "demo-gmail-2",
    threadId: "demo-gmail-thread-2",
    messageTimestamp: utcIso(now, -1, "15:10"),
    sender: "ThS. Trần Minh Đức <duc.tm@soict.hust.edu.vn>",
    subject: "[Lập trình Mobile - IT4785] Chấm checkpoint giao diện Flutter & đồng bộ offline",
    preview: { body: "Nhóm chuẩn bị bản APK hoặc emulator chạy trực tiếp màn hình chính, lưu local cache và xử lý push notification..." },
    messageText: [
      "Chào các nhóm học phần Lập trình thiết bị di động (Mobile - IT4785),",
      "",
      `Buổi chấm checkpoint diễn ra vào 13:30 ngày ${vnDateParts(now, 1).day}/${vnDateParts(now, 1).month} tại phòng B1-302.`,
      "Mỗi nhóm demo: (1) luồng đăng nhập & danh sách chính trên APK/emulator, (2) trạng thái mất mạng có cache cục bộ, (3) video demo dự phòng 2 phút.",
    ].join("\n"),
  },
  {
    messageId: "demo-gmail-3",
    threadId: "demo-gmail-thread-3",
    messageTimestamp: utcIso(now, -1, "10:45"),
    sender: "PGS.TS. Lê Quang Minh <minh.lq@soict.hust.edu.vn>",
    subject: "[Công nghệ web - IT4409] Yêu cầu triển khai REST API & bảo mật JWT",
    preview: { body: "Các nhóm hoàn thành deploy backend + frontend trước ngày nộp bài cuối kỳ và gửi link repo kèm tài liệu Swagger..." },
    messageText: [
      "Chào các em lớp Công nghệ web (IT4409),",
      "",
      `Hạn nộp link deploy & tài liệu API môn Công nghệ web là 23:59 ngày ${vnDateParts(now, 4).day}/${vnDateParts(now, 4).month}.`,
      "Checklist bắt buộc: có CORS đúng domain, validate đầu vào phía server, xác thực JWT đầy đủ và kiểm thử tối thiểu 5 endpoint chính.",
    ].join("\n"),
  },
  {
    messageId: "demo-gmail-4",
    threadId: "demo-gmail-thread-4",
    messageTimestamp: utcIso(now, 0, "09:15"),
    sender: "Văn phòng Khoa / Hội đồng ĐATN <tn@soict.hust.edu.vn>",
    subject: "[Báo cáo nghiên cứu tốt nghiệp 2] Lịch nộp bản thảo quyển báo cáo & slide bảo vệ",
    preview: { body: "Sinh viên nộp file PDF bản thảo Báo cáo nghiên cứu tốt nghiệp 2 có chữ ký xác nhận GVHD trước hạn..." },
    messageText: [
      "Thông báo tới sinh viên thực hiện Báo cáo nghiên cứu tốt nghiệp 2:",
      `- Hạn nộp bản thảo PDF cho hội đồng phản biện: 17:00 ngày ${vnDateParts(now, 5).day}/${vnDateParts(now, 5).month}.`,
      "- Kèm slide tóm tắt đóng góp, số liệu thực nghiệm và biểu đồ so sánh kết quả.",
      "- Chú ý kiểm tra trùng lặp và định dạng tài liệu tham khảo theo chuẩn IEEE.",
    ].join("\n"),
  },
  {
    messageId: "demo-gmail-5",
    threadId: "demo-gmail-thread-5",
    messageTimestamp: utcIso(now, -2, "14:20"),
    sender: "CLB Sáng tạo Sinh viên <clb@hust.edu.vn>",
    subject: "[Bản tin] Mời tham gia workshop nhiếp ảnh cuối tuần",
    preview: { body: "Đăng ký tham gia workshop nhiếp ảnh miễn phí vào chiều Chủ Nhật tại sân C2..." },
    messageText: "Thân mời các bạn sinh viên tham gia workshop nhiếp ảnh cuối tuần (hoạt động ngoại khóa tự chọn, không bắt buộc).",
  },
];

type DemoOutlookEmail = {
  id: string;
  subject: string;
  from: { emailAddress: { name: string; address: string } };
  receivedDateTime: string;
  bodyPreview: string;
  body: { contentType: "text"; content: string };
  webLink: string;
};

/**
 * Outlook sample emails (HUST Office 365): Lập trình mạng, Chương trình dịch, IoT, Học máy,
 * Báo cáo nghiên cứu tốt nghiệp 2, Mobile, Công nghệ web. No Kimura here.
 */
const buildDemoOutlook = (now: Date): DemoOutlookEmail[] => [
  {
    id: "demo-outlook-1",
    subject: "[Lập trình mạng - IT4062] Thông báo nộp bài tập Socket TCP/UDP & báo cáo Wireshark",
    from: { emailAddress: { name: "TS. Phạm Quốc Anh", address: "anh.pq@hust.edu.vn" } },
    receivedDateTime: utcIso(now, 0, "07:50"),
    bodyPreview: "Sinh viên nộp source code server đa luồng xử lý chat TCP/UDP cùng file capture Wireshark trước 23:59 sau 2 ngày...",
    body: {
      contentType: "text",
      content: [
        "Chào các em lớp Lập trình mạng (IT4062),",
        `Hạn nộp bài tập lớn Socket TCP/UDP (kèm file .pcapng phân tích trên Wireshark) là 23:59 ngày ${vnDateParts(now, 2).day}/${vnDateParts(now, 2).month}.`,
        "Nhắc thêm: nộp file qua mục Assignments trên Microsoft Teams đúng định dạng MSSV_NhomX.zip.",
      ].join("\n"),
    },
    webLink: "https://outlook.office.com/mail/id/demo-outlook-1",
  },
  {
    id: "demo-outlook-2",
    subject: "[Chương trình dịch - IT3323] Lịch vấn đáp bộ phân tích từ vựng & cú pháp (Lexer/Parser)",
    from: { emailAddress: { name: "PGS.TS. Đỗ Hoàng Nam", address: "nam.dh@hust.edu.vn" } },
    receivedDateTime: utcIso(now, -1, "16:30"),
    bodyPreview: "Bài tập lớn Chương trình dịch: nộp code Lexer + Recursive Descent Parser lên Teams trước hạn và chuẩn bị test case lỗi cú pháp...",
    body: {
      contentType: "text",
      content: [
        "Chào cả lớp Chương trình dịch (IT3323),",
        `Thầy chốt hạn nộp assignment Lexer & Parser lên Microsoft Teams vào 23:59 ngày ${vnDateParts(now, 3).day}/${vnDateParts(now, 3).month}.`,
        "Lịch vấn đáp sẽ bắt đầu sáng hôm sau; mỗi sinh viên chuẩn bị tối thiểu 5 test case hợp lệ và 5 test case báo lỗi cú pháp.",
      ].join("\n"),
    },
    webLink: "https://outlook.office.com/mail/id/demo-outlook-2",
  },
  {
    id: "demo-outlook-3",
    subject: "[IoT - IT4735] Quy định nộp mạch demo ESP32 + MQTT dashboard & video đo cảm biến",
    from: { emailAddress: { name: "TS. Vũ Thành Long", address: "long.vt@hust.edu.vn" } },
    receivedDateTime: utcIso(now, 0, "10:05"),
    bodyPreview: "Các nhóm IoT gửi source firmware ESP32, sơ đồ nối dây và video dashboard MQTT cập nhật nhiệt độ/độ ẩm thời gian thực...",
    body: {
      contentType: "text",
      content: [
        "Chào các nhóm học phần IoT (IT4735),",
        `Deadline nộp assignment IoT trên Teams là 23:59 ngày ${vnDateParts(now, 4).day}/${vnDateParts(now, 4).month}.`,
        "Gồm: sơ đồ nguyên lý kết nối ESP32 + cảm biến DHT22, code gửi dữ liệu qua MQTT broker và video demo dashboard.",
      ].join("\n"),
    },
    webLink: "https://outlook.office.com/mail/id/demo-outlook-3",
  },
  {
    id: "demo-outlook-4",
    subject: "[Báo cáo nghiên cứu tốt nghiệp 2] Xác nhận lịch gặp GVHD duyệt chương thực nghiệm",
    from: { emailAddress: { name: "TS. Nguyễn Thu Trang", address: "trang.nt@hust.edu.vn" } },
    receivedDateTime: utcIso(now, -1, "13:15"),
    bodyPreview: "Em mang bản in phần kết quả thực nghiệm & bảng so sánh baseline lên phòng làm việc lúc 15:00 ngày mai để cô góp ý nhé...",
    body: {
      contentType: "text",
      content: [
        "Chào em,",
        `Chiều mai (${vnDateParts(now, 1).day}/${vnDateParts(now, 1).month}) lúc 15:00 em ghé phòng B1-805 để cô duyệt chương thực nghiệm của Báo cáo nghiên cứu tốt nghiệp 2 nhé.`,
        "Nhớ gửi trước slide nháp và biểu đồ lỗi sai để buổi trao đổi nhanh gọn hơn.",
      ].join("\n"),
    },
    webLink: "https://outlook.office.com/mail/id/demo-outlook-4",
  },
  {
    id: "demo-outlook-5",
    subject: "[Mobile & Công nghệ web] Lịch phòng lab chạy thử tải & bảo vệ giữa kỳ",
    from: { emailAddress: { name: "Phòng Đào tạo HUST", address: "daotao@hust.edu.vn" } },
    receivedDateTime: utcIso(now, -2, "09:00"),
    bodyPreview: "Danh sách ca bảo vệ môn Mobile (IT4785) và Công nghệ web (IT4409) đã cập nhật trên cổng đào tạo...",
    body: {
      contentType: "text",
      content: [
        "Thông báo lịch sử dụng phòng lab thực hành:",
        `- Mobile (IT4785): 13:30 ngày ${vnDateParts(now, 1).day}/${vnDateParts(now, 1).month} tại B1-302.`,
        `- Công nghệ web (IT4409): 09:00 ngày ${vnDateParts(now, 6).day}/${vnDateParts(now, 6).month} tại TC-304.`,
      ].join("\n"),
    },
    webLink: "https://outlook.office.com/mail/id/demo-outlook-5",
  },
];

/**
 * Slack sample messages: Japanese-related courses ONLY (exact screenshot thread by Vu Quang Nhat + Ryo Kimura + Japanese seminar).
 */
const buildDemoSlackMatches = (now: Date) => [
  {
    permalink: "https://hust-itss.slack.com/archives/C07ITSS2K68/p1766053500000100",
    username: "Vu Quang Nhat (20235800)",
    channel: { name: "hust_itssinjapanese2-k68-火2" },
    ts: unixTs(now, -1, "17:25"),
    text: [
      "<!channel>",
      "【最終発表提出スレッド】発表スライド・MVP・FBファイル報告",
      "お疲れ様です。",
      "各チームのTLは、クラスフォルダへの格納および準備が完了したら、最終発表当日（12月22日）の8:00 AMまでにこのスレッドにを報告してください。",
      "",
      "▼ 報告テンプレート (template)：",
      "・チーム名：",
      "・発表スライドURL：（ファイル名：最終発表_火2_ABC）",
      "・MVP URL：（※必要に応じてアカウント情報・制限事項も記載）",
      "・FBファイルURL：",
      "",
      "※提出後はスライドの編集をしないようご注意ください。",
      "よろしくお願いいたします！",
    ].join("\n"),
  },
  {
    permalink: "https://hust-itss.slack.com/archives/C07ITSS2K68/p1766109600000200",
    username: "Ryo Kimura",
    channel: { name: "hust_itssinjapanese2-k68-火2" },
    ts: unixTs(now, 0, "09:10"),
    text: [
      "<!channel> 最終発表のリハーサルについて連絡です。",
      "当日は各チーム3分間のデモ体験時間があります。ログイン画面で時間がかからないよう、ゲスト利用ボタンや事前テスト用URLを必ず準備してください。",
      "※無料サーバーを使っているチームは、12月22日朝の発表前に起動確認をお願いします。",
    ].join("\n"),
  },
  {
    permalink: "https://hust-itss.slack.com/archives/C07JPSEMINAR/p1766120400000300",
    username: "Tanaka Sato (TA)",
    channel: { name: "it-japanese-seminar-k68" },
    ts: unixTs(now, 0, "11:30"),
    text: `<!here> 日本語ITゼミの次回発表用シート（課題・進捗まとめ）を ${vnDateParts(now, 4).month}月${vnDateParts(now, 4).day}日 20:00 までに更新してください。専門用語のふりがなも忘れないようにお願いします。`,
  },
  {
    permalink: "https://hust-itss.slack.com/archives/C07ITSS2K68/p1766064000000400",
    username: "Nguyen Hong Diem",
    channel: { name: "hust_itssinjapanese2-k68-火2" },
    ts: unixTs(now, -1, "19:00"),
    text: "<!channel> D9-401に白いノートPCの充電器を忘れた方は、明日1階の受付まで取りに来てくださいね。",
  },
];

/**
 * Microsoft Teams sample messages: Assignments for Chương trình dịch, Lập trình mạng, and IoT.
 */
const buildDemoTeamsMessages = (now: Date) => [
  {
    id: "teams-msg-1",
    teamName: "IT3323 - Chương trình dịch (K68)",
    channelName: "Assignments",
    from: { user: { displayName: "Assignments" } },
    createdDateTime: utcIso(now, -1, "16:00"),
    webUrl: "https://teams.microsoft.com/l/message/teams-msg-1",
    summary: "[Assignment] Nộp bài tập lớn Chương trình dịch: Lexer & Recursive Descent Parser",
    body: {
      content: `Assignment mới đã được giao: "Nộp source code Lexer & Parser (Chương trình dịch - IT3323)". Hạn nộp: 23:59 ngày ${vnDateParts(now, 3).day}/${vnDateParts(now, 3).month}. Nộp kèm báo cáo PDF và tối thiểu 10 test case.`,
    },
  },
  {
    id: "teams-msg-2",
    teamName: "IT4062 - Lập trình mạng (K68)",
    channelName: "Assignments",
    from: { user: { displayName: "Assignments" } },
    createdDateTime: utcIso(now, 0, "08:05"),
    webUrl: "https://teams.microsoft.com/l/message/teams-msg-2",
    summary: "[Assignment] Nộp bài tập Lập trình mạng: Chat Server TCP/UDP & Wireshark",
    body: {
      content: `Assignment sắp đến hạn: "Xây dựng ứng dụng chat đa luồng bằng Socket TCP/UDP & phân tích gói tin Wireshark (Lập trình mạng - IT4062)". Hạn nộp: 23:59 ngày ${vnDateParts(now, 2).day}/${vnDateParts(now, 2).month}. Định dạng nộp: MSSV_NhomX.zip.`,
    },
  },
  {
    id: "teams-msg-3",
    teamName: "IT4735 - IoT & Ứng dụng (K68)",
    channelName: "Assignments",
    from: { user: { displayName: "Assignments" } },
    createdDateTime: utcIso(now, 0, "10:12"),
    webUrl: "https://teams.microsoft.com/l/message/teams-msg-3",
    summary: "[Assignment] Nộp sản phẩm IoT: Firmware ESP32 + MQTT Dashboard",
    body: {
      content: `Assignment mới: "Hệ thống giám sát nhiệt độ/độ ẩm bằng ESP32, DHT22 và MQTT Dashboard (IoT - IT4735)". Hạn nộp: 23:59 ngày ${vnDateParts(now, 4).day}/${vnDateParts(now, 4).month}. Nộp sơ đồ nối dây, code firmware và video demo tối đa 3 phút.`,
    },
  },
];

const buildDemoCourses = () => [
  { id: "cls-ml", name: "IT3190 — Học máy", section: "K68-SoICT", alternateLink: "https://classroom.google.com/c/cls-ml" },
  { id: "cls-web", name: "IT4409 — Công nghệ web", section: "K68-SoICT", alternateLink: "https://classroom.google.com/c/cls-web" },
  { id: "cls-mobile", name: "IT4785 — Lập trình thiết bị di động (Mobile)", section: "K68-SoICT", alternateLink: "https://classroom.google.com/c/cls-mobile" },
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
    id: "cw-ml-1",
    courseId: "cls-ml",
    title: "Báo cáo thực nghiệm phân loại ảnh (CNN vs MobileNet)",
    description: "Nộp file PDF báo cáo + link Jupyter Notebook kèm confusion matrix.",
    ...toClassroomDue(now, 2, 16, 59),
    alternateLink: "https://classroom.google.com/c/cls-ml/a/cw-ml-1",
  },
  {
    id: "cw-web-1",
    courseId: "cls-web",
    title: "Deploy Backend REST API + tài liệu Swagger",
    description: "Đảm bảo CORS, validate dữ liệu đầu vào và xác thực JWT.",
    ...toClassroomDue(now, 4, 16, 59),
    alternateLink: "https://classroom.google.com/c/cls-web/a/cw-web-1",
  },
  {
    id: "cw-mobile-1",
    courseId: "cls-mobile",
    title: "Checkpoint APK Flutter & offline cache",
    description: "Gửi file APK build release và video demo 2 phút.",
    ...toClassroomDue(now, 1, 6, 30),
    alternateLink: "https://classroom.google.com/c/cls-mobile/a/cw-mobile-1",
  },
];

const buildDemoCalendarEvents = (now: Date) => [
  {
    id: "evt-1",
    summary: "Chấm checkpoint Mobile (IT4785) — B1-302",
    location: "B1-302",
    start: { dateTime: vnIso(now, 1, "13:30") },
    end: { dateTime: vnIso(now, 1, "15:30") },
    htmlLink: "https://calendar.google.com/event?eid=evt-1",
  },
  {
    id: "evt-2",
    summary: "Gặp GVHD duyệt Báo cáo nghiên cứu tốt nghiệp 2 — B1-805",
    location: "B1-805",
    start: { dateTime: vnIso(now, 1, "15:00") },
    end: { dateTime: vnIso(now, 1, "16:00") },
    htmlLink: "https://calendar.google.com/event?eid=evt-2",
  },
  {
    id: "evt-3",
    summary: "Thuyết trình cuối kỳ ITSS Japanese 2 (最終発表)",
    location: "D9-401",
    start: { dateTime: vnIso(now, 3, "09:15") },
    end: { dateTime: vnIso(now, 3, "11:45") },
    htmlLink: "https://calendar.google.com/event?eid=evt-3",
  },
  {
    id: "evt-4",
    summary: "Lab Lập trình mạng (IT4062) — TC-304",
    location: "TC-304",
    start: { dateTime: vnIso(now, 2, "13:30") },
    end: { dateTime: vnIso(now, 2, "16:00") },
    htmlLink: "https://calendar.google.com/event?eid=evt-4",
  },
  {
    id: "evt-5",
    summary: "Vấn đáp Chương trình dịch (IT3323) — D9-205",
    location: "D9-205",
    start: { dateTime: vnIso(now, 4, "08:00") },
    end: { dateTime: vnIso(now, 4, "10:30") },
    htmlLink: "https://calendar.google.com/event?eid=evt-5",
  },
  {
    id: "evt-6",
    summary: "Họp nhóm chốt slide & test IoT ESP32",
    location: "Thư viện Tạ Quang Bửu",
    start: { dateTime: vnIso(now, 0, "19:30") },
    end: { dateTime: vnIso(now, 0, "21:00") },
    htmlLink: "https://calendar.google.com/event?eid=evt-6",
  },
];

const buildDemoNotionPages = (now: Date) => [
  {
    id: "notion-page-1",
    object: "page",
    url: "https://www.notion.so/uniflow-final-demo-checklist",
    last_edited_time: utcIso(now, 0, "08:00"),
    properties: {
      title: { title: [{ plain_text: "Checklist 最終発表 ITSS Japanese 2 & UniFlow" }] },
    },
  },
  {
    id: "notion-page-2",
    object: "page",
    url: "https://www.notion.so/grad-research-2-outline",
    last_edited_time: utcIso(now, -1, "21:15"),
    properties: {
      title: { title: [{ plain_text: "Đề cương Báo cáo nghiên cứu tốt nghiệp 2" }] },
    },
  },
];

const buildDemoNotionBlocks = (blockId: string) => {
  if (blockId === "notion-page-2") {
    return {
      results: [
        { id: "nb-2-1", type: "heading_2", heading_2: { rich_text: [{ plain_text: "Các mục cần chốt trước khi nộp bản thảo" }] } },
        { id: "nb-2-2", type: "to_do", to_do: { checked: true, rich_text: [{ plain_text: "Hoàn thành bảng so sánh mô hình Học máy với baseline" }] } },
        { id: "nb-2-3", type: "to_do", to_do: { checked: false, rich_text: [{ plain_text: "Xin chữ ký GVHD & kiểm tra trích dẫn chuẩn IEEE" }] } },
        { id: "nb-2-4", type: "paragraph", paragraph: { rich_text: [{ plain_text: "Ghi chú: bổ sung phân tích lỗi trên tập validation trước buổi gặp ở B1-805." }] } },
      ],
      has_more: false,
    };
  }
  return {
    results: [
      { id: "nb-1-1", type: "heading_2", heading_2: { rich_text: [{ plain_text: "Checklist nộp bài Slack trước 12/22 8:00 AM" }] } },
      { id: "nb-1-2", type: "to_do", to_do: { checked: true, rich_text: [{ plain_text: "Đặt tên slide theo mẫu 最終発表_火2_ABC" }] } },
      { id: "nb-1-3", type: "to_do", to_do: { checked: false, rich_text: [{ plain_text: "Kiểm tra link MVP URL, chế độ Guest và file FB URL" }] } },
      { id: "nb-1-4", type: "paragraph", paragraph: { rich_text: [{ plain_text: "Lưu ý: sau khi nộp không được chỉnh sửa slide." }] } },
    ],
    has_more: false,
  };
};

const buildDemoGoogleTasks = (now: Date) => [
  {
    id: "gt-1",
    title: "In bản nháp Báo cáo nghiên cứu tốt nghiệp 2 mang gặp GVHD",
    notes: "Mang theo 1 bản in màu phần biểu đồ.",
    due: utcIso(now, 1, "00:00"),
    status: "needsAction",
  },
  {
    id: "gt-2",
    title: "Kiểm tra lại dây nối cảm biến DHT22 cho demo IoT",
    notes: "Chuẩn bị sẵn nguồn dự phòng 5V.",
    due: utcIso(now, 2, "00:00"),
    status: "needsAction",
  },
  {
    id: "gt-3",
    title: "Ghi file capture Wireshark cho bài Lập trình mạng",
    notes: "Lưu định dạng .pcapng rồi nén cùng source code.",
    due: utcIso(now, 2, "00:00"),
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
      const emails = buildDemoGmail(now);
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
      const emails = buildDemoGmail(now);
      const targetId = typeof args.message_id === "string" ? args.message_id : "";
      const found = emails.find((item) => item.messageId === targetId) ?? emails[0];
      return { message: found, _demo: true };
    }
    case APP_READ_TOOLS.outlookList: {
      const emails = buildDemoOutlook(now);
      const top = typeof args.top === "number" ? args.top : 10;
      const subjectContains = typeof args.subject_contains === "string" ? args.subject_contains.toLowerCase() : "";
      const filtered = subjectContains
        ? emails.filter((m) => m.subject.toLowerCase().includes(subjectContains))
        : emails;
      return {
        value: (filtered.length > 0 ? filtered : emails).slice(0, top).map(({ body: _body, ...rest }) => {
          void _body;
          return rest;
        }),
        _demo: true,
      };
    }
    case APP_READ_TOOLS.outlookMessage: {
      const emails = buildDemoOutlook(now);
      const targetId = typeof args.message_id === "string" ? args.message_id : "";
      return { ...(emails.find((m) => m.id === targetId) ?? emails[0]), _demo: true };
    }
    case APP_READ_TOOLS.slackSearch: {
      const rawQuery = typeof args.query === "string" ? args.query.toLowerCase().trim() : "";
      const all = buildDemoSlackMatches(now);
      const tokens = rawQuery.split(/\s+/).filter((t) => t.length >= 2 && !t.includes(":"));
      const filtered = tokens.length
        ? all.filter((m) => tokens.some((t) => `${m.text} ${m.username} ${m.channel.name}`.toLowerCase().includes(t)))
        : all;
      const matches = filtered.length > 0 ? filtered : all;
      return { data: { messages: { matches } }, _demo: true };
    }
    case APP_READ_TOOLS.teamsSearch: {
      const rawQuery = typeof args.query === "string" ? args.query.toLowerCase().trim() : "";
      const all = buildDemoTeamsMessages(now);
      const tokens = rawQuery.split(/\s+/).filter((t) => t.length >= 2 && !t.includes(":") && !t.includes(">"));
      const filtered = tokens.length
        ? all.filter((m) => tokens.some((t) => `${m.teamName} ${m.summary} ${m.body.content}`.toLowerCase().includes(t)))
        : all;
      return { value: filtered.length > 0 ? filtered : all, _demo: true };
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
