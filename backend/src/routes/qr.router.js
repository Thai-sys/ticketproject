const { Router } = require("express");
const qrController = require("../controllers/qr.controller");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const uploadQR = require("../middlewares/multerQR"); // memoryStorage

const qrRoute = Router();

qrRoute.post(
  "/scan",
  requireLogin,
  permitRoles(Role.ADMIN ,Role.STAFF),
  uploadQR.single("qrImage"),
  qrController.scanQR
);

module.exports = qrRoute;
