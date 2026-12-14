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
      preferredCategories: ["Dairy & Paneer", "Indian Snacks"],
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
    // 8 Flash-Deal items (0 to 3 days) -> Triggers Personalized Sale Flashcards & Flash Deals
    {
      name: "Amul Malai Paneer Fresh Block (200g)",
      description: "Soft, creamy farm-fresh malai paneer ideal for palak paneer, tikka, and kadai curries.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",
      price: 95,
      discountPercent: 30,
      stock: 16,
      expiryDate: utcDateOffset(0),
      salesCount: 142,
    },
    {
      name: "iD Fresh Idli & Dosa Batter (1kg)",
      description: "Stone-ground fermented rice and urad dal batter with zero preservatives for crisp dosas and soft idlis.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80",
      price: 85,
      discountPercent: 25,
      stock: 18,
      expiryDate: utcDateOffset(1),
      salesCount: 128,
    },
    {
      name: "Mother Dairy Classic Dahi Cup (400g)",
      description: "Thick, creamy probiotic curd set naturally for raita, lassi, and everyday Indian meals.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
      price: 45,
      discountPercent: 25,
      stock: 22,
      expiryDate: utcDateOffset(1),
      salesCount: 118,
    },
    {
      name: "Britannia 100% Whole Wheat Bread (400g)",
      description: "Soft, fiber-rich brown bread loaf baked fresh every morning for masala toast and sandwiches.",
      category: "Bakery & Breads",
      imageUrl: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=800&q=80",
      price: 55,
      discountPercent: 30,
      stock: 14,
      expiryDate: utcDateOffset(1),
      salesCount: 96,
    },
    {
      name: "Amul Masti Spiced Masala Chaas (500ml)",
      description: "Refreshing salted buttermilk blended with roasted jeera, black salt, and fresh coriander.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80",
      price: 30,
      discountPercent: 20,
      stock: 26,
      expiryDate: utcDateOffset(2),
      salesCount: 109,
    },
    {
      name: "Harvest Gold Soft Pav Buns (6 Pack)",
      description: "Fluffy, golden-baked ladi pav buns crafted for hot bhaji, vada pav, and keema meals.",
      category: "Bakery & Breads",
      imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
      price: 42,
      discountPercent: 25,
      stock: 15,
      expiryDate: utcDateOffset(2),
      salesCount: 84,
    },
    {
      name: "Fresh Coriander, Mint & Curry Leaves Combo (250g)",
      description: "Triple-washed aromatic dhania, pudina, and kadi patta bundle picked fresh from local farms.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80",
      price: 35,
      discountPercent: 25,
      stock: 20,
      expiryDate: utcDateOffset(2),
      salesCount: 91,
    },
    {
      name: "Amul Taaza Toned Milk Tetra Pack (1L)",
      description: "Ultra-pasteurized pure toned milk great for morning filter coffee, masala chai, and kheer.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80",
      price: 72,
      discountPercent: 20,
      stock: 24,
      expiryDate: utcDateOffset(3),
      salesCount: 135,
    },

    // 2 Off-Shelf items (-1 & -2 days) -> Excluded from customer storefront, visible in Admin audit
    {
      name: "Farm Fresh Kasuri Methi Leaves Bunch (250g)",
      description: "Tender green fenugreek leaves harvested from local organic farms.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
      price: 28,
      discountPercent: 35,
      stock: 8,
      expiryDate: utcDateOffset(-1),
      salesCount: 31,
    },
    {
      name: "Heritage Full Cream Milk Pouch (500ml)",
      description: "Rich homogenized full-cream dairy milk for creamy chai and homemade desserts.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80",
      price: 36,
      discountPercent: 25,
      stock: 10,
      expiryDate: utcDateOffset(-2),
      salesCount: 39,
    },

    // 36 Everyday Fresh Indian Groceries & Snacks (20 to 180 days)
    // Dairy & Paneer
    {
      name: "Amul Pasteurised Salted Butter (500g)",
      description: "Iconic creamy salted butter loved on hot parathas, pav bhaji, and morning toast.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80",
      price: 285,
      discountPercent: 0,
      stock: 30,
      expiryDate: utcDateOffset(65),
      salesCount: 164,
    },
    {
      name: "Amul Pure Desi Cow Ghee (500ml)",
      description: "Granular, aromatic golden cow ghee crafted for tadka, rotis, and festive sweets.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",
      price: 345,
      discountPercent: 5,
      stock: 25,
      expiryDate: utcDateOffset(140),
      salesCount: 122,
    },
    {
      name: "Amul Processed Cheese Slices (200g)",
      description: "10 individually wrapped creamy cheese slices perfect for grilled Bombay sandwiches.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1618164436241-4473940d1f5c?auto=format&fit=crop&w=800&q=80",
      price: 145,
      discountPercent: 0,
      stock: 28,
      expiryDate: utcDateOffset(80),
      salesCount: 88,
    },
    {
      name: "Epigamia Alphonso Mango Lassi (250ml)",
      description: "Thick chilled yogurt lassi blended with sweet Ratnagiri Alphonso mango puree.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80",
      price: 50,
      discountPercent: 10,
      stock: 32,
      expiryDate: utcDateOffset(25),
      salesCount: 79,
    },
    {
      name: "Desi Brown Farm Eggs (12 Pack)",
      description: "Protein-rich farm fresh brown eggs packed hygienically for daily breakfast.",
      category: "Dairy & Paneer",
      imageUrl: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80",
      price: 108,
      discountPercent: 0,
      stock: 34,
      expiryDate: utcDateOffset(22),
      salesCount: 115,
    },

    // Bakery & Breads
    {
      name: "Britannia Toastea Premium Milk Rusk (300g)",
      description: "Crisp, twice-baked cardamom and milk rusks crafted as the ideal masala chai companion.",
      category: "Bakery & Breads",
      imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80",
      price: 55,
      discountPercent: 0,
      stock: 40,
      expiryDate: utcDateOffset(90),
      salesCount: 103,
    },
    {
      name: "Haldiram's Soft Garlic Butter Naan (4 Pack)",
      description: "Tandoor-style soft wheat naans brushed with roasted garlic and herb butter.",
      category: "Bakery & Breads",
      imageUrl: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=800&q=80",
      price: 95,
      discountPercent: 0,
      stock: 20,
      expiryDate: utcDateOffset(35),
      salesCount: 64,
    },
    {
      name: "Karachi Bakery Jeera Butter Cookies (250g)",
      description: "Melt-in-mouth roasted cumin butter biscuits baked with traditional Hyderabadi craft.",
      category: "Bakery & Breads",
      imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80",
      price: 115,
      discountPercent: 5,
      stock: 28,
      expiryDate: utcDateOffset(75),
      salesCount: 77,
    },
    {
      name: "Whole Wheat Malabar Parotta (5 Pack)",
      description: "Flaky multi-layered wheat parottas ready to heat on a tawa in 2 minutes.",
      category: "Bakery & Breads",
      imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
      price: 89,
      discountPercent: 0,
      stock: 22,
      expiryDate: utcDateOffset(30),
      salesCount: 83,
    },

    // Fresh Produce
    {
      name: "Nashik Red Onions (1kg)",
      description: "Crisp, pungent Nashik red onions essential for everyday Indian tadka and gravies.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80",
      price: 48,
      discountPercent: 0,
      stock: 60,
      expiryDate: utcDateOffset(24),
      salesCount: 175,
    },
    {
      name: "Desi Hybrid Red Tomatoes (1kg)",
      description: "Juicy vine-ripened red tomatoes ideal for rich curries, rasam, and fresh kachumber.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=800&q=80",
      price: 44,
      discountPercent: 0,
      stock: 55,
      expiryDate: utcDateOffset(18),
      salesCount: 158,
    },
    {
      name: "Himachal Shimla Red Apples (1kg)",
      description: "Sweet, crunchy mountain-grown Shimla apples packed with natural freshness.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80",
      price: 175,
      discountPercent: 5,
      stock: 35,
      expiryDate: utcDateOffset(28),
      salesCount: 94,
    },
    {
      name: "Fresh Tender Bhindi / Okra (500g)",
      description: "Hand-sorted young green bhindi pods perfect for crispy bhindi masala or dry fry.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=800&q=80",
      price: 38,
      discountPercent: 0,
      stock: 30,
      expiryDate: utcDateOffset(14),
      salesCount: 72,
    },
    {
      name: "Agra Jyoti Potatoes / Aloo (1kg)",
      description: "Smooth-skinned versatile potatoes great for aloo paratha, dum aloo, and fries.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80",
      price: 40,
      discountPercent: 0,
      stock: 65,
      expiryDate: utcDateOffset(30),
      salesCount: 162,
    },
    {
      name: "Robusta Yellow Bananas (1 Dozen)",
      description: "Naturally ripened sweet bananas for morning smoothies, prasad, and quick energy.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80",
      price: 62,
      discountPercent: 0,
      stock: 40,
      expiryDate: utcDateOffset(12),
      salesCount: 119,
    },
    {
      name: "Bhagwa Fresh Pomegranate / Anar (500g)",
      description: "Ruby-red sweet arils bursting with antioxidants for snacking and fresh juice.",
      category: "Fresh Produce",
      imageUrl: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80",
      price: 115,
      discountPercent: 0,
      stock: 28,
      expiryDate: utcDateOffset(22),
      salesCount: 81,
    },

    // Beverages
    {
      name: "Tata Tea Gold Assam Blend (500g)",
      description: "Rich Assam CTC tea blended with 15% long leaves for brisk aroma and kadak masala chai.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
      price: 295,
      discountPercent: 10,
      stock: 36,
      expiryDate: utcDateOffset(160),
      salesCount: 148,
    },
    {
      name: "Bru Instant South Indian Coffee (100g)",
      description: "Roasted Arabica and Robusta coffee-chicory blend for frothy hot or cold coffee.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80",
      price: 215,
      discountPercent: 0,
      stock: 25,
      expiryDate: utcDateOffset(170),
      salesCount: 104,
    },
    {
      name: "Paper Boat Aamras Mango Drink (250ml x 2)",
      description: "Rich, pulpy Alphonso mango drink crafted like traditional homemade aamras.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=800&q=80",
      price: 70,
      discountPercent: 0,
      stock: 42,
      expiryDate: utcDateOffset(120),
      salesCount: 97,
    },
    {
      name: "Hamdard Rooh Afza Sharbat (750ml)",
      description: "Classic floral rose & herbal cooling syrup for chilled milk, nimbu pani, and falooda.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
      price: 175,
      discountPercent: 0,
      stock: 30,
      expiryDate: utcDateOffset(180),
      salesCount: 86,
    },
    {
      name: "Wagh Bakri Instant Masala Chai Premix (250g)",
      description: "Cardamom, ginger, cinnamon, and clove spiced tea premix ready in hot water.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=80",
      price: 155,
      discountPercent: 5,
      stock: 24,
      expiryDate: utcDateOffset(150),
      salesCount: 74,
    },
    {
      name: "Tata Gluco+ Nimbu Pani & Jeera Pack (4 x 200ml)",
      description: "Zesty Indian lemon-cumin refresher packed with electrolytes for instant energy.",
      category: "Beverages",
      imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
      price: 60,
      discountPercent: 0,
      stock: 38,
      expiryDate: utcDateOffset(110),
      salesCount: 68,
    },

    // Pantry & Staples
    {
      name: "India Gate Classic Basmati Rice (1kg)",
      description: "2-year aged extra-long slender basmati grains that cook fluffy for biryani and pulao.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
      price: 175,
      discountPercent: 8,
      stock: 48,
      expiryDate: utcDateOffset(180),
      salesCount: 151,
    },
    {
      name: "Aashirvaad Shudh Chakki Whole Wheat Atta (5kg)",
      description: "100% MP sharbati whole wheat flour milled traditionally for soft, fluffy rotis.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80",
      price: 275,
      discountPercent: 5,
      stock: 35,
      expiryDate: utcDateOffset(95),
      salesCount: 169,
    },
    {
      name: "Tata Sampann Unpolished Toor Dal (1kg)",
      description: "Protein-rich farm-sourced arhar dal free from artificial polish for comforting dal tadka.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1585996746273-77a913d76d09?auto=format&fit=crop&w=800&q=80",
      price: 189,
      discountPercent: 0,
      stock: 42,
      expiryDate: utcDateOffset(150),
      salesCount: 132,
    },
    {
      name: "Fortune Sunlite Refined Sunflower Oil (1L)",
      description: "Light, vitamin-enriched cooking oil ideal for everyday Indian sabzis and snacks.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80",
      price: 158,
      discountPercent: 0,
      stock: 44,
      expiryDate: utcDateOffset(165),
      salesCount: 138,
    },
    {
      name: "Everest Shahi Garam Masala (100g)",
      description: "Aromatic blend of cardamom, cinnamon, cloves, nutmeg, and black pepper.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
      price: 94,
      discountPercent: 0,
      stock: 50,
      expiryDate: utcDateOffset(180),
      salesCount: 112,
    },
    {
      name: "Tata Salt Vacuum Evaporated Iodised (1kg)",
      description: "India's trusted pure white iodised crystal salt for balanced everyday cooking.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=800&q=80",
      price: 28,
      discountPercent: 0,
      stock: 80,
      expiryDate: utcDateOffset(180),
      salesCount: 190,
    },
    {
      name: "Maggi 2-Minute Masala Noodles (4 Pack)",
      description: "Classic Indian masala instant noodles with signature roasted spice tastemaker.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=800&q=80",
      price: 58,
      discountPercent: 0,
      stock: 60,
      expiryDate: utcDateOffset(130),
      salesCount: 185,
    },
    {
      name: "Saffola Masala Oats Classic Masala (500g)",
      description: "Wholesome wholegrain oats infused with desi spices, carrots, and green peas.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=800&q=80",
      price: 195,
      discountPercent: 10,
      stock: 28,
      expiryDate: utcDateOffset(120),
      salesCount: 78,
    },
    {
      name: "Rajdhani Fine Chana Besan (500g)",
      description: "100% pure Bengal gram flour for crispy pakoras, dhokla, kadhi, and besan ladoo.",
      category: "Pantry & Staples",
      imageUrl: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
      price: 68,
      discountPercent: 0,
      stock: 40,
      expiryDate: utcDateOffset(110),
      salesCount: 91,
    },

    // Indian Snacks
    {
      name: "Haldiram's Aloo Bhujia Namkeen (400g)",
      description: "Crispy potato and gram-flour noodles seasoned with mint, black pepper, and chaat spices.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
      price: 105,
      discountPercent: 5,
      stock: 45,
      expiryDate: utcDateOffset(95),
      salesCount: 172,
    },
    {
      name: "Bikaji Bikaneri Bhujia Sev (400g)",
      description: "Authentic crispy moth-bean sev from Bikaner with bold traditional Rajasthani spices.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80",
      price: 112,
      discountPercent: 0,
      stock: 38,
      expiryDate: utcDateOffset(105),
      salesCount: 129,
    },
    {
      name: "Lay's India's Magic Masala Chips (90g)",
      description: "Crunchy potato wafers dusted with India's iconic tangy coriander-chilli spice blend.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=800&q=80",
      price: 40,
      discountPercent: 0,
      stock: 65,
      expiryDate: utcDateOffset(85),
      salesCount: 178,
    },
    {
      name: "Kurkure Masala Munch Crunchy Sticks (90g)",
      description: "Chatpata corn-rice puffs bursting with tangy Indian street-style masala flavor.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=800&q=80",
      price: 30,
      discountPercent: 0,
      stock: 70,
      expiryDate: utcDateOffset(90),
      salesCount: 161,
    },
    {
      name: "Parle-G Gold Gluco Biscuits Family Pack (500g)",
      description: "Beloved golden wheat & milk biscuits baked crisp for dipping in hot evening chai.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80",
      price: 65,
      discountPercent: 0,
      stock: 55,
      expiryDate: utcDateOffset(140),
      salesCount: 180,
    },
    {
      name: "Britannia Good Day Cashew Cookies (250g)",
      description: "Rich buttery cookies studded with crunchy roasted cashew chunks.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80",
      price: 62,
      discountPercent: 0,
      stock: 46,
      expiryDate: utcDateOffset(135),
      salesCount: 134,
    },
    {
      name: "Haldiram's Crispy Moong Dal Namkeen (200g)",
      description: "Lightly salted golden fried split moong lentils for anytime tea-time munching.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
      price: 58,
      discountPercent: 0,
      stock: 42,
      expiryDate: utcDateOffset(115),
      salesCount: 118,
    },
    {
      name: "Farmley Roasted Peri-Peri Foxnuts / Makhana (70g)",
      description: "Crunchy ghee-roasted lotus seeds tossed in smoky peri-peri seasoning for guilt-free snacking.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80",
      price: 149,
      discountPercent: 10,
      stock: 30,
      expiryDate: utcDateOffset(125),
      salesCount: 93,
    },
    {
      name: "Haldiram's Royal Kaju Katli Mithai Box (250g)",
      description: "Silky cashew fudge diamonds crafted with pure Goan cashews and delicate silver leaf.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1589119908995-c6837fa14848?auto=format&fit=crop&w=800&q=80",
      price: 285,
      discountPercent: 5,
      stock: 22,
      expiryDate: utcDateOffset(45),
      salesCount: 108,
    },
    {
      name: "Chheda's Yellow Banana Chips Black Pepper (170g)",
      description: "Thinly sliced Kerala Nendran banana chips crisped and dusted with Tellicherry pepper.",
      category: "Indian Snacks",
      imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=800&q=80",
      price: 68,
      discountPercent: 0,
      stock: 36,
      expiryDate: utcDateOffset(75),
      salesCount: 99,
    },
  ];

  const createdProducts = await Product.create(sampleProducts);

  // Seed one historical order for the demo customer so 30% purchase-history weighting works immediately
  const paneer = createdProducts.find(
    (p) => p.category === "Dairy & Paneer" && p.expiryDate >= utcDateOffset(0)
  );
  const batter = createdProducts.find((p) => p.name.includes("Idli & Dosa Batter"));

  if (customer && paneer && batter) {
    const paneerPaid = Number((paneer.price * 0.7).toFixed(2));
    const batterPaid = Number((batter.price * 0.75).toFixed(2));
    await Order.create({
      userId: customer._id,
      items: [
        {
          productId: paneer._id,
          name: paneer.name,
          category: paneer.category,
          quantity: 1,
          unitPricePaid: paneerPaid,
        },
        {
          productId: batter._id,
          name: batter.name,
          category: batter.category,
          quantity: 1,
          unitPricePaid: batterPaid,
        },
      ],
      totalAmount: Number((paneerPaid + batterPaid).toFixed(2)),
      paymentMethod: "COD",
      deliveryAddress: {
        fullAddress: "Flat 302, Green View Apartments, Indiranagar",
        city: "Bengaluru",
        pincode: "560038",
        landmark: "Near Metro Station",
      },
      status: "Delivered",
      confirmedAt: new Date(),
      deliveredAt: new Date(),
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
