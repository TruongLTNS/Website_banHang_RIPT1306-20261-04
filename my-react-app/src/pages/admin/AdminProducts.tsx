// Quyen-code
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errMsg } from '../../api/client';
import AdminNav from '../../components/AdminNav';
import Pagination from '../../components/Pagination';
import type { Paged, Product, ShopRef } from '../../types/shop';
import { categoryName, money } from '../../utils';

export default function AdminProducts() {
  const [data, setData] = useState<Paged<Product> | null>(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api
      .get<Paged<Product>>('/admin/products', { page, q })
      .then(setData)
      .catch((e) => setError(errMsg(e)));
  }, [page, q]);

  useEffect(load, [load]);

  const setHidden = async (p: Product, hidden: boolean) => {
    setError('');
    let reason = '';
    if (hidden) {
      const r = prompt(`Lý do gỡ sản phẩm "${p.name}":`);
      if (!r || !r.trim()) return;
      reason = r.trim();
    }
    try {
      await api.patch(`/admin/products/${p._id}/hidden`, { hidden, reason });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <AdminNav />
      <div className="row-between wrap">
        <h2>Kiểm duyệt sản phẩm</h2>
        <input
          placeholder="Tìm theo tên..."
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </div>
      {error && <p className="alert error">{error}</p>}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Ảnh</th><th>Tên</th><th>Cửa hàng</th><th>Danh mục</th><th>Giá</th><th>Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {data?.items.map((p) => {
              const shop = typeof p.shop === 'object' ? (p.shop as ShopRef) : null;
              return (
                <tr key={p._id}>
                  <td><img className="mini" src={p.image} alt="" /></td>
                  <td>
                    {p.hidden ? p.name : <Link to={`/product/${p._id}`}>{p.name}</Link>}
                  </td>
                  <td>{shop?.name}</td>
                  <td>{categoryName(p)}</td>
                  <td>{money(p.price)}</td>
                  <td>
                    {p.hidden ? (
                      <span className="status cancelled" title={p.hiddenReason}>Đã gỡ</span>
                    ) : p.active ? (
                      <span className="status delivered">Đang bán</span>
                    ) : (
                      <span className="status">Shop ẩn</span>
                    )}
                    {p.hidden && p.hiddenReason && <div className="muted small">{p.hiddenReason}</div>}
                  </td>
                  <td className="nowrap">
                    {p.hidden ? (
                      <button className="link-btn" onClick={() => setHidden(p, false)}>Hiện lại</button>
                    ) : (
                      <button className="link-btn danger" onClick={() => setHidden(p, true)}>Gỡ</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </>
  );
}
