// Quyen-code
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SellerRoute() {
  const { user, shop, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="muted center">Đang tải...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!shop || (shop.status !== 'approved' && shop.status !== 'suspended')) {
    return <Navigate to="/seller/register" replace />;
  }
  return (
    <>
      {shop.status === 'suspended' && (
        <p className="alert error">
          Cửa hàng đang bị khóa{shop.reason ? `: ${shop.reason}` : ''}. Sản phẩm bị ẩn và không nhận đơn mới; bạn vẫn xử lý được
          các đơn đang có.
        </p>
      )}
      <Outlet />
    </>
  );
}
