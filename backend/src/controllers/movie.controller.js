const movieService = require("../services/movie.service");

const movieController = {
  getMovies: async (req, res, next) => {
    try {
      const title = req.query.search || null;
      const genres = req.query.genres || null;
      const status = req.query.status || null;
      const date = req.query.date || null;

      const page = Number(req.query.page) || 1;


      const { data, totalPage } = await movieService.getMovies({
        title,
        genres,
        status,
        date,
        page,
      });
      // console.log(data);
      return res.status(200).json({
        data,
        totalPage,
        message: "Lấy danh sách phim thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  createMovie: async (req, res, next) => {
    try {
      const newMovie = await movieService.createMovie(req.body);
      // console.log(newMovie)
      return res.status(201).json({
        data: newMovie,
        message: "Tạo phim mới thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  updateMovie: async (req, res, next) => {
    try {
      const movieId = Number(req.params.id);
      const updatedMovie = await movieService.updateMovie(movieId, req.body);
      // console.log(updatedMovie)

      if (!updatedMovie)
        return res.status(404).json({ message: "Phim không tồn tại" });

      return res.status(200).json({
        data: updatedMovie,
        message: "Cập nhật phim thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  uploadPoster: async (req, res, next) => {
    try {
      const { movieId } = req.params;
      if (!req.file) {
        throw new Error("Chưa upload file poster");
      }

      const updatedMovie = await movieService.uploadPoster(
        movieId,
        req.file.filename
      );

      return res.status(200).json({
        data: updatedMovie,
        message: "Cập nhật poster thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  deleteMovie: async (req, res, next) => {
    try {
      const movieId = Number(req.params.id);
      const deleted = await movieService.deleteMovie(movieId);

      if (!deleted) {
        return res.status(404).json({
          message: "Phim không tồn tại",
        });
      }

      return res.status(200).json({
        data: deleted,
        message: "Xóa phim thành công và đã xóa poster (nếu có)",
      });
    } catch (error) {
      next(error);
    }
  },

  getMovieById: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      // console.log(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "ID phim không hợp lệ." });
      }

      const movie = await movieService.getMovieById(id);
      if (!movie) {
        return res.status(404).json({ message: "Không tìm thấy phim." });
      }
      // console.log(movie)
      return res.status(200).json({
        data: movie,
        message: "Lấy thông tin phim thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = movieController;
