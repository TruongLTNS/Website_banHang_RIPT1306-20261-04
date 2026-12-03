// Quyen-code
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, errMsg } from '../../api/client';
import Pagination from '../../components/Pagination';
import SellerNav from '../../components/SellerNav';
import type { Category, Paged, Product } from '../../types/shop';
import { categoryId, categoryName, money } from '../../utils';

interface FormState {
  _id?: string;
  name: string;
  description: string;
  price: string;
  stock: string;
  image: string;
  category: string;
}

const empty: FormState = { name: '', description: '', price: '', stock: '', image: '', category: '' };

export default function SellerProducts() {
  const [data, setData] = useState<Paged<Product> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [form, setForm] = useState<FormState | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api
      .get<Paged<Product>>('/seller/products', { page, q })
      .then(setData)
      .catch((e) => setError(errMsg(e)));
  }, [page, q]);

  useEffect(load, [load]);
  useEffect(() => {
    api.get<Category[]>('/categories').then(setCategories).catch(() => undefined);
  }, []);

  const edit = (p: Product) =>
    setForm({
      _id: p._id,
      name: p.name,
      description: p.description,
      price: String(p.price),
      stock: String(p.stock),
      image: p.image,
      category: categoryId(p),
    });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError('');
    const body = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image,
      category: form.category,
    };
    try {
      if (form._id) await api.put(`/seller/products/${form._id}`, body);
      else await api.post('/seller/products', body);
      setForm(null);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const toggleActive = async (p: Product) => {
    try {
      await api.put(`/seller/products/${p._id}`, { active: !p.active });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const remove = async (p: Product) => {
    if (!confirm(`Xóa sản phẩm "${p.name}"?`)) return;
    try {
      await api.del(`/seller/products/${p._id}`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <>
      <SellerNav />
      <div className="row-between wrap">
        <h2>Sản phẩm của shop</h2>
        <div className="row gap">
          <input
            placeholder="Tìm theo tên..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <button className="btn btn-primary" onClick={() => setForm({ ...empty, category: categories[0]?._id || '' })}>
            + Thêm sản phẩm
          </button>
        </div>
      </div>
      {error && <p className="alert error">{error}</p>}

      {form && (
        <form className="card form" onSubmit={save}>
          <h3>{form._id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h3>
          <label>Tên sản phẩm
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <div className="two-col">
            <label>Giá (₫)
              <input type="number" min={0} required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </label>
            <label>Tồn kho
              <input type="number" min={0} required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </label>
          </div>
          <label>Danh mục
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </label>
          <label>Link ảnh
            <input value={form.image} placeholder="https://..." onChange={(e) => setForm({ ...form, image: e.target.value })} />
          </label>
          <label>Mô tả
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <div className="row gap">
            <button className="btn btn-primary">Lưu</button>
            <button type="button" className="btn btn-outline" onClick={() => setForm(null)}>Hủy</button>
          </div>
        </form>
      )}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Ảnh</th><th>Tên</th><th>Danh mục</th><th>Giá</th><th>Kho</th><th>Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {data?.items.map((p) => (
              <tr key={p._id}>
                <td><img className="mini" src={p.image} alt="" /></td>
                <td>{p.name}</td>
                <td>{categoryName(p)}</td>
                <td>{money(p.price)}</td>
                <td>{p.stock}</td>
                <td>
                  {p.hidden ? (
                    <span className="status cancelled" title={p.hiddenReason}>Admin đã gỡ</span>
                  ) : p.active ? (
                    <span className="status delivered">Đang bán</span>
                  ) : (
                    <span className="status">Đang ẩn</span>
                  )}
                </td>
                <td className="nowrap">
                  <button className="link-btn" onClick={() => edit(p)}>Sửa</button>{' '}
                  <button className="link-btn" onClick={() => toggleActive(p)}>{p.active ? 'Ẩn' : 'Hiện'}</button>{' '}
                  <button className="link-btn danger" onClick={() => remove(p)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className="muted center">Chưa có sản phẩm nào.</p>}
      </div>
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </>
  );
}
