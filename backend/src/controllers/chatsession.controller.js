const chatSessionService = require("../services/chatSession.service");

// userId từ login, guestId từ cookie deviceId
const chatSessionController = {
  getOrCreateSession: async (req, res, next) => {
    try {
      const userId = req.user?.id;
      const guestId = req.cookies["deviceId"];

      let session = await chatSessionService.getActiveSession({
        userId,
        guestId,
      });

      if (!session) {
        session = await chatSessionService.createSession({ userId, guestId });
      }

      // console.log(session);

      return res.status(200).json({
        ok: true,
        data: { session },
      });
    } catch (error) {
      next(error);
    }
  },

  // Gửi tin nhắn qua REST API
  sendMessage: async (req, res, next) => {
    try {
      const { sessionId, message } = req.body;
      const sender = req.user ? "USER" : "GUEST";
      console.log(req.body);
      const msg = await chatSessionService.sendMessage({
        sessionId,
        sender,
        message,
      });

      res.status(201).json({ message: msg });
    } catch (error) {
      next(error);
    }
  },

  // Lấy tin nhắn của session
  getMessages: async (req, res, next) => {
    try {
      const { sessionId } = req.params;

      const messages = await chatSessionService.getMessages(sessionId);

      return res.status(200).json({
        ok: true,
        data: { messages },
      });
    } catch (error) {
      next(error);
    }
  },

  // Đóng session
  closeSession: async (req, res, next) => {
    try {
      const { sessionId } = req.params;
      const session = await chatSessionService.closeSession(sessionId);

      res.status(200).json({ session });
    } catch (error) {
      next(error);
    }
  },

  // --- Hỗ trợ Socket.IO ---
  saveMessage: async (sessionId, message, sender) => {
    // Sử dụng chung service
    const msg = await chatSessionService.sendMessage({
      sessionId,
      sender,
      message,
    });
    return msg;
  },

  getActiveSessionsForAdmin: async (req, res, next) => {
    try {
      const sessions = await chatSessionService.getActiveSessionsForAdmin();

      return res.status(200).json({ ok: true, data: sessions });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = chatSessionController;
