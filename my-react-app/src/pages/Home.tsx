// Bach-code
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, errMsg } from '../api/client';
import type { Category, Paged, Product } from '../types/shop';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';

const SORTS = [
  ['newest', 'Mới nhất'],
  ['bestseller', 'Bán chạy'],
  ['rating', 'Đánh giá cao'],
  ['price_asc', 'Giá thấp → cao'],
  ['price_desc', 'Giá cao → thấp'],
];

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const page = Number(params.get('page') || 1);

  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<Paged<Product> | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [price, setPrice] = useState({ min: minPrice, max: maxPrice });

  useEffect(() => {
    api.get<Category[]>('/categories').then(setCategories).catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get<Paged<Product>>('/products', { q, category, sort, minPrice, maxPrice, page, limit: 12 })
      .then(setData)
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [q, category, sort, minPrice, maxPrice, page]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const applyPrice = () => {
    const next = new URLSearchParams(params);
    price.min ? next.set('minPrice', price.min) : next.delete('minPrice');
    price.max ? next.set('maxPrice', price.max) : next.delete('maxPrice');
    next.delete('page');
    setParams(next);
  };

  return (
    <div className="layout">
      <aside className="sidebar card">
        <h3>Danh mục</h3>
        <ul className="cat-list">
          <li className={!category ? 'active' : ''} onClick={() => setParam('category', '')}>Tất cả</li>
          {categories.map((c) => (
            <li key={c._id} className={category === c._id ? 'active' : ''} onClick={() => setParam('category', c._id)}>
              {c.icon} {c.name}
            </li>
          ))}
        </ul>

        <h3>Khoảng giá</h3>
        <div className="price-range">
          <input type="number" min={0} placeholder="Từ" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} />
          <span>–</span>
          <input type="number" min={0} placeholder="Đến" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} />
        </div>
        <button className="btn btn-primary block" onClick={applyPrice}>Áp dụng</button>
      </aside>

      <section>
        <div className="toolbar card">
          <span className="muted">
            {q && <>Kết quả cho “<b>{q}</b>” · </>}
            {data ? `${data.total} sản phẩm` : ''}
          </span>
          <label>
            Sắp xếp:&nbsp;
            <select value={sort} onChange={(e) => setParam('sort', e.target.value)}>
              {SORTS.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </label>
        </div>

        {error && <p className="alert error">{error}</p>}
        {loading && !data && <p className="muted center">Đang tải sản phẩm...</p>}
        {data && data.items.length === 0 && <p className="card center muted">Không tìm thấy sản phẩm phù hợp.</p>}

        <div className={`grid${loading ? ' dim' : ''}`}>
          {data?.items.map((p) => <ProductCard key={p._id} p={p} />)}
        </div>
        {data && <Pagination page={data.page} pages={data.pages} onChange={(n) => setParam('page', String(n))} />}
      </section>
    </div>
  );
}
