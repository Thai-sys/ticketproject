const prisma = require("../libs/prisma");
const LIMIT = 10;

const timeSlotService = {
  getAllTimeSlots: async ({ page = 1, startTime }) => {
    const skip = (page - 1) * LIMIT;

    // Điều kiện lọc
    const where = {};

    if (startTime) {
      const [hour, minute] = startTime.split(":").map(Number);
      const time = new Date(1970, 0, 1, hour, minute);

      // lọc theo giờ gần đúng
      where.startTime = {
        gte: new Date(time.getTime() - 60 * 1000), // +-1 phút
        lte: new Date(time.getTime() + 60 * 1000),
      };
    }

    // Query song song
    const [data, count] = await prisma.$transaction([
      prisma.timeSlot.findMany({
        where,
        skip,
        take: LIMIT,
        orderBy: { startTime: "asc" },
      }),
      prisma.timeSlot.count({ where }),
    ]);

    const totalPage = Math.ceil(count / LIMIT);
    return { data, totalPage };
  },

  getAvailableTimeSlots: async ({ roomId, date }) => {
    const allSlots = await prisma.timeSlot.findMany({
      orderBy: { startTime: "asc" },
    });

    if (!roomId || !date) return allSlots;

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const showtimes = await prisma.showtime.findMany({
      where: {
        roomId: Number(roomId),
        showDate: { gte: dayStart, lte: dayEnd },
      },
      select: { timeSlotId: true },
    });

    const usedSlotIds = showtimes.map((s) => s.timeSlotId);
    return allSlots.filter((slot) => !usedSlotIds.includes(slot.timeSlotId));
  },

  createTimeSlot: async (data) => {
    console.log("Input data:", data);

    const [hour, minute] = data.startTime.split(":").map(Number);
    const startTime = new Date(1970, 0, 1, hour, minute); // local time
    const duration = Number(data.duration);

    console.log("StartTime JS object:", startTime);
    console.log("StartTime ISO (sẽ lưu vào DB):", startTime.toISOString());

    // Tính thời gian kết thúc
    const endTime = new Date(startTime.getTime() + duration * 60000);

    // Lấy tất cả timeslot hiện có
    const existingSlots = await prisma.timeSlot.findMany();

    // Kiểm tra trùng lặp
    for (const slot of existingSlots) {
      const existingStart = new Date(slot.startTime);
      const existingEnd = new Date(
        existingStart.getTime() + slot.duration * 60000
      );

      // Nếu khoảng thời gian bị chồng nhau
      const overlap =
        (startTime >= existingStart && startTime < existingEnd) || // bắt đầu nằm trong khung
        (endTime > existingStart && endTime <= existingEnd) || // kết thúc nằm trong khung
        (startTime <= existingStart && endTime >= existingEnd); // bao trùm toàn bộ khung

      if (overlap) {
        throw new Error(
          `Khung giờ ${
            data.startTime
          } (${duration} phút) bị trùng với khung ${existingStart
            .toTimeString()
            .slice(0, 5)} (${slot.duration} phút)`
        );
      }
    }

    // In trước khi lưu vào DB
    console.log("Đang lưu vào DB:", startTime.toISOString());

    return await prisma.timeSlot.create({
      data: {
        startTime,
        duration,
      },
    });
  },

  deleteTimeSlot: async (timeSlotId) => {
    const existing = await prisma.timeSlot.findUnique({
      where: { timeSlotId },
      include: { showtimes: true },
    });

    if (!existing) return null;

    if (existing.showtimes.length > 0) {
      throw new Error(
        "Không thể xoá vì khung thời gian đã được gắn với suất chiếu"
      );
    }

    return await prisma.timeSlot.delete({
      where: { timeSlotId },
    });
  },
  //  Cập nhật khung giờ
  updateTimeSlot: async (timeSlotId, data) => {
    const existingSlot = await prisma.timeSlot.findUnique({
      where: { timeSlotId: Number(timeSlotId) },
    });

    if (!existingSlot) return null;

    // Chuyển startTime sang dạng Date
    const [hour, minute] = data.startTime.split(":").map(Number);
    const newStart = new Date(1970, 0, 1, hour, minute);
    const newEnd = new Date(newStart.getTime() + data.duration * 60000);

    // Lấy tất cả slot khác để kiểm tra trùng
    const otherSlots = await prisma.timeSlot.findMany({
      where: { timeSlotId: { not: Number(timeSlotId) } },
    });

    for (const slot of otherSlots) {
      const existingStart = new Date(slot.startTime);
      const existingEnd = new Date(
        existingStart.getTime() + slot.duration * 60000
      );

      const overlap =
        (newStart >= existingStart && newStart < existingEnd) ||
        (newEnd > existingStart && newEnd <= existingEnd) ||
        (newStart <= existingStart && newEnd >= existingEnd);

      if (overlap) {
        throw new Error(
          `Khung giờ bị trùng với slot khác (${existingStart.toLocaleTimeString(
            "vi-VN",
            { hour: "2-digit", minute: "2-digit" }
          )})`
        );
      }
    }

    // Cập nhật nếu không trùng
    return await prisma.timeSlot.update({
      where: { timeSlotId: Number(timeSlotId) },
      data: {
        startTime: newStart,
        duration: data.duration,
      },
    });
  },
};

module.exports = timeSlotService;
