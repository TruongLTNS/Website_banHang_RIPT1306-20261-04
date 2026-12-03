// Trường-code (có thêm đoạn Mạnh-code, đánh dấu bên dưới)
import { useState, type FormEvent } from 'react'; // Mạnh-code
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'; // Mạnh-code
import { useAuth } from '../context/AuthContext';
import { BRAND } from '../config'; // Mạnh-code
import { selectCount, useCart } from '../store/cartStore'; // Mạnh-code

export default function Navbar() {
  const { user, isAdmin, logout, shop } = useAuth(); // Mạnh-code
  const navigate = useNavigate();

  // Mạnh-code: bắt đầu
  const count = useCart(selectCount);
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/');
  };
  const hasChannel = shop && (shop.status === 'approved' || shop.status === 'suspended');
  // Mạnh-code: kết thúc

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">BanHang</Link>
      {/* Mạnh-code: bắt đầu */}
      <form className="nav-search" onSubmit={onSearch}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Tìm sản phẩm trên ${BRAND}...`} />
        <button type="submit" aria-label="Tìm kiếm">🔍</button>
      </form>
      <div className="nav-links">
        {user && !isAdmin && (
          <NavLink to={hasChannel ? '/seller' : '/seller/register'}>
            {hasChannel ? 'Kênh người bán' : shop ? 'Đơn mở shop' : 'Bán hàng'}
          </NavLink>
        )}
        {user && <NavLink to="/orders">Đơn mua</NavLink>}
        <NavLink to="/cart" className="cart-link">
          🛒{count > 0 && <span className="cart-badge">{count}</span>}
        </NavLink>
        {/* Mạnh-code: kết thúc */}
        {user ? (
          <>
            {isAdmin && <Link to="/admin">Quản trị</Link> /* Mạnh-code */}
            {isAdmin && <Link to="/admin/users">Quản lý người dùng</Link>}
            <Link to="/profile">{user.name}</Link>
            <button className="btn-ghost" onClick={handleLogout}>Đăng xuất</button>
          </>
        ) : (
          <>
            <Link to="/login">Đăng nhập</Link>
            <Link to="/register">Đăng ký</Link>
          </>
        )}
      </div>
    </nav>
  );
}