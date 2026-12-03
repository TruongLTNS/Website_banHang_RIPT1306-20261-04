import mongoose, { type PipelineStage } from "mongoose";
import Order from "../models/Order";
import Product from "../models/Product";
import Shop from "../models/Shop";
import User from "../models/User";
import asyncHandler from "../utils/asyncHandler";
import { HttpError } from "../utils/HttpError";
import { param } from "../utils/shopHelpers";

const since7d = () => new Date(Date.now() - 7 * 864e5);

const dailyStage = (match: Record<string, unknown>): PipelineStage[] => [
  {
    $match: {
      ...match,
      status: { $ne: "cancelled" },
      createdAt: { $gte: since7d() },
    },
  },
  {
    $group: {
      _id: {
        $dateToString: {
          format: "%Y-%m-%d",
          date: "$createdAt",
          timezone: "+07:00",
        },
      },
      revenue: { $sum: "$totalPrice" },
      orders: { $sum: 1 },
    },
  },
  { $sort: { _id: 1 } },
];

const topProductsStage = (match: Record<string, unknown>): PipelineStage[] => [
  { $match: { ...match, status: { $ne: "cancelled" } } },
  { $unwind: "$items" },
  {
    $group: {
      _id: "$items.product",
      name: { $first: "$items.name" },
      qty: { $sum: "$items.qty" },
    },
  },
  { $sort: { qty: -1 } },
  { $limit: 5 },
];

interface CountRow {
  _id: string;
  count: number;
}

async function shopStats(shopId: unknown) {
  const id = new mongoose.Types.ObjectId(String(shopId));
  const [products, byStatus, revenueAgg, topProducts, daily] =
    await Promise.all([
      Product.countDocuments({ shop: id }),
      Order.aggregate<CountRow>([
        { $match: { shop: id } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Order.aggregate<{ revenue: number }>([
        { $match: { shop: id, status: { $ne: "cancelled" } } },
        { $group: { _id: null, revenue: { $sum: "$totalPrice" } } },
      ]),
      Order.aggregate(topProductsStage({ shop: id })),
      Order.aggregate(dailyStage({ shop: id })),
    ]);
  return {
    products,
    orders: byStatus.reduce((s, x) => s + x.count, 0),
    ordersByStatus: Object.fromEntries(byStatus.map((x) => [x._id, x.count])),
    revenue: revenueAgg[0]?.revenue || 0,
    topProducts,
    daily,
  };
}

export const getSellerStats = asyncHandler(async (req, res) => {
  res.json(await shopStats(req.shop!._id));
});

export const getShopStats = asyncHandler(async (req, res) => {
  const id = param(req, "id");
  if (!(await Shop.exists({ _id: id })))
    throw new HttpError(404, "Không tìm thấy cửa hàng");
  res.json(await shopStats(id));
});

export const getStats = asyncHandler(async (_req, res) => {
  const [
    users,
    shops,
    products,
    byStatus,
    revenueAgg,
    topProducts,
    topShops,
    daily,
  ] = await Promise.all([
    User.countDocuments(),
    Shop.aggregate<CountRow>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Product.countDocuments(),
    Order.aggregate<CountRow>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Order.aggregate<{ revenue: number }>([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, revenue: { $sum: "$totalPrice" } } },
    ]),
    Order.aggregate(topProductsStage({})),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: "$shop",
          revenue: { $sum: "$totalPrice" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "shops",
          localField: "_id",
          foreignField: "_id",
          as: "shop",
        },
      },
      {
        $project: {
          revenue: 1,
          orders: 1,
          name: { $arrayElemAt: ["$shop.name", 0] },
        },
      },
    ]),
    Order.aggregate(dailyStage({})),
  ]);

  res.json({
    users,
    shops: shops.reduce((s, x) => s + x.count, 0),
    shopsByStatus: Object.fromEntries(shops.map((x) => [x._id, x.count])),
    products,
    orders: byStatus.reduce((s, x) => s + x.count, 0),
    ordersByStatus: Object.fromEntries(byStatus.map((x) => [x._id, x.count])),
    revenue: revenueAgg[0]?.revenue || 0,
    topProducts,
    topShops,
    daily,
  });
});
