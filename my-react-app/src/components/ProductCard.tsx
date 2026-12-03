// Bach-code
import { Link } from 'react-router-dom';
import type { Product, ShopRef } from '../types/shop';
import { money } from '../utils';
import Stars from './Stars';

export default function ProductCard({ p }: { p: Product }) {
  const shop = typeof p.shop === 'object' ? (p.shop as ShopRef) : null;
  return (
    <Link to={`/product/${p._id}`} className="product-card">
      <div className="thumb">
        <img src={p.image} alt={p.name} loading="lazy" />
        {p.stock === 0 && <span className="soldout">Hết hàng</span>}
      </div>
      <div className="info">
        <h3 className="title">{p.name}</h3>
        <div className="price">{money(p.price)}</div>
        <div className="meta">
          <Stars value={p.ratingAvg} small />
          <span>Đã bán {p.sold}</span>
        </div>
        {shop && <div className="shop-tag">🏬 {shop.name}</div>}
      </div>
    </Link>
  );
}
