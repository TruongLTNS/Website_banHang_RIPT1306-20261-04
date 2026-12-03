// Mạnh-code
import { Link, useNavigate } from 'react-router-dom';
import { selectTotal, useCart, type CartItem } from '../store/cartStore';
import { money } from '../utils';

export default function Cart() {
  const items = useCart((s) => s.items);
  const total = useCart(selectTotal);
  const { setQty, remove, clear } = useCart.getState();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="card center">
        <h2>Giỏ hàng trống</h2>
        <p className="muted">Hãy chọn vài sản phẩm bạn thích nhé.</p>
        <Link to="/" className="btn btn-primary">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  const groups = new Map<string, { name: string; items: CartItem[] }>();
  for (const i of items) {
    if (!groups.has(i.shopId)) groups.set(i.shopId, { name: i.shopName, items: [] });
    groups.get(i.shopId)!.items.push(i);
  }

  return (
    <div className="cart-layout">
      <div className="grid-gap">
        <div className="row-between">
          <h2>Giỏ hàng</h2>
          <button className="link-btn danger" onClick={clear}>Xóa tất cả</button>
        </div>
        {[...groups.entries()].map(([shopId, g]) => (
          <div key={shopId} className="card">
            <Link to={`/shop/${shopId}`} className="shop-tag big">🏬 {g.name || 'Cửa hàng'}</Link>
            {g.items.map((i) => (
              <div key={i.productId} className="cart-row">
                <img src={i.image} alt={i.name} />
                <div className="grow">
                  <Link to={`/product/${i.productId}`} className="title">{i.name}</Link>
                  <div className="price">{money(i.price)}</div>
                </div>
                <div className="qty">
                  <button onClick={() => setQty(i.productId, i.qty - 1)}>−</button>
                  <input
                    type="number"
                    min={1}
                    max={i.stock}
                    value={i.qty}
                    onChange={(e) => setQty(i.productId, Number(e.target.value) || 1)}
                  />
                  <button onClick={() => setQty(i.productId, i.qty + 1)}>+</button>
                </div>
                <div className="line-total">{money(i.price * i.qty)}</div>
                <button className="link-btn danger" onClick={() => remove(i.productId)}>Xóa</button>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="card summary">
        <h3>Tổng đơn hàng</h3>
        <div className="row-between">
          <span>Tạm tính</span>
          <b className="price">{money(total)}</b>
        </div>
        {groups.size > 1 && (
          <p className="muted small">Giỏ có sản phẩm của {groups.size} cửa hàng nên sẽ được tách thành {groups.size} đơn.</p>
        )}
        <p className="muted small">Phí vận chuyển: miễn phí</p>
        <button className="btn btn-primary block" onClick={() => navigate('/checkout')}>Mua hàng</button>
      </div>
    </div>
  );
}
