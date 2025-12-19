const { Router } = require("express");
const couponController = require("../controllers/coupon.controller");
const { validateData } = require("../middlewares/validationMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const requireLogin = require("../middlewares/authMiddleware");
const { Role } = require("../generated/prisma");
const couponSchema = require("../schemas/coupon.schema");

const couponRoute = Router();


couponRoute.get("/getAllCoupons", couponController.getAllCoupons);

couponRoute.post(
  "/getCouponByUser",
  requireLogin,
  permitRoles(Role.USER),
  couponController.getCouponsByUser
);

// Thêm coupon
couponRoute.post(
  "/addCoupon",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(couponSchema.createCouponSchema),
  couponController.createCoupon
);

// Sửa coupon
couponRoute.patch(
  "/:couponId/updateCoupon",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(couponSchema.updateCouponSchema),
  couponController.updateCoupon
);

// Vô hiệu hóa coupon
couponRoute.patch(
  "/:couponId/toggleActive",
  requireLogin,
  permitRoles(Role.ADMIN),
  couponController.toggleActive
);

module.exports = couponRoute;
