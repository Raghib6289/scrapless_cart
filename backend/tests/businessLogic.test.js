import assert from "node:assert/strict";
import test from "node:test";
import { evaluateProductExpiry } from "../src/services/expiryService.js";

function utcOffset(days) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days));
}

test("evaluateProductExpiry marks past dates as EXPIRED and unsellable", () => {
  const res = evaluateProductExpiry({
    price: 10,
    discountPercent: 30,
    stock: 5,
    expiryDate: utcOffset(-1),
  });
  assert.equal(res.status, "EXPIRED");
  assert.equal(res.daysRemaining, -1);
  assert.equal(res.isSellable, false);
  assert.equal(res.effectivePrice, null);
});

test("evaluateProductExpiry marks zero stock as OUT_OF_STOCK", () => {
  const res = evaluateProductExpiry({
    price: 10,
    discountPercent: 10,
    stock: 0,
    expiryDate: utcOffset(2),
  });
  assert.equal(res.status, "OUT_OF_STOCK");
  assert.equal(res.isSellable, false);
});

test("evaluateProductExpiry applies minimum 20% discount on NEAR_EXPIRY items", () => {
  const res = evaluateProductExpiry({
    price: 10,
    discountPercent: 5,
    stock: 4,
    expiryDate: utcOffset(2),
  });
  assert.equal(res.status, "NEAR_EXPIRY");
  assert.equal(res.daysRemaining, 2);
  assert.equal(res.isSellable, true);
  assert.equal(res.appliedDiscount, 20);
  assert.equal(res.effectivePrice, 8);
});

test("evaluateProductExpiry preserves higher configured discount on NEAR_EXPIRY items", () => {
  const res = evaluateProductExpiry({
    price: 10,
    discountPercent: 35,
    stock: 4,
    expiryDate: utcOffset(0),
  });
  assert.equal(res.status, "NEAR_EXPIRY");
  assert.equal(res.daysRemaining, 0);
  assert.equal(res.appliedDiscount, 35);
  assert.equal(res.effectivePrice, 6.5);
});

test("evaluateProductExpiry marks > 3 days as NORMAL", () => {
  const res = evaluateProductExpiry({
    price: 12,
    discountPercent: 0,
    stock: 15,
    expiryDate: utcOffset(30),
  });
  assert.equal(res.status, "NORMAL");
  assert.equal(res.isSellable, true);
  assert.equal(res.appliedDiscount, 0);
  assert.equal(res.effectivePrice, 12);
});
