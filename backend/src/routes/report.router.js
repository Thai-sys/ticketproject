const { Router } = require("express");
const reportsController = require("../controllers/report.controller");
const requireLogin = require("../middlewares/authMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");
const reportsRoute = Router();

// Doanh thu
reportsRoute.get(
  "/revenue",
  requireLogin,
  permitRoles(Role.ADMIN),
  reportsController.getRevenueReport
);

// Vé bán 
reportsRoute.get("/tickets",
   requireLogin,
    permitRoles(Role.ADMIN),
     reportsController.getTicketReport);

// Khách hàng
reportsRoute.get(
  "/customers",
  requireLogin,
  permitRoles(Role.ADMIN),
  reportsController.getCustomerReport
);
// Đánh giá phim
reportsRoute.get("/reviews", requireLogin, reportsController.getReviewReport);


// Dashboard overview
reportsRoute.get(
  "/dashboard-information",
  requireLogin,
  permitRoles(Role.ADMIN),
  reportsController.getDashboardInformation
);

module.exports = reportsRoute;
