const mail = require("../libs/mail");
const prisma = require("../libs/prisma");
const moment = require("moment");
const userService = require("./user.service");
const LIMIT = 10;


const notificationService = {
  getToday: () => {
    return moment().format("DD-MM-YYYY hh:mm");
  },

  sendNotificationMail: async (userId, subject, message) => {
    //fix: chỉ gửi mail cho những tài khoản active thôi, tài khoản ngừng thì không gửi
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
        isActive: true,
      },
    });
    if (!user) {
      return; // User not found
    }

    try {
      await mail.sendMail({
        from: `<${process.env.GOOGLE_APP_ACCOUNT}>`,
        to: user.email,
        subject,
        text: message,
      });
    } catch (error) {
      console.log("Lỗi gửi mail");
    }
  },

  createNotification: async ({ userId, title, message }) => {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
        isActive: true,
      },
    });
    if (!user) {
      return; // User not found
    }
    return await prisma.notification.create({
      data: {
        userId,
        message,
        title,
      },
    });
  },

  createNotificationAndSendMail: async function ({ userId, title, message }) {
    await this.createNotification({ userId, title, message });
    await this.sendNotificationMail(userId, title, message);
  },

  getNotificationPagination: async (userId, { page = 1, query }) => {
    const where = {
      userId,
      ...(query && {
        OR: [
          {
            title: {
              contains: query,
            },
          },
          {
            message: {
              contains: query,
            },
          },
        ],
      }),
    };
    const [data, count, haveNotReadCount] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        take: LIMIT,
        skip: (page - 1) * LIMIT,
        orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
      }),
      prisma.notification.count({
        where,
      }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    const totalPage = Math.ceil(count / LIMIT);
    return {
      data,
      totalPage,
      haveNotReadCount,
    };
  },

  setIsReadNotifications: async (userId) => {
    return await prisma.notification.updateMany({
      where: { userId },
      data: { isRead: true },
    });
  },

  notifyLoginNewDevice: async function (userId) {
    const message = `Có phải bạn đã đăng nhập vào lúc ${this.getToday()}. Nếu không phải bạn, vui lòng kiểm tra lại`;
    const title = "Đăng nhập trên thiết bị mới";
    await this.createNotification({ userId, title, message });
    await this.sendNotificationMail(userId, title, message);
  },

  notifyChangePassword: async function (userId) {
    const message = `Bạn đã đổi mật khẩu đăng nhập vào lúc ${this.getToday()}. Nếu không phải bạn, vui lòng kiểm tra lại `;
    const title = "Đổi mật khẩu";
    await this.createNotification({ userId, title, message });
    await this.sendNotificationMail(userId, title, message);
  },

  deleteNotifications: async (userId) => {
    try {
      await prisma.notification.deleteMany({
        where: {
          userId,
          isRead: true,
          createdAt: {
            // xóa khi quá 30 ngày kể từ ngày hiện tại
            lt: moment().subtract(30, "days"),
          },
        },
      });
    } catch (error) {}
  },
};

module.exports = notificationService;
