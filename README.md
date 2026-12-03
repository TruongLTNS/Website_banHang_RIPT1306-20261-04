# Website bán hàng trực tuyến (kiểu Shopee)

Bài tập lớn môn lập trình web, nhóm 4 người: website thương mại điện tử nhiều người bán. Người dùng đăng ký và mua hàng; người bán mở shop, quản lý sản phẩm và đơn hàng; quản trị viên duyệt shop và theo dõi toàn hệ thống.

## Mục lục

1. [Chức năng](#1-chức-năng)
2. [Công nghệ](#2-công-nghệ)
3. [Cấu trúc thư mục](#3-cấu-trúc-thư-mục)
4. [Cài đặt và chạy](#4-cài-đặt-và-chạy)
5. [Tài khoản mẫu](#5-tài-khoản-mẫu)
6. [Các lệnh npm](#6-các-lệnh-npm)
7. [API](#7-api)
8. [Phân công công việc](#8-phân-công-công-việc)
9. [Quy trình làm việc nhóm](#9-quy-trình-làm-việc-nhóm)
10. [Nhãn tác giả trong code](#10-nhãn-tác-giả-trong-code)
11. [Hạn chế và hướng phát triển](#11-hạn-chế-và-hướng-phát-triển)

## 1. Chức năng

| Vai trò       | Chức năng                                                                                                                                            |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Khách         | Xem trang chủ, tìm kiếm, lọc theo danh mục và giá, sắp xếp, phân trang; xem chi tiết sản phẩm, xem trang shop                                        |
| Người dùng    | Đăng ký, đăng nhập, sửa hồ sơ; giỏ hàng; đặt hàng (tự tách đơn theo từng shop); xem và hủy đơn; đánh giá sản phẩm sau khi nhận hàng; gửi đơn mở shop |
| Người bán     | Quản lý sản phẩm của shop (thêm, sửa, xóa); xem và xử lý đơn (xác nhận, giao, hủy); thống kê doanh thu                                               |
| Quản trị viên | Quản lý người dùng; duyệt, từ chối, khóa shop; gỡ sản phẩm vi phạm; xem toàn bộ đơn; thống kê toàn hệ thống                                          |

Điểm kỹ thuật chính:

- Đăng nhập bằng JWT, mật khẩu băm bằng bcrypt, phân quyền theo vai trò.
- Trừ kho nguyên tử khi đặt hàng, nên hai người mua cùng lúc món cuối cùng chỉ một người thành công. Đổi trạng thái đơn dùng cập nhật có điều kiện để không hoàn kho hoặc cộng số đã bán hai lần.

## 2. Công nghệ

| Phần          | Công nghệ                                                             |
| ------------- | --------------------------------------------------------------------- |
| Frontend      | React 19, TypeScript, Vite, React Router 7, Axios, Zustand (giỏ hàng) |
| Backend       | Node.js, Express 5, TypeScript, Mongoose 9, JWT, bcryptjs, morgan     |
| Cơ sở dữ liệu | MongoDB                                                               |

## 3. Cấu trúc thư mục

```
.
├── backend/                 # API (Express + TypeScript)
│   └── src/
│       ├── config/          # kết nối MongoDB
│       ├── models/          # User, Shop, Product, Category, Order, Review
│       ├── controllers/     # xử lý nghiệp vụ
│       ├── middleware/      # xác thực, phân quyền, lỗi, requireShop
│       ├── routes/          # định tuyến /api/*
│       ├── scripts/         # createAdmin.ts, seed.ts
│       ├── utils/
│       ├── types/
│       └── server.ts
├── my-react-app/            # Giao diện (React + TypeScript + Vite)
│   └── src/
│       ├── api/             # client gọi API
│       ├── components/
│       ├── context/         # AuthContext
│       ├── pages/           # trang chung, pages/seller, pages/admin
│       ├── services/
│       ├── store/           # giỏ hàng
│       ├── styles/
│       └── types/
├── docker-compose.yml       # MongoDB bằng Docker (tùy chọn)
├── CONTRIBUTING.md          # quy trình Git của nhóm
└── README.md
```

## 4. Cài đặt và chạy

### 4.1 Yêu cầu

- Node.js 20.19 trở lên (khuyến nghị bản LTS mới nhất) và npm.
- MongoDB chạy ở máy, hoặc dùng Docker (bước 4.2).
- Git.

### 4.2 Lấy mã nguồn và chạy MongoDB

```bash
git clone <đường-dẫn-repo>
cd <tên-thư-mục-repo>
```

Nếu chưa cài MongoDB, dùng Docker ở thư mục gốc của dự án:

```bash
docker compose up -d
```

MongoDB chạy ở `mongodb://127.0.0.1:27017`.

### 4.3 Chạy backend

```bash
cd backend
cp .env.example .env       # Windows: copy .env.example .env
npm install
npm run seed               # tạo dữ liệu mẫu (xem lưu ý bên dưới)
npm run dev                # http://localhost:5000
```

Kiểm tra: mở `http://localhost:5000/api/health`, thấy phản hồi thành công là backend đã chạy.

> **Lưu ý:** `npm run seed` **xóa sạch** dữ liệu cũ của dự án (kể cả tài khoản) rồi tạo lại dữ liệu mẫu. Không chạy trên database có dữ liệu thật. Nếu chỉ cần một tài khoản admin: `npm run seed:admin` (dùng `ADMIN_EMAIL` và `ADMIN_PASSWORD` trong `.env`).

### 4.4 Chạy frontend

Mở một terminal khác:

```bash
cd my-react-app
npm install
npm run dev                # http://localhost:5173
```

Mở `http://localhost:5173` trên trình duyệt. Nếu thấy "Không kết nối được máy chủ" thì backend chưa chạy.

### 4.5 Biến môi trường

**Backend** (`backend/.env`, sao chép từ `.env.example`):

| Biến                            | Ý nghĩa                                             | Giá trị mẫu                                 |
| ------------------------------- | --------------------------------------------------- | ------------------------------------------- |
| `PORT`                          | Cổng backend                                        | `5000`                                      |
| `NODE_ENV`                      | Môi trường                                          | `development`                               |
| `MONGO_URI`                     | Chuỗi kết nối MongoDB                               | `mongodb://127.0.0.1:27017/website_banhang` |
| `JWT_SECRET`                    | Khóa ký token, **phải đổi thành chuỗi dài, bí mật** |                                             |
| `JWT_EXPIRES_IN`                | Thời hạn token                                      | `7d`                                        |
| `CLIENT_URL`                    | Địa chỉ frontend được phép gọi API (CORS)           | `http://localhost:5173`                     |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Tài khoản cho `npm run seed:admin`                  |                                             |

**Frontend** (`my-react-app/.env`, tùy chọn):

| Biến           | Ý nghĩa     | Mặc định                    |
| -------------- | ----------- | --------------------------- |
| `VITE_API_URL` | Địa chỉ API | `http://localhost:5000/api` |

File `.env` chứa thông tin bí mật, đã nằm trong `.gitignore`, **không commit**.

## 5. Tài khoản mẫu

Sau `npm run seed`, mật khẩu của mọi tài khoản là `123456`:

| Email                                | Vai trò                                               |
| ------------------------------------ | ----------------------------------------------------- |
| `admin@shop.vn`                      | Quản trị viên                                         |
| `user@shop.vn`                       | Người mua (có sẵn một đơn đã giao để thử đánh giá)    |
| `seller1@shop.vn`, `seller2@shop.vn` | Người bán, shop đã được duyệt                         |
| `seller3@shop.vn`                    | Shop đang chờ duyệt (để admin thử duyệt hoặc từ chối) |

Kịch bản thử nhanh: đăng ký tài khoản mới → gửi đơn mở shop → đăng nhập admin duyệt → thêm sản phẩm ở kênh người bán → người mua đặt giỏ có hàng của hai shop (tách thành hai đơn) → người bán xác nhận và giao → người mua đánh giá → admin xem thống kê.

## 6. Các lệnh npm

**Backend** (`backend/`)

| Lệnh                 | Tác dụng                                        |
| -------------------- | ----------------------------------------------- |
| `npm run dev`        | Chạy chế độ phát triển, tự tải lại khi sửa code |
| `npm run build`      | Biên dịch TypeScript sang `dist/`               |
| `npm start`          | Chạy bản đã biên dịch (`dist/server.js`)        |
| `npm run seed`       | Xóa và tạo lại dữ liệu mẫu                      |
| `npm run seed:admin` | Tạo tài khoản admin từ `.env`                   |

**Frontend** (`my-react-app/`)

| Lệnh              | Tác dụng                            |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Chạy chế độ phát triển              |
| `npm run build`   | Đóng gói bản production vào `dist/` |
| `npm run preview` | Chạy thử bản đã đóng gói            |
| `npm run lint`    | Kiểm tra chất lượng code            |

## 7. API

Địa chỉ gốc: `http://localhost:5000/api`. Các yêu cầu cần đăng nhập gửi kèm header `Authorization: Bearer <token>`.

| Đường dẫn     | Chức năng                                                               |
| ------------- | ----------------------------------------------------------------------- |
| `/auth`       | Đăng ký, đăng nhập, lấy thông tin người dùng hiện tại                   |
| `/users`      | Quản lý người dùng và hồ sơ cá nhân                                     |
| `/categories` | Danh mục sản phẩm                                                       |
| `/shops`      | Đơn mở shop, thông tin shop, admin duyệt hoặc khóa shop                 |
| `/products`   | Danh sách có tìm kiếm, lọc, phân trang; chi tiết; đánh giá của sản phẩm |
| `/reviews`    | Đánh giá                                                                |
| `/orders`     | Tạo đơn, xem đơn của mình, hủy đơn; admin xem toàn bộ đơn               |
| `/seller`     | Quản lý sản phẩm, đơn hàng và thống kê của shop                         |
| `/admin`      | Admin gỡ hoặc hiện sản phẩm                                             |
| `/stats`      | Thống kê toàn hệ thống (admin)                                          |
| `/health`     | Kiểm tra backend đang chạy                                              |

## 8. Phân công công việc

Mỗi thành viên làm trọn một chức năng từ giao diện đến API và cơ sở dữ liệu.

| Thành viên                  | Chức năng                                                                                                                  | Frontend                                                                                                                          | Backend                                                                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **TV1: Trường**             | Đăng nhập, đăng ký, phân quyền, hồ sơ cá nhân, admin quản lý người dùng; nâng cao: JWT                                     | `LoginPage`, `RegisterPage`, `ProfilePage`, `AdminUsersPage`, `AuthContext`, `ProtectedRoute`, `Navbar`                           | `authController`, `userController`, `authMiddleware`, model `User`                                                                           |
| **TV2: Quyền**              | Đơn mở shop, admin duyệt, từ chối, khóa shop; kênh người bán: thêm, sửa, xóa sản phẩm; admin gỡ sản phẩm; quản lý danh mục | `seller/ShopRegister`, `SellerRoute`, `admin/AdminShops`, `seller/SellerProducts`, `SellerNav`, `admin/AdminProducts`, `AdminNav` | `shopController`, `shopMiddleware`, `productController` (phần người bán và admin), `categoryController`, model `Shop`, `Product`, `Category` |
| **TV3: Mạnh** (nhóm trưởng) | Giỏ hàng, đặt hàng tách đơn theo shop, trừ kho, người bán xử lý đơn, quản lý đơn hàng                                      | `Cart`, `Checkout`, `Orders`, `store/cartStore`, `seller/SellerOrders`, `admin/AdminOrders`                                       | `orderController` (tách đơn, trừ kho, đổi trạng thái), model `Order`                                                                         |
| **TV4: Bách**               | Trang shop công khai, tìm kiếm, lọc, phân trang, đánh giá, thống kê                                                        | `Home`, `ProductDetail`, `ShopPage`, `Pagination`, `Stars`, `StatsPanel`, `seller/SellerDashboard`, `admin/Dashboard`             | `listProducts` (lọc, phân trang), `reviewController`, `statsController`, model `Review`                                                      |

Chức năng thêm, sửa, xóa của mỗi người:

| Thành viên | Đối tượng                                        |
| ---------- | ------------------------------------------------ |
| Trường     | Người dùng (admin thêm, sửa, xóa)                |
| Quyền      | Shop (gửi đơn, sửa, duyệt hoặc khóa) và sản phẩm |
| Mạnh       | Đơn hàng (tạo, hủy, đổi trạng thái)              |
| Bách       | Đánh giá (thêm, xóa)                             |

Phần triển khai (deploy) chưa thực hiện.

## 9. Quy trình làm việc nhóm

Nhóm làm theo Git Flow: nhánh `main` là bản ổn định, `develop` là nhánh tích hợp, mỗi chức năng làm trên nhánh `feature/<tên>` rồi mở Pull Request vào `develop`; mỗi Pull Request được một thành viên khác duyệt trước khi nhóm trưởng merge. Cuối cùng `develop` được merge vào `main` thành bản nộp.

## 10. Nhãn tác giả trong code

Mỗi file có nhãn ở dòng đầu cho biết người viết: `Trường-code`, `Mạnh-code`, `Quyen-code`, `Bach-code`. File có nhiều người cùng viết thì đoạn của từng người được đánh dấu bằng `// X-code: bắt đầu` và `// X-code: kết thúc` (hoặc `// X-code` ở cuối dòng). File `package.json` không ghi được nhãn.

## 11. Hạn chế và hướng phát triển

- Trừ kho dùng cập nhật nguyên tử nhưng chưa dùng transaction của MongoDB; nếu server dừng đúng giữa lúc trừ kho và tạo đơn thì kho có thể bị trừ mà không có đơn.
- Thanh toán chuyển khoản chỉ lưu lựa chọn của người mua, chưa tích hợp cổng thanh toán.
- Giỏ hàng lưu ở trình duyệt (localStorage), chưa đồng bộ giữa các thiết bị.
- Chưa có thông báo khi đơn đổi trạng thái; chưa có kiểm thử tự động.
- Chưa triển khai (deploy) lên máy chủ thật.
