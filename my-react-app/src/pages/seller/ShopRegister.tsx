// Quyen-code
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, errMsg } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { Shop } from '../../types/shop';

const empty = { name: '', description: '', phone: '', logo: '' };

export default function ShopRegister() {
  const { user, shop, loading, refreshShop } = useAuth();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (shop) setForm({ name: shop.name, description: shop.description, phone: shop.phone, logo: shop.logo });
  }, [shop]);

  if (loading) return <p className="muted center">Đang tải...</p>;
  if (!user) {
    return (
      <div className="card center">
        <p>Bạn cần đăng nhập để mở cửa hàng.</p>
        <Link to="/login" state={{ from: '/seller/register' }} className="btn btn-primary">Đăng nhập</Link>
      </div>
    );
  }
  if (user.role === 'admin') {
    return <div className="card center muted">Tài khoản quản trị không mở cửa hàng.</div>;
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (shop) await api.put<Shop>('/shops/mine', form);
      else await api.post<Shop>('/shops', form);
      await refreshShop();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (shop?.status === 'approved' || shop?.status === 'suspended') {
    return (
      <div className="card center">
        <h2>Cửa hàng “{shop.name}” {shop.status === 'approved' ? 'đã được duyệt' : 'đang bị khóa'}</h2>
        <Link to="/seller" className="btn btn-primary">Vào kênh người bán</Link>
      </div>
    );
  }

  if (shop?.status === 'pending') {
    return (
      <div className="card center">
        <h2>Đơn mở cửa hàng đang chờ duyệt</h2>
        <p className="muted">Cửa hàng “{shop.name}” sẽ dùng được kênh người bán sau khi admin duyệt.</p>
      </div>
    );
  }

  const rejected = shop?.status === 'rejected';
  return (
    <form className="card form narrow" onSubmit={submit}>
      <h2>{rejected ? 'Sửa và gửi lại đơn mở shop' : 'Đăng ký mở cửa hàng'}</h2>
      {rejected && <p className="alert error">Đơn bị từ chối: {shop?.reason}</p>}
      <label>Tên cửa hàng
        <input required maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </label>
      <label>Số điện thoại liên hệ
        <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </label>
      <label>Link logo (không bắt buộc)
        <input value={form.logo} placeholder="https://..." onChange={(e) => setForm({ ...form, logo: e.target.value })} />
      </label>
      <label>Giới thiệu
        <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </label>
      {error && <p className="alert error">{error}</p>}
      <button className="btn btn-primary block" disabled={busy}>{busy ? 'Đang gửi...' : rejected ? 'Gửi lại' : 'Gửi đơn đăng ký'}</button>
    </form>
  );
}
