const { Router } = require("express");
const movieController = require("../controllers/movie.controller");
const { validateData } = require("../middlewares/validationMiddleware");
const requireLogin = require("../middlewares/authMiddleware");
const movieSchema = require("../schemas/movie.schema");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const upload = require("../middlewares/multerPoster");

const movieRoute = Router();

movieRoute.get(
  "/getMovie",
  movieController.getMovies
);

movieRoute.post(
  "/addMovie",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(movieSchema.createMovieSchema),
  movieController.createMovie
);
movieRoute.patch(
  "/:movieId/uploadPoster",
  requireLogin,
  permitRoles(Role.ADMIN),
  upload.single("poster"), 
  movieController.uploadPoster
);

// Cập nhật 
movieRoute.patch(
  "/:id/updateMovie",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(movieSchema.updateMovieSchema),
  movieController.updateMovie
);

// Xóa 1 movie (chỉ ADMIN)
movieRoute.delete(
  "/:id/deleteMovie",
  requireLogin,
  permitRoles(Role.ADMIN),
  movieController.deleteMovie
);

// Lấy thông tin 1 phim theo ID
movieRoute.get(
  "/:id/getMovieById/",
  movieController.getMovieById
);


module.exports = movieRoute;
