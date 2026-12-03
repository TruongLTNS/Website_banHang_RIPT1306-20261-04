# Website bán hàng trực tuyến (kiểu Shopee) — bản gộp

Gộp 2 phần code thành 1 dự án: **React + TypeScript (Vite)** · **Node.js + Express (TypeScript)** · **MongoDB (Mongoose)**.

- **Phần của Trường** (Truogn-code.zip): đăng ký, đăng nhập, JWT, phân quyền, hồ sơ cá nhân, admin quản lý người dùng.
- **Phần của Mạnh** (mini-shop 2.zip): đăng ký mở shop + admin duyệt, kênh người bán (sản phẩm, đơn), trang chủ/tìm kiếm/lọc, chi tiết sản phẩm + đánh giá, giỏ hàng, đặt hàng tách đơn theo shop, thống kê, admin gỡ sản phẩm.

## 1. Cấu trúc

```
ban-hang/
├── backend/            # Express + TypeScript (nền của Trường, phần của Mạnh đã chuyển sang TS)
│   └── src/ config/ models/ controllers/ middleware/ routes/ utils/ scripts/ types/ server.ts
├── my-react-app/       # React + TS + Vite (nền của Trường)
│   └── src/ api/ components/ context/ pages/ (pages/seller, pages/admin) services/ store/ styles/ types/
├── docker-compose.yml  # MongoDB bằng Docker (tùy chọn)
└── .git/               # lịch sử commit của Trường; các thay đổi của Mạnh CHƯA commit
```

## 2. Chạy dự án

Yêu cầu: Node.js ≥ 18 và MongoDB (cài sẵn, hoặc `docker compose up -d` ở thư mục gốc).

```bash
# Terminal 1 — backend
cd backend
cp .env.example .env      # rồi sửa JWT_SECRET
npm install
npm run seed              # dữ liệu mẫu (XÓA SẠCH dữ liệu cũ, gồm cả tài khoản)
npm run dev               # http://localhost:5000

# Terminal 2 — frontend
cd my-react-app
npm install
npm run dev               # http://localhost:5173
```

Frontend gọi thẳng `http://localhost:5000/api` (đổi bằng `VITE_API_URL` trong `my-react-app/.env`); backend cho phép CORS từ `CLIENT_URL` (mặc định `http://localhost:5173`).

Nếu không muốn xóa dữ liệu: bỏ qua `npm run seed`, dùng `npm run seed:admin` (của Trường) để tạo admin theo `ADMIN_EMAIL`/`ADMIN_PASSWORD`; khi đó chưa có danh mục/sản phẩm mẫu.

Tài khoản mẫu sau `npm run seed` (mật khẩu `123456`):

| Email | Vai trò |
|---|---|
| admin@shop.vn | Admin |
| user@shop.vn | Người mua (có 1 đơn đã giao để thử đánh giá) |
| seller1@shop.vn, seller2@shop.vn | Người bán, shop đã duyệt |
| seller3@shop.vn | Shop đang chờ duyệt (để admin thử duyệt/từ chối) |

Kịch bản demo: đăng ký user mới → "Bán hàng" gửi đơn mở shop → admin duyệt (Quản trị → Cửa hàng) → thêm sản phẩm ở Kênh người bán → user đặt giỏ có hàng của 2 shop (tách 2 đơn) → người bán xác nhận/giao → người mua đánh giá → admin xem thống kê, khóa shop, gỡ sản phẩm.

## 3. Tiến độ

| Hạng mục | Trạng thái |
|---|---|
| Đăng ký / đăng nhập / JWT / hồ sơ / admin quản lý người dùng (Trường) | Đã có, giữ nguyên |
| Backend phần cửa hàng: shop, sản phẩm, danh mục, đơn hàng, đánh giá, thống kê (Mạnh) | Đã chuyển sang TS, đã gắn vào `server.ts` |
| Frontend phần cửa hàng, 16 màn hình (Mạnh) | Đã gộp vào `my-react-app`, route trong `App.tsx` |
| Gộp AuthContext (thêm `shop`), Navbar (tìm kiếm, giỏ, kênh bán), CSS | Đã gộp |
| Mỗi file có nhãn tác giả ở dòng đầu (`Trường-code`, `Mạnh-code`, `Quyen-code`, `Bach-code`); file nhiều người đánh dấu theo từng đoạn | Xong |
| **Chạy thử thực tế (npm install, MongoDB, chạy các luồng)** | **CHƯA** — môi trường làm việc không có mạng và không có MongoDB |
| **Kiểm tra kiểu `tsc` đầy đủ** | **CHƯA** — chỉ kiểm tra cú pháp và import tương đối (không có lỗi); lỗi kiểu nhỏ (nếu có) sẽ hiện khi `npm run build` |
| Commit Git, deploy | Chưa |

Phiên bản thư viện giữ theo `package.json` của Trường (React 19, react-router 7, Express 5, Mongoose 9); code của mình viết cho React 18 / Express 4 / Mongoose 8 nên **lần chạy đầu có thể phát sinh vài lỗi tương thích nhỏ** cần sửa theo thông báo.

## 4. Cách gộp (để hiểu file nào của ai)

Nguyên tắc: giữ nguyên code của Trường, file chung ưu tiên Trường; đoạn của từng người được đánh dấu `Mạnh-code`, `Quyen-code`, `Bach-code`.

**File chung (có cả hai phần, đánh dấu trong file):** `backend/src/server.ts`, `errorMiddleware.ts` (thêm báo đúng trường bị trùng, vẫn giữ "Email đã được sử dụng"), `types/express.d.ts` (thêm `req.shop`), `package.json` backend (thêm `morgan`, script `seed`), `.gitignore`; frontend: `App.tsx`, `Navbar.tsx`, `AuthContext.tsx` (thêm `shop`, `refreshShop`), `main.tsx`, `vite-env.d.ts`, `package.json` (thêm `zustand`).

**File của mình bị bỏ vì trùng chức năng với Trường (chức năng vẫn còn, theo cách của Trường):**
- Đăng nhập/đăng ký/hồ sơ: dùng `LoginPage`, `RegisterPage`, `ProfilePage` của Trường (bỏ `Login.tsx`, `Register.tsx`, `auth.controller`, `PUT /auth/me`).
- Quản lý người dùng: dùng `/api/users` của Trường (bỏ `user.controller`, `PATCH /users/:id/role`); `AdminNav` có thêm tab "Người dùng" trỏ tới trang của Trường.
- Model `User`, middleware `auth`/`error`, `ApiError`, `token`, `config/db`, `index.js`: dùng bản của Trường.
- `ProtectedRoute`: dùng bản của Trường (`roles={['admin']}`); không còn thẻ "403" riêng, người sai quyền bị đưa về trang chủ.
- Route `*`: dùng bản của Trường (về trang chủ), nên `NotFound.tsx` của mình hiện không được dùng.
- Trang chủ tạm `HomePage` của Trường vẫn còn trong `App.tsx` nhưng route `/` đã trỏ tới `Home` của mình.

**Đổi để khớp:** client gọi API của mình (`api/client.ts`) giờ chạy trên axios của Trường (`services/api.ts`); `types.ts` → `types/shop.ts`; CSS của mình chuyển thành `styles/shop.css`, chỉ áp dụng trong `.shop-scope` và dùng chung màu của Trường nên toàn site cùng tông (indigo, không còn cam).

**Không bình luận được:** `package.json`, `package-lock.json` (JSON không có bình luận) và ảnh `.png`.

## 5. Lưu ý

- `createUser`/`updateUser` của Trường trả cả `user` đã tạo/sửa (có thể kèm hash mật khẩu vì `select: false` không áp dụng cho document vừa lưu). Nên trả lại các trường chọn lọc như `sendAuth` đã làm.
- `backend/package.json` của Trường có hai khối `"scripts"` (khối sau ghi đè khối trước, nên script `test` mất); giữ nguyên, chỉ thêm `seed` vào khối đang có hiệu lực.
- Quyền: tài khoản chỉ có role `user`/`admin`; **người bán = user có shop ở trạng thái `approved`**, không mua được hàng của chính shop mình.
