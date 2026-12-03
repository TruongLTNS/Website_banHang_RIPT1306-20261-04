// Quyen-code
import { useCallback, useEffect, useState } from 'react';
import { api, errMsg } from '../../api/client';
import AdminNav from '../../components/AdminNav';
import Pagination from '../../components/Pagination';
import StatsPanel from '../../components/StatsPanel';
import type { Paged, Shop, ShopStatus, Stats } from '../../types/shop';
import { dateTime } from '../../utils';

const LABEL: Record<ShopStatus, string> = {
  pending: 'Chờ duyệt',
  approved: 'Đang hoạt động',
  rejected: 'Bị từ chối',
  suspended: 'Bị khóa',
};

const BADGE: Record<ShopStatus, string> = {
  pending: 'pending',
  approved: 'delivered',
  rejected: 'cancelled',
  suspended: 'cancelled',
};

export default function AdminShops() {
  const [data, setData] = useState<Paged<Shop> | null>(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  const load = useCallback(() => {
    api
      .get<Paged<Shop>>('/shops', { status, page, limit: 10 })
      .then(setData)
      .catch((e) => setError(errMsg(e)));
  }, [status, page]);

  useEffect(load, [load]);

  const setShopStatus = async (shop: Shop, next: ShopStatus) => {
    setError('');
    let reason = '';
    if (next === 'rejected' || next === 'suspended') {
      const r = prompt(next === 'rejected' ? 'Lý do từ chối đơn mở shop:' : 'Lý do khóa shop:');
      if (!r || !r.trim()) return;
      reason = r.trim();
    }
    try {
      await api.patch(`/shops/${shop._id}/status`, { status: next, reason });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const toggleStats = async (id: string) => {
    if (openId === id) return setOpenId(null);
    setOpenId(id);
    setStats(null);
    try {
      setStats(await api.get<Stats>(`/shops/${id}/stats`));
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <AdminNav />
      <div className="row-between wrap">
        <h2>Quản lý cửa hàng</h2>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Tất cả trạng thái</option>
          {(Object.keys(LABEL) as ShopStatus[]).map((s) => (
            <option key={s} value={s}>{LABEL[s]}</option>
          ))}
        </select>
      </div>
      {error && <p className="alert error">{error}</p>}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Cửa hàng</th><th>Chủ shop</th><th>Liên hệ</th><th>Ngày gửi</th><th>Trạng thái</th><th>Thao tác</th></tr>
          </thead>
          <tbody>
            {data?.items.flatMap((s) => {
              const owner = typeof s.owner === 'object' ? s.owner : null;
              const rows = [
                <tr key={s._id}>
                  <td>
                    <b>{s.name}</b>
                    <div className="muted small">{s.description}</div>
                  </td>
                  <td>{owner?.name}<div className="muted small">{owner?.email}</div></td>
                  <td>{s.phone}</td>
                  <td>{dateTime(s.createdAt)}</td>
                  <td>
                    <span className={`status ${BADGE[s.status]}`}>{LABEL[s.status]}</span>
                    {s.reason && <div className="muted small">Lý do: {s.reason}</div>}
                  </td>
                  <td className="nowrap">
                    {s.status === 'pending' && (
                      <>
                        <button className="btn small btn-primary" onClick={() => setShopStatus(s, 'approved')}>Duyệt</button>
                        <button className="btn small btn-outline" onClick={() => setShopStatus(s, 'rejected')}>Từ chối</button>
                      </>
                    )}
                    {s.status === 'approved' && (
                      <button className="btn small btn-outline" onClick={() => setShopStatus(s, 'suspended')}>Khóa</button>
                    )}
                    {s.status === 'suspended' && (
                      <button className="btn small btn-primary" onClick={() => setShopStatus(s, 'approved')}>Mở khóa</button>
                    )}
                    {(s.status === 'approved' || s.status === 'suspended') && (
                      <button className="link-btn" onClick={() => toggleStats(s._id)}>
                        {openId === s._id ? 'Ẩn thống kê' : 'Thống kê'}
                      </button>
                    )}
                  </td>
                </tr>,
              ];
              if (openId === s._id) {
                rows.push(
                  <tr key={`${s._id}-stats`}>
                    <td colSpan={6} className="stats-row">
                      {stats ? <StatsPanel stats={stats} /> : <span className="muted">Đang tải...</span>}
                    </td>
                  </tr>
                );
              }
              return rows;
            })}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className="muted center">Không có cửa hàng.</p>}
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </>
  );
}
