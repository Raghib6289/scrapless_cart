const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { enrichProductWithExpiry } = require('../services/expiryService');
const { getAppConfig } = require('../services/configService');

const router = express.Router();

router.use(protect, adminOnly);

// GET /api/admin/inventory — Full inventory visibility including EXPIRED, NEAR_EXPIRY, NORMAL
router.get('/inventory', async (req, res) => {
  try {
    const config = await getAppConfig();
    const today = new Date();
    const rawProducts = await Product.find().sort({ expiryDate: 1 });
    const products = rawProducts.map((p) =>
      enrichProductWithExpiry(p, today, config.nearExpiryThresholdDays)
    );

    const totalOrders = await Order.countDocuments();
    const summary = {
      totalProducts: products.length,
      nearExpiryCount: products.filter((p) => p.expiryStatus === 'NEAR_EXPIRY').length,
      expiredCount: products.filter((p) => p.expiryStatus === 'EXPIRED').length,
      normalCount: products.filter((p) => p.expiryStatus === 'NORMAL').length,
      outOfStockCount: products.filter((p) => p.stock === 0).length,
      totalOrders
    };

    res.status(200).json({
      products,
      summary,
      config
    });
  } catch (error) {
    console.error('Admin inventory error:', error);
    res.status(500).json({ message: 'Unable to load inventory.' });
  }
});

// POST /api/admin/products — Create product
router.post('/products', async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      offerPrice,
      stock,
      expiryDate,
      unit,
      description,
      image,
      isActive
    } = req.body;

    if (!name || !category || price === undefined || stock === undefined || !expiryDate) {
      return res.status(400).json({
        message: 'Name, category, price, stock, and expiryDate are required.'
      });
    }

    let categoryDoc = await Category.findOne({
      name: { $regex: new RegExp(`^${String(category).trim()}$`, 'i') }
    });
    if (!categoryDoc) {
      const slug = String(category)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      categoryDoc = await Category.create({ name: String(category).trim(), slug });
    }

    const product = await Product.create({
      name: String(name).trim(),
      category: categoryDoc.name,
      categoryId: categoryDoc._id,
      price: Number(price),
      offerPrice: offerPrice !== '' && offerPrice !== null && offerPrice !== undefined
        ? Number(offerPrice)
        : null,
      stock: Number(stock),
      expiryDate: new Date(expiryDate),
      unit: unit || '1 unit',
      description: description || '',
      image: image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });

    const config = await getAppConfig();
    res.status(201).json({
      product: enrichProductWithExpiry(product, new Date(), config.nearExpiryThresholdDays)
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Unable to create product.' });
  }
});

// PUT /api/admin/products/:id — Update product stock, expiryDate, offerPrice, etc.
router.put('/products/:id', async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);
    if (updates.offerPrice === '' || updates.offerPrice === null) {
      updates.offerPrice = null;
    } else if (updates.offerPrice !== undefined) {
      updates.offerPrice = Number(updates.offerPrice);
    }
    if (updates.expiryDate) updates.expiryDate = new Date(updates.expiryDate);

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const config = await getAppConfig();
    res.status(200).json({
      product: enrichProductWithExpiry(product, new Date(), config.nearExpiryThresholdDays)
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Unable to update product.' });
  }
});

// DELETE /api/admin/products/:id — Delete product
router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.status(200).json({ message: 'Product deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to delete product.' });
  }
});

// GET & PUT /api/admin/settings — Configurable near-expiry threshold & scoring weights
router.get('/settings', async (req, res) => {
  try {
    const config = await getAppConfig();
    res.status(200).json({ config });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load settings.' });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const config = await getAppConfig();
    const { nearExpiryThresholdDays, weights } = req.body;

    if (nearExpiryThresholdDays !== undefined) {
      const days = Number(nearExpiryThresholdDays);
      if (Number.isNaN(days) || days < 1 || days > 30) {
        return res.status(400).json({ message: 'Threshold days must be between 1 and 30.' });
      }
      config.nearExpiryThresholdDays = days;
    }

    if (weights && typeof weights === 'object') {
      config.weights = {
        expiryCloseness: Number(weights.expiryCloseness ?? config.weights.expiryCloseness),
        purchaseHistory: Number(weights.purchaseHistory ?? config.weights.purchaseHistory),
        popularity: Number(weights.popularity ?? config.weights.popularity),
        discountPercentage: Number(weights.discountPercentage ?? config.weights.discountPercentage)
      };
    }

    await config.save();
    res.status(200).json({ config, message: 'Settings updated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to update settings.' });
  }
});

// GET /api/admin/orders — View all orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load orders.' });
  }
});

module.exports = router;
