// Quyen-code, Bach-code, Mạnh-code
import { NavLink } from 'react-router-dom';

export default function AdminNav() {
  return (
    <div className="tabs">
      <NavLink to="/admin" end>Thống kê</NavLink> {/* Bach-code */}
      <NavLink to="/admin/shops">Cửa hàng</NavLink> {/* Quyen-code */}
      <NavLink to="/admin/products">Sản phẩm</NavLink> {/* Quyen-code */}
      <NavLink to="/admin/orders">Đơn hàng</NavLink> {/* Mạnh-code */}
      <NavLink to="/admin/users">Người dùng</NavLink> {/* Quyen-code */}
    </div>
  );
}
