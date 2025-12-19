const prisma = require("../libs/prisma");

const LIMIT = 10;

const reviewService = {
 getAllReview: async ({ page = 1, search, title, rating }) => {
  const skip = (page - 1) * LIMIT;

  const where = {
    ...(search && {
      OR: [
        { comment: { contains: search } },
        { user: { fullName: { contains: search } } },
        { user: { email: { contains: search } } },
      ],
    }),
    ...(title && {
      movie: { title: { contains: title } },
    }),
    ...(rating !== undefined && {
      rating: rating, // chỉ lọc nếu rating khác undefined
    }),
  };

  const [data, count] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      skip,
      take: LIMIT,
      orderBy: { createdAt: "desc" },
      include: { user: true, movie: true },
    }),
    prisma.review.count({ where }),
  ]);

  const totalPage = Math.ceil(count / LIMIT);
  return { data, totalPage };
},


  getReviewByMovie: async (movieId) => {
    return await prisma.review.findMany({
      where: { movieId },
      include: { user: true, movie: true },
      orderBy: { createdAt: "desc" },
    });
  },
addReview: async ({ userId, movieId, rating, comment }) => {
  // Kiểm tra có booking nào của user cho phim này với payment PRINTED chưa
  const booking = await prisma.booking.findFirst({
    where: {
      userId,
      showtime: { movieId },
      payment: {
        status: "PRINTED",  // Chỉ review khi vé đã in
      },
    },
    include: { payment: true },
  });

  if (!booking) {
    throw new Error("Bạn chỉ có thể đánh giá những phim đã xem.");
  }

  // Kiểm tra user đã review phim này chưa
  const existingReview = await prisma.review.findUnique({
    where: {
      userId_movieId: { userId, movieId },
    },
  });

  if (existingReview) {
    throw new Error("Bạn đã đánh giá phim này rồi.");
  }

  // Tạo review
  return await prisma.review.create({
    data: { userId, movieId, rating, comment },
    include: { user: true, movie: true },
  });
}
,

  editReview: async ({ reviewId, rating, comment, userId, userRole }) => {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) return null;

    // Chỉ cho phép edit nếu là chủ review hoặc admin
    if (review.userId !== userId && userRole !== "ADMIN") return null;

    return await prisma.review.update({
      where: { id: reviewId },
      data: { rating, comment },
    });
  },

  deleteReview: async ({ userId, reviewId, userRole }) => {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new Error("Review không tồn tại");

    // Chỉ cho phép xóa nếu là người tạo review hoặc admin
    if (review.userId !== userId && userRole !== "ADMIN") {
      throw new Error("Không có quyền xóa review");
    }

    await prisma.review.delete({ where: { id: reviewId } });
  },
};

module.exports = reviewService;
