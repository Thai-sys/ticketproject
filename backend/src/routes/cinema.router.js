const { Router } = require("express");
const cinemaController = require("../controllers/cinema.controller");
const { validateData } = require("../middlewares/validationMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const requireLogin = require("../middlewares/authMiddleware");
const { Role } = require("../generated/prisma");
const cinemaSchema = require("../schemas/cinema.schema");

const cinemaRoute = Router();
cinemaRoute.get(
  "/getAllCinema",
  // requireLogin, 
  cinemaController.getCinema
);

cinemaRoute.post(
  "/addCinema",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(cinemaSchema.createCinemaSchema),
  cinemaController.createCinema
);

cinemaRoute.patch(
  "/:cinemaId/updateCinema",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(cinemaSchema.updateCinemaSchema),
  cinemaController.updateCinema
);

cinemaRoute.delete(
  "/:cinemaId/deleteCinema",
  requireLogin,
  permitRoles(Role.ADMIN),
  cinemaController.deleteCinema
);

// Toggle trạng thái active/inactive
cinemaRoute.patch(
  "/:cinemaId/toggleActive",
  requireLogin,
  permitRoles(Role.ADMIN),
  cinemaController.toggleActive
);


module.exports = cinemaRoute;
