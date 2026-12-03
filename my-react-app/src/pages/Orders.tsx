// Mạnh-code
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errMsg } from '../api/client';
import type { Order } from '../types/shop';
import { STATUS_LABEL, dateTime, money } from '../utils';

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');

  const load = () =>
    api.get<Order[]>('/orders/mine').then(setOrders).catch((e) => setError(errMsg(e)));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id: string) => {
    if (!confirm('Bạn chắc chắn muốn hủy đơn hàng này?')) return;
    try {
      await api.patch(`/orders/${id}/cancel`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  if (!orders) return <p className="muted center">{error || 'Đang tải...'}</p>;

  return (
    <>
      <h2>Đơn mua của tôi</h2>
      {error && <p className="alert error">{error}</p>}
      {orders.length === 0 && (
        <div className="card center">
          <p className="muted">Bạn chưa có đơn hàng nào.</p>
          <Link to="/" className="btn btn-primary">Mua sắm ngay</Link>
        </div>
      )}
      {orders.map((o) => (
        <div key={o._id} className="card order">
          <div className="row-between">
            <span className="muted small">
              {typeof o.shop === 'object' && (
                <><Link to={`/shop/${o.shop._id}`}>🏬 {o.shop.name}</Link> · </>
              )}
              Mã đơn #{o._id.slice(-8).toUpperCase()} · {dateTime(o.createdAt)}
            </span>
            <span className={`status ${o.status}`}>{STATUS_LABEL[o.status]}</span>
          </div>
          {o.items.map((i) => (
            <div key={i.product} className="cart-row">
              <img src={i.image} alt={i.name} />
              <div className="grow">
                <Link to={`/product/${i.product}`} className="title">{i.name}</Link>
                <div className="muted small">× {i.qty}</div>
              </div>
              <div>{money(i.price)}</div>
            </div>
          ))}
          <div className="row-between">
            <span className="muted small">
              Giao đến: {o.shippingAddress.fullName}, {o.shippingAddress.phone}, {o.shippingAddress.address}
            </span>
            <span>Thành tiền: <b className="price">{money(o.totalPrice)}</b></span>
          </div>
          {o.status === 'pending' && (
            <div className="right">
              <button className="btn btn-outline" onClick={() => cancel(o._id)}>Hủy đơn</button>
            </div>
          )}
          {o.status === 'delivered' && (
            <div className="right small muted">Bấm vào sản phẩm để viết đánh giá.</div>
          )}
        </div>
      ))}
    </>
  );
}
