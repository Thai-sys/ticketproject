const { Router } = require("express");
const ticketController = require("../controllers/ticket.controller");
const { validateData } = require("../middlewares/validationMiddleware");
const requireLogin = require("../middlewares/authMiddleware");
const ticketSchema = require("../schemas/ticket.schema");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");


const ticketRoute = Router();

ticketRoute.get(
  "/getTicket",
  requireLogin,
  permitRoles(Role.ADMIN),
  ticketController.getTickets
);
ticketRoute.get(
  "/getTicketByUser",
  requireLogin,
  ticketController.getTicketsByUser
);
ticketRoute.post(
  "/createTicket",
  requireLogin,
  permitRoles(Role.USER),
  validateData(ticketSchema.createTicket),
  ticketController.createTicket
);
// Hủy vé khi hết thời gian thanh toán
ticketRoute.post(
  "/:id/cancelTicket",
  requireLogin,
  permitRoles(Role.ADMIN),
  ticketController.cancelTicket
);

//yêu cầu hủy vé
ticketRoute.post(
  "/:id/requestCancel",
  requireLogin,
  permitRoles(Role.USER),
  ticketController.requestCancelTicket
);

//admin chấp thuận hủy vé/ko chấp thuận
ticketRoute.post(
  "/:id/handleCancel",
  requireLogin,
  permitRoles(Role.ADMIN),
  ticketController.handleCancelRequest
);


 ticketRoute.get(
  "/getCancelRequest",
  requireLogin,
  permitRoles(Role.ADMIN),
  ticketController.getCancelRequests
 );

module.exports = ticketRoute;
