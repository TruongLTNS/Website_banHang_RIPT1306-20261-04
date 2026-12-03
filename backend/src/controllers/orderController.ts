import mongoose, { type Types } from "mongoose";
import Order, { type IOrderItem } from "../models/Order";
import Product from "../models/Product";
import asyncHandler from "../utils/asyncHandler";
import { HttpError } from "../utils/HttpError";
import { pagedResult, paging, param, query } from "../utils/shopHelpers";

const TRANSITIONS: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["delivered"],
  delivered: [],
  cancelled: [],
};

const restoreItems = (items: { product: Types.ObjectId; qty: number }[]) =>
  Promise.all(
    items.map((i) =>
      Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } }),
    ),
  );

interface PopulatedShop {
  id: string;
  status: string;
  owner: Types.ObjectId;
}

// POST /api/orders
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;
  if (!Array.isArray(items) || items.length === 0)
    throw new HttpError(400, "Giỏ hàng trống");
  const { fullName, phone, address } = shippingAddress || {};
  if (!fullName || !phone || !address)
    throw new HttpError(400, "Vui lòng nhập đủ thông tin giao hàng");

  const wanted = new Map<string, number>();
  for (const it of items) {
    const qty = Number(it.qty);
    if (!it.product || !Number.isInteger(qty) || qty < 1)
      throw new HttpError(400, "Số lượng không hợp lệ");
    wanted.set(String(it.product), (wanted.get(String(it.product)) || 0) + qty);
  }

  const found = await Product.find({
    _id: { $in: [...wanted.keys()] },
  }).populate("shop");
  if (found.length !== wanted.size)
    throw new HttpError(400, "Có sản phẩm không còn tồn tại");
  const products = found.map((p) => ({
    doc: p,
    shop: p.shop as unknown as PopulatedShop | null,
  }));

  for (const { doc: p, shop } of products) {
    if (!p.active || p.hidden || !shop || shop.status !== "approved") {
      throw new HttpError(400, `"${p.name}" hiện không được bán`);
    }
    if (shop.owner.equals(req.user!._id)) {
      throw new HttpError(
        400,
        "Bạn không thể mua sản phẩm của chính cửa hàng mình",
      );
    }
  }

  const reserved: { product: Types.ObjectId; qty: number }[] = [];
  try {
    for (const { doc: p } of products) {
      const qty = wanted.get(p.id)!;
      const r = await Product.updateOne(
        { _id: p._id, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
      );
      if (r.modifiedCount !== 1)
        throw new HttpError(409, `"${p.name}" không đủ hàng`);
      reserved.push({ product: p._id, qty });
    }
  } catch (err) {
    await restoreItems(reserved);
    throw err;
  }

  const byShop = new Map<string, typeof products>();
  for (const entry of products) {
    const key = entry.shop!.id;
    if (!byShop.has(key)) byShop.set(key, []);
    byShop.get(key)!.push(entry);
  }

  const groupId = new mongoose.Types.ObjectId();
  const created: { _id: Types.ObjectId }[] = [];
  try {
    for (const [shopId, list] of byShop) {
      const orderItems: IOrderItem[] = list.map(({ doc: p }) => ({
        product: p._id,
        name: p.name,
        image: p.image,
        price: p.price,
        qty: wanted.get(p.id)!,
      }));
      created.push(
        await Order.create({
          user: req.user!._id,
          shop: shopId,
          groupId,
          items: orderItems,
          shippingAddress: { fullName, phone, address },
          paymentMethod: paymentMethod === "bank" ? "bank" : "cod",
          totalPrice: orderItems.reduce((s, i) => s + i.price * i.qty, 0),
        }),
      );
    }
  } catch (err) {
    await Order.deleteMany({ _id: { $in: created.map((o) => o._id) } });
    await restoreItems(reserved);
    throw err;
  }

  res.status(201).json({ groupId, orders: created });
});

// GET /api/orders/mine
export const myOrders = asyncHandler(async (req, res) => {
  res.json(
    await Order.find({ user: req.user!._id })
      .populate("shop", "name")
      .sort("-createdAt"),
  );
});

// GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(param(req, "id"))
    .populate("user", "name email")
    .populate("shop", "name owner");
  if (!order) throw new HttpError(404, "Không tìm thấy đơn hàng");
  const buyer = order.user as unknown as { _id: Types.ObjectId };
  const shop = order.shop as unknown as { owner?: Types.ObjectId } | null;
  const isBuyer = buyer._id.equals(req.user!._id);
  const isSeller = !!shop?.owner?.equals(req.user!._id);
  if (!isBuyer && !isSeller && req.user!.role !== "admin") {
    throw new HttpError(403, "Bạn không có quyền xem đơn hàng này");
  }
  res.json(order);
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const id = param(req, "id");

  const order = await Order.findOneAndUpdate(
    { _id: id, user: req.user!._id, status: "pending" },
    { status: "cancelled" },
    { returnDocument: "after" },
  );

  if (!order) {
    const existing = await Order.findById(id);
    if (!existing) throw new HttpError(404, "Không tìm thấy đơn hàng");
    if (existing.user.toString() !== req.user!.id)
      throw new HttpError(403, "Bạn không có quyền hủy đơn này");
    throw new HttpError(400, "Chỉ hủy được đơn đang chờ xác nhận");
  }

  await restoreItems(order.items);
  res.json(order);
});

export const listOrders = asyncHandler(async (req, res) => {
  const { page, limit } = paging(req, 10, 50);
  const status = query(req).status;
  const filter: Record<string, any> = status ? { status } : {};
  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .populate("shop", "name")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json(pagedResult(items, total, page, limit));
});

export const sellerOrders = asyncHandler(async (req, res) => {
  const { page, limit } = paging(req, 10, 50);
  const status = query(req).status;
  const filter: Record<string, any> = { shop: req.shop!._id };
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json(pagedResult(items, total, page, limit));
});

export const sellerUpdateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const id = param(req, "id");

  const allowedFrom = Object.keys(TRANSITIONS).filter((from) =>
    TRANSITIONS[from].includes(status),
  );

  const filter: Record<string, any> = {
    _id: id,
    shop: req.shop!._id,
    status: { $in: allowedFrom },
  };

  const order = await Order.findOneAndUpdate(
    filter,
    { status },
    { returnDocument: "after" },
  );

  if (!order) {
    const existing = await Order.findOne({ _id: id, shop: req.shop!._id });
    if (!existing)
      throw new HttpError(404, "Không tìm thấy đơn hàng của cửa hàng bạn");
    throw new HttpError(
      400,
      `Không thể chuyển từ "${existing.status}" sang "${status}"`,
    );
  }

  if (status === "cancelled") await restoreItems(order.items);
  if (status === "delivered") {
    await Promise.all(
      order.items.map((i) =>
        Product.updateOne({ _id: i.product }, { $inc: { sold: i.qty } }),
      ),
    );
  }
  res.json(order);
});
