import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { findUserInJsonByEmail, upsertUserInJson } from "../services/userJsonStore.js";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  preferredCategories: z.array(z.string().trim()).optional().default([]),
});

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await User.findOne({ email: data.email });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: "customer",
      preferredCategories: data.preferredCategories,
    });

    const token = signToken(user);
    await upsertUserInJson(user);
    return res.status(201).json({
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const data = loginSchema.parse(req.body);

    let user = await User.findOne({ email: data.email });
    if (!user) {
      const jsonUser = await findUserInJsonByEmail(data.email);
      if (jsonUser && jsonUser.passwordHash) {
        const jsonMatch = await bcrypt.compare(data.password, jsonUser.passwordHash);
        if (jsonMatch) {
          user = await User.create({
            name: jsonUser.name,
            email: jsonUser.email,
            passwordHash: jsonUser.passwordHash,
            role: jsonUser.role === "admin" ? "admin" : "customer",
            preferredCategories: jsonUser.preferredCategories || [],
          });
          await upsertUserInJson(user);
        }
      }
    }

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    await upsertUserInJson(user);
    const token = signToken(user);
    return res.json({
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  return res.json({ user: req.user.toSafeJSON() });
}

export async function updatePreferences(req, res, next) {
  try {
    const schema = z.object({
      preferredCategories: z.array(z.string().trim().min(1)).max(15),
    });
    const { preferredCategories } = schema.parse(req.body);

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { preferredCategories },
      { new: true }
    );

    if (updated) {
      await upsertUserInJson(updated);
    }

    return res.json({ user: updated.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}
