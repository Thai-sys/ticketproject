const { Router } = require("express");
const reviewController = require("../controllers/review.controller");
const { validateData } = require("../middlewares/validationMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const requireLogin = require("../middlewares/authMiddleware");
const { Role } = require("../generated/prisma");
const reviewSchema = require("../schemas/review.schema");

const reviewRoute = Router();

// Lấy tất cả review (phân trang)
reviewRoute.get(
  "/getAllReview",
  requireLogin,
  permitRoles(Role.ADMIN),
  reviewController.getAllReview
);

// Lấy review theo phim
reviewRoute.get(
  "/:movieId/getReviewByMovie",
  requireLogin,
  reviewController.getReviewByMovie
);


// Thêm review
reviewRoute.post(
  "/addReview",
  requireLogin,
  validateData(reviewSchema.addReviewSchema),
  reviewController.addReview
);

// Chỉnh sửa review
reviewRoute.patch(
  "/:reviewId/editReview",
  requireLogin,
  validateData(reviewSchema.editReviewSchema),
  reviewController.editReview
);

// Xóa review
reviewRoute.delete(
  "/:reviewId/deleteReview",
  requireLogin,
  reviewController.deleteReview
);

module.exports = reviewRoute;
