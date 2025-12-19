const prisma = require("../libs/prisma");

const chatSessionService = {
  // Tạo session mới (ưu tiên userId, chỉ lưu 1 trong 2)
  createSession: async ({ userId, guestId }) => {
    const finalUserId = userId ?? null;
    const finalGuestId = userId ? null : guestId ?? null;

    return await prisma.chatSession.create({
      data: {
        userId: finalUserId,
        guestId: finalGuestId,
        isActive: true,
      },
    });
  },

  getActiveSession: async ({ userId, guestId }) => {
    const whereClause = { isActive: true };

    if (userId) {
      whereClause.userId = Number(userId);
    } else if (guestId) {
      whereClause.guestId = guestId; // guestId là string → để nguyên, KHÔNG ép số
    }

    return await prisma.chatSession.findFirst({
      where: whereClause,
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  },

  // Thêm tin nhắn vào session
  sendMessage: async ({ sessionId, sender, message }) => {
    return await prisma.chatSessionMessage.create({
      data: {
        sessionId: Number(sessionId), // ← ÉP SỐ
        sender,
        message,
      },
    });
  },

  // Lấy tin nhắn của session
  getMessages: async (sessionId) => {
    return await prisma.chatSessionMessage.findMany({
      where: { sessionId: Number(sessionId) }, // ÉP SỐ
      orderBy: { createdAt: "asc" },
    });
  },

  // Đóng session
  closeSession: async (sessionId) => {
    return await prisma.chatSession.update({
      where: { sessionId: Number(sessionId) },
      data: { isActive: false },
    });
  },

  getActiveSessionsForAdmin: async () => {
    return await prisma.chatSession.findMany({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
        user: true,
      },
    });
  },
};

module.exports = chatSessionService;
