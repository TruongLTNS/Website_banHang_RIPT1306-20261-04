// Quyen-code
import Shop, { type ShopStatus } from '../models/Shop';
import asyncHandler from '../utils/asyncHandler';
import { HttpError } from '../utils/HttpError';

const MESSAGES: Record<string, string> = {
  pending: 'Cửa hàng của bạn đang chờ admin duyệt',
  rejected: 'Đơn mở cửa hàng của bạn đã bị từ chối',
  suspended: 'Cửa hàng của bạn đang bị khóa',
};

export const requireShop = (allowed: ShopStatus[] = ['approved']) =>
  asyncHandler(async (req, _res, next) => {
    const shop = await Shop.findOne({ owner: req.user!._id });
    if (!shop) throw new HttpError(403, 'Bạn chưa có cửa hàng');
    if (!allowed.includes(shop.status)) throw new HttpError(403, MESSAGES[shop.status] || 'Không có quyền');
    req.shop = shop;
    next();
  });
