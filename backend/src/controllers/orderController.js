import mongoose from "mongoose";
import { z } from "zod";
import { env } from "../config/env.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { evaluateProductExpiry } from "../services/expiryService.js";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
      })
    )
    .min(1, "Cart cannot be empty"),
  paymentMethod: z.enum(["COD", "UPI"]).optional().default("COD"),
  deliveryAddress: z.object({
    fullAddress: z.string().trim().min(5, "Please enter your delivery street or house address"),
    city: z.string().trim().min(2, "Please enter your city"),
    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Please enter a valid 6-digit PIN code"),
    landmark: z.string().trim().max(120).optional().default(""),
  }),
});

class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 409;
  }
}

function isStandaloneTransactionUnsupported(err) {
  const msg = String(err?.message || "");
  return (
    err?.code === 20 ||
    err?.codeName === "IllegalOperation" ||
    msg.includes("replica set") ||
    msg.includes("Transaction numbers are only allowed")
  );
}

/**
 * Process checkout either inside a MongoDB ClientSession transaction (Atlas/Replica Set)
 * or with atomic conditional updates + compensating rollback (standalone MongoDB dev fallback).
 */
async function executeCheckout(userId, items, checkoutDetails, session = null) {
  const orderItems = [];
  let totalAmount = 0;
  const decremented = [];

  try {
    for (const item of items) {
      const query = Product.findById(item.productId);
      if (session) query.session(session);
      const product = await query;

      if (!product || !product.isActive) {
        throw new ConflictError("One or more items in your cart are no longer available.");
      }

      const expiryMeta = evaluateProductExpiry(product, env.nearExpiryThresholdDays);
      if (!expiryMeta.isSellable) {
        throw new ConflictError(
          expiryMeta.status === "EXPIRED"
            ? `"${product.name}" is currently unavailable in fresh stock.`
            : `"${product.name}" is out of stock.`
        );
      }

      if (product.stock < item.quantity) {
        throw new ConflictError(
          `Insufficient stock for "${product.name}". Only ${product.stock} left.`
        );
      }

      const updated = await Product.findOneAndUpdate(
        { _id: product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, salesCount: item.quantity } },
        { new: true, ...(session ? { session } : {}) }
      );

      if (!updated) {
        throw new ConflictError(
          `Fresh stock changed or insufficient quantity for "${product.name}". Please refresh your cart.`
        );
      }

      decremented.push({ productId: product._id, quantity: item.quantity });

      const unitPricePaid = expiryMeta.effectivePrice;
      totalAmount += unitPricePaid * item.quantity;

      orderItems.push({
        productId: product._id,
        name: product.name,
        category: product.category,
        quantity: item.quantity,
        unitPricePaid,
      });
    }

    const orderPayload = {
      userId,
      items: orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      paymentMethod: checkoutDetails.paymentMethod,
      deliveryAddress: checkoutDetails.deliveryAddress,
      status: "Placed",
    };

    const [createdOrder] = session
      ? await Order.create([orderPayload], { session })
      : [await Order.create(orderPayload)];

    return createdOrder;
  } catch (err) {
    // Roll back stock increments when running without multi-document transactions
    if (!session && decremented.length > 0) {
      await Promise.all(
        decremented.map((d) =>
          Product.findByIdAndUpdate(d.productId, {
            $inc: { stock: d.quantity, salesCount: -d.quantity },
          }).catch(() => null)
        )
      );
    }
    throw err;
  }
}

export async function createOrder(req, res, next) {
  try {
    const { items, paymentMethod, deliveryAddress } = checkoutSchema.parse(req.body);

    if (paymentMethod === "UPI") {
      return res.status(400).json({
        message: "UPI payment service is currently unavailable. Please choose Cash on Delivery.",
      });
    }

    const checkoutDetails = { paymentMethod, deliveryAddress };

    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      const order = await executeCheckout(req.user._id, items, checkoutDetails, session);
      await session.commitTransaction();
      return res.status(201).json({ order });
    } catch (txErr) {
      await session.abortTransaction().catch(() => null);

      if (isStandaloneTransactionUnsupported(txErr)) {
        const order = await executeCheckout(req.user._id, items, checkoutDetails, null);
        return res.status(201).json({ order });
      }
      throw txErr;
    } finally {
      await session.endSession();
    }
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    return res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getAllOrders(_req, res, next) {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status } = z
      .object({ status: z.enum(["Placed", "Confirmed", "Delivered", "Completed"]) })
      .parse(req.body);

    const updateFields = { status };
    if (status === "Confirmed") {
      updateFields.confirmedAt = new Date();
    } else if (status === "Delivered" || status === "Completed") {
      updateFields.deliveredAt = new Date();
    }

    const order = await Order.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
    }).populate("userId", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }
    return res.json({ order });
  } catch (err) {
    next(err);
  }
}
