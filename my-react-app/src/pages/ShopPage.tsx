// Bach-code
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, errMsg } from '../api/client';
import Pagination from '../components/Pagination';
import ProductCard from '../components/ProductCard';
import type { Paged, Product, Shop } from '../types/shop';
import { dateTime } from '../utils';

export default function ShopPage() {
  const { id } = useParams();
  const [shop, setShop] = useState<Shop | null>(null);
  const [data, setData] = useState<Paged<Product> | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Shop>(`/shops/${id}`).then(setShop).catch((e) => setError(errMsg(e)));
  }, [id]);

  useEffect(() => {
    api.get<Paged<Product>>('/products', { shop: id, page, limit: 12 }).then(setData).catch(() => undefined);
  }, [id, page]);

  if (error) return <p className="alert error">{error}</p>;
  if (!shop) return <p className="muted center">Đang tải...</p>;

  return (
    <>
      <div className="card shop-header">
        {shop.logo ? <img src={shop.logo} alt={shop.name} /> : <div className="shop-logo-ph">🏬</div>}
        <div>
          <h1>{shop.name}</h1>
          <p className="muted small">
            {shop.productCount ?? 0} sản phẩm · Tham gia {dateTime(shop.createdAt).split(' ').pop()}
          </p>
          <p>{shop.description || 'Cửa hàng chưa có phần giới thiệu.'}</p>
        </div>
      </div>
      {data && data.items.length === 0 && <p className="card center muted">Cửa hàng chưa có sản phẩm.</p>}
      <div className="grid">{data?.items.map((p) => <ProductCard key={p._id} p={p} />)}</div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </>
  );
}
