const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');
const { enrichProductWithExpiry } = require('../services/expiryService');
const { getAppConfig } = require('../services/configService');

const router = express.Router();

// POST /api/orders — Create an order with deterministic stock & expiry verification
router.post('/', protect, async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Cart items are required to place an order.' });
    }

    const config = await getAppConfig();
    const today = new Date();

    const verifiedItems = [];
    const productsToUpdate = [];

    for (const entry of items) {
      const qty = Number(entry.qty || 0);
      if (!entry.productId || qty <= 0 || !Number.isInteger(qty)) {
        return res.status(400).json({ message: 'Each cart item must have a valid positive integer quantity.' });
      }

      const productDoc = await Product.findById(entry.productId);
      if (!productDoc || !productDoc.isActive) {
        return res.status(404).json({ message: `Product ${entry.productId} is unavailable.` });
      }

      const enriched = enrichProductWithExpiry(productDoc, today, config.nearExpiryThresholdDays);

      // Safety rule: block expired items & verify stock before order confirmation
      if (enriched.expiryStatus === 'EXPIRED') {
        return res.status(400).json({
          message: `Cannot place order: "${productDoc.name}" has passed its expiry date.`
        });
      }

      if (productDoc.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${productDoc.name}". Only ${productDoc.stock} remaining.`
        });
      }

      verifiedItems.push({
        productId: productDoc._id,
        name: productDoc.name,
        category: productDoc.category,
        unit: productDoc.unit,
        price: productDoc.price,
        effectivePrice: enriched.effectivePrice,
        qty
      });

      productsToUpdate.push({ productDoc, qty });
    }

    const subtotal = verifiedItems.reduce((sum, item) => sum + item.effectivePrice * item.qty, 0);
    const regularTotal = verifiedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const savings = Math.max(0, regularTotal - subtotal);
    const deliveryFee = subtotal >= 300 ? 0 : 35;
    const totalAmount = subtotal + deliveryFee;

    // Decrement stock & increment popularity
    for (const { productDoc, qty } of productsToUpdate) {
      productDoc.stock -= qty;
      productDoc.popularity = (productDoc.popularity || 0) + qty;
      await productDoc.save();
    }

    const order = await Order.create({
      userId: req.user._id,
      items: verifiedItems,
      subtotal,
      savings,
      deliveryFee,
      totalAmount,
      status: 'CONFIRMED'
    });

    return res.status(201).json({
      message: 'Order confirmed successfully.',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({ message: 'Unable to process order.' });
  }
});

// GET /api/orders/my — Retrieve orders for the authenticated customer
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to retrieve order history.' });
  }
});

module.exports = router;
