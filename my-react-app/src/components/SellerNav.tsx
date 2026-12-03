// Quyen-code, Bach-code, Mạnh-code
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SellerNav() {
  const { shop } = useAuth();
  return (
    <>
      <h2 className="seller-title">🏬 {shop?.name}</h2>
      <div className="tabs">
        <NavLink to="/seller" end>Tổng quan</NavLink> {/* Bach-code */}
        <NavLink to="/seller/products">Sản phẩm</NavLink> {/* Quyen-code */}
        <NavLink to="/seller/orders">Đơn hàng</NavLink> {/* Mạnh-code */}
      </div>
    </>
  );
}
