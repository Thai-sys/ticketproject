const prisma = require("../libs/prisma");
const LIMIT = 10;
const roomService = {
  getRoom: async ({ page = 1, cinemaName, name, isActive = true }) => {
    const LIMIT = 10;
    const skip = (page - 1) * LIMIT;

    // Điều kiện lọc
    const where = {
      ...(isActive !== undefined && { isActive }), // <-- lọc theo isActive
      ...(name && {
        name: { contains: name },
      }),
      ...(cinemaName && {
        cinema: {
          name: { contains: cinemaName },
        },
      }),
    };

    const [data, count] = await prisma.$transaction([
      prisma.room.findMany({
        where,
        skip,
        take: LIMIT,
        include: {
          cinema: {
            select: {
              cinemaId: true,
              name: true,
              address: true,
            },
          },
        },
        orderBy: { roomId: "asc" },
      }),
      prisma.room.count({ where }),
    ]);

    const totalPage = Math.ceil(count / LIMIT);
    return { data, totalPage };
  },
  createRoom: async (cinemaId, data) => {
    return await prisma.room.create({
      data: {
        ...data,
        cinemaId,
      },
    });
  },

  updateRoom: async (roomId, data) => {
    return await prisma.room.update({
      where: { roomId },
      data,
    });
  },

  deleteRoom: async (roomId) => {
    // Xóa mềm, chuyển isActive = false
    return await prisma.room.update({
      where: { roomId },
      data: { isActive: false },
    });
  },

 toggleActive: async (roomId) => {
  const id = Number(roomId);
  const today = new Date();

  // Lấy phòng  rạp liên quan
  const room = await prisma.room.findUnique({
    where: { roomId: id },
    include: {
      cinema: {
        select: { cinemaId: true, name: true, isActive: true },
      },
    },
  });

  if (!room) {
    return null;
  }


  if (room.isActive === false) {
    // rạp đang bị vô hiệu hóa
    if (!room.cinema.isActive) {
      throw new Error(
        `Không thể kích hoạt phòng "${room.name}" vì rạp "${room.cinema.name}" đang bị vô hiệu hóa`
      );
    }

    // cho kích hoạt
    return await prisma.room.update({
      where: { roomId: id },
      data: { isActive: true },
    });
  }

 
  //  vô hiệu hóa

  const blockingShowtime = await prisma.showtime.findFirst({
    where: {
      roomId: id,
      showDate: { gte: today },
      bookings: { some: {} },
    },
  });

  if (blockingShowtime) {
    throw new Error(
      `Không thể vô hiệu hóa phòng "${room.name}" vì còn suất chiếu chưa chiếu`
    );
  }

  return await prisma.room.update({
    where: { roomId: id },
    data: { isActive: false },
  });
},
};

module.exports = roomService;
