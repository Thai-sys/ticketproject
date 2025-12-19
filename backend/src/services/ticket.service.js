const prisma = require("../libs/prisma");
const { Prisma } = require("../generated/prisma"); 
const moment = require("moment");

const LIMIT = 10;

const POINT_VND_RATE = 1000; 
const notificationService = require("./notification.service");

const ticketSelect = {
  id: true,
  bookingTime: true,
  price: true,
  movie: {
    select: { movieId: true, title: true, poster: true, duration: true },
  },
  showtime: {
    select: {
      showtimeId: true,
      showDate: true,
      room: { select: { name: true } },
    },
  },
  seat: {
    select: { row: true, seatNumber: true, seatType: true },
  },
  payments: {
    select: {
      id: true,
      amount: true,
      method: true,
      status: true,
      createdAt: true,
    },
    qrCode: {
      select: {
        id: true,
        fileName: true,
        isPrinted: true,
        createdAt: true,
      },
    },
  },
};

const ticketService = {
  // Lấy danh sách vé ( Admin)
  getTickets: async ({ page = 1, query, movieName, date, paymentStatus }) => {
    await ticketService.cleanOldFailedOrRefundedBookings();

    const skip = (page - 1) * LIMIT;
    const where = {};

    // 3 ngày gần nhất
    const now = new Date();
    const limitDate = new Date();
    limitDate.setDate(now.getDate() - 3);
    limitDate.setHours(0, 0, 0, 0); 
    where.booking = {
      showtime: {
        showDate: { gte: limitDate },
      },
    };

    const ensure = {
      booking() {
        where.booking ??= {};
        return where.booking;
      },
      showtime() {
        const booking = ensure.booking();
        booking.showtime ??= {};
        return booking.showtime;
      },
    };

    // Lọc email (User)
    if (query?.trim()) {
      const search = query.trim();
      ensure.booking().user = { email: { contains: search } };
    }

    // Lọc phim
    if (movieName?.trim()) {
      const showtime = ensure.showtime();
      showtime.movie = { title: { contains: movieName.trim() } };
    }

    // Lọc ngày chiếu
    // if (date) {
    //   const start = new Date(date);
    //   const end = new Date(date);
    //   start.setHours(0, 0, 0, 0);
    //   end.setHours(23, 59, 59, 999);

    //   const showtime = ensure.showtime();
    //   showtime.showDate = { gte: start, lte: end };
    // } else {
    //   // Nếu không lọc ngày cụ thể, đảm bảo giữ lại giới hạn 3 ngày
    //   ensure.showtime().showDate = { gte: limitDate };
    // }

    // Lọc ngày chiếu
    if (date) {
      // Nếu có truyền date → lọc từ ngày đó trở đi
      const fromDate = new Date(date);
      fromDate.setHours(0, 0, 0, 0);

      const showtime = ensure.showtime();
      showtime.showDate = { gte: fromDate }; // từ ngày đó tới tương lai
    } else {
      // Nếu không truyền date → giữ nguyên 3 ngày gần nhất (logic cũ)
      const limitDate = new Date();
      limitDate.setDate(limitDate.getDate() - 3);
      limitDate.setHours(0, 0, 0, 0); // đầu ngày 3 ngày trước

      ensure.showtime().showDate = { gte: limitDate };
    }

    // Lọc trạng thái thanh toán
    if (paymentStatus) {
      const booking = ensure.booking();
      booking.payment = { status: paymentStatus };
    }

    //Lấy dữ liệu ghế (BookedSeat) và các mối quan hệ liên quan
    const rawSeats = await prisma.bookedSeat.findMany({
      where,
      select: {
        id: true,
        price: true,
        seat: { select: { row: true, seatNumber: true, seatType: true } },
        booking: {
          select: {
            bookingId: true,
            createdAt: true,
            loyaltyPointsUsed: true,
            user: { select: { id: true, fullName: true, email: true } },
            userCoupon: {
              select: {
                coupon: {
                  select: {
                    code: true,
                    value: true,
                    discountType: true,
                    maxDiscount: true,
                  },
                },
              },
            },
            showtime: {
              select: {
                showtimeId: true,
                showDate: true,
                room: {
                  select: { name: true, cinema: { select: { name: true } } },
                },
                timeSlot: { select: { startTime: true, duration: true } },
                movie: {
                  select: {
                    movieId: true,
                    title: true,
                    poster: true,
                    duration: true,
                    age: true,
                  },
                },
              },
            },
            comboOrders: {
              select: {
                id: true,
                quantity: true,
                total: true,
                combo: {
                  select: {
                    comboId: true,
                    name: true,
                    price: true,
                    description: true,
                  },
                },
              },
            },
            payment: {
              select: {
                id: true,
                amount: true,
                method: true,
                status: true,
                createdAt: true,
              },
            },
            qrCode: { select: { id: true, fileName: true, createdAt: true } },
          },
        },
      },
      orderBy: { booking: { createdAt: "desc" } },
    });

    // Định dạng & Gom nhóm theo BookingId
    const formattedData = rawSeats.map((item) => ({
      id: item.id,
      bookingId: item.booking.bookingId,
      bookingTime: item.booking.createdAt,
      price: Number(item.price),
      seat: item.seat,
      user: item.booking.user,
      showtime: {
        ...item.booking.showtime,
        cinemaName: item.booking.showtime.room.cinema.name,
        roomName: item.booking.showtime.room.name,
      },
      movie: item.booking.showtime.movie,
      payment: item.booking.payment,
      loyaltyPointsUsed: item.booking.loyaltyPointsUsed || 0,
      combos:
        item.booking.comboOrders?.map((co) => ({
          id: co.id,
          name: co.combo.name,
          description: co.combo.description,
          quantity: co.quantity,
          total: Number(co.total),
          price: Number(co.combo.price),
        })) || [],
      coupon: item.booking.userCoupon?.coupon
        ? {
            code: item.booking.userCoupon.coupon.code,
            value: item.booking.userCoupon.coupon.value,
            discountType: item.booking.userCoupon.coupon.discountType,
            maxDiscount: item.booking.userCoupon.coupon.maxDiscount || null,
          }
        : null,
      qrCode: item.booking.qrCode
        ? {
            id: item.booking.qrCode.id,
            fileName: item.booking.qrCode.fileName,
            createdAt: item.booking.qrCode.createdAt,
          }
        : null,
    }));

    const groupedTickets = [];
    let currentGroup = null;

    formattedData.sort(
      (a, b) =>
        new Date(b.bookingTime).getTime() - new Date(a.bookingTime).getTime()
    );

    formattedData.forEach((ticket) => {
      if (currentGroup && ticket.bookingId === currentGroup.bookingId) {
        currentGroup.seats.push({ ...ticket.seat, price: ticket.price });
        currentGroup.totalTicketPrice += ticket.price;
      } else {
        currentGroup = {
          bookingId: ticket.bookingId,
          bookingTime: ticket.bookingTime,
          user: ticket.user,
          showtime: ticket.showtime,
          movie: ticket.movie,
          payment: ticket.payment,
          seats: [{ ...ticket.seat, price: ticket.price }],
          totalTicketPrice: ticket.price,
          comboTotal: ticket.combos.reduce((sum, c) => sum + c.total, 0),
          combos: ticket.combos.map((c) => ({ ...c })),
          loyaltyPointsUsed: ticket.loyaltyPointsUsed,
          coupon: ticket.coupon,
          qrImageUrl: ticket.qrCode?.fileName || null,
        };
        groupedTickets.push(currentGroup);
      }
    });

    const uniqueBookings = Array.from(
      new Map(groupedTickets.map((item) => [item.bookingId, item])).values()
    );

    //Tính toán tổng tiền, giảm giá chi tiết
    uniqueBookings.forEach((g) => {
      g.totalAmount = g.totalTicketPrice + g.comboTotal;

      let discountFromCoupon = 0;
      if (g.coupon) {
        if (g.coupon.discountType === "PERCENT") {
          discountFromCoupon = Math.min(
            (g.coupon.value / 100) * g.totalTicketPrice,
            g.coupon.maxDiscount || g.totalTicketPrice
          );
        } else if (g.coupon.discountType === "AMOUNT") {
          discountFromCoupon = Math.min(g.coupon.value, g.totalTicketPrice);
        }
      }

      const discountFromLoyalty = (g.loyaltyPointsUsed || 0) * POINT_VND_RATE;

      g.discountFromCoupon = discountFromCoupon;
      g.discountFromLoyalty = discountFromLoyalty;
      g.discountAmount = discountFromCoupon + discountFromLoyalty;

      g.totalPrice = Math.max(0, g.totalAmount - g.discountAmount);

      delete g.totalTicketPrice;
      delete g.comboTotal;
    });

    const startIndex = skip;
    const pagedData = uniqueBookings.slice(startIndex, startIndex + LIMIT);
    const totalTickets = uniqueBookings.length;
    const totalPage = Math.ceil(totalTickets / LIMIT);

    return { data: pagedData, totalPage, totalTickets };
  },

   cleanOldFailedOrRefundedBookings: async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Tính mốc 15 ngày trước
    const limitDate = new Date(today);
    limitDate.setDate(limitDate.getDate() - 15);

    // Lấy tất cả booking thuộc showtime quá 15 ngày với status FAILED/REFUNDED
    const oldBookings = await prisma.booking.findMany({
      where: {
        payment: { status: { in: ["FAILED", "REFUNDED","PENDING"] } },
        showtime: { showDate: { lt: limitDate } },
      },
      select: { bookingId: true, showtimeId: true },
    });

    if (!oldBookings.length) return { deletedBookings: 0, deletedShowtimes: 0 };

    // Lấy danh sách showtime liên quan
    const showtimeIds = [...new Set(oldBookings.map((b) => b.showtimeId))];

    // Xóa booking
    const deletedBookingsResult = await prisma.booking.deleteMany({
      where: { bookingId: { in: oldBookings.map((b) => b.bookingId) } },
    });

    let deletedShowtimeCount = 0;

    // Kiểm tra từng showtime xem còn booking SUCCESS/PRINTED không
    for (const showtimeId of showtimeIds) {
      const remainingBooking = await prisma.booking.findFirst({
        where: {
          showtimeId,
          payment: { status: { in: ["SUCCESS", "PRINTED"] } },
        },
      });

      if (!remainingBooking) {
        // Không còn booking SUCCESS/PRINTED → xóa showtime
        await prisma.showtime.delete({
          where: { showtimeId },
        });
        deletedShowtimeCount++;
      }
    }

    return {
      deletedBookings: deletedBookingsResult.count,
      deletedShowtimes: deletedShowtimeCount,
      message: `Đã xoá ${deletedBookingsResult.count} booking lỗi và ${deletedShowtimeCount} showtime trống`,
    };
  },
  getTicketsByUser: async ({ page = 1, userId, watched }) => {
    const LIMIT = 10;
    const skip = (page - 1) * LIMIT;

    const now = new Date();
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(now.getDate() - 15);

    const oneDayAgo = new Date();
    oneDayAgo.setDate(now.getDate() - 1);

    const where = {
      booking: {
        userId,
        showtime: {
          showDate: { gte: fifteenDaysAgo },
        },
      },
    };

    if (watched) {
      where.booking.qrCode = { isPrinted: true };
    } else {
      where.booking.payment = { status: "SUCCESS" };
      where.booking.showtime.showDate = { gte: oneDayAgo };
    }

    const totalSeats = await prisma.bookedSeat.count({ where });
    const totalPage = Math.ceil(totalSeats / LIMIT);

    const data = await prisma.bookedSeat.findMany({
      where,
      select: {
        id: true,
        price: true,
        seat: {
          select: { row: true, seatNumber: true, seatType: true },
        },
        booking: {
          select: {
            bookingId: true,
            createdAt: true,
            loyaltyPointsUsed: true,
            userCoupon: {
              select: {
                coupon: {
                  select: {
                    code: true,
                    value: true,
                    discountType: true,
                    maxDiscount: true,
                  },
                },
              },
            },
            showtime: {
              select: {
                showtimeId: true,
                showDate: true,
                room: {
                  select: {
                    name: true,
                    cinema: { select: { name: true } },
                  },
                },
                timeSlot: {
                  select: { startTime: true, duration: true },
                },
                movie: {
                  select: {
                    movieId: true,
                    title: true,
                    poster: true,
                    duration: true,
                    age: true,
                  },
                },
              },
            },
            comboOrders: {
              select: {
                id: true,
                quantity: true,
                total: true,
                combo: {
                  select: {
                    comboId: true,
                    name: true,
                    price: true,
                    description: true,
                  },
                },
              },
            },
            payment: {
              select: {
                id: true,
                amount: true,
                method: true,
                status: true,
                createdAt: true,
              },
            },
            qrCode: {
              select: { id: true, fileName: true, createdAt: true },
            },
          },
        },
      },
      skip,
      take: LIMIT,
      orderBy: { booking: { createdAt: "desc" } },
    });

    // ===============================
    // FORMAT DATA
    // ===============================
    const formatted = data.map((item) => ({
      bookingId: item.booking.bookingId,
      bookingTime: item.booking.createdAt,
      price: Number(item.price),
      seat: item.seat,
      showtime: {
        ...item.booking.showtime,
        cinemaName: item.booking.showtime.room.cinema.name,
        roomName: item.booking.showtime.room.name,
      },
      movie: item.booking.showtime.movie,
      payment: item.booking.payment,
      loyaltyPointsUsed: item.booking.loyaltyPointsUsed || 0,
      combos:
        item.booking.comboOrders?.map((co) => ({
          id: co.id,
          name: co.combo.name,
          description: co.combo.description,
          quantity: co.quantity,
          total: Number(co.total),
          price: Number(co.combo.price),
        })) || [],
      coupon: item.booking.userCoupon?.coupon
        ? {
            code: item.booking.userCoupon.coupon.code,
            value: item.booking.userCoupon.coupon.value,
            discountType: item.booking.userCoupon.coupon.discountType,
            maxDiscount: item.booking.userCoupon.coupon.maxDiscount || null,
          }
        : null,
      qrCode: item.booking.qrCode
        ? {
            id: item.booking.qrCode.id,
            fileName: item.booking.qrCode.fileName,
            createdAt: item.booking.qrCode.createdAt,
          }
        : null,
    }));

    // ===============================
    // GROUP BY BOOKING ID (FIX BUG)
    // ===============================
    const bookingMap = new Map();

    for (const ticket of formatted) {
      if (!bookingMap.has(ticket.bookingId)) {
        bookingMap.set(ticket.bookingId, {
          bookingId: ticket.bookingId,
          bookingTime: ticket.bookingTime,
          showtime: ticket.showtime,
          movie: ticket.movie,
          payment: ticket.payment,
          seats: [],
          combos: ticket.combos,
          loyaltyPointsUsed: ticket.loyaltyPointsUsed,
          coupon: ticket.coupon,
          qrImageUrl: ticket.qrCode?.fileName || null,
          totalTicketPrice: 0,
          comboTotal: ticket.combos.reduce((s, c) => s + c.total, 0),
        });
      }

      const group = bookingMap.get(ticket.bookingId);
      group.seats.push({ ...ticket.seat, price: ticket.price });
      group.totalTicketPrice += ticket.price;
    }

    const result = Array.from(bookingMap.values());

    result.forEach((g) => {
      g.totalAmount = g.totalTicketPrice + g.comboTotal;

      let discountFromCoupon = 0;
      if (g.coupon) {
        if (g.coupon.discountType === "PERCENT") {
          discountFromCoupon = Math.min(
            (g.coupon.value / 100) * g.totalTicketPrice,
            g.coupon.maxDiscount || g.totalTicketPrice
          );
        } else {
          discountFromCoupon = Math.min(g.coupon.value, g.totalTicketPrice);
        }
      }

      const discountFromLoyalty = (g.loyaltyPointsUsed || 0) * 1000;

      g.discountFromCoupon = discountFromCoupon;
      g.discountFromLoyalty = discountFromLoyalty;
      g.discountAmount = discountFromCoupon + discountFromLoyalty;
      g.totalPrice = Math.max(0, g.totalAmount - g.discountAmount);

      delete g.totalTicketPrice;
      delete g.comboTotal;
    });

    return {
      data: result,
      totalPage,
    };
  },

  createBookingPending: async ({
    userId,
    showtimeId,
    seatIds,
    combos = [],
    payment,
    loyaltyPointsToUsed = 0,
    userCouponId,
  }) => {
    return await prisma.$transaction(async (tx) => {
      // 1. Lấy thông tin suất chiếu
      const showtime = await tx.showtime.findUnique({
        where: { showtimeId: Number(showtimeId) },
        include: { movie: true, room: true, timeSlot: true },
      });
      if (!showtime) throw new Error("Suất chiếu không tồn tại");

      const showDateTime = new Date(
        showtime.showDate.getFullYear(),
        showtime.showDate.getMonth(),
        showtime.showDate.getDate(),
        new Date(showtime.timeSlot.startTime).getHours(),
        new Date(showtime.timeSlot.startTime).getMinutes()
      );

      if (showDateTime < new Date())
        throw new Error("Thời gian chiếu đã trôi qua");

      // 2. Kiểm tra ghế đã được đặt chưa
      const bookedSeats = await tx.bookedSeat.findMany({
        where: {
          seatId: { in: seatIds },
          booking: {
            showtimeId: Number(showtimeId),
            payment: { status: { in: ["PENDING", "SUCCESS"] } },
          },
        },
      });
      if (bookedSeats.length > 0) throw new Error("Một số ghế đã được đặt");

      // 3. Lấy thông tin ghế
      const seats = await tx.seat.findMany({
        where: { seatId: { in: seatIds } },
      });
      if (seats.length !== seatIds.length) throw new Error("Ghế không tồn tại");

      // 4. Tính tiền vé (chỉ ghế) và lưu từng giá ghế
      const seatPrices = [];
      let totalTicketPrice = 0;
      const dayOfWeek = require("moment")(showtime.showDate).day();

      for (const seat of seats) {
        const ticketPrice = await tx.ticketPrice.findFirst({
          where: { seatType: seat.seatType, dayOfWeek },
        });
        if (!ticketPrice)
          throw new Error(
            `Không tìm thấy giá vé cho loại ghế ${seat.seatType}`
          );
        const price = Number(ticketPrice.price);
        totalTicketPrice += price;
        seatPrices.push({ seatId: seat.seatId, price }); // lưu giá riêng
      }

      // 5. Tạo booking chỉ lưu tổng tiền vé
      const bookingData = {
        user: { connect: { id: userId } },
        showtime: { connect: { showtimeId: Number(showtimeId) } },
        totalAmount: new Prisma.Decimal(totalTicketPrice), // chỉ ghế
        loyaltyPointsUsed: Number(loyaltyPointsToUsed),
      };
      if (userCouponId) {
        bookingData.userCoupon = { connect: { id: userCouponId } };
      }

      const booking = await tx.booking.create({ data: bookingData });

      // 6. Ghi ghế đã đặt với giá riêng
      for (const sp of seatPrices) {
        await tx.bookedSeat.create({
          data: {
            bookingId: booking.bookingId,
            seatId: sp.seatId,
            price: sp.price,
          },
        });
      }

      // 7. Ghi combo
      for (const combo of combos) {
        const comboData = await tx.combo.findUnique({
          where: { comboId: combo.comboId },
        });
        await tx.comboOrder.create({
          data: {
            bookingId: booking.bookingId,
            comboId: combo.comboId,
            quantity: combo.quantity,
            total: new Prisma.Decimal(Number(comboData.price) * combo.quantity),
          },
        });
      }

      // 8. Tính tổng cuối cùng để thanh toán (vé + combo - coupon - loyalty)
      let totalComboPrice = combos.reduce(
        (sum, c) => sum + Number(c.price || 0) * c.quantity,
        0
      );

      let discount = 0;

      if (userCouponId) {
        const userCoupon = await tx.userCoupon.findUnique({
          where: { id: userCouponId },
          include: { coupon: true },
        });
        if (userCoupon && userCoupon.coupon) {
          if (userCoupon.coupon.discountType === "PERCENT") {
            discount += Math.min(
              Math.floor((userCoupon.coupon.value / 100) * totalTicketPrice),
              userCoupon.coupon.maxDiscount ?? totalTicketPrice
            );
          } else if (userCoupon.coupon.discountType === "AMOUNT") {
            discount += Math.min(userCoupon.coupon.value, totalTicketPrice);
          }
        }
      }

      discount += loyaltyPointsToUsed * 1000;

      const finalAmount = Math.max(
        0,
        totalTicketPrice + totalComboPrice - discount
      );

      // 9. Tạo payment
      const method = payment?.method ?? "MOMO";
      const paymentRecord = await tx.payment.create({
        data: {
          bookingId: booking.bookingId,
          userId,
          amount: new Prisma.Decimal(finalAmount),
          method,
          status: "PENDING",
        },
      });

      return {
        bookingId: booking.bookingId,
        paymentId: paymentRecord.id,
        finalAmount,
        discount,
        pointsUsed: loyaltyPointsToUsed,
        couponId: userCouponId || null,
        message: "Booking tạo thành công, chờ thanh toán",
      };
    });
  },
  cancelBooking: async ({ bookingId }) => {
    return await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { bookingId },
        include: { payment: true },
      });

      if (!booking) throw new Error("Booking không tồn tại");

      // Nếu đã thanh toán SUCCESS => không cho hủy
      if (booking.payment?.status === "SUCCESS") {
        throw new Error("Vé đã thanh toán, không thể hủy");
      }

      // Update payment sang FAILED nếu còn PENDING
      if (booking.payment) {
        await tx.payment.update({
          where: { id: booking.payment.id },
          data: { status: "FAILED" },
        });
      }
      // // Xóa bookedSeats để ghế trống
      // await tx.bookedSeat.deleteMany({
      //   where: { bookingId },
      // });

      // // Xóa comboOrders
      // await tx.comboOrder.deleteMany({
      //   where: { bookingId },
      // });

      return { bookingId, message: "Hủy vé thành công" };
    });
  },

  // User gửi yêu cầu hủy vé
  createRequest: async ({ bookingId, userId, userReason }) => {
    // Lấy booking kèm showtime
    const booking = await prisma.booking.findUnique({
      where: { bookingId },
      include: { showtime: true },
    });

    if (!booking || booking.userId !== userId) {
      throw new Error("Không tìm thấy booking hoặc không có quyền");
    }

    // So sánh ngày hiện tại với ngày chiếu
    const now = new Date();
    const showDate = new Date(booking.showtime.showDate);
    showDate.setHours(0, 0, 0, 0); // chỉ so ngày, bỏ giờ

    if (now >= showDate) {
      throw new Error("Vé này đã được xem hoặc đã chiếu, không thể hủy.");
    }

    // Kiểm tra đã có yêu cầu chưa
    const exist = await prisma.cancelRequest.findUnique({
      where: { bookingId },
    });
    if (exist) {
      throw new Error("Bạn đã gửi yêu cầu hủy rồi, vui lòng chờ xử lý.");
    }

    // Tạo yêu cầu hủy
    return prisma.cancelRequest.create({
      data: {
        bookingId,
        userReason: userReason,
        status: "PENDING",
      },
    });
  },

  // Admin duyệt / từ chối

  processRequest: async ({ requestId, status, adminNote }) => {
    const request = await prisma.cancelRequest.findUnique({
      where: { id: requestId },
      include: {
        booking: {
          include: {
            payment: true,
            userCoupon: true, // <-- include userCoupon
            showtime: {
              include: {
                movie: true,
                room: true,
              },
            },
          },
        },
      },
    });

    if (!request) throw new Error("Không tìm thấy yêu cầu hủy");

    const booking = request.booking;
    const payment = booking.payment;

    // Chỉ xử lý khi payment SUCCESS
    if (payment?.status !== "SUCCESS") {
      throw new Error("Không thể xử lý: thanh toán chưa ở trạng thái SUCCESS");
    }

    // Chỉ xử lý request PENDING
    if (request.status !== "PENDING") {
      throw new Error("Yêu cầu đã được xử lý");
    }

    const showDate = booking.showtime.showDate;

    // Ngày hôm nay (00:00:00)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Ngày chiếu (00:00:00)
    const showDateOnly = new Date(showDate);
    showDateOnly.setHours(0, 0, 0, 0);

    // Nếu showDate <= hôm nay thikhông cho hủy
    if (showDateOnly <= today) {
      throw new Error(
        "Không thể hủy vé: chỉ có thể hủy vé trước ngày chiếu ít nhất 1 ngày"
      );
    }
   
    // UPDATE REQUEST

    const updatedRequest = await prisma.cancelRequest.update({
      where: { id: requestId },
      data: {
        status,
        adminNote,
      },
    });

    const showtime = booking.showtime;
    const movieTitle = showtime.movie.title;
    const showDateStr = showtime.showDate.toISOString().split("T")[0];

  
    // APPROVED
 
    if (status === "APPROVED") {
      // Refund payment
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "REFUNDED" },
      });

      // Trả lại UserCoupon nếu có
      // if (booking.userCoupon && booking.userCoupon.isUsed) {
      //   await prisma.userCoupon.update({
      //     where: { id: booking.userCoupon.id },
      //     data: { isUsed: false },
      //   });
      // }

      // Tính điểm để trừ lại
      const totalAmount = Number(payment.amount);
      const pointsToDeduct = Math.floor(totalAmount / 10000);

      const loyalty = await prisma.loyaltyPoint.findUnique({
        where: { userId: booking.userId },
      });

      if (loyalty && loyalty.points >= pointsToDeduct) {
        await prisma.loyaltyPoint.update({
          where: { userId: booking.userId },
          data: { points: loyalty.points - pointsToDeduct },
        });
      }

      // Gửi thông báo
      notificationService.createNotificationAndSendMail({
        userId: booking.userId,
        title: "Yêu cầu hủy vé được chấp thuận",
        message: `Yêu cầu hủy vé #${booking.bookingId} đã được chấp thuận.
Phim: ${movieTitle}.
Ngày chiếu: ${showDateStr}.`,
      });
    }

 
    // REJECTED

    if (status === "REJECTED") {
      notificationService.createNotificationAndSendMail({
        userId: booking.userId,
        title: "Yêu cầu hủy vé bị từ chối",
        message: `Yêu cầu hủy vé #${booking.bookingId} bị từ chối.
Phim: ${movieTitle}
Ngày chiếu: ${showDateStr}
Lý do: ${adminNote || "Không có lý do"}`,
      });
    }

    return updatedRequest;
  },

  cleanupOldCancelRequests: async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deleted = await prisma.cancelRequest.deleteMany({
      where: {
        status: {
          in: ["PENDING", "REJECTED"],
        },
        booking: {
          showtime: {
            showDate: {
              lt: today, // < hôm nay, không xóa request hôm nay
            },
          },
        },
      },
    });

    return { deletedCount: deleted.count };
  },

  listRequests: async ({ page2 = 1, status = "PENDING" }) => {
    const LIMIT = 50;
    const skip = (page2 - 1) * LIMIT;

    // 1️⃣ Dọn request cũ (<= hôm qua)
    await ticketService.cleanupOldCancelRequests();

    // 2️⃣ Ngày hôm nay (00:00:00)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 3️⃣ Điều kiện lọc: từ hôm nay trở đi
    const where = {
      ...(status ? { status } : {}),
      booking: {
        showtime: {
          showDate: {
            gte: today, // ✅ từ hôm nay trở đi
          },
        },
      },
    };

    // 4️⃣ Lấy dữ liệu
    const requests = await prisma.cancelRequest.findMany({
      where,
      include: {
        booking: {
          include: {
            user: true,
            payment: true,
            showtime: {
              include: {
                movie: true,
                timeSlot: true,
              },
            },
            bookedSeats: { include: { seat: true } },
            comboOrders: { include: { combo: true } },
          },
        },
      },
      skip,
      take: LIMIT,
      orderBy: { createdAt: "desc" },
    });

    const totalCount = await prisma.cancelRequest.count({ where });

    // 5️⃣ Mapping dữ liệu
    const mapped = requests.map((r) => {
      const booking = r.booking;

      const seats =
        booking.bookedSeats?.map(
          (bs) => `${bs.seat.seatType}${bs.seat.seatNumber}`
        ) || [];

      const combos =
        booking.comboOrders?.map((co) => ({
          name: co.combo.name,
          quantity: co.quantity,
          totalPrice: Number(co.combo.price) * co.quantity,
        })) || [];

      const comboTotal =
        booking.comboOrders?.reduce((sum, co) => sum + Number(co.total), 0) ||
        0;

      const totalInvoiceAmount =
        (Number(booking.payment?.amount) || 0) + comboTotal;

      return {
        id: r.id,
        bookingId: r.bookingId,
        userReason: r.userReason,
        status: r.status,
        adminNote: r.adminNote,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        totalInvoiceAmount,
        user: booking.user,
        booking: {
          bookingId: booking.bookingId,
          movieTitle: booking.showtime?.movie?.title || "-",
          showDate: booking.showtime?.showDate,
          startTime: booking.showtime?.timeSlot?.startTime,
          seats,
          combos,
          payment: booking.payment,
        },
      };
    });

    return {
      data: mapped,
      totalPage: Math.ceil(totalCount / LIMIT),
    };
  },
};

module.exports = ticketService;
