const prisma = require("../libs/prisma");
const seatSchema = require("../schemas/seat.schema"); 
const { SeatType } = require("../generated/prisma");

const LIMIT= 20;
const seatService = {
  getSeatTypes: async () => {
    // Lấy toàn bộ enum từ Prisma
    return Object.values(SeatType);
  },
 getSeats: async ({ page = 1, cinemaName, roomName }) => {
  const skip = (page - 1) * LIMIT;

  let seats = [];
  let count = 0;

  // where chung: chỉ lấy ghế thuộc rạp + phòng đang hoạt động
  const baseWhere = {
    room: {
      isActive: true,
      cinema: {
        isActive: true,
        ...(cinemaName && {
          name: { contains: cinemaName },
        }),
      },
      ...(roomName && {
        name: { contains: roomName },
      }),
    },
  };

  [seats, count] = await prisma.$transaction([
    prisma.seat.findMany({
      where: baseWhere,
      skip,
      take: LIMIT,
      include: {
        room: {
          include: {
            cinema: true,
          },
        },
      },
      orderBy: [
        { room: { cinema: { name: "asc" } } },
        { room: { name: "asc" } },
        { row: "asc" },
        { seatNumber: "asc" },
      ],
    }),
    prisma.seat.count({ where: baseWhere }),
  ]);

  // Gom nhóm cinema → room
  const grouped = seats.reduce((acc, seat) => {
    const cName = seat.room.cinema.name;
    const rName = seat.room.name;

    acc[cName] ??= {};
    acc[cName][rName] ??= [];
    acc[cName][rName].push(seat);

    return acc;
  }, {});

  const totalPage = Math.ceil(count / LIMIT);
  return { grouped, totalPage };
},

  // ds ghế theo showtime
  getSeatsByShowtime: async (showtimeId) => {
    // 1️ Lấy thông tin suất chiếu + phòng + phim
    const showtime = await prisma.showtime.findUnique({
      where: { showtimeId },
      include: {
        room: true,
        movie: true,
      },
    });

    if (!showtime) {
      throw new Error("Suất chiếu không tồn tại");
    }

    const roomId = showtime.roomId;
    const dayOfWeek = showtime.showDate.getDay();

    // 2️ Lấy toàn bộ ghế trong phòng
    const seats = await prisma.seat.findMany({
      where: { roomId, isActive: true },
      orderBy: [{ row: "asc" }, { seatNumber: "asc" }],
    });

    // 3️ Lấy tất cả bookedSeat + payment.status + createdAt
    const bookedSeats = await prisma.bookedSeat.findMany({
      where: {
        booking: {
          showtimeId,
        },
      },
      include: {
        booking: {
          select: {
            createdAt: true,
            payment: { select: { status: true } },
          },
        },
      },
    });

    // 4️ Lấy giá vé theo loại ghế
    const ticketPrices = await prisma.ticketPrice.findMany({
      where: { dayOfWeek },
    });
    const ticketPriceMap = new Map(
      ticketPrices.map((tp) => [tp.seatType, tp.price])
    );

    // 5️ Gắn trạng thái ghế
    const seatsWithStatus = seats.map((seat) => {
      // Lấy tất cả booking của ghế này
      const bookingsForSeat = bookedSeats
        .filter((b) => b.seatId === seat.seatId)
        .sort(
          (a, b) =>
            b.booking.createdAt.getTime() - a.booking.createdAt.getTime() // mới -> cũ
        );

      let isBooked = false;

      if (bookingsForSeat.length > 0) {
        const latestBooking = bookingsForSeat[0]; // booking mới nhất
        const status = latestBooking.booking.payment?.status;

        if (["SUCCESS", "PRINTED", "PENDING"].includes(status)) {
          isBooked = true;
        } else if (["REFUNDED", "FAILED"].includes(status)) {
          isBooked = false;
        }
      }

      return {
        ...seat,
        isBooked,
        price: Number(ticketPriceMap.get(seat.seatType) || 0),
      };
    });

    // 6️ Trả kết quả
    return {
      showtimeId,
      roomId,
      movieTitle: showtime.movie?.title || "Không rõ",
      seats: seatsWithStatus,
    };
  },

  addSeat: async (data) => {
    const { roomId } = data;

    // 1. Lấy thông tin phòng
    const room = await prisma.room.findUnique({
      where: { roomId },
      select: { capacity: true },
    });

    if (!room) {
      throw new Error("Phòng chiếu không tồn tại");
    }

    // 2. Đếm số ghế hiện có trong phòng
    const currentSeatCount = await prisma.seat.count({
      where: { roomId },
    });

    // 3. Kiểm tra vượt sức chứa
    if (currentSeatCount >= room.capacity) {
      throw new Error("Số lượng ghế vượt quá sức chứa của phòng chiếu");
    }

    // 4. Thêm ghế
    return await prisma.seat.create({
      data,
    });
  },

  toggleSeat: async (seatId, isActive) => {
    return await prisma.seat.update({
      where: { seatId },
      data: { isActive },
    });
  },

  deleteSeat: async (seatId) => {
    const seat = await prisma.seat.findUnique({
      where: { seatId },
      include: { bookedSeats: true },
    });

    if (!seat) {
      return {
        success: false,
        message: "Ghế không tồn tại",
      };
    }

   
    if (seat.bookedSeats.length > 0) {
      // Nếu đang active → vô hiệu hóa
      if (seat.isActive) {
        const updatedSeat = await prisma.seat.update({
          where: { seatId },
          data: { isActive: false },
        });

        return {
          success: false,
          seat: updatedSeat,
          message: "Ghế đã được vô hiệu hóa do có liên kết với đơn đặt",
        };
      }

      // Nếu đã vô hiệu hóa rồithì không cho xóa
      return {
        success: false,
        message: "Không thể xóa ghế vì ghế có liên kết với đơn đặt",
      };
    }

    //  xóa hẳn
    await prisma.seat.delete({
      where: { seatId },
    });

    return {
      success: true,
      message: "Ghế đã được xóa khỏi hệ thống",
    };
  },

  addSeatPrice: async (data) => {
    const { seatType, dayOfWeek, price } = data;

    // Kiểm tra trùng
    const existing = await prisma.ticketPrice.findFirst({
      where: { seatType, dayOfWeek },
    });

    if (existing) {
      throw new Error(
        `Đã có giá ghế cho loại "${seatType}" vào ngày ${dayOfWeek}`
      );
    }

    // Tạo mới
    return await prisma.ticketPrice.create({ data });
  },

  //cập nhật thông tin 1 ghế
  updateSeat: async (seatId, data) => {
    // 1. Lấy ghế hiện tại
    const seat = await prisma.seat.findUnique({
      where: { seatId },
    });

    if (!seat) {
      throw new Error("Ghế không tồn tại");
    }

    // 2. Kiểm tra trùng ghế trong cùng phòng
    const duplicateSeat = await prisma.seat.findFirst({
      where: {
        roomId: seat.roomId,
        row: data.row,
        seatNumber: data.seatNumber,
        seatId: { not: seatId },
      },
    });

    if (duplicateSeat) {
      throw new Error("Ghế đã tồn tại trong phòng chiếu");
    }

    // 3. Update ghế
    return await prisma.seat.update({
      where: { seatId },
      data: {
        seatType: data.seatType,
        row: data.row,
        seatNumber: data.seatNumber,
        isActive: data.isActive ?? seat.isActive,
      },
    });
  },

  //  Xóa giá ghế
  deleteSeatPrice: async (id) => {
    return await prisma.ticketPrice.delete({
      where: { id: Number(id) },
    });
  },

  updateSeatPrice: async (data) => {
    const { seatType, dayOfWeek, price } = data;

    // Tìm xem có bản ghi tồn tại không
    const existing = await prisma.ticketPrice.findFirst({
      where: { seatType, dayOfWeek },
    });

    if (!existing) {
      throw new Error(
        `Không tìm thấy giá ghế cho loại "${seatType}" vào ngày ${dayOfWeek}`
      );
    }

    // Cập nhật giá mới
    return await prisma.ticketPrice.update({
      where: { id: existing.id },
      data: { price },
    });
  },

  getSeatPrices: async ({ page = 1, seatType }) => {
    const skip = (page - 1) * LIMIT;

    const where = {};
    if (seatType) {
      where.seatType = seatType;
    }

    const [prices, count] = await prisma.$transaction([
      prisma.ticketPrice.findMany({
        where,
        skip,
        take: LIMIT,
        orderBy: [{ seatType: "asc" }, { dayOfWeek: "asc" }],
      }),
      prisma.ticketPrice.count({ where }),
    ]);

    const totalPage = Math.ceil(count / LIMIT);
    return { prices, totalPage };
  },
};




module.exports = seatService;
