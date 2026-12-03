import Product from '../models/Product';
import Shop from '../models/Shop';
import asyncHandler from '../utils/asyncHandler';
import { HttpError } from '../utils/HttpError';
import { escapeRegex, pagedResult, paging, param, query } from '../utils/shopHelpers';

const SORTS: Record<string, string> = {
  newest: '-createdAt',
  price_asc: 'price',
  price_desc: '-price',
  bestseller: '-sold',
  rating: '-ratingAvg',
};

// GET /api/products?q=&category=&shop=&minPrice=&maxPrice=&sort=&page=&limit=
export const listProducts = asyncHandler(async (req, res) => {
  const { q, category, shop, minPrice, maxPrice, sort = 'newest' } = query(req);
  const { page, limit } = paging(req, 12);

  const shopIds = await Shop.find({ status: 'approved' }).distinct('_id');
  const filter: Record<string, any> = { active: true, hidden: false, shop: { $in: shopIds } };
  if (shop) filter.shop = shopIds.map(String).includes(String(shop)) ? shop : { $in: [] };
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name icon')
      .populate('shop', 'name logo')
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json(pagedResult(items, total, page, limit));
});

// GET /api/products/:id
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(param(req, 'id'))
    .populate('category', 'name icon')
    .populate('shop', 'name logo status');
  const shop = product?.shop as unknown as { status?: string } | null | undefined;
  if (!product || !product.active || product.hidden || shop?.status !== 'approved') {
    throw new HttpError(404, 'Không tìm thấy sản phẩm');
  }
  res.json(product);
});

const pick = (body: Record<string, unknown>) => {
  const { name, description, price, stock, image, category, active } = body;
  const data: Record<string, unknown> = { name, description, price, stock, image, category, active };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  return data;
};

// GET /api/seller/products?q=&page=
export const sellerList = asyncHandler(async (req, res) => {
  const { page, limit } = paging(req, 8);
  const filter: Record<string, any> = { shop: req.shop!._id };
  const q = query(req).q;
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name icon')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json(pagedResult(items, total, page, limit));
});

// POST /api/seller/products
export const sellerCreate = asyncHandler(async (req, res) => {
  const product = await Product.create({ ...pick(req.body), shop: req.shop!._id });
  res.status(201).json(await product.populate('category', 'name icon'));
});

// PUT /api/seller/products/:id
export const sellerUpdate = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndUpdate({ _id: param(req, 'id'), shop: req.shop!._id }, pick(req.body), {
    returnDocument: 'after',
    runValidators: true,
  }).populate('category', 'name icon');
  if (!product) throw new HttpError(404, 'Không tìm thấy sản phẩm trong cửa hàng của bạn');
  res.json(product);
});

// DELETE /api/seller/products/:id
export const sellerDelete = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: param(req, 'id'), shop: req.shop!._id });
  if (!product) throw new HttpError(404, 'Không tìm thấy sản phẩm trong cửa hàng của bạn');
  res.status(204).end();
});

// GET /api/admin/products?q=&shop=&page=
export const adminList = asyncHandler(async (req, res) => {
  const { page, limit } = paging(req, 10);
  const { q, shop } = query(req);
  const filter: Record<string, any> = {};
  if (shop) filter.shop = shop;
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name')
      .populate('shop', 'name status')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json(pagedResult(items, total, page, limit));
});

// PATCH /api/admin/products/:id/hidden
export const adminSetHidden = asyncHandler(async (req, res) => {
  const { hidden, reason } = req.body;
  if (typeof hidden !== 'boolean') throw new HttpError(400, 'Thiếu trường hidden (true/false)');
  if (hidden && !reason?.trim()) throw new HttpError(400, 'Vui lòng nhập lý do gỡ sản phẩm');
  const product = await Product.findByIdAndUpdate(
    param(req, 'id'),
    { hidden, hiddenReason: hidden ? reason.trim() : '' },
    { returnDocument: 'after' }
  ).populate('shop', 'name status');
  if (!product) throw new HttpError(404, 'Không tìm thấy sản phẩm');
  res.json(product);
});
