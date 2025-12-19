const reviewService = require("../services/review.service");

const reviewController = {
  getAllReview: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const search = req.query.search || "";
      const title = req.query.title || "";
      const rating = req.query.rating ? Number(req.query.rating) : undefined; // nếu là "" hoặc undefined → bỏ lọc

      // console.log(req.params);
      const result = await reviewService.getAllReview({
        page,
        search,
        title,
        rating,
      });

      res.status(200).json({
        data: result.data,
        totalPage: result.totalPage,
        message: "Lấy danh sách review thành công",
      });
    } catch (error) {
      next(error);
    }
  },

getReviewByMovie: async (req, res, next) => {
  try {
    const movieId = Number(req.params.movieId);
    const currentUserId = req.user.id; // user từ token
    // console.log(currentUserId)
    // Lấy review
    let reviews = await reviewService.getReviewByMovie(movieId);
    // console.log(reviews)
    // Map lại username nếu là user hiện tại
    reviews = reviews.map((review) => {
      const userCopy = { ...review.user };
      if (review.userId === currentUserId) {
        userCopy.fullName = "bạn";
      }
      return {
        ...review,
        user: userCopy,
      };
    });
    // console.log("dl cuối: ",reviews)
    res.status(200).json({
      data: reviews,
      message: "Lấy review theo phim thành công",
    });
  } catch (error) {
    next(error);
  }
},

  addReview: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { movieId, rating, comment } = req.body;
      const review = await reviewService.addReview({
        userId,
        movieId,
        rating,
        comment,
      });
      res.status(201).json({ data: review, message: "Thêm review thành công" });
    } catch (error) {
      next(error);
    }
  },

  editReview: async (req, res, next) => {
    try {
      const reviewId = Number(req.params.reviewId);
      const { rating, comment } = req.body;
      const userRole = req.user.role; // lấy role của user
      const userId = req.user.id; // id của user hiện tại

      const updatedReview = await reviewService.editReview({
        reviewId,
        rating,
        comment,
        userId,
        userRole,
      });

      if (!updatedReview) {
        return res.status(404).json({
          message: "Review không tồn tại hoặc không có quyền chỉnh sửa",
        });
      }

      res
        .status(200)
        .json({ data: updatedReview, message: "Cập nhật review thành công" });
    } catch (error) {
      next(error);
    }
  },

  deleteReview: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;
      const reviewId = Number(req.params.reviewId);
      // console.log(req.user)
      await reviewService.deleteReview({ userId, reviewId, userRole });

      res.status(200).json({ message: "Xóa review thành công" });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = reviewController;
