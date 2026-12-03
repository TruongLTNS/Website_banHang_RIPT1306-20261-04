import mongoose from "mongoose";
import Review from "../models/Review";
import Product from "../models/Product";
import Order from "../models/Order";
import asyncHandler from "../utils/asyncHandler";
import { HttpError } from "../utils/HttpError";
import { param } from "../utils/shopHelpers";

async function recalcRating(productId: string) {
  const [agg] = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } },
    },
  ]);
  await Product.findByIdAndUpdate(productId, {
    ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0,
    ratingCount: agg ? agg.count : 0,
  });
}

export const listReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: param(req, "productId") })
    .populate("user", "name")
    .sort("-createdAt");
  res.json(reviews);
});

export const createReview = asyncHandler(async (req, res) => {
  const productId = param(req, "productId");
  const product = await Product.findById(productId);
  if (!product) throw new HttpError(404, "Không tìm thấy sản phẩm");

  const bought = await Order.exists({
    user: req.user!._id,
    status: "delivered",
    "items.product": productId,
  });
  if (!bought)
    throw new HttpError(
      403,
      "Bạn chỉ có thể đánh giá sản phẩm đã mua và nhận hàng",
    );

  if (await Review.exists({ product: productId, user: req.user!._id })) {
    throw new HttpError(409, "Bạn đã đánh giá sản phẩm này rồi");
  }

  const review = await Review.create({
    product: productId,
    user: req.user!._id,
    rating: req.body.rating,
    comment: req.body.comment,
  });
  await recalcRating(productId);
  res.status(201).json(await review.populate("user", "name"));
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(param(req, "id"));
  if (!review) throw new HttpError(404, "Không tìm thấy đánh giá");
  if (review.user.toString() !== req.user!.id && req.user!.role !== "admin") {
    throw new HttpError(403, "Bạn không có quyền xóa đánh giá này");
  }
  await review.deleteOne();
  await recalcRating(review.product.toString());
  res.status(204).end();
});
