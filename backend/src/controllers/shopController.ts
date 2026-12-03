import Shop from "../models/Shop";
import Product from "../models/Product";
import asyncHandler from "../utils/asyncHandler";
import { HttpError } from "../utils/HttpError";
import { pagedResult, paging, param, query } from "../utils/shopHelpers";

const pickFields = (body: Record<string, unknown>) => {
  const { name, description, phone, logo } = body;
  const data: Record<string, unknown> = { name, description, phone, logo };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  return data;
};

export const applyShop = asyncHandler(async (req, res) => {
  if (await Shop.exists({ owner: req.user!._id })) {
    throw new HttpError(409, "Bạn đã gửi đơn mở cửa hàng rồi");
  }
  const shop = await Shop.create({
    ...pickFields(req.body),
    owner: req.user!._id,
  });
  res.status(201).json(shop);
});

export const myShop = asyncHandler(async (req, res) => {
  res.json({ shop: await Shop.findOne({ owner: req.user!._id }) });
});

export const updateMyShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findOne({ owner: req.user!._id });
  if (!shop) throw new HttpError(404, "Bạn chưa có cửa hàng");
  if (shop.status === "suspended")
    throw new HttpError(403, "Cửa hàng đang bị khóa, không thể chỉnh sửa");
  Object.assign(shop, pickFields(req.body));
  if (shop.status === "rejected") {
    shop.status = "pending";
    shop.reason = "";
  }
  await shop.save();
  res.json(shop);
});

export const getShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findOne({
    _id: param(req, "id"),
    status: "approved",
  }).populate("owner", "name");
  if (!shop) throw new HttpError(404, "Không tìm thấy cửa hàng");
  const productCount = await Product.countDocuments({
    shop: shop._id,
    active: true,
    hidden: false,
  });
  res.json({ ...shop.toJSON(), productCount });
});

export const listShops = asyncHandler(async (req, res) => {
  const { page, limit } = paging(req, 10, 50);
  const status = query(req).status;
  const filter: Record<string, any> = status ? { status } : {};
  const [items, total] = await Promise.all([
    Shop.find(filter)
      .populate("owner", "name email")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit),
    Shop.countDocuments(filter),
  ]);
  res.json(pagedResult(items, total, page, limit));
});

const TRANSITIONS: Record<string, string[]> = {
  pending: ["approved", "rejected"],
  approved: ["suspended"],
  suspended: ["approved"],
  rejected: [],
};

export const setShopStatus = asyncHandler(async (req, res) => {
  const { status, reason } = req.body;
  const shop = await Shop.findById(param(req, "id"));
  if (!shop) throw new HttpError(404, "Không tìm thấy cửa hàng");
  if (!TRANSITIONS[shop.status]?.includes(status)) {
    throw new HttpError(
      400,
      `Không thể chuyển shop từ "${shop.status}" sang "${status}"`,
    );
  }
  if ((status === "rejected" || status === "suspended") && !reason?.trim()) {
    throw new HttpError(400, "Vui lòng nhập lý do");
  }
  shop.status = status;
  shop.reason = status === "approved" ? "" : reason.trim();
  await shop.save();
  res.json(shop);
});
