require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const bcrypt = require('bcryptjs');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const AppConfig = require('../models/AppConfig');

function addDays(baseDate, days) {
  const date = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate()));
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

const CATEGORIES = [
  { name: 'Dairy & Ghee', slug: 'dairy-ghee', description: 'Fresh paneer, bilona A2 ghee, and dairy essentials' },
  { name: 'Dal & Pulses', slug: 'dal-pulses', description: 'Unpolished lentils, toor dal, moong dal, and chana dal' },
  { name: 'Rice & Atta', slug: 'rice-atta', description: 'Aged basmati rice and chakki fresh whole wheat flour' },
  { name: 'Spices & Masalas', slug: 'spices-masalas', description: 'Aromatic whole and ground Indian spices' },
  { name: 'Oils & Staples', slug: 'oils-staples', description: 'Cold-pressed oils, chai, and pantry staples' }
];

function buildProducts(today, categoryMap) {
  return [
    {
      name: 'Fresh Malai Paneer',
      category: 'Dairy & Ghee',
      categoryId: categoryMap.get('Dairy & Ghee'),
      price: 125,
      offerPrice: 85,
      stock: 14,
      expiryDate: addDays(today, 1),
      unit: '200g Pack',
      description: 'Soft, melt-in-mouth cottage cheese crafted from pure full cream milk, ideal for curries and tikka.',
      image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
      popularity: 92,
      isActive: true
    },
    {
      name: 'Yellow Moong Dal (Split)',
      category: 'Dal & Pulses',
      categoryId: categoryMap.get('Dal & Pulses'),
      price: 145,
      offerPrice: 102,
      stock: 16,
      expiryDate: addDays(today, 2),
      unit: '1 kg Pouch',
      description: 'Quick-cooking, light and easily digestible split green gram dal for everyday comforting meals.',
      image: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=600&q=80',
      popularity: 84,
      isActive: true
    },
    {
      name: 'Shahi Garam Masala Blend',
      category: 'Spices & Masalas',
      categoryId: categoryMap.get('Spices & Masalas'),
      price: 120,
      offerPrice: 82,
      stock: 15,
      expiryDate: addDays(today, 2),
      unit: '100g Box',
      description: 'Authentic royal spice blend of roasted green cardamom, cloves, cinnamon, and black pepper.',
      image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
      popularity: 76,
      isActive: true
    },
    {
      name: 'Organic Chana Dal (Bengal Gram)',
      category: 'Dal & Pulses',
      categoryId: categoryMap.get('Dal & Pulses'),
      price: 130,
      offerPrice: 92,
      stock: 17,
      expiryDate: addDays(today, 3),
      unit: '1 kg Pouch',
      description: 'Nutty and flavorful split chickpeas ideal for tadka dal, dhokla, and traditional snacks.',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
      popularity: 68,
      isActive: true
    },
    {
      name: 'Cultured Farm Butter',
      category: 'Dairy & Ghee',
      categoryId: categoryMap.get('Dairy & Ghee'),
      price: 160,
      offerPrice: 112,
      stock: 9,
      expiryDate: addDays(today, 3),
      unit: '250g Tub',
      description: 'Small-batch creamy salted butter churned from fresh pasteurized cream.',
      image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=600&q=80',
      popularity: 79,
      isActive: true
    },
    {
      name: 'Royal Aged Basmati Rice',
      category: 'Rice & Atta',
      categoryId: categoryMap.get('Rice & Atta'),
      price: 160,
      offerPrice: 139,
      stock: 24,
      expiryDate: addDays(today, 45),
      unit: '1 kg Pouch',
      description: 'Long-grain fragrant aged basmati rice, perfect for biryanis, pulao, and daily steamed rice.',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
      popularity: 95,
      isActive: true
    },
    {
      name: 'Organic Unpolished Toor Dal',
      category: 'Dal & Pulses',
      categoryId: categoryMap.get('Dal & Pulses'),
      price: 175,
      offerPrice: 149,
      stock: 18,
      expiryDate: addDays(today, 22),
      unit: '1 kg Pouch',
      description: 'Naturally cultivated, unpolished yellow pigeon pea lentils rich in dietary protein and wholesome flavor.',
      image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80',
      popularity: 88,
      isActive: true
    },
    {
      name: 'Pure Desi A2 Cow Ghee',
      category: 'Dairy & Ghee',
      categoryId: categoryMap.get('Dairy & Ghee'),
      price: 680,
      offerPrice: 590,
      stock: 10,
      expiryDate: addDays(today, 60),
      unit: '500 ml Glass Jar',
      description: 'Traditional bilona churned golden cow ghee with rich granular Danedar texture and pure aroma.',
      image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80',
      popularity: 91,
      isActive: true
    },
    {
      name: 'Organic Turmeric Powder (Haldi)',
      category: 'Spices & Masalas',
      categoryId: categoryMap.get('Spices & Masalas'),
      price: 85,
      offerPrice: null,
      stock: 20,
      expiryDate: addDays(today, 30),
      unit: '200g Pouch',
      description: 'High curcumin Salem turmeric powder freshly ground with no artificial coloring or fillers.',
      image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
      popularity: 74,
      isActive: true
    },
    {
      name: 'Chakki Fresh Sharbati Atta',
      category: 'Rice & Atta',
      categoryId: categoryMap.get('Rice & Atta'),
      price: 260,
      offerPrice: 235,
      stock: 12,
      expiryDate: addDays(today, 18),
      unit: '5 kg Bag',
      description: '100% whole wheat flour milled from premium Sehore Sharbati grains for extra soft rotis.',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
      popularity: 86,
      isActive: true
    },
    {
      name: 'Kashmiri Deggi Mirch Powder',
      category: 'Spices & Masalas',
      categoryId: categoryMap.get('Spices & Masalas'),
      price: 95,
      offerPrice: null,
      stock: 22,
      expiryDate: addDays(today, 14),
      unit: '100g Box',
      description: 'Mild pungent sun-dried Kashmiri red pepper powder imparting natural rich red color to gravies.',
      image: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80',
      popularity: 65,
      isActive: true
    },
    {
      name: 'Kachi Ghani Cold-Pressed Mustard Oil',
      category: 'Oils & Staples',
      categoryId: categoryMap.get('Oils & Staples'),
      price: 195,
      offerPrice: 170,
      stock: 18,
      expiryDate: addDays(today, 40),
      unit: '1 Litre Bottle',
      description: 'Cold-pressed pungent mustard oil retaining natural antioxidants and aroma.',
      image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
      popularity: 80,
      isActive: true
    },
    {
      name: 'Assam Masala Chai CTC Tea',
      category: 'Oils & Staples',
      categoryId: categoryMap.get('Oils & Staples'),
      price: 170,
      offerPrice: 145,
      stock: 0,
      expiryDate: addDays(today, 2),
      unit: '250g Pouch',
      description: 'Strong full-bodied Assam black tea granules infused with cardamom, dry ginger, and cinnamon.',
      image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
      popularity: 72,
      isActive: true
    },
    {
      name: 'Artisanal Curd (Expired Demo Batch)',
      category: 'Dairy & Ghee',
      categoryId: categoryMap.get('Dairy & Ghee'),
      price: 70,
      offerPrice: 40,
      stock: 8,
      expiryDate: addDays(today, -2),
      unit: '400g Cup',
      description: 'Intentionally past-expiry batch used to verify deterministic EXPIRED exclusion in Admin vs Storefront.',
      image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80',
      popularity: 50,
      isActive: true
    }
  ];
}

async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      AppConfig.deleteMany({})
    ]);
  }

  const productCount = await Product.countDocuments();
  const userCount = await User.countDocuments();

  if (productCount > 0 && userCount > 0 && !reset) {
    return { seeded: false };
  }

  await AppConfig.findOneAndUpdate(
    { key: 'default' },
    {
      key: 'default',
      nearExpiryThresholdDays: Number(process.env.NEAR_EXPIRY_THRESHOLD_DAYS) || 3,
      weights: {
        expiryCloseness: 0.4,
        purchaseHistory: 0.3,
        popularity: 0.2,
        discountPercentage: 0.1
      }
    },
    { upsert: true, new: true }
  );

  // Seed demo users
  const customerPass = await bcrypt.hash('password123', 10);
  const adminPass = await bcrypt.hash('admin123', 10);

  let demoCustomer = await User.findOne({ email: 'user@scrapless.com' });
  if (!demoCustomer) {
    demoCustomer = await User.create({
      name: 'Demo Shopper',
      email: 'user@scrapless.com',
      passwordHash: customerPass,
      role: 'customer'
    });
  }

  let demoAdmin = await User.findOne({ email: 'admin@scrapless.com' });
  if (!demoAdmin) {
    demoAdmin = await User.create({
      name: 'Inventory Admin',
      email: 'admin@scrapless.com',
      passwordHash: adminPass,
      role: 'admin'
    });
  }

  // Seed categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      cat,
      { upsert: true, new: true }
    );
    categoryMap.set(doc.name, doc._id);
  }

  // Seed products
  if (productCount === 0 || reset) {
    const today = new Date();
    const productsData = buildProducts(today, categoryMap);
    const createdProducts = await Product.insertMany(productsData);

    // Seed one historical order for Demo Shopper so purchase history signals work out of the box
    const ghee = createdProducts.find((p) => p.name.includes('Ghee'));
    const toorDal = createdProducts.find((p) => p.name.includes('Toor Dal'));
    if (ghee && toorDal) {
      await Order.create({
        userId: demoCustomer._id,
        items: [
          {
            productId: ghee._id,
            name: ghee.name,
            category: ghee.category,
            unit: ghee.unit,
            price: ghee.price,
            effectivePrice: ghee.offerPrice || ghee.price,
            qty: 1
          },
          {
            productId: toorDal._id,
            name: toorDal.name,
            category: toorDal.category,
            unit: toorDal.unit,
            price: toorDal.price,
            effectivePrice: toorDal.offerPrice || toorDal.price,
            qty: 2
          }
        ],
        subtotal: 888,
        savings: 142,
        deliveryFee: 0,
        totalAmount: 888,
        status: 'CONFIRMED'
      });
    }
  }

  return { seeded: true };
}

if (require.main === module) {
  const reset = process.argv.includes('--reset');
  connectDB()
    .then(() => seedDatabase({ reset }))
    .then((res) => {
      console.log(res.seeded ? 'Database seeded successfully.' : 'Database already populated.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
