// Trường-code, Quyen-code
import type { UserDoc } from '../models/User';
import type { ShopDoc } from '../models/Shop'; // Quyen-code

declare global {
  namespace Express {
    interface Request {
      user?: UserDoc;
      shop?: ShopDoc; // Quyen-code
    }
  }
}