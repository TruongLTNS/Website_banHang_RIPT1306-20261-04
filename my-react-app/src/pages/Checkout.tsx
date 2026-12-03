// Mạnh-code
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { selectTotal, useCart } from '../store/cartStore';
import type { Order } from '../types/shop';
import { money } from '../utils';

export default function Checkout() {
  const { user } = useAuth();
  const items = useCart((s) => s.items);
  const total = useCart(selectTotal);
  const clear = useCart((s) => s.clear);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [payment, setPayment] = useState<'cod' | 'bank'>('cod');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="card center">
        <p>Giỏ hàng đang trống.</p>
        <Link to="/" className="btn btn-primary">Về trang chủ</Link>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post<Order>('/orders', {
        items: items.map((i) => ({ product: i.productId, qty: i.qty })),
        shippingAddress: form,
        paymentMethod: payment,
      });
      clear();
      navigate('/orders');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cart-layout">
      <form className="card form" onSubmit={submit}>
        <h2>Thông tin giao hàng</h2>
        <label>Họ tên
          <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </label>
        <label>Số điện thoại
          <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        <label>Địa chỉ
          <textarea required rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </label>

        <h3>Phương thức thanh toán</h3>
        <label className="radio">
          <input type="radio" checked={payment === 'cod'} onChange={() => setPayment('cod')} /> Thanh toán khi nhận hàng (COD)
        </label>
        <label className="radio">
          <input type="radio" checked={payment === 'bank'} onChange={() => setPayment('bank')} /> Chuyển khoản ngân hàng
        </label>

        {error && <p className="alert error">{error}</p>}
        <button className="btn btn-primary block" disabled={submitting}>
          {submitting ? 'Đang đặt hàng...' : 'Đặt hàng'}
        </button>
      </form>

      <div className="card summary">
        <h3>Đơn hàng ({items.length} sản phẩm)</h3>
        {items.map((i) => (
          <div key={i.productId} className="row-between small">
            <span>{i.name} × {i.qty}</span>
            <span>{money(i.price * i.qty)}</span>
          </div>
        ))}
        <hr />
        <div className="row-between">
          <b>Tổng cộng</b>
          <b className="price">{money(total)}</b>
        </div>
      </div>
    </div>
  );
}
