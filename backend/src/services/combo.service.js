const prisma = require("../libs/prisma");
const fs = require("fs");
const path = require("path");

const LIMIT = 10; 

const comboService = {
  getAllCombo: async ({ search, page, isActive }) => {
    const skip = (page - 1) * LIMIT;

    const where = {
      isActive,
    };

    if (search && search.trim()) {
      where.name = { contains: search.trim() };
    }

    const totalCount = await prisma.combo.count({ where });
    const totalPage = Math.ceil(totalCount / LIMIT);

    const data = await prisma.combo.findMany({
      where,
      skip,
      take: LIMIT,
      orderBy: { createdAt: "desc" },
    });

    return { data, totalPage, totalCount };
  },

  addCombo: async (data) => {
    return await prisma.combo.create({ data });
  },

  deleteCombo: async (comboId) => {
    const combo = await prisma.combo.findUnique({
      where: { comboId },
      include: { orders: true },
    });

    if (!combo) {
      return { ok: false, message: "Combo không tồn tại" };
    }

    // Nếu đã có order → vô hiệu hóa
    if (combo.orders.length > 0) {
      await prisma.combo.update({
        where: { comboId },
        data: { isActive: false },
      });

      return {
        ok: true,
        message: "Combo đã được sử dụng, đã vô hiệu hóa",
      };
    }

    // Nếu chưa từng dùng → có thể delete cứng
    await prisma.combo.delete({
      where: { comboId },
    });

    return {
      ok: true,
      message: "Xóa combo thành công",
    };
  },

  updateCombo: async (comboId, data) => {
    return await prisma.combo.update({
      where: { comboId },
      data,
    });
  },

  updateComboImage: async (comboId, newImageName) => {
    try {
      const oldCombo = await prisma.combo.findUnique({
        where: { comboId },
      });

      if (!oldCombo) throw new Error("Combo không tồn tại!");

      // Xóa file cũ
      if (oldCombo.image) {
        const oldFilePath = path.join(
          __dirname,
          "../uploads/combo",
          oldCombo.image
        );
        if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
      }

      return prisma.combo.update({
        where: { comboId },
        data: { image: newImageName },
      });
    } catch (error) {
      throw error;
    }
  },

  toggleComboActive: async (comboId) => {
    const combo = await prisma.combo.findUnique({
      where: { comboId },
    });

    if (!combo) {
      throw new Error("Combo không tồn tại");
    }

    return prisma.combo.update({
      where: { comboId },
      data: {
        isActive: !combo.isActive,
      },
    });
  },
};

module.exports = comboService;
