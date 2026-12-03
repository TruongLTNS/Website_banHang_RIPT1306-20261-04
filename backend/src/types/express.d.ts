// Trường-code (có thêm đoạn Mạnh-code, đánh dấu bên dưới)
import type { UserDoc } from '../models/User';
import type { ShopDoc } from '../models/Shop'; // Mạnh-code

declare global {
  namespace Express {
    interface Request {
      user?: UserDoc;
      shop?: ShopDoc; // Mạnh-code
    }
  }
}