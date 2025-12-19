const { Router } = require("express");
const roomController = require("../controllers/room.controller");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const { validateData } = require("../middlewares/validationMiddleware");
const roomSchema = require("../schemas/room.schema");

const roomRoute = Router();

roomRoute.get(
  "/",
  requireLogin,
  permitRoles(Role.ADMIN),
  roomController.getRoom
);
roomRoute.post(
  "/:cinemaId/addRoom",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(roomSchema.createRoomSchema),
  roomController.createRoom
);


roomRoute.patch(
  "/:roomId/updateRoom",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(roomSchema.updateRoomSchema),
  roomController.updateRoom
);


roomRoute.delete(
  "/:roomId/deleteRoom",
  requireLogin,
  permitRoles(Role.ADMIN),
  roomController.deleteRoom
);


// Toggle trạng thái active/inactive
roomRoute.patch(
  "/:roomId/toggleActive",
  requireLogin,
  permitRoles(Role.ADMIN),
  roomController.toggleActive
);

module.exports = roomRoute;
