import bcrypt from "bcryptjs";
import { fileURLToPath } from "url";
import { connectDB } from "../config/db.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { RecommendationLog } from "../models/RecommendationLog.js";
import { User } from "../models/User.js";
import { syncUsersToJson } from "../services/userJsonStore.js";

function utcDateOffset(daysFromToday) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysFromToday));
}

export async function seedDatabase({ force = false } = {}) {
  const [userCount, productCount] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
  ]);

  if (!force && (userCount > 0 || productCount > 0)) {
    return { skipped: true };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      RecommendationLog.deleteMany({}),
    ]);
  }

  const salt = await bcrypt.genSalt(10);
  const [customerHash, adminHash] = await Promise.all([
    bcrypt.hash("Customer@123", salt),
    bcrypt.hash("Admin@123", salt),
  ]);

  const [customer, admin] = await User.create([
    {
      name: "Aarav Sharma",
      email: "customer@scrapless.com",
      passwordHash: customerHash,
      role: "customer",
      preferredCategories: ["Dairy & Eggs", "Bakery"],
    },
    {
      name: "Store Admin",
      email: "admin@scrapless.com",
      passwordHash: adminHash,
      role: "admin",
      preferredCategories: [],
    },
  ]);

  const sampleProducts = [
    // 4 Near-Expiry items (0 to 3 days) -> Triggers Near-Expiry Flash Deals
    {
      name: "Organic Greek Yogurt (500g)",
      description: "Thick strained probiotic yogurt made from grass-fed organic milk. Great for parfaits and smoothies.",
      category: "Dairy & Eggs",
      imageUrl: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
      price: 5.49,
      discountPercent: 35,
      stock: 14,
      expiryDate: utcDateOffset(0),
      salesCount: 92,
    },
    {
      name: "Artisan Sourdough Loaf",
      description: "Naturally leavened 24-hour fermented crusty sourdough baked fresh with stone-ground flour.",
      category: "Bakery",
      imageUrl: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=800&q=80",
      price: 4.99,
      discountPercent: 30,
      stock: 9,
      expiryDate: utcDateOffset(1),
      salesCount: 78,
    },
    {
      name: "Cold-Pressed Valencia Orange Juice (1L)",
      description: "100% pure unpasteurized Valencia orange juice with no added sugar or preservatives.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=800&q=80",
      price: 6.29,
      discountPercent: 25,
      stock: 18,
      expiryDate: utcDateOffset(2),
      salesCount: 64,
    },
    {
      name: "Baby Spinach & Kale Salad Mix (250g)",
      description: "Triple-washed tender baby spinach and Tuscan kale greens ready for salads or sautéing.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80",
      price: 3.99,
      discountPercent: 20,
      stock: 12,
      expiryDate: utcDateOffset(3),
      salesCount: 51,
    },

    // 2 Expired items (yesterday & 2 days ago) -> Strictly hidden from customers (TC-04)
    {
      name: "Fresh Strawberry Punnet (400g)",
      description: "Sweet farm-picked strawberries from local growers.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80",
      price: 4.49,
      discountPercent: 40,
      stock: 6,
      expiryDate: utcDateOffset(-1),
      salesCount: 33,
    },
    {
      name: "Farmhouse Whole Milk (1L)",
      description: "Rich pasteurized whole milk from grass-fed pasture farms.",
      category: "Dairy & Eggs",
      imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80",
      price: 2.89,
      discountPercent: 25,
      stock: 10,
      expiryDate: utcDateOffset(-2),
      salesCount: 40,
    },

    // 12 Normal items (30 to 180 days)
    {
      name: "Free-Range Brown Eggs (12 Pack)",
      description: "Pasture-raised Grade A brown eggs rich in omega-3 and bright golden yolks.",
      category: "Dairy & Eggs",
      imageUrl: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80",
      price: 4.79,
      discountPercent: 0,
      stock: 30,
      expiryDate: utcDateOffset(32),
      salesCount: 110,
    },
    {
      name: "Aged Sharp Cheddar Block (250g)",
      description: "12-month cave-aged cheddar cheese with a rich, nutty flavor and crumbly texture.",
      category: "Dairy & Eggs",
      imageUrl: "https://images.unsplash.com/photo-1618164436241-4473940d1f5c?auto=format&fit=crop&w=800&q=80",
      price: 6.49,
      discountPercent: 0,
      stock: 22,
      expiryDate: utcDateOffset(45),
      salesCount: 58,
    },
    {
      name: "Multigrain Seeded Bagels (4 Pack)",
      description: "Chewy boiled and baked bagels topped with flax, sesame, and sunflower seeds.",
      category: "Bakery",
      imageUrl: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?auto=format&fit=crop&w=800&q=80",
      price: 4.29,
      discountPercent: 0,
      stock: 25,
      expiryDate: utcDateOffset(35),
      salesCount: 44,
    },
    {
      name: "Hass Avocados (4 Pack)",
      description: "Creamy, nutrient-dense Hass avocados ideal for toast, salads, and guacamole.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=800&q=80",
      price: 5.99,
      discountPercent: 0,
      stock: 28,
      expiryDate: utcDateOffset(30),
      salesCount: 89,
    },
    {
      name: "Honeycrisp Apples (1kg)",
      description: "Crisp, juicy orchard-picked Honeycrisp apples with balanced sweetness.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80",
      price: 4.89,
      discountPercent: 0,
      stock: 36,
      expiryDate: utcDateOffset(40),
      salesCount: 73,
    },
    {
      name: "Single-Origin Arabica Coffee Beans (340g)",
      description: "Medium-roast whole beans with notes of dark chocolate, toasted almond, and citrus.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80",
      price: 12.99,
      discountPercent: 10,
      stock: 20,
      expiryDate: utcDateOffset(150),
      salesCount: 95,
    },
    {
      name: "Ceremonial Matcha Green Tea Tin (50g)",
      description: "First-harvest shade-grown Japanese matcha powder for lattes and tea.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80",
      price: 14.5,
      discountPercent: 0,
      stock: 16,
      expiryDate: utcDateOffset(170),
      salesCount: 41,
    },
    {
      name: "Extra Virgin Olive Oil (750ml)",
      description: "First cold-pressed Mediterranean olive oil in dark UV-protective glass.",
      category: "Pantry",
      imageUrl: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80",
      price: 13.49,
      discountPercent: 0,
      stock: 24,
      expiryDate: utcDateOffset(180),
      salesCount: 68,
    },
    {
      name: "Rolled Oats & Chia Blend (800g)",
      description: "Whole grain jumbo rolled oats blended with organic black chia seeds.",
      category: "Pantry",
      imageUrl: "https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=800&q=80",
      price: 5.29,
      discountPercent: 0,
      stock: 40,
      expiryDate: utcDateOffset(120),
      salesCount: 54,
    },
    {
      name: "Artisanal Bronze-Die Penne Pasta (500g)",
      description: "Slow-dried Italian durum wheat semolina pasta with sauce-clinging ridges.",
      category: "Pantry",
      imageUrl: "https://images.unsplash.com/photo-1551462147-37885acc36f1?auto=format&fit=crop&w=800&q=80",
      price: 3.49,
      discountPercent: 0,
      stock: 45,
      expiryDate: utcDateOffset(165),
      salesCount: 61,
    },
    {
      name: "Roasted Sea Salt Almonds (300g)",
      description: "Dry-roasted California almonds lightly dusted with flaky sea salt.",
      category: "Snacks",
      imageUrl: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80",
      price: 7.49,
      discountPercent: 5,
      stock: 32,
      expiryDate: utcDateOffset(95),
      salesCount: 77,
    },
    {
      name: "72% Dark Chocolate Sea Salt Bar (100g)",
      description: "Fair-trade single-estate dark chocolate bar with crisp sea salt flakes.",
      category: "Snacks",
      imageUrl: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=800&q=80",
      price: 3.99,
      discountPercent: 0,
      stock: 38,
      expiryDate: utcDateOffset(140),
      salesCount: 83,
    },
  ];

  const createdProducts = await Product.create(sampleProducts);

  // Seed one historical order for the demo customer so 30% purchase-history weighting works immediately
  const yogurt = createdProducts.find((p) => p.category === "Dairy & Eggs" && p.expiryDate >= utcDateOffset(0));
  const sourdough = createdProducts.find((p) => p.category === "Bakery");

  if (customer && yogurt && sourdough) {
    await Order.create({
      userId: customer._id,
      items: [
        {
          productId: yogurt._id,
          name: yogurt.name,
          category: yogurt.category,
          quantity: 1,
          unitPricePaid: Number((yogurt.price * 0.65).toFixed(2)),
        },
        {
          productId: sourdough._id,
          name: sourdough.name,
          category: sourdough.category,
          quantity: 1,
          unitPricePaid: Number((sourdough.price * 0.7).toFixed(2)),
        },
      ],
      totalAmount: Number((yogurt.price * 0.65 + sourdough.price * 0.7).toFixed(2)),
      status: "Completed",
    });
  }

  await syncUsersToJson([customer, admin]);

  return {
    skipped: false,
    users: { customer: customer.email, admin: admin.email },
    productCount: createdProducts.length,
  };
}

const isDirectExecution = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectExecution) {
  connectDB()
    .then(() => seedDatabase({ force: true }))
    .then((result) => {
      console.log("Database seeded successfully:", result);
      console.log("Demo Customer -> customer@scrapless.com / Customer@123");
      console.log("Demo Admin    -> admin@scrapless.com / Admin@123");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
