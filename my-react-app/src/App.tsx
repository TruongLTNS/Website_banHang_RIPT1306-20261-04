// Trường-code (có thêm đoạn Mạnh-code, đánh dấu bên dưới)
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminUsersPage from "./pages/AdminUsersPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";
// Mạnh-code: bắt đầu
import ShopLayout from "./components/ShopLayout";
import SellerRoute from "./components/SellerRoute";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import ShopPage from "./pages/ShopPage";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import ShopRegister from "./pages/seller/ShopRegister";
import SellerDashboard from "./pages/seller/SellerDashboard";
import SellerProducts from "./pages/seller/SellerProducts";
import SellerOrders from "./pages/seller/SellerOrders";
import Dashboard from "./pages/admin/Dashboard";
import AdminShops from "./pages/admin/AdminShops";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
// Mạnh-code: kết thúc

function HomePage() {
  return (
    <div className="page">
      <h2>Trang chủ</h2>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin/users" element={<AdminUsersPage />} />
        </Route>

        {/* Mạnh-code: bắt đầu */}
        <Route element={<ShopLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/shop/:id" element={<ShopPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/seller/register" element={<ShopRegister />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
          </Route>

          <Route element={<SellerRoute />}>
            <Route path="/seller" element={<SellerDashboard />} />
            <Route path="/seller/products" element={<SellerProducts />} />
            <Route path="/seller/orders" element={<SellerOrders />} />
          </Route>

          <Route element={<ProtectedRoute roles={["admin"]} />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/shops" element={<AdminShops />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
          </Route>
        </Route>

        {/* Mạnh-code: kết thúc */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
