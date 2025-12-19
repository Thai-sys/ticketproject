const prisma = require("../libs/prisma");
const fs = require("fs");
const path = require("path");
const LIMIT = 10;
const { Role } = require("../generated/prisma");
const userSelect = {
  id: true,
  fullName: true,
  username: true,
  email: true,
  bankAccount:true,
  bankName:true,
 phone:true,
 avatar:true,
  role: true,
  createdAt: true,
  updatedAt: true,
  isActive: true,
};
const userService = {
  userSelect,

  findByUsername: async (username) => {
    return await prisma.user.findUnique({
      where: { username },
      select: {
        ...userSelect,
      },
    });
  },
  findByEmail: async (email) => {
    return await prisma.user.findUnique({
      where: { email },
      select: {
        ...userSelect,
      },
    });
  },
  findById: async (id) => {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        ...userSelect,
      },
    });
  },
  findByIdWithPassword: async (id) => {
    return await prisma.user.findUnique({
      where: { id },
    });
  },
  findByPhone: async (phone) => {
    return await prisma.user.findUnique({
      where: {
        phone: phone,
      },
      select: {
        id: true, // Chỉ cần chọn id để kiểm tra sự tồn tại
      },
    });
  },
  createNewUser: async ({
    fullName,
    username,
    phone,
    email,
    password,
    role,
  }) => {
    // Kiểm tra số điện thoại đã tồn tại chưa
    const existingPhone = await prisma.user.findFirst({
      where: { phone },
    });

    if (existingPhone) {
      throw new Error("Số điện thoại đã được đăng ký");
    }

    // Nếu chưa tồn tại thì tạo mới
    const create = await prisma.user.create({
      data: {
        email,
        fullName,
        phone,
        password,
        role,
        username,
      },
      select: {
        ...userSelect,
      },
    });

    return create;
  },
  getTotalSpentThisYear: async (userId) => {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const tickets = await prisma.bookedSeat.findMany({
      where: {
        booking: {
          userId,
          createdAt: { gte: startOfYear },
          payment: { status: { in: ["SUCCESS", "PRINTED"] } },
        },
      },
      select: {
        bookingId: true,
        price: true, // nếu muốn log ghế
        seat: { select: { row: true, seatNumber: true } },
        booking: {
          select: {
            payment: { select: { amount: true, status: true } },
            comboOrders: {
              select: {
                quantity: true,
                total: true,
                combo: { select: { name: true, comboId: true } },
              },
            },
          },
        },
      },
    });

    const bookingMap = new Map();

    tickets.forEach((t) => {
      if (!bookingMap.has(t.bookingId)) {
        // Tổng combo = total * quantity
        let comboTotal = 0;
        t.booking.comboOrders?.forEach((c) => {
          const comboAmount = Number(c.total || 0) * Number(c.quantity || 1);
          comboTotal += comboAmount;
          // console.log(
          //   `Booking ${t.bookingId} - Combo: ${c.combo.name} x${c.quantity} = ${comboAmount}`
          // );
        });

        const paymentAmount = Number(t.booking.payment?.amount || 0);
        // console.log(
        //   `Booking ${t.bookingId} - Payment amount: ${paymentAmount}`
        // );

        bookingMap.set(t.bookingId, paymentAmount + comboTotal);
      }
    });

    let totalAmount = 0;
    for (const [bookingId, amount] of bookingMap.entries()) {
      // console.log(`Booking ${bookingId} - Total: ${amount}`);
      totalAmount += amount;
    }

    // console.log(`Total spent this year for user ${userId}: ${totalAmount}`);
    return totalAmount;
  },

  updateNewPassword: async function (userId, newPassword) {
    const user = await prisma.user.update({
      data: {
        password: newPassword,
      },
      where: {
        id: userId,
      },
      select: {
        ...userSelect,
      },
    });
    return user;
  },
  // isActive=true
  getUsers: async ({ page = 1, query, isActive = true }) => {
  const whereCondition = {
    ...(query && {
      OR: [
        { username: { contains: query } },
        { email: { contains: query } },
      ],
    }),
    isActive,
    // role: {
    //   in: [Role.USER, Role.STAFF],
    // },
  };

  const [data, count] = await prisma.$transaction([
    prisma.user.findMany({
      take: LIMIT,
      skip: (page - 1) * LIMIT,
      where: whereCondition,
      select: {
        ...userSelect,
      },
    }),
    prisma.user.count({
      where: whereCondition,
    }),
  ]);

  const totalPage = Math.ceil(count / LIMIT);

  return {
    data,
    totalPage,
  };
},

  updateUserProfile: async (
    userId,
    { fullName, username, email, phone, bankAccount, bankName } // <--- THÊM PHONE
  ) => {
    return await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        fullName,
        username,
        email,
        phone,
        bankAccount,
        bankName,
      },
      select: {
        //  các trường cần trả về
        ...userSelect,
      },
    });
  },

  updateUser: async (userId, data) => {
    return await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        ...userSelect,
      },
    });
  },

  activateUser: async (userId) => {
    return await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        isActive: true,
      },
    });
  },
  inactivateUser: async (userId) => {
    return await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        isActive: false,
      },
    });
  },



  uploadAvatar: async (userId, avatar) => {
    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
      select: { avatar: true },
    });

    // Xóa avatar cũ nếu có
    if (user && user.avatar) {
      const oldAvatarPath = path.join(
        __dirname,
        "../uploads/avatar",
        user.avatar
      );

      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }

    // Update avatar mới
    return await prisma.user.update({
      where: { id: Number(userId) },
      data: { avatar },
      select: {
        id: true,
        fullName: true,
        email: true,
        avatar: true,
        username: true,
        phone: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },
};
module.exports = userService;
