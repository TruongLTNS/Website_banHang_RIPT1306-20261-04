// Trường-code, Mạnh-code, Quyen-code, Bach-code
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db";
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import { errorHandler, notFound } from "./middleware/errorMiddleware";
import morgan from "morgan"; // Mạnh-code
import categoryRoutes from "./routes/categoryRoutes"; // Quyen-code
import shopRoutes from "./routes/shopRoutes"; // Quyen-code
import productRoutes from "./routes/productRoutes"; // Bach-code
import reviewRoutes from "./routes/reviewRoutes"; // Bach-code
import orderRoutes from "./routes/orderRoutes"; // Mạnh-code
import sellerRoutes from "./routes/sellerRoutes"; // Mạnh-code
import adminRoutes from "./routes/adminRoutes"; // Quyen-code
import statsRoutes from "./routes/statsRoutes"; // Bach-code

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
app.get("/api/health", (_req, res) => res.json({ ok: true })); // Mạnh-code
app.use("/api/categories", categoryRoutes); // Quyen-code
app.use("/api/shops", shopRoutes); // Quyen-code
app.use("/api/products", productRoutes); // Bach-code
app.use("/api/reviews", reviewRoutes); // Bach-code
app.use("/api/orders", orderRoutes); // Mạnh-code
app.use("/api/seller", sellerRoutes); // Mạnh-code
app.use("/api/admin", adminRoutes); // Quyen-code
app.use("/api/stats", statsRoutes); // Bach-code

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server chạy tại cổng ${PORT}`));
});
