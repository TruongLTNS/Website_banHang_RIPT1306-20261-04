// Bach-code
import type { OrderStatus, Stats } from '../types/shop';
import { STATUS_LABEL, money } from '../utils';

interface Props {
  stats: Stats;
  extra?: { label: string; value: string | number }[];
}

export default function StatsPanel({ stats, extra = [] }: Props) {
  const maxRev = Math.max(1, ...stats.daily.map((d) => d.revenue));
  return (
    <>
      <div className="stat-grid">
        <div className="card stat"><span>Doanh thu</span><b>{money(stats.revenue)}</b></div>
        <div className="card stat"><span>Đơn hàng</span><b>{stats.orders}</b></div>
        <div className="card stat"><span>Sản phẩm</span><b>{stats.products}</b></div>
        {extra.map((e) => (
          <div key={e.label} className="card stat"><span>{e.label}</span><b>{e.value}</b></div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Doanh thu 7 ngày gần nhất</h3>
          {stats.daily.length === 0 && <p className="muted">Chưa có dữ liệu.</p>}
          {stats.daily.map((d) => (
            <div key={d._id} className="bar-row">
              <span className="small">{d._id.slice(5)}</span>
              <div className="bar"><div style={{ width: `${(d.revenue / maxRev) * 100}%` }} /></div>
              <span className="small">{money(d.revenue)}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3>Đơn hàng theo trạng thái</h3>
          {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => (
            <div key={s} className="row-between">
              <span className={`status ${s}`}>{STATUS_LABEL[s]}</span>
              <b>{stats.ordersByStatus[s] || 0}</b>
            </div>
          ))}
          <h3>Top sản phẩm bán chạy</h3>
          {stats.topProducts.length === 0 && <p className="muted">Chưa có dữ liệu.</p>}
          <ol>
            {stats.topProducts.map((t) => (
              <li key={t._id}>{t.name} — <b>{t.qty}</b></li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
