// Mạnh-code
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="card center">
      <h1>404</h1>
      <p className="muted">Trang bạn tìm không tồn tại.</p>
      <Link to="/" className="btn btn-primary">Về trang chủ</Link>
    </div>
  );
}
