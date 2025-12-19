const ticketService = require("../services/ticket.service");
const prisma = require("../libs/prisma");

const ticketController = {
  getTickets: async (req, res, next) => {
    try {
      const { page = 1, query, movieName, date, paymentStatus } = req.query;
      // console.log(date)
      const { data, totalPage } = await ticketService.getTickets({
        page: Number(page),
        query: query || null,
        movieName: movieName || null,
        date: date || null,
        paymentStatus: paymentStatus || null,
      });
      // console.log(data)
      return res.status(200).json({
        data,
        totalPage,
        message: "Lấy danh sách vé thành công",
      });
    } catch (error) {
      next(error);
    }
  },
  getTicketsByUser: async (req, res, next) => {
    try {
      const { page = 1, watched } = req.query;
      const userId = req.user.id;
      // console.log(req.query);
      let watchedFilter = null;
      if (watched === "true") watchedFilter = true;
      else if (watched === "false") watchedFilter = false;

      //  Gọi service
      const { data, totalPage } = await ticketService.getTicketsByUser({
        page: Number(page),
        userId,
        watched: watchedFilter,
      });
      // console.log(data)
      return res.status(200).json({
        ok: true,
        status: 200,
        data,
        totalPage,
        message: "Lấy danh sách vé của user thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  createTicket: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { showtimeId, seats, loyaltyPointsToUsed = 0, combos,userCouponId } = req.body;
      // console.log(req.body)
      // 1. Tạo booking pending
      const booking = await ticketService.createBookingPending({
        userId,
        showtimeId,

        seatIds: seats,
        loyaltyPointsToUsed,
        combos,
        userCouponId,
      });
      // console.log(req.body)
      const TIMEOUT_SEC = 150; // số giây
      let countdown = TIMEOUT_SEC;

      console.log(
        `!!! Booking ${booking.bookingId} sẽ tự hủy sau ${TIMEOUT_SEC} giây`
      );

      // 2. Log countdown mỗi giây
      const intervalId = setInterval(() => {
        countdown--;
        // console.log(`Booking ${booking.bookingId} tự hủy sau: ${countdown}s`);

        if (countdown <= 0) {
          clearInterval(intervalId);
        }
      }, 1000);

      // 3. Tự hủy khi hết thời gian
      setTimeout(async () => {
        clearInterval(intervalId);

        try {
          const bookingData = await prisma.booking.findUnique({
            where: { bookingId: booking.bookingId },
            include: { payment: true },
          });

          if (bookingData.payment?.status === "PENDING") {
            await ticketService.cancelBooking({ bookingId: booking.bookingId });
            console.log(
              `!!! Booking ${booking.bookingId} đã bị hủy sau ${TIMEOUT_SEC} giây`
            );
          }
        } catch (err) {
          console.error("Lỗi khi tự hủy booking:", err);
        }
      }, TIMEOUT_SEC * 1000);
      
      // 4. Trả về cho FE
      return res.status(201).json({
        data: booking,
        message: "Đặt vé thành công, đang chờ thanh toán...",
        timeoutInSeconds: TIMEOUT_SEC,
      });
    } catch (error) {
      next(error);
    }
  },
  //hủy vé khi quá hạn
  cancelTicket: async (req, res, next) => {
    try {
      const bookingId = parseInt(req.params.id, 10);

      if (!bookingId) {
        return res.status(400).json({ ok: false, message: "Thiếu Booking ID" });
      }

      const result = await ticketService.cancelBooking({ bookingId });

      return res.status(200).json({
        ok: true,
        data: result,
        message: result.message,
      });
    } catch (error) {
      return res.status(400).json({ ok: false, message: error.message });
    }
  },
  // User yêu cầu hủy vé
  requestCancelTicket: async (req, res, next) => {
    try {
      const bookingId = parseInt(req.params.id);
      const { userReason } = req.body;
      const userId = req.user.id;
      // console.log(userReason)
      const cancelRequest = await ticketService.createRequest({
        bookingId,
        userId,
        userReason,
      });

      res.status(201).json({
        ok: true,
        data: cancelRequest,
        message: "Đã gửi yêu cầu hủy vé",
      });
    } catch (err) {
      next(err);
    }
  },

  handleCancelRequest: async (req, res, next) => {
    try {
      const requestId = parseInt(req.params.id);
      const { status, adminNote } = req.body;
      // console.log(status,adminNote)
      // console.log(req.body)
      const updatedRequest = await ticketService.processRequest({
        requestId,
        status,
        adminNote,
      });

      res.status(200).json({
        ok: true,
        data: updatedRequest,
        message: "Cập nhật yêu cầu hủy thành công",
      });
    } catch (err) {
      next(err);
    }
  },

  getCancelRequests: async (req, res, next) => {
    try {
      const { page2 = 1, status } = req.query;
     
      const result = await ticketService.listRequests({ page2, status });
      // console.log(result)
      res.status(200).json({
        ok: true,
        data: result.data,
        totalPage: result.totalPage,
        message: "Lấy danh sách yêu cầu hủy thành công",
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ticketController;
  // createTicket: async (req, res, next) => {
  //   try {
  //     const userId = req.user.id;
  //     const { showtimeId, seats, combos, payment, loyaltyPointsToUse } =
  //       req.body;

  //     const booking = await ticketService.createBooking({
  //       userId,

  //       showtimeId,
  //       seatIds: seats,
  //       comboIds: combos,
  //       payment,
  //       loyaltyPointsToUse,
  //     });

  //     return res.status(201).json({
  //       data: booking,
  //       message: `Đặt vé thành công, bạn được cộng ${booking.earnedPoints} điểm Loyalty`,
  //     });
  //   } catch (error) {
  //     next(error);
  //   }
  // },