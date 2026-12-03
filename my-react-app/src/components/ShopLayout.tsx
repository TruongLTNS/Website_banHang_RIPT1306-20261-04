// Mạnh-code
import { Outlet } from 'react-router-dom';
import { BRAND } from '../config';

export default function ShopLayout() {
  return (
    <div className="shop-scope">
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">© 2026 {BRAND} — Bài tập lớn môn Lập trình Web</footer>
    </div>
  );
}
