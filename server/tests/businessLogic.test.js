const test = require('node:test');
const assert = require('node:assert/strict');
const { getDaysRemaining, getExpiryStatus, enrichProductWithExpiry } = require('../services/expiryService');
const { getEligibleProducts, rankEligibleProducts } = require('../services/recommendationService');
const { buildFallbackMessage } = require('../services/geminiService');

test('getExpiryStatus classifies EXPIRED, NEAR_EXPIRY, and NORMAL deterministically', () => {
  const today = new Date('2026-12-13T10:00:00Z');

  assert.equal(
    getExpiryStatus({ expiryDate: '2026-12-12', stock: 10 }, today, 3),
    'EXPIRED'
  );
  assert.equal(
    getExpiryStatus({ expiryDate: '2026-12-13', stock: 5 }, today, 3),
    'NEAR_EXPIRY'
  );
  assert.equal(
    getExpiryStatus({ expiryDate: '2026-12-16', stock: 5 }, today, 3),
    'NEAR_EXPIRY'
  );
  assert.equal(
    getExpiryStatus({ expiryDate: '2026-12-16', stock: 0 }, today, 3),
    'NORMAL'
  );
  assert.equal(
    getExpiryStatus({ expiryDate: '2026-12-20', stock: 5 }, today, 3),
    'NORMAL'
  );
});

test('getDaysRemaining handles date-only strings without timezone drift', () => {
  const today = new Date('2026-12-13T23:50:00+05:30');
  assert.equal(getDaysRemaining('2026-12-13', today), 0);
  assert.equal(getDaysRemaining('2026-12-15', today), 2);
  assert.equal(getDaysRemaining('2026-12-11', today), -2);
});

test('getEligibleProducts excludes expired, zero-stock, inactive, and beyond-threshold items (TC-04)', () => {
  const today = new Date('2026-12-13T00:00:00Z');
  const products = [
    { _id: '1', name: 'Expired Milk', expiryDate: '2026-12-12', stock: 5, isActive: true },
    { _id: '2', name: 'Zero Stock Paneer', expiryDate: '2026-12-14', stock: 0, isActive: true },
    { _id: '3', name: 'Inactive Dal', expiryDate: '2026-12-14', stock: 10, isActive: false },
    { _id: '4', name: 'Fresh Rice', expiryDate: '2026-12-25', stock: 10, isActive: true },
    { _id: '5', name: 'Near Expiry Paneer', expiryDate: '2026-12-15', stock: 8, isActive: true }
  ];

  const eligible = getEligibleProducts(products, today, 3);
  assert.equal(eligible.length, 1);
  assert.equal(eligible[0].name, 'Near Expiry Paneer');
});

test('rankEligibleProducts applies 40/30/20/10 weighted score and builds safe fallback copy', () => {
  const today = new Date('2026-12-13T00:00:00Z');
  const eligible = [
    {
      _id: 'p1',
      name: 'Fresh Malai Paneer',
      category: 'Dairy & Ghee',
      price: 125,
      offerPrice: 85,
      stock: 14,
      expiryDate: '2026-12-14',
      popularity: 90,
      isActive: true
    },
    {
      _id: 'p2',
      name: 'Shahi Garam Masala',
      category: 'Spices & Masalas',
      price: 120,
      offerPrice: 108,
      stock: 15,
      expiryDate: '2026-12-16',
      popularity: 60,
      isActive: true
    }
  ];

  const userOrders = [
    {
      status: 'CONFIRMED',
      items: [{ productId: 'other', category: 'Dairy & Ghee', qty: 2 }]
    }
  ];

  const ranked = rankEligibleProducts(eligible, userOrders, { today, thresholdDays: 3 });
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].product._id, 'p1');
  assert.ok(ranked[0].score > ranked[1].score);

  const enriched = enrichProductWithExpiry(eligible[0], today, 3);
  const msg = buildFallbackMessage({ ...enriched, scoreBreakdown: ranked[0].scoreBreakdown });
  assert.match(msg, /Fresh Malai Paneer/);
  assert.match(msg, /expires tomorrow/);
});
