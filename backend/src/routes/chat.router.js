const { Router } = require("express");
const chatController = require("../controllers/chat.controller");
const requireLogin = require("../middlewares/authMiddleware");
const parseToken =require("../middlewares/parseTokenMiddleware");
const permitRoles = require("../middlewares/roleMiddleware");
const { Role } = require("../generated/prisma");

const chatRoute = Router();

// Tin nhắn
chatRoute.get("/messages",parseToken, chatController.getMessages);
chatRoute.post("/sendMessage", parseToken, chatController.sendStaticMessage);


chatRoute.post(
  "/sendDynamicMessage",
   parseToken,
  chatController.sendDynamicMessage
);
chatRoute.delete("/messages", chatController.deleteMessageByUser);

// FAQ tĩnh 
chatRoute.get("/faqstatic", chatController.getStaticFAQs);

chatRoute.post("/faqstatic", requireLogin,  permitRoles(Role.ADMIN),
  chatController.addStaticFAQ);
chatRoute.put(
  "/:id/faqstatic/",
  requireLogin,
  permitRoles(Role.ADMIN),
  chatController.editStaticFAQ
);
chatRoute.delete(
  "/:id/faqstatic",
  requireLogin,
  permitRoles(Role.ADMIN),
  chatController.deleteStaticFAQ
);



// // FAQ động 
// chatRoute.get("/faqdynamic", requireLogin, chatController.getDynamicFAQs);

module.exports = chatRoute;
