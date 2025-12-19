const { Router } = require("express");
const chatSessionController = require("../controllers/chatsession.controller");
const requireLogin = require("../middlewares/authMiddleware");
const parseToken = require("../middlewares/parseTokenMiddleware");
const router = Router();

// Lấy hoặc tạo session cho user/guest
router.get("/session", parseToken, chatSessionController.getOrCreateSession);

// Lấy tin nhắn theo sessionId
router.get(
  "/session/:sessionId/messages",
  parseToken,
  chatSessionController.getMessages
);

// Gửi tin nhắn
router.post(
  "/session/sendMessage",
  parseToken,
  chatSessionController.sendMessage
);

// Đóng session
router.post(
  "/session/:sessionId/close",
  parseToken,
  chatSessionController.closeSession
);

//  ADMIN: lấy danh sách session đang active
router.get(
  "/admin/active-sessions",
  requireLogin, 
  chatSessionController.getActiveSessionsForAdmin
);

module.exports = router;
