const { Router } = require("express");
const paymentController = require("../controllers/payment.controller");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const paymentRoute = Router();
const { Role } = require("../generated/prisma");
// Lấy danh sách phương thức thanh toán
paymentRoute.get("/methods", requireLogin, paymentController.getPaymentMethods);

// Giả lập thanh toán thành công
paymentRoute.post(
  "/mock/success",
  requireLogin,
  permitRoles(Role.USER),
  paymentController.mockPaymentSuccess
);

// Giả lập thanh toán thất bại
paymentRoute.post(
  "/mock/fail",
  requireLogin,
  paymentController.mockPaymentFail
);


paymentRoute.post(
  "/momo/create",
  requireLogin,
  paymentController.createMomoPayment
);
paymentRoute.post("/momo/webhook", paymentController.momoWebhook);

module.exports = paymentRoute;
