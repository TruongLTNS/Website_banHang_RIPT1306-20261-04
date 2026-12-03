// Trường-code, Bach-code, Mạnh-code, Quyen-code
import { useState, type FormEvent } from 'react'; // Bach-code
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'; // Bach-code, Mạnh-code, Quyen-code
import { useAuth } from '../context/AuthContext';
import { BRAND } from '../config'; // Bach-code
import { selectCount, useCart } from '../store/cartStore'; // Mạnh-code

export default function Navbar() {
  const { user, isAdmin, logout, shop } = useAuth(); // Quyen-code
  const navigate = useNavigate();

  const count = useCart(selectCount); // Mạnh-code
  // Bach-code: bắt đầu
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/');
  };
  // Bach-code: kết thúc
  const hasChannel = shop && (shop.status === 'approved' || shop.status === 'suspended'); // Quyen-code

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">BanHang</Link>
      {/* Bach-code: bắt đầu */}
      <form className="nav-search" onSubmit={onSearch}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Tìm sản phẩm trên ${BRAND}...`} />
        <button type="submit" aria-label="Tìm kiếm">🔍</button>
      </form>
      {/* Bach-code: kết thúc */}
      <div className="nav-links">
        {/* Quyen-code: bắt đầu */}
        {user && !isAdmin && (
          <NavLink to={hasChannel ? '/seller' : '/seller/register'}>
            {hasChannel ? 'Kênh người bán' : shop ? 'Đơn mở shop' : 'Bán hàng'}
          </NavLink>
        )}
        {/* Quyen-code: kết thúc */}
        {/* Mạnh-code: bắt đầu */}
        {user && <NavLink to="/orders">Đơn mua</NavLink>}
        <NavLink to="/cart" className="cart-link">
          🛒{count > 0 && <span className="cart-badge">{count}</span>}
        </NavLink>
        {/* Mạnh-code: kết thúc */}
        {user ? (
          <>
            {isAdmin && <Link to="/admin">Quản trị</Link> /* Bach-code */}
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