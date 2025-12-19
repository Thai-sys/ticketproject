const genreService = require("../services/genre.service");

const genreController = {
  getAll: async (req, res, next) => {
    try {
      // Lấy danh sách thể loại từ service
      const genres = await genreService.getAll();

      const formattedGenres = genres.map((genre) => ({
        genreId: genre.id || genre.genreId, 
        name: genre.name,
      }));

      return res.status(200).json({
        success: true,
        message: "Lấy danh sách thể loại thành công",
        data: formattedGenres,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = genreController;
