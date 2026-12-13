const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { enrichProductWithExpiry } = require('../services/expiryService');
const { getAppConfig } = require('../services/configService');

const router = express.Router();

// GET /api/products — Retrieve active, non-expired products for customers
router.get('/', async (req, res) => {
  try {
    const config = await getAppConfig();
    const thresholdDays = config.nearExpiryThresholdDays;
    const today = new Date();

    const { category, search, sort, nearExpiryOnly } = req.query;
    const rawProducts = await Product.find({ isActive: true });

    let products = rawProducts
      .map((p) => enrichProductWithExpiry(p, today, thresholdDays))
      // Safety rule (Section 6.8): never sell or show expired items to customers
      .filter((p) => p.expiryStatus !== 'EXPIRED');

    if (nearExpiryOnly === 'true') {
      products = products.filter((p) => p.expiryStatus === 'NEAR_EXPIRY');
    }

    if (category && category !== 'all') {
      products = products.filter(
        (p) => p.category.toLowerCase() === String(category).toLowerCase()
      );
    }

    if (search) {
      const q = String(search).toLowerCase().trim();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case 'price-low':
        products.sort((a, b) => a.effectivePrice - b.effectivePrice);
        break;
      case 'price-high':
        products.sort((a, b) => b.effectivePrice - a.effectivePrice);
        break;
      case 'discount':
        products.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      case 'expiry-soon':
        products.sort((a, b) => a.daysRemaining - b.daysRemaining);
        break;
      default:
        // Featured: near-expiry in-stock items prioritized, then popularity
        products.sort((a, b) => {
          const aScore = (a.expiryStatus === 'NEAR_EXPIRY' ? 1000 : 0) + a.popularity;
          const bScore = (b.expiryStatus === 'NEAR_EXPIRY' ? 1000 : 0) + b.popularity;
          return bScore - aScore;
        });
        break;
    }

    const categories = await Category.find().sort({ name: 1 });

    res.status(200).json({
      products,
      categories,
      thresholdDays
    });
  } catch (error) {
    console.error('Fetch products error:', error);
    res.status(500).json({ message: 'Unable to fetch products' });
  }
});

// GET /api/products/:id — Retrieve single non-expired product
router.get('/:id', async (req, res) => {
  try {
    const config = await getAppConfig();
    const productDoc = await Product.findById(req.params.id);
    if (!productDoc || !productDoc.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = enrichProductWithExpiry(
      productDoc,
      new Date(),
      config.nearExpiryThresholdDays
    );

    if (product.expiryStatus === 'EXPIRED') {
      return res.status(410).json({ message: 'This product has expired and is no longer available for sale.' });
    }

    res.status(200).json({ product, thresholdDays: config.nearExpiryThresholdDays });
  } catch (error) {
    res.status(404).json({ message: 'Product not found' });
  }
});

module.exports = router;
