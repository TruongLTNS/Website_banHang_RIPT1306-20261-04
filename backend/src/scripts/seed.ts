// Mạnh-code
// Mạnh dùng AI để ren nhanh giao diện
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db";
import User from "../models/User";
import Category from "../models/Category";
import Shop from "../models/Shop";
import Product from "../models/Product";
import Order from "../models/Order";
import Review from "../models/Review";

const img = (seed: string) => `https://picsum.photos/seed/${seed}/500/500`;

const catData = [
  { name: "Điện thoại & Phụ kiện", icon: "📱" },
  { name: "Thời trang nam", icon: "👕" },
  { name: "Thời trang nữ", icon: "👗" },
  { name: "Nhà cửa & Đời sống", icon: "🏠" },
  { name: "Sách & Văn phòng phẩm", icon: "📚" },
  { name: "Thể thao & Du lịch", icon: "⚽" },
];

const prodData: [string, number, number, number, string][] = [
  [
    "Ốp lưng iPhone trong suốt chống sốc",
    79000,
    120,
    0,
    "Ốp silicon trong suốt, viền chống sốc 4 góc, không ố vàng.",
  ],
  [
    "Sạc nhanh 20W cổng USB-C",
    189000,
    60,
    0,
    "Củ sạc nhỏ gọn, hỗ trợ PD 20W, bảo vệ quá nhiệt.",
  ],
  [
    "Tai nghe Bluetooth không dây TWS",
    349000,
    45,
    0,
    "Pin 24 giờ, chống nước IPX4, kết nối ổn định.",
  ],
  [
    "Cáp sạc Type-C bện dù 1m",
    59000,
    200,
    0,
    "Dây bện dù chống đứt, sạc nhanh 3A.",
  ],
  [
    "Áo thun nam cotton basic",
    129000,
    150,
    1,
    "Cotton 100%, form regular, thoáng mát.",
  ],
  [
    "Quần jeans nam slim fit",
    359000,
    70,
    1,
    "Vải jean co giãn nhẹ, dáng slim.",
  ],
  [
    "Áo khoác gió nam 2 lớp",
    299000,
    40,
    1,
    "Chống nước nhẹ, có mũ, túi khóa kéo.",
  ],
  [
    "Đầm midi hoa nhí",
    259000,
    55,
    2,
    "Chất voan lụa, tay phồng, phong cách nữ tính.",
  ],
  ["Áo sơ mi nữ trắng công sở", 189000, 80, 2, "Chất liệu lụa mịn, ít nhăn."],
  ["Chân váy chữ A", 149000, 65, 2, "Lưng cao, có lớp lót, dài qua gối."],
  [
    "Bình giữ nhiệt inox 500ml",
    169000,
    90,
    3,
    "Giữ nóng 12 giờ, giữ lạnh 24 giờ.",
  ],
  [
    "Đèn bàn LED chống cận",
    239000,
    35,
    3,
    "3 chế độ sáng, cổng sạc USB, gập gọn.",
  ],
  [
    "Bộ 6 hộp đựng thực phẩm thủy tinh",
    279000,
    50,
    3,
    "Chịu nhiệt, dùng được lò vi sóng, nắp kín khí.",
  ],
  ["Sổ tay bìa cứng A5 kẻ ngang", 45000, 300, 4, "200 trang, giấy dày 100gsm."],
  ["Bộ 10 bút gel nhiều màu", 39000, 250, 4, "Ngòi 0.5mm, mực ra đều."],
  [
    'Sách "Nhà giả kim"',
    79000,
    100,
    4,
    "Tiểu thuyết kinh điển của Paulo Coelho.",
  ],
  ["Giày chạy bộ nhẹ êm chân", 549000, 30, 5, "Đế EVA êm, lưới thoáng khí."],
  [
    "Balo du lịch chống nước 30L",
    329000,
    45,
    5,
    "Nhiều ngăn, quai đeo êm, có cổng USB.",
  ],
  [
    "Thảm tập yoga TPE 6mm",
    199000,
    75,
    5,
    "Chống trượt hai mặt, kèm túi đựng.",
  ],
  ["Găng tay tập gym", 99000, 110, 5, "Đệm lòng bàn tay, thoáng khí."],
];

async function main() {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Shop.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const admin = await User.create({
    name: "Quản trị viên",
    email: "admin@shop.vn",
    password: "123456",
    role: "admin",
  });
  const buyer = await User.create({
    name: "Nguyễn Văn A",
    email: "user@shop.vn",
    password: "123456",
    phone: "0901234567",
    address: "12 Nguyễn Huệ, Quận 1, TP.HCM",
  });
  const sellerA = await User.create({
    name: "Trần Thị B",
    email: "seller1@shop.vn",
    password: "123456",
  });
  const sellerB = await User.create({
    name: "Lê Văn C",
    email: "seller2@shop.vn",
    password: "123456",
  });
  const sellerC = await User.create({
    name: "Phạm Thị D",
    email: "seller3@shop.vn",
    password: "123456",
  });

  const [shopA, shopB] = await Shop.insertMany([
    {
      owner: sellerA._id,
      name: "Thời Trang & Phụ Kiện B",
      description: "Điện thoại, phụ kiện và thời trang giá tốt.",
      phone: "0911111111",
      status: "approved",
      logo: img("shopA"),
    },
    {
      owner: sellerB._id,
      name: "Nhà Cửa & Sách C",
      description: "Đồ gia dụng, văn phòng phẩm, sách và đồ thể thao.",
      phone: "0922222222",
      status: "approved",
      logo: img("shopB"),
    },
  ]);
  await Shop.create({
    owner: sellerC._id,
    name: "Shop Đồ Handmade D",
    description: "Đồ thủ công làm tay.",
    phone: "0933333333",
    status: "pending",
  });

  const cats = await Category.insertMany(catData);
  const products = await Product.insertMany(
    prodData.map(([name, price, stock, ci, description], i) => ({
      name,
      price,
      stock,
      description,
      category: cats[ci]._id,
      shop: ci <= 2 ? shopA._id : shopB._id,
      image: img(`p${i + 1}`),
      sold: Math.floor(Math.random() * 300),
    })),
  );

  const first = products[0];
  const second = products[4];
  await Order.create({
    user: buyer._id,
    shop: shopA._id,
    groupId: new mongoose.Types.ObjectId(),
    items: [first, second].map((p) => ({
      product: p._id,
      name: p.name,
      image: p.image,
      price: p.price,
      qty: 1,
    })),
    shippingAddress: {
      fullName: buyer.name,
      phone: buyer.phone ?? "",
      address: buyer.address ?? "",
    },
    totalPrice: first.price + second.price,
    status: "delivered",
  });

  console.log("Seed xong.");
  console.log("  Admin: admin@shop.vn / 123456");
  console.log("  User : user@shop.vn  / 123456 (người mua)");
  console.log(
    "  Người bán: seller1@shop.vn, seller2@shop.vn (shop đã duyệt) / 123456",
  );
  console.log("  Shop chờ duyệt: seller3@shop.vn / 123456");
  console.log(`  (admin id: ${admin._id})`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
