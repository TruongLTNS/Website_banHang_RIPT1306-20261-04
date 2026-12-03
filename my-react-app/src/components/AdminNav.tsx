import { NavLink } from 'react-router-dom';

export default function AdminNav() {
  return (
    <div className="tabs">
      <NavLink to="/admin" end>Thống kê</NavLink>
      <NavLink to="/admin/shops">Cửa hàng</NavLink>
      <NavLink to="/admin/products">Sản phẩm</NavLink>
      <NavLink to="/admin/orders">Đơn hàng</NavLink>
      <NavLink to="/admin/users">Người dùng</NavLink>
    </div>
  );
}
