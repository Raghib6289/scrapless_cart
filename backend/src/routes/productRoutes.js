import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  getProductById,
  getProducts,
  updateProduct,
} from "../controllers/productController.js";
import { optionalAuth, protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getProducts);
router.get("/admin/all", protect, requireAdmin, getAdminProducts);
router.get("/:id", optionalAuth, getProductById);

router.post("/", protect, requireAdmin, createProduct);
router.put("/:id", protect, requireAdmin, updateProduct);
router.delete("/:id", protect, requireAdmin, deleteProduct);

export default router;
