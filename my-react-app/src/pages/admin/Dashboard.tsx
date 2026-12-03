// Bach-code
import { useEffect, useState } from 'react';
import { api, errMsg } from '../../api/client';
import AdminNav from '../../components/AdminNav';
import StatsPanel from '../../components/StatsPanel';
import type { Stats } from '../../types/shop';
import { money } from '../../utils';

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Stats>('/stats').then(setStats).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <>
      <AdminNav />
      {error && <p className="alert error">{error}</p>}
      {!stats ? (
        <p className="muted center">Đang tải...</p>
      ) : (
        <>
          <StatsPanel
            stats={stats}
            extra={[
              { label: 'Người dùng', value: stats.users ?? 0 },
              { label: 'Cửa hàng', value: stats.shops ?? 0 },
              { label: 'Shop chờ duyệt', value: stats.shopsByStatus?.pending ?? 0 },
            ]}
          />
          <div className="card">
            <h3>Top cửa hàng theo doanh thu</h3>
            {(stats.topShops?.length ?? 0) === 0 && <p className="muted">Chưa có dữ liệu.</p>}
            <ol>
              {stats.topShops?.map((s) => (
                <li key={s._id}>{s.name} — <b>{money(s.revenue)}</b> ({s.orders} đơn)</li>
              ))}
            </ol>
          </div>
        </>
      )}
    </>
  );
}
