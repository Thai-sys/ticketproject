const { Router } = require("express");
const seatController = require("../controllers/seat.controller");
const { validateData } = require("../middlewares/validationMiddleware");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const seatSchema = require("../schemas/seat.schema");

const seatRoute = Router();


seatRoute.get("/types", seatController.getSeatTypes);

seatRoute.get("/", requireLogin, seatController.getSeats);
// ds ghế theo showtime
seatRoute.get(
  "/:showtimeId/seats",
  // requireLogin,
  seatController.getSeatsByShowtime
);

seatRoute.post(
  "/:roomId/addSeat",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(seatSchema.addSeatSchema),
  seatController.addSeat
);


seatRoute.patch(
  "/:seatId/activeSeat",
  requireLogin,
  permitRoles(Role.ADMIN),
  // validateData(seatSchema.toggleSeatSchema),
  seatController.toggleSeat
);

seatRoute.delete(
  "/:seatId/deleteSeat",
  requireLogin,
  permitRoles(Role.ADMIN),
  seatController.deleteSeat
);

seatRoute.post(
  "/addSeatPrice",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(seatSchema.addSeatPriceSchema),
  seatController.addSeatPrice
);

seatRoute.patch(
  "/:seatId/updateSeat",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(seatSchema.updateSeatSchema),
  seatController.updateSeat
);


seatRoute.delete(
  "/:id/deleteSeatPrice/",
  requireLogin,
  permitRoles(Role.ADMIN),
  seatController.deleteSeatPrice
);
seatRoute.patch(
  "/updateSeatPrice",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(seatSchema.updateSeatPriceSchema),
  seatController.updateSeatPrice
);


seatRoute.get(
  "/ticketPrices",
  requireLogin,
  permitRoles(Role.ADMIN),
  seatController.getSeatPrices
);


module.exports = seatRoute;
