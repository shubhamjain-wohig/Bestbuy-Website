const asyncHandler = require("express-async-handler");
const Stripe = require("stripe");
const Order = require("../models/Order");
const Product = require("../models/Product");

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
if (!stripeSecretKey) {
  throw new Error("STRIPE_SECRET_KEY is not defined in .env");
}
const stripe = new Stripe(stripeSecretKey);

const createOrder = asyncHandler(async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error("Items array is required");
  }

  const productIds = items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  const normalizedItems = items.map((item) => {
    const product = productMap.get(String(item.product));
    const quantity = Number(item.quantity);

    if (!product || !Number.isFinite(quantity) || quantity < 1) {
      res.status(400);
      throw new Error("Invalid cart items");
    }

    if (product.stock < quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name}`);
    }

    return {
      product: product._id,
      quantity,
      price: product.price,
    };
  });

  const totalAmount = normalizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const amountInCents = Math.round(totalAmount * 100);

  if (amountInCents < 50) {
    res.status(400);
    throw new Error("Minimum order total is $0.50");
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: "usd",
    metadata: { userId: req.user.id },
  });

  await Order.create({
    user: req.user.id,
    items: normalizedItems,
    totalAmount,
    paymentStatus: "pending",
    stripePaymentId: paymentIntent.id,
  });

  res.status(201).json({
    clientSecret: paymentIntent.client_secret,
    stripePaymentId: paymentIntent.id,
  });
});

const confirmOrder = asyncHandler(async (req, res) => {
  const { stripePaymentId } = req.body;

  if (!stripePaymentId) {
    res.status(400);
    throw new Error("stripePaymentId is required");
  }

  const session = await Order.startSession();

  try {
    let updatedOrder;
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        stripePaymentId,
        user: req.user.id,
      }).session(session);

      if (!order) {
        res.status(404);
        throw new Error("Order not found");
      }

      if (order.paymentStatus === "paid") {
        updatedOrder = order;
        return;
      }

      for (const item of order.items) {
        const result = await Product.updateOne(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { session }
        );

        if (result.modifiedCount !== 1) {
          throw new Error("Insufficient stock while confirming order");
        }
      }

      order.paymentStatus = "paid";
      updatedOrder = await order.save({ session });
    });

    res.status(200).json(updatedOrder);
  } finally {
    await session.endSession();
  }
});

const getUserOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .populate("items.product", "name image price");

  res.status(200).json(orders);
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate("user", "name email role")
    .populate("items.product", "name image price");

  res.status(200).json(orders);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { orderStatus } = req.body;

  if (!["processing", "shipped", "delivered"].includes(orderStatus)) {
    res.status(400);
    throw new Error("Invalid order status");
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.orderStatus = orderStatus;
  await order.save();

  res.status(200).json(order);
});

module.exports = {
  createOrder,
  confirmOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
};
