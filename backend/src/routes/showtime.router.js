const { Router } = require("express");
const showtimeController = require("../controllers/showtime.controller");
const { validateData } = require("../middlewares/validationMiddleware");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const showtimeSchema = require("../schemas/showtime.schema");

const router = Router();



//  Lấy danh sách tất cả showtime
router.get("/getAllShowTime", showtimeController.getShowtimes);

//  Lấy danh sách showtime theo cinemaId
router.get(
  "/:cinemaId/getShowTimeByCinameId",
  showtimeController.getShowtimesByCinemaId
);


// Lấy suất chiếu theo movieId
router.get(
  "/:movieId/getShowTimeByMovieId",
  showtimeController.getShowtimesByMovieId
);


//  Lấy chi tiết 1 showtime
router.get("/:id/getShowTimeById", showtimeController.getShowtimeById);

// Thêm showtime
router.post(
  "/addShowTime",
  requireLogin, 
  permitRoles(Role.ADMIN), 
  validateData(showtimeSchema.addShowtimeSchema),
  showtimeController.addShowtime
);

// Xóa showtime
router.delete(
  "/:showtimeId/deleteShowTime",
  requireLogin,
  permitRoles(Role.ADMIN),
  showtimeController.deleteShowtime
);

module.exports = router;
