import { z } from "zod";
import { env } from "../config/env.js";
import { Product } from "../models/Product.js";
import { attachExpiryMeta } from "../services/expiryService.js";

const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(120),
  description: z.string().trim().min(5, "Description must be at least 5 characters").max(1000),
  category: z.string().trim().min(2, "Category is required").max(60),
  imageUrl: z.string().trim().url("Must be a valid image URL").optional().or(z.literal("")),
  price: z.coerce.number().positive("Price must be greater than 0"),
  discountPercent: z.coerce.number().min(0).max(90).optional().default(0),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  expiryDate: z.coerce.date(),
  isActive: z.boolean().optional().default(true),
});

const productUpdateSchema = productSchema.partial();

/**
 * Public storefront catalogue: strictly hides EXPIRED and inactive products.
 */
export async function getProducts(req, res, next) {
  try {
    const { category, search, status, sort = "expiry" } = req.query;

    const query = { isActive: true };
    if (category && category !== "All") {
      query.category = category;
    }

    const docs = await Product.find(query).lean();

    const allSellableOrVisible = docs
      .map((doc) => attachExpiryMeta(doc, env.nearExpiryThresholdDays))
      .filter((p) => p.expiryMeta.status !== "EXPIRED");

    const categories = [...new Set(allSellableOrVisible.map((p) => p.category))].sort();

    let filtered = allSellableOrVisible;

    if (search && String(search).trim()) {
      const term = String(search).trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term)
      );
    }

    if (status && status !== "ALL") {
      filtered = filtered.filter((p) => p.expiryMeta.status === status);
    }

    filtered.sort((a, b) => {
      switch (sort) {
        case "price_asc":
          return a.expiryMeta.effectivePrice - b.expiryMeta.effectivePrice;
        case "price_desc":
          return b.expiryMeta.effectivePrice - a.expiryMeta.effectivePrice;
        case "discount":
          return b.expiryMeta.appliedDiscount - a.expiryMeta.appliedDiscount;
        case "popular":
          return b.salesCount - a.salesCount;
        case "expiry":
        default:
          return a.expiryMeta.daysRemaining - b.expiryMeta.daysRemaining;
      }
    });

    return res.json({
      products: filtered,
      categories,
      thresholdDays: env.nearExpiryThresholdDays,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Admin-only inventory listing including EXPIRED, OUT_OF_STOCK, and inactive items.
 */
export async function getAdminProducts(_req, res, next) {
  try {
    const docs = await Product.find().sort({ expiryDate: 1 }).lean();
    const products = docs.map((doc) => attachExpiryMeta(doc, env.nearExpiryThresholdDays));

    const summary = products.reduce(
      (acc, p) => {
        acc.total += 1;
        if (p.expiryMeta.status === "NORMAL") acc.normal += 1;
        else if (p.expiryMeta.status === "NEAR_EXPIRY") acc.nearExpiry += 1;
        else if (p.expiryMeta.status === "EXPIRED") acc.expired += 1;
        else if (p.expiryMeta.status === "OUT_OF_STOCK") acc.outOfStock += 1;
        return acc;
      },
      { total: 0, normal: 0, nearExpiry: 0, expired: 0, outOfStock: 0 }
    );

    return res.json({
      products,
      summary,
      thresholdDays: env.nearExpiryThresholdDays,
    });
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const doc = await Product.findById(req.params.id).lean();
    if (!doc) {
      return res.status(404).json({ message: "Product not found." });
    }

    const enriched = attachExpiryMeta(doc, env.nearExpiryThresholdDays);
    const isAdmin = req.user?.role === "admin";

    if (!isAdmin && (!doc.isActive || enriched.expiryMeta.status === "EXPIRED")) {
      return res.status(404).json({ message: "Product is expired or no longer available." });
    }

    return res.json({ product: enriched });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const data = productSchema.parse(req.body);
    if (!data.imageUrl) {
      delete data.imageUrl;
    }
    const created = await Product.create(data);
    return res.status(201).json({
      product: attachExpiryMeta(created, env.nearExpiryThresholdDays),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const data = productUpdateSchema.parse(req.body);
    if (data.imageUrl === "") {
      delete data.imageUrl;
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.json({
      product: attachExpiryMeta(updated, env.nearExpiryThresholdDays),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found." });
    }
    return res.json({ message: "Product deleted successfully." });
  } catch (err) {
    next(err);
  }
}
