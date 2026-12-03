// Trường-code (có thêm đoạn Mạnh-code, đánh dấu bên dưới)
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db";
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import { errorHandler, notFound } from "./middleware/errorMiddleware";
// Mạnh-code: bắt đầu
import morgan from "morgan";
import categoryRoutes from "./routes/categoryRoutes";
import shopRoutes from "./routes/shopRoutes";
import productRoutes from "./routes/productRoutes";
import reviewRoutes from "./routes/reviewRoutes";
import orderRoutes from "./routes/orderRoutes";
import sellerRoutes from "./routes/sellerRoutes";
import adminRoutes from "./routes/adminRoutes";
import statsRoutes from "./routes/statsRoutes";
// Mạnh-code: kết thúc

if (!process.env.JWT_SECRET) {
  console.error("Thiếu JWT_SECRET trong file .env");
  process.exit(1);
}

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(morgan("dev")); // Mạnh-code

app.get("/", (_req, res) => {
  res.json({ message: "API Website Bán Hàng đang chạy" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
// Mạnh-code: bắt đầu
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/categories", categoryRoutes);
app.use("/api/shops", shopRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/stats", statsRoutes);
// Mạnh-code: kết thúc

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server chạy tại cổng ${PORT}`));
});
