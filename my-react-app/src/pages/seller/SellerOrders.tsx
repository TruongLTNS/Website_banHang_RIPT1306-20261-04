// Mạnh-code
import { useCallback, useEffect, useState } from 'react';
import { api, errMsg } from '../../api/client';
import Pagination from '../../components/Pagination';
import SellerNav from '../../components/SellerNav';
import type { Order, OrderStatus, Paged } from '../../types/shop';
import { STATUS_LABEL, dateTime, money } from '../../utils';

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['delivered'],
  delivered: [],
  cancelled: [],
};

export default function SellerOrders() {
  const [data, setData] = useState<Paged<Order> | null>(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api
      .get<Paged<Order>>('/seller/orders', { status, page, limit: 10 })
      .then(setData)
      .catch((e) => setError(errMsg(e)));
  }, [status, page]);

  useEffect(load, [load]);

  const change = async (id: string, next: OrderStatus) => {
    setError('');
    try {
      await api.patch(`/seller/orders/${id}/status`, { status: next });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <SellerNav />
      <div className="row-between wrap">
        <h2>Đơn hàng của shop</h2>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Tất cả trạng thái</option>
          {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>
      {error && <p className="alert error">{error}</p>}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Mã</th><th>Khách hàng</th><th>Sản phẩm</th><th>Tổng tiền</th><th>Ngày đặt</th><th>Trạng thái</th><th>Thao tác</th></tr>
          </thead>
          <tbody>
            {data?.items.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-8).toUpperCase()}</td>
                <td>
                  {o.shippingAddress.fullName}
                  <div className="muted small">{o.shippingAddress.phone}</div>
                  <div className="muted small">{o.shippingAddress.address}</div>
                </td>
                <td>{o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</td>
                <td>{money(o.totalPrice)}</td>
                <td>{dateTime(o.createdAt)}</td>
                <td><span className={`status ${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                <td className="nowrap">
                  {NEXT[o.status].map((n) => (
                    <button
                      key={n}
                      className={`btn small ${n === 'cancelled' ? 'btn-outline' : 'btn-primary'}`}
                      onClick={() => change(o._id, n)}
                    >
                      {STATUS_LABEL[n]}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className="muted center">Chưa có đơn hàng.</p>}
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </>
  );
}
