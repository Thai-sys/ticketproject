const prisma = require("../libs/prisma");
const showtimeSchema = require("../schemas/showtime.schema");
const notificationService = require("./notification.service");
const moment = require("moment");

const LIMIT = 10;

const showtimeService = {
   // if (date) {
    //   const dayStart = new Date(date);
    //   const dayEnd = new Date(date);
    //   dayStart.setHours(0, 0, 0, 0);
    //   dayEnd.setHours(23, 59, 59, 999);
    //   where.showDate = { gte: dayStart, lte: dayEnd };
    // }
  getShowtimes: async ({ title, date, cinemaName, roomName, page = 1 }) => {
      await showtimeService.deleteExpiredShowtimesWithoutBooking();
    const skip = (page - 1) * LIMIT;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const where = { showDate: { gte: today } };
    // Nếu có date → lấy từ date đó trở đi
    if (date) {
      const fromDate = new Date(date);
      fromDate.setHours(0, 0, 0, 0);
      where.showDate = { gte: fromDate };
    } else {
      where.showDate = { gte: today };
    }
    if (title) where.movie = { title: { contains: title } };
    if (cinemaName || roomName) {
      where.room = {};
      if (cinemaName) where.room.cinema = { name: { contains: cinemaName } };
      if (roomName) where.room.name = { contains: roomName };
    }

    const totalShowtimes = await prisma.showtime.count({ where });
    const totalPage = Math.ceil(totalShowtimes / LIMIT);

    const showtimes = await prisma.showtime.findMany({
      where,
      include: {
        movie: { select: { title: true, poster: true, duration: true } },
        room: { include: { cinema: true, seats: true } },
        timeSlot: true,
        bookings: {
          where: { payment: { 
            // status: "SUCCESS"
            status: {in : ["SUCCESS","PRINTED"]}
          } },
          include: {
            bookedSeats: true,
            user: true,
            comboOrders: true,
            payment: true,
          },
        },
      },
      // showDate mới nhất
      orderBy: { showDate: "desc" },
      skip,
      take: LIMIT,
    });

    const data = showtimes.map((s) => {
      const totalSeats = s.room.seats.length;
      const totalBookedSeatsArray = s.bookings.flatMap((b) => b.bookedSeats);
      const totalBooked = totalBookedSeatsArray.length;

      const usersMap = {};
      s.bookings.forEach((b) => {
        const userId = b.userId;
        if (!usersMap[userId]) {
          usersMap[userId] = {
            user: b.user,
            seats: [],
            totalBookingAmount: 0,
            totalComboAmount: 0,
          };
        }

        // Lấy seatType + seatNumber
        usersMap[userId].seats.push(
          ...b.bookedSeats.map((bs) => {
            const seat = s.room.seats.find(
              (rSeat) => rSeat.seatId === bs.seatId
            );
            if (!seat) return { seatType: "?", seatNumber: "?" };
            return { seatType: seat.seatType, seatNumber: seat.seatNumber };
          })
        );

        usersMap[userId].totalBookingAmount += Number(b.payment?.amount || 0);
        usersMap[userId].totalComboAmount += b.comboOrders.reduce(
          (sum, c) => sum + Number(c.total),
          0
        );
      });

      const users = Object.values(usersMap);

      return {
        ...s,
        stats: {
          totalSeats,
          booked: totalBooked,
          available: totalSeats - totalBooked,
          bookedSeats: totalBookedSeatsArray,
          users,
        },
      };
    });

    return { data, totalPage };
  },

  deleteExpiredShowtimesWithoutBooking: async () => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  // Xoá các showtime đã qua ngày chiếu & không có booking
  const result = await prisma.showtime.deleteMany({
    where: {
      showDate: {
        lt: todayStart, // đã qua ngày chiếu
      },
      bookings: {
        none: {}, // không có booking nào
      },
    },
  });

  return {
    deletedCount: result.count,
    message: `Đã xoá ${result.count} suất chiếu đã qua và không có booking`,
  };
},
  //  Lấy suất chiếu theo rạp + có thể lọc theo phim và ngày
  getShowtimesByCinemaId: async ({ cinemaId, title, date }) => {
    try {
      const now = new Date();

      const where = {
        room: { cinemaId }, // lọc theo rạp
        showDate: { gte: now },
      };

      // Lọc theo ngày chiếu
      if (date) {
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        where.showDate = { gte: dayStart, lte: dayEnd };
      }

      // Lọc theo tên phim
      if (title) {
        where.movie = {
          title: { contains: title },
        };
      }

      const showtimes = await prisma.showtime.findMany({
        where,
        include: {
          movie: { select: { title: true, poster: true, duration: true } },
          room: { include: { cinema: true } },
          timeSlot: true,
        },
        orderBy: { showDate: "asc" },
      });

      return showtimes;
    } catch (error) {
      throw new Error("Lỗi khi lấy suất chiếu theo rạp: " + error.message);
    }
  },
  //ds suát chiếu theo 1 phim lọc theo cinemaId(nếu muốn)
  getShowtimesByMovieId: async ({ movieId, cinemaId, date }) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Điều kiện mặc định: showDate từ hôm nay trở đi
      const where = {
        movieId,
        showDate: { gte: today },
      };

      // Nếu có date từ FE, lọc theo ngày đó
      if (date) {
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        where.showDate = { gte: dayStart, lte: dayEnd };
      }

      if (cinemaId) {
        where.room = { cinemaId };
      }

      const showtimes = await prisma.showtime.findMany({
        where,
        include: {
          movie: true, // Lấy thông tin phim
          room: { include: { cinema: true } }, // Lấy thông tin rạp
          timeSlot: true, // Lấy giờ chiếu
        },
        orderBy: [{ showDate: "asc" }, { timeSlot: { startTime: "asc" } }],
      });

      // Gom theo rạp
      const grouped = {};
      for (const st of showtimes) {
        const c = st.room.cinema;
        const key = c.cinemaId;

        if (!grouped[key]) {
          grouped[key] = {
            cinemaId: c.cinemaId,
            cinemaName: c.name,
            address: c.address,
            phone: c.phone,
            isActive: c.isActive,
            showtimes: [],
          };
        }

        grouped[key].showtimes.push({
          showtimeId: st.showtimeId,
          showDate: st.showDate,
          timeSlot: st.timeSlot,
          room: {
            roomId: st.room.roomId,
            roomName: st.room.name,
            capacity: st.room.capacity,
          },
          movie: st.movie,
        });
      }

      return Object.values(grouped);
    } catch (error) {
      throw new Error("Lỗi khi lấy suất chiếu theo movieId: " + error.message);
    }
  },

  //  Lấy chi tiết 1 suất chiếu
  getShowtimeById: async (showtimeId) => {
    try {
      const showtime = await prisma.showtime.findUnique({
        where: { showtimeId: Number(showtimeId) },
        include: {
          movie: {
            select: {
              title: true,
              poster: true,
              description: true,
              duration: true,
              age: true,
            },
          },
          room: {
            include: {
              cinema: {
                select: { name: true, address: true },
              },
            },
          },
          timeSlot: true, // startTime, duration
        },
      });

      if (!showtime) throw new Error("Không tìm thấy suất chiếu.");

      // Tính endTime dựa vào startTime + duration
      const startTime = showtime.timeSlot.startTime;
      const durationMinutes = showtime.movie.duration || 0;
      const endTime = new Date(startTime.getTime() + durationMinutes * 60000);

      return {
        showtimeId: showtime.showtimeId,
        showDate: showtime.showDate,
        movie: {
          title: showtime.movie.title,
          poster: showtime.movie.poster,
          description: showtime.movie.description,
          age: showtime.movie.age,
          duration: showtime.movie.duration,
        },
        room: {
          name: showtime.room.name,
          cinema: {
            name: showtime.room.cinema.name,
            address: showtime.room.cinema.address,
          },
        },
        timeSlot: {
          startTime,
          endTime,
        },
      };
    } catch (error) {
      throw new Error("Lỗi khi lấy suất chiếu: " + error.message);
    }
  },
  addShowtime: async (data) => {
  try {
    const parsed = showtimeSchema.addShowtimeSchema.parse(data);

    const now = new Date();

    // kiểm tra ngày chiếu hợp lệ 
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const showDateStart = new Date(parsed.showDate);
    showDateStart.setHours(0, 0, 0, 0);

    if (showDateStart < todayStart) {
      throw new Error("Ngày chiếu phải từ hôm nay trở đi");
    }

    const showDateEnd = new Date(showDateStart);
    showDateEnd.setHours(23, 59, 59, 999);

    // kiểm tra timeslot đã qua (nếu chiếu hôm nay
    const timeSlot = await prisma.timeSlot.findUnique({
      where: { timeSlotId: parsed.timeSlotId },
    });

    if (!timeSlot) {
      throw new Error("Khung giờ chiếu không tồn tại");
    }

    if (showDateStart.getTime() === todayStart.getTime()) {
      const showDateTime = new Date(showDateStart);
      showDateTime.setHours(
        timeSlot.startTime.getHours(),
        timeSlot.startTime.getMinutes(),
        0,
        0
      );

      if (showDateTime < now) {
        throw new Error("Khung giờ chiếu đã qua");
      }
    }

    // Kiểm tra phòng + rạp
    const room = await prisma.room.findFirst({
      where: {
        roomId: parsed.roomId,
        isActive: true,
        cinema: {
          isActive: true,
        },
      },
      select: {
        roomId: true,
      },
    });

    if (!room) {
      throw new Error("Phòng hoặc rạp đang bị vô hiệu hóa");
    }

    // Kiểm tra showtime trùng timeSlot trong cùng ngày
    const existing = await prisma.showtime.findFirst({
      where: {
        roomId: parsed.roomId,
        timeSlotId: parsed.timeSlotId,
        showDate: {
          gte: showDateStart,
          lte: showDateEnd,
        },
      },
    });

    if (existing) {
      throw new Error(
        "TimeSlot này trong ngày đã có showtime, không thể thêm"
      );
    }

    return await prisma.showtime.create({ data: parsed });
  } catch (error) {
    if (error.errors) {
      throw new Error(error.errors.map((e) => e.message).join(", "));
    }
    throw error;
  }
},


  deleteShowtime: async (showtimeId) => {
    const showtime = await prisma.showtime.findUnique({
      where: { showtimeId },
      include: {
        bookings: {
          include: {
            bookedSeats: true,
            payment: true,
            user: true,
            comboOrders: true,
            userCoupon: true,
          },
        },
        timeSlot: true,
        movie: true,
        room: {
          include: { cinema: true },
        },
      },
    });

    if (!showtime) {
      return { ok: false, message: "Suất chiếu không tồn tại" };
    }

    // 1. CHẶN NẾU ĐÃ CHIẾU 
    const showDateTime = moment(showtime.showDate)
      .hour(moment(showtime.timeSlot.startTime).hour())
      .minute(moment(showtime.timeSlot.startTime).minute());

    if (moment().isAfter(showDateTime)) {
      return {
        ok: false,
        message: "Suất chiếu đã được chiếu, không thể xóa",
      };
    }

    // 2. CHẶN NẾU CÒN BOOKING PENDING
    const pendingBooking = showtime.bookings.find(
      (b) => b.payment?.status === "PENDING"
    );

    if (pendingBooking) {
      return {
        ok: false,
        message: "Không thể xóa suất chiếu vì còn ghế đang được đặt",
      };
    }

    // 3. XỬ LÝ BOOKING
    await prisma.$transaction(async (tx) => {
      for (const booking of showtime.bookings) {
        const payment = booking.payment;
        const userId = booking.userId;

        // FAILED / REFUNDED → xóa thẳng
        if (!payment || ["FAILED", "REFUNDED"].includes(payment.status)) {
          await tx.booking.delete({
            where: { bookingId: booking.bookingId },
          });
          continue;
        }

        // SUCCESS / PRINTED hoàn tiền thông báo
        if (["SUCCESS", "PRINTED"].includes(payment.status)) {
          // Trả coupon
          if (booking.userCoupon?.isUsed) {
            await tx.userCoupon.update({
              where: { id: booking.userCoupon.id },
              data: { isUsed: false },
            });
          }

          // Update payment
          await tx.payment.update({
            where: { id: payment.id },
            data: { status: "REFUNDED" },
          });

          // Gửi notification + email
          const title = `Hoàn tiền suất chiếu: ${showtime.movie.title}`;
          const message = `Suất chiếu phim "${
            showtime.movie.title
          }" tại phòng "${showtime.room.name}" - rạp "${
            showtime.room.cinema.name
          }" vào ${showDateTime.format(
            "DD-MM-YYYY HH:mm"
          )} đã bị hủy. Số tiền thanh toán sẽ được hoàn lại.`;

          notificationService.createNotificationAndSendMail({
            userId,
            title,
            message,
          });

          // Xóa bookedSeats
          if (booking.bookedSeats.length > 0) {
            await tx.bookedSeat.deleteMany({
              where: { bookingId: booking.bookingId },
            });
          }

          // Xóa comboOrders
          if (booking.comboOrders.length > 0) {
            await tx.comboOrder.deleteMany({
              where: { bookingId: booking.bookingId },
            });
          }

          // Xóa booking
          await tx.booking.delete({
            where: { bookingId: booking.bookingId },
          });
        }
      }

      // 4. XÓA SHOWTIME
      await tx.showtime.delete({
        where: { showtimeId },
      });
    });

    return {
      ok: true,
      message: "Suất chiếu đã được hủy và xử lý hoàn tiền",
    };
  },
};

module.exports = showtimeService;
