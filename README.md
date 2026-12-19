<h1 align="center">UniFlow</h1>

<p align="center">A project for FE-ITSS Practice in Japanese 2 Course</p>

<p align="center">
  <img src="bkflow/public/logo.svg" width="120" alt="UniFlow logo" />
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,vite,ts,tailwind,nodejs,prisma,postgres,supabase" alt="React, Vite, TypeScript, Tailwind, Node.js, Prisma, PostgreSQL, Supabase" />
</p>

Ứng dụng quản lý học tập, công việc và deadline cho sinh viên: kết hợp **7 chế độ xem bảng**, **ghi chú theo block liên kết task**, **Trợ lý AI đọc dữ liệu từ nhiều ứng dụng**, **nhắc hạn đa kênh** và **extension bắt nhanh task**.

## Tính năng chính

- **Không gian & 7 chế độ xem bảng (`/board/:boardId`):** Kanban kéo thả (đồng bộ realtime qua Pusher), Danh sách (`list`), Lịch (`calendar` kèm timeline theo ngày), Dòng thời gian (`timeline`), Sơ đồ phụ thuộc giữa các thẻ (`graph`), Thống kê tiến độ (`analytics`) và Việc cần làm (`todo`). Hỗ trợ gắn môn học, nhãn, checklist, lặp lại, gắn sao quan trọng và lọc nhanh.
- **Trợ lý AI cá nhân (`/assistant`):** Chat đa cuộc trò chuyện chạy trên **Google Gemini** (`@ai-sdk/google` + `ai`). Agent tạo/sửa thẻ, checklist, lịch định kỳ, phụ thuộc giữa các thẻ theo cơ chế **đề xuất → xem trước → đồng ý**, vẽ biểu đồ trực quan (`showChart`), hỏi lại bằng nút lựa chọn (`askChoice`) và trích xuất việc từ ảnh chụp. Hỗ trợ lên lịch tự chạy định kỳ (`AgentRoutine`).
- **Kết nối ứng dụng ngoài (qua Composio, chỉ đọc):** Gắn tag `@Tên` trong khung chat để AI đọc và tổng hợp deadline từ 10 ứng dụng: **Gmail, Slack, Google Classroom, Outlook, Google Calendar, Notion, Microsoft Teams, Jira, Trello, Google Tasks**.
- **Ghi chú cá nhân (`/pages`):** Trình soạn thảo theo block (`heading`, `todo`, `callout`, `bullet`, `numbered`, `quote`, `divider`), nhúng **liên kết thẻ Kanban** (`task`), khối **deadline** tự đồng bộ nhắc hạn, AI biên tập đoạn chọn và hỗ trợ hoàn tác (Undo).
- **Nhắc hạn đa kênh:** Thông báo đẩy (**Web Push**) chạy bằng worker nền kể cả khi đóng tab, cùng tùy chọn gửi nhắc qua **Telegram, Slack, Teams, Discord**.
- **Chế độ dùng thử — Guest Demo (`/try`):** Nút **“Dùng thử ngay (Không cần đăng nhập)”** ở trang đăng nhập hoặc mở thẳng `/try`. Hệ thống tạo phiên **Supabase Anonymous Auth** riêng cho từng người, tự nạp dữ liệu mẫu đa dạng (6 môn học, 4 cột Kanban, 18 thẻ đủ trạng thái quá hạn/hôm nay/sắp tới/lịch học/hoàn thành, 3 phụ thuộc, 3 trang ghi chú, 1 routine) và gắn sẵn dữ liệu mẫu cho 6 ứng dụng (`Gmail`, `Slack`, `Classroom`, `Calendar`, `Notion`, `Tasks`) để thử **Trợ lý AI Gemini thật** mà không cần OAuth.
- **Giao diện & đa ngôn ngữ:** Hỗ trợ tiếng Việt / tiếng Nhật (`vi` / `ja`), sáng/tối/hệ thống, tùy chỉnh chủ đề & độ trong suốt lớp kính, chọn màn hình khởi động.
- **Extension thêm nhanh task:** **UniFlow Capture** (Edge/Chrome) cho phép bôi đen tin nhắn trên Slack, Teams, Messenger, Zalo để AI điền sẵn tiêu đề, hạn và môn rồi thêm thành task ngay.

## Kiến trúc & Stack

- **Frontend (`bkflow/web/`):** React 19, Vite, React Router 7 (SPA), Tailwind CSS v4, TanStack Query, Zustand, Motion.
- **Backend (`bkflow/server/`):** Hono API server (Node.js 22+), tự động mount route tại `server/routes/**/route.ts`, xác thực Supabase JWT qua JWKS (`jose`).
- **Dữ liệu & dịch vụ:** PostgreSQL + Prisma 6 (`bkflow/prisma/schema.prisma`), Supabase Auth, Google Gemini, Composio MCP, Pusher, UploadThing, Unsplash, Web Push, Sentry.

## Chạy local

**Yêu cầu:** Node.js 22+, PostgreSQL (hoặc Supabase), npm.

```bash
cd bkflow
npm install
cp .env.example .env    # điền các biến trong file
npx prisma db push      # dùng DIRECT_URL (port 5432)
npm run dev             # API :4000 + web :5173
```

Mở [http://localhost:5173](http://localhost:5173) (hoặc [http://localhost:5173/try](http://localhost:5173/try) để vào thẳng chế độ Guest).

### Biến môi trường

Các biến bắt buộc tối thiểu: `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

Các dịch vụ mở rộng (Gemini AI, Composio, Pusher, UploadThing, Unsplash, Sentry, Web Push, Telegram, `AGENT_ROUTINES`) được ghi chú đầy đủ trong [bkflow/.env.example](bkflow/.env.example).

### Bật Guest Demo Mode (`/try`) trên Supabase

1. Vào **Supabase Dashboard → Authentication → Sign In / Providers** → bật **Allow anonymous sign-ins**.
2. Vào **Authentication → Rate Limits** → tăng giới hạn **Anonymous sign-ins** nếu demo cho cả lớp dùng chung một mạng Wi-Fi (chung IP công cộng).

## Hướng dẫn sử dụng

Cách dùng Trợ lý AI và prompt mẫu: [AGENT_GUIDE.md](AGENT_GUIDE.md).

## Scripts (trong `bkflow/`)

| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Chạy API và web ở chế độ phát triển |
| `npm run build` | Sinh action registry, build web và kiểm tra TypeScript |
| `npm start` | Chạy production: một process phục vụ cả API lẫn SPA |
| `npm test` | Chạy unit test |
| `npm run lint` | Kiểm tra ESLint |
| `npm run gen:actions` | Sinh lại registry cho server actions |
| `npm run db:seed` | Nạp dữ liệu mẫu cho user chỉ định (`SEED_USER_ID`) |
| `npm run db:rls` | Bật Row Level Security cho bảng public |
| `npm run worker:reminders` | Worker nhắc hạn nền (chạy riêng, 1 replica) |

## Extension

Tiện ích **UniFlow Capture** (Edge/Chrome) để thêm việc từ tin nhắn Slack, Teams, Messenger, Zalo. Xem [extensions/uniflow-capture/README.md](extensions/uniflow-capture/README.md).
