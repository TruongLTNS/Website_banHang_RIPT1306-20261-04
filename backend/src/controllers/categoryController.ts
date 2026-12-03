import Category from "../models/Category";
import Product from "../models/Product";
import asyncHandler from "../utils/asyncHandler";
import { HttpError } from "../utils/HttpError";
import { param } from "../utils/shopHelpers";

export const listCategories = asyncHandler(async (_req, res) => {
  res.json(await Category.find().sort("name"));
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, icon } = req.body;
  res.status(201).json(await Category.create({ name, icon }));
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { name, icon } = req.body;
  const cat = await Category.findByIdAndUpdate(
    param(req, "id"),
    { name, icon },
    { returnDocument: "after", runValidators: true },
  );
  if (!cat) throw new HttpError(404, "Không tìm thấy danh mục");
  res.json(cat);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const id = param(req, "id");
  if (await Product.exists({ category: id }))
    throw new HttpError(409, "Danh mục đang có sản phẩm, không thể xóa");
  const cat = await Category.findByIdAndDelete(id);
  if (!cat) throw new HttpError(404, "Không tìm thấy danh mục");
  res.status(204).end();
});
