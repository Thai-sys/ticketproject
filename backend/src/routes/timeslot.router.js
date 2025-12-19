const { Router } = require("express");
const timeSlotController = require("../controllers/timeslot.controller");
const { validateData } = require("../middlewares/validationMiddleware");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const timeSlotSchema = require("../schemas/timeslot.schema");

const timeSlotRoute = Router();

// Lấy tất cả timeslot
timeSlotRoute.get(
  "/all",
  requireLogin,
  permitRoles(Role.ADMIN),
  timeSlotController.getAllTimeSlots
);

// Lấy timeslot khả dụng 
timeSlotRoute.get(
  "/available",
  requireLogin,
  permitRoles(Role.ADMIN),
  timeSlotController.getAvailableTimeSlots
);
timeSlotRoute.post(
  "/addTimeSlot",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(timeSlotSchema.createTimeSlotSchema),
  timeSlotController.createTimeSlot
);


timeSlotRoute.delete(
  "/:timeSlotId/deleteTimeSlot",
  requireLogin,
  permitRoles(Role.ADMIN),
//   validateData(timeSlotSchema.deleteTimeSlotSchema),
  timeSlotController.deleteTimeSlot
);
timeSlotRoute.put(
  "/:timeSlotId/updateTimeSlot",
  requireLogin,
  permitRoles(Role.ADMIN),
  validateData(timeSlotSchema.updateTimeSlotSchema),
  timeSlotController.updateTimeSlot
);

module.exports = timeSlotRoute;
