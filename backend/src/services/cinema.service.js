const prisma = require("../libs/prisma");

const LIMIT = 10;

const cinemaService = {
  // Lấy danh sách cinema
  getCinema: async ({ page = 1, search, isActive }) => {
    const skip = (page - 1) * LIMIT;

    const where = {
      ...(isActive !== undefined && { isActive }), // chỉ thêm nếu isActive được truyền
      ...(search && {
        name: {
          contains: search,
        },
      }),
    };
    // const where = {
    //   ...(isActive !== undefined && { isActive }),

    //   ...(search && {
    //     OR: [
    //       {
    //         name: {
    //           contains: search,
    //         },
    //       },
    //       {
    //         address: {
    //           contains: search,
    //         },
    //       },
    //     ],
    //   }),
    // };

    const [data, count] = await prisma.$transaction([
      prisma.cinema.findMany({
        where,
        skip,
        take: LIMIT,
        orderBy: { cinemaId: "asc" },
      }),
      prisma.cinema.count({ where }),
    ]);

    const totalPage = Math.ceil(count / LIMIT);

    return { data, totalPage };
  },

  createCinema: async ({ name, phone, address }) => {
    return await prisma.cinema.create({
      data: { name, phone, address },
    });
  },

  updateCinema: async (cinemaId, data) => {
    // Bỏ qua field undefined
    const filteredData = Object.fromEntries(
      Object.entries(data).filter(([_, value]) => value !== undefined)
    );

    if (Object.keys(filteredData).length === 0) {
      return await prisma.cinema.findUnique({ where: { cinemaId } }); // không có gì để update thì trả cinema hiện tại
    }

    const cinema = await prisma.cinema.findUnique({
      where: { cinemaId },
    });

    if (!cinema) return null;

    return await prisma.cinema.update({
      where: { cinemaId },
      data: filteredData,
    });
  },

  deleteCinema: async (cinemaId) => {
    const today = new Date();

    const cinema = await prisma.cinema.findUnique({
      where: { cinemaId: Number(cinemaId) },
      include: {
        rooms: {
          include: {
            showtimes: {
              include: {
                bookings: true,
              },
            },
          },
        },
      },
    });

    if (!cinema) {
      throw new Error("Rạp không tồn tại");
    }

    let hasBooking = false;
    let blockingRoomName = null;

    //  Duyệt phòng → showtime → booking
    for (const room of cinema.rooms) {
      for (const showtime of room.showtimes) {
        if (showtime.bookings.length > 0) {
          hasBooking = true;

          //  Có suất chiếu chưa diễn ra
          if (showtime.showDate >= today) {
            blockingRoomName = room.name;
            break;
          }
        }
      }
      if (blockingRoomName) break;
    }

    //  Case 1: Có phòng còn suất chiếu chưa diễn ra
    if (blockingRoomName) {
      throw new Error(
        `Không thể xóa rạp. Phòng "${blockingRoomName}" còn suất chiếu chưa diễn ra.`
      );
    }

    //  Case 2: Có booking nhưng đã chiếu xong → chỉ vô hiệu hóa
    if (hasBooking) {
      await prisma.room.updateMany({
        where: { cinemaId: Number(cinemaId) },
        data: { isActive: false },
      });

      await prisma.cinema.update({
        where: { cinemaId: Number(cinemaId) },
        data: { isActive: false },
      });

      throw new Error("Rạp đã bị vô hiệu hóa");
    }

    //  Case 3: Không có booking  xóa hoàn toàn
    await prisma.room.deleteMany({
      where: { cinemaId: Number(cinemaId) },
    });

    return await prisma.cinema.delete({
      where: { cinemaId: Number(cinemaId) },
    });
  },

 toggleActive: async (cinemaId, isActive) => {
  const id = Number(cinemaId);
  const today = new Date();

  // Kích hoạt lại, cho 
  if (isActive === true) {
    return await prisma.cinema.update({
      where: { cinemaId: id },
      data: {
        isActive: true,
        rooms: {
          updateMany: {
            where: {},
            data: { isActive: true },
          },
        },
      },
    });
  }

  // Check booking + showtime chưa chiếu
  const blockingShowtime = await prisma.showtime.findFirst({
    where: {
      showDate: { gte: today },
      room: { cinemaId: id },
      bookings: { some: {} },
    },
    include: { room: true },
  });

  if (blockingShowtime) {
    throw new Error(
      `Không thể vô hiệu hóa. Phòng "${blockingShowtime.room.name}" còn suất chiếu chưa chiếu.`
    );
  }

  // Vô hiệu hóa rạp + phòng
  return await prisma.cinema.update({
    where: { cinemaId: id },
    data: {
      isActive: false,
      rooms: {
        updateMany: {
          where: {},
          data: { isActive: false },
        },
      },
    },
  });
},
};

module.exports = cinemaService;
