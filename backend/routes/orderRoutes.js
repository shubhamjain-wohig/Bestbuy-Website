const express = require("express");
const {
  createOrder,
  confirmOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { auth, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.post("/create", auth, createOrder);
router.post("/confirm", auth, confirmOrder);
router.get("/my", auth, getUserOrders);
router.get("/all", auth, adminOnly, getAllOrders);
router.patch("/:orderId/status", auth, adminOnly, updateOrderStatus);

module.exports = router;
