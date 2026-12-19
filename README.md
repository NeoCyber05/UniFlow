<h1 align="center">UniFlow</h1>

<p align="center">A project for FE-ITSS Practice in Japanese 2 Course</p>

<p align="center">
  <img src="bkflow/public/logo.svg" width="120" alt="UniFlow logo" />
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,vite,ts,tailwind,nodejs,prisma,postgres,supabase" alt="React, Vite, TypeScript, Tailwind, Node.js, Prisma, PostgreSQL, Supabase" />
</p>

Ứng dụng quản lý học tập, công việc và deadline dành cho sinh viên.

## Tính năng chính

- **7 chế độ xem bảng:** Kanban, Danh sách, Lịch, Timeline, Sơ đồ phụ thuộc, Thống kê và Todo (đồng bộ realtime).
- **Trợ lý AI (`/assistant`):** Tạo/sửa thẻ, checklist, lịch định kỳ, vẽ biểu đồ và nhập việc từ ảnh (có xem trước trước khi áp dụng).
- **Kết nối ứng dụng ngoài:** Đọc deadline từ 10 app (Gmail, Slack, Classroom, Calendar, Notion, Outlook, Teams, Jira, Trello, Tasks) qua tag `@Tên`.
- **Ghi chú theo block (`/pages`):** Liên kết trực tiếp thẻ Kanban, khối deadline, AI biên tập đoạn chọn và hoàn tác.
- **Nhắc hạn đa kênh:** Web Push chạy nền kể cả khi đóng tab, cùng Telegram, Slack, Teams, Discord.
- **Chế độ dùng thử (`/try`):** Vào thẳng không cần đăng nhập với dữ liệu mẫu và AI hoạt động thật.
- **Extension bắt nhanh task:** Bôi đen tin nhắn trên Slack, Teams, Messenger, Zalo để thêm thành task ngay.
- **Đa ngôn ngữ & giao diện:** Tiếng Việt / Tiếng Nhật, sáng/tối và tùy chỉnh chủ đề.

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
