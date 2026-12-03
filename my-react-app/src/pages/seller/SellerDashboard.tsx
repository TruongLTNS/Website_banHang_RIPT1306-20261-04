// Bach-code
import { useEffect, useState } from 'react';
import { api, errMsg } from '../../api/client';
import SellerNav from '../../components/SellerNav';
import StatsPanel from '../../components/StatsPanel';
import type { Stats } from '../../types/shop';

export default function SellerDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Stats>('/seller/stats').then(setStats).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <>
      <SellerNav />
      {error && <p className="alert error">{error}</p>}
      {stats ? <StatsPanel stats={stats} /> : <p className="muted center">Đang tải...</p>}
    </>
  );
}
