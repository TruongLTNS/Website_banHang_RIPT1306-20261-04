// Bach-code
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../store/cartStore';
import type { Product, Review } from '../types/shop';
import { categoryName, dateTime, money } from '../utils';
import Stars from '../components/Stars';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const add = useCart((s) => s.add);

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState<{ type: 'error' | 'ok'; text: string } | null>(null);

  const load = useCallback(() => {
    api.get<Product>(`/products/${id}`).then(setProduct).catch((e) => setError(errMsg(e)));
    api.get<Review[]>(`/products/${id}/reviews`).then(setReviews).catch(() => undefined);
  }, [id]);

  useEffect(load, [load]);

  if (error) return <p className="alert error">{error}</p>;
  if (!product) return <p className="muted center">Đang tải...</p>;

  const addToCart = () => {
    add(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const buyNow = () => {
    add(product, qty);
    navigate('/cart');
  };

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    setReviewMsg(null);
    try {
      await api.post(`/products/${product._id}/reviews`, { rating, comment });
      setComment('');
      setReviewMsg({ type: 'ok', text: 'Cảm ơn bạn đã đánh giá!' });
      load();
    } catch (err) {
      setReviewMsg({ type: 'error', text: errMsg(err) });
    }
  };

  const removeReview = async (rid: string) => {
    await api.del(`/reviews/${rid}`).catch(() => undefined);
    load();
  };

  return (
    <>
      <div className="detail card">
        <img className="detail-img" src={product.image} alt={product.name} />
        <div className="detail-info">
          <p className="muted small">{categoryName(product)}</p>
          {typeof product.shop === 'object' && (
            <Link to={`/shop/${product.shop._id}`} className="shop-tag big">🏬 {product.shop.name} ›</Link>
          )}
          <h1>{product.name}</h1>
          <div className="meta">
            <Stars value={product.ratingAvg} />
            <span>{product.ratingAvg.toFixed(1)} ({product.ratingCount} đánh giá)</span>
            <span>· Đã bán {product.sold}</span>
          </div>
          <div className="price big">{money(product.price)}</div>

          <div className="qty-row">
            <span className="muted">Số lượng</span>
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <input
                type="number"
                min={1}
                max={product.stock}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(product.stock || 1, Number(e.target.value) || 1)))}
              />
              <button onClick={() => setQty(Math.min(product.stock || 1, qty + 1))}>+</button>
            </div>
            <span className="muted small">{product.stock} sản phẩm có sẵn</span>
          </div>

          <div className="actions">
            <button className="btn btn-outline" disabled={product.stock === 0} onClick={addToCart}>
              {added ? '✓ Đã thêm' : 'Thêm vào giỏ'}
            </button>
            <button className="btn btn-primary" disabled={product.stock === 0} onClick={buyNow}>
              {product.stock === 0 ? 'Hết hàng' : 'Mua ngay'}
            </button>
          </div>

          <h3>Mô tả</h3>
          <p className="desc">{product.description || 'Chưa có mô tả.'}</p>
        </div>
      </div>

      <div className="card">
        <h2>Đánh giá sản phẩm</h2>

        {user ? (
          <form className="review-form" onSubmit={submitReview}>
            <Stars value={rating} onChange={setRating} />
            <textarea
              rows={2}
              placeholder="Chia sẻ cảm nhận của bạn (chỉ áp dụng cho sản phẩm đã mua và nhận hàng)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button className="btn btn-primary" type="submit">Gửi đánh giá</button>
            {reviewMsg && <p className={`alert ${reviewMsg.type}`}>{reviewMsg.text}</p>}
          </form>
        ) : (
          <p className="muted"><Link to="/login">Đăng nhập</Link> để đánh giá sản phẩm.</p>
        )}

        {reviews.length === 0 && <p className="muted">Chưa có đánh giá nào.</p>}
        {reviews.map((r) => (
          <div key={r._id} className="review">
            <div className="meta">
              <b>{r.user?.name || 'Người dùng'}</b>
              <Stars value={r.rating} small />
              <span className="muted small">{dateTime(r.createdAt)}</span>
              {user && (user._id === r.user?._id || user.role === 'admin') && (
                <button className="link-btn danger" onClick={() => removeReview(r._id)}>Xóa</button>
              )}
            </div>
            {r.comment && <p>{r.comment}</p>}
          </div>
        ))}
      </div>
    </>
  );
}
