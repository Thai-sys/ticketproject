const prisma = require("../libs/prisma");
const fs = require("fs");
const path = require("path");

const LIMIT = 12;

const movieSelect = {
  movieId: true,
  title: true,
  description: true,
  duration: true,
  releaseDate: true,
  age: true,
  poster: true,
  createdAt: true,
  actors: true,
  directors: true,
  video: true,
  genres: {
    include: {
      genre: true, 
    },
  },
};

const movieService = {
  // Lấy danh sách phim có thể lọc theo title hoặc genres
  getMovies: async ({ title, genres, status, date, page }) => {
    const skip = (page - 1) * LIMIT;

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const next7Days = new Date(now);
    next7Days.setDate(now.getDate() + 7);
    next7Days.setHours(23, 59, 59, 999);

    const where = {};

    // Tìm theo tên phim
    if (title) {
      where.title = { contains: title };
    }

    // Lọc theo thể loại
    if (genres) {
      const genreArray = Array.isArray(genres)
        ? genres
        : genres.split(",").map((g) => g.trim());

      where.genres = {
        some: {
          genre: {
            name: { in: genreArray },
          },
        },
      };
    }

    // Lọc theo trạng thái chiếu
    if (status && status !== "all") {
      if (status === "now") {
        where.showtimes = {
          some: {
            showDate: {
              gte: now, // hôm nay
              lte: next7Days, // tới 7 ngày sau
            },
          },
        };
      }

      if (status === "upcoming") {
        where.releaseDate = { gt: now };
      }
    }

    // Lọc theo ngày release chỉ 1 ngày
    // if (date) {
    //   const start = new Date(date);
    //   const end = new Date(date);
    //   end.setHours(23, 59, 59, 999);

    //   where.releaseDate = {
    //     gte: start,
    //     lte: end,
    //   };
    // }

    //lọc theo ngày chọn tới -> sau này
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);

      where.releaseDate = {
        gte: start,
      };
    }

    // Tính tổng phim
    const totalMovies = await prisma.movie.count({ where });
    const totalPage = Math.ceil(totalMovies / LIMIT);

    // Lấy danh sách phim
    const data = await prisma.movie.findMany({
      where,
      select: movieSelect,
      skip,
      take: LIMIT,
      orderBy: { createdAt: "desc" },
    });

    return { data, totalPage };
  },
  // Tạo phim mới
  createMovie: async (data) => {
    let { genres, ...rest } = data;

    if (typeof genres === "string") {
      genres = genres.split(",").map((g) => g.trim());
    }
    return await prisma.movie.create({
      data: {
        ...rest,
        genres: genres
          ? {
              create: genres.map((g) => ({
                genre: {
                  connectOrCreate: {
                    where: { name: g },
                    create: { name: g },
                  },
                },
              })),
            }
          : undefined,
      },
      select: movieSelect,
    });
  },

  uploadPoster: async (movieId, poster) => {
    const movie = await prisma.movie.findUnique({
      where: { movieId: Number(movieId) },
      select: { poster: true },
    });

    if (movie && movie.poster) {
      const oldPosterPath = path.join(
        __dirname,
        "../uploads/Poster",
        movie.poster
      );
      if (fs.existsSync(oldPosterPath)) fs.unlinkSync(oldPosterPath);
    }

    return await prisma.movie.update({
      where: { movieId: Number(movieId) },
      data: { poster },
      select: movieSelect,
    });
  },

  // Cập nhật phim
  updateMovie: async (movieId, data) => {
    const { genres, ...rest } = data;

    const movie = await prisma.movie.findUnique({ where: { movieId } });
    if (!movie) return null;

    // Cập nhật cơ bản
    const updatedMovie = await prisma.movie.update({
      where: { movieId },
      data: rest,
    });

    // Nếu có genres thì cập nhật lại quan hệ
    if (genres && Array.isArray(genres) && genres.length > 0) {
      // Xoá quan hệ cũ
      await prisma.movieGenre.deleteMany({ where: { movieId } });

      // Tạo genre mới nếu chưa có và lấy genreId
      const genreRecords = await Promise.all(
        genres.map(async (name) => {
          const genre = await prisma.genre.upsert({
            where: { name },
            update: {},
            create: { name },
          });
          return genre;
        })
      );

      // Tạo liên kết movieGenre
      await prisma.movieGenre.createMany({
        data: genreRecords.map((g) => ({
          movieId,
          genreId: g.genreId,
        })),
      });
    }

    return updatedMovie;
  },

  deleteMovie: async (movieId) => {
    // Kiểm tra xem phim có tồn tại không
    const movie = await prisma.movie.findUnique({ where: { movieId } });
    if (!movie) return null;

    // Kiểm tra xem có suất chiếu nào gắn với phim này không
    const showtimeCount = await prisma.showtime.count({
      where: { movieId },
    });

    if (showtimeCount > 0) {
      // Nếu có suất chiếu, không cho xóa
      throw new Error(
        "Phim này đang có suất chiếu, không thể xóa. Vui lòng xóa các suất chiếu trước."
      );
    }

    // Xóa poster nếu có
    if (movie.poster) {
      const posterPath = path.join(
        __dirname,
        "../uploads/Poster",
        movie.poster
      );
      if (fs.existsSync(posterPath)) fs.unlinkSync(posterPath);
    }

    // Xóa phim
    return await prisma.movie.delete({ where: { movieId } });
  },

  getMovieById: async (movieId) => {
    // Lấy thông tin phim
    const movie = await prisma.movie.findUnique({
      where: { movieId: Number(movieId) },
      select: movieSelect,
    });

    if (!movie) return null;

    // Lấy tất cả review của phim
    const reviews = await prisma.review.findMany({
      where: { movieId: Number(movieId) },
      select: { rating: true },
    });

    // Tính điểm trung bình
    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    // Trả về dữ liệu kèm điểm trung bình
    return {
      ...movie,
      averageRating: Number(avgRating.toFixed(1)), 
      reviewCount: reviews.length, 
    };
  },
};

module.exports = movieService;
