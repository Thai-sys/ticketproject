const chatService = require("../services/chat.service");

const chatController = {
  // --- Tin nhắn ---
  // --- Tin nhắn ---
  getMessages: async (req, res, next) => {
    try {
      const userId = req.user?.id; // nếu login
      const guestId = req.cookies["deviceId"]; // nếu guest

      const messages = await chatService.getMessages({ userId, guestId });

      const response = {
        data: messages,
      };

      // Nếu là guest thì trả thêm guest: true
      if (!userId && guestId) {
        response.guest = true;
      }

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  },

  sendStaticMessage: async (req, res, next) => {
    try {
      const userId = req.user?.id;
      const guestId = req.cookies["deviceId"];
      const { message, type } = req.body;
      // console.log(userId)
      // console.log(userId)
      const result = await chatService.sendStaticMessage({
        userId,
        guestId,
        sender: userId ? "USER" : "GUEST",
        message,
      });

      res.status(201).json({
        data: result,
        message: `Gửi tin nhắn thành công, trả lời dựa trên FAQ ${type}`,
      });
    } catch (error) {
      next(error);
    }
  },
  sendDynamicMessage: async (req, res, next) => {
    try {
      const userId = req.user?.id; // có thể undefined nếu guest
      const guestId = req.cookies["deviceId"]; // guestId từ cookie
      const { id, message, genres, cinemaName, movieName, date } = req.body;

      const result = await chatService.sendDynamicMessage(
        id,
        userId,
        guestId, // truyền guestId
        userId ? "USER" : "GUEST", // sender
        message,
        { genres, cinemaName, movieName, date }
      );

      res.status(201).json({
        data: result,
        message: "Gửi tin nhắn thành công, trả lời dựa trên FAQ động",
      });
    } catch (error) {
      next(error);
    }
  },
  deleteMessageByUser: async (req, res, next) => {
    try {
      const userId = req.user?.id;
      const guestId = req.cookies["deviceId"];

      const deletedCount = await chatService.deleteOldMessages({
        userId,
        guestId,
      });

      res.status(200).json({
        message: `Đã xóa ${deletedCount} tin nhắn cũ`,
      });
    } catch (error) {
      next(error);
    }
  },

  // --- FAQ tĩnh ---
  getStaticFAQs: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const search = req.query.search || "";

      const result = await chatService.getStaticFAQs({ page, search });

      res.status(200).json({
        data: result.data,
        totalPage: result.totalPage,
        message: "Lấy danh sách FAQ tĩnh thành công",
      });
    } catch (error) {
      next(error);
    }
  },

  addStaticFAQ: async (req, res, next) => {
    try {
      const { question, answer } = req.body;
      const faq = await chatService.addStaticFAQ(question, answer);

      res.status(201).json({ data: faq });
    } catch (error) {
      next(error);
    }
  },

  editStaticFAQ: async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      const { question, answer } = req.body;
      const faq = await chatService.editStaticFAQ(id, question, answer);
      // console.log(faq)
      res.status(200).json({
        ok: true,
        data: faq,
      });
    } catch (error) {
      next(error);
    }
  },

  deleteStaticFAQ: async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);

      await chatService.deleteStaticFAQ(id);
      res.status(200).json({ message: "Xóa FAQ tĩnh thành công" });
    } catch (error) {
      next(error);
    }
  },

  // --- FAQ động ---
  // getDynamicFAQs: async (req, res, next) => {
  //   try {
  //     const faqs = await chatService.getDynamicFAQs();
  //     res.status(200).json({ data: faqs });
  //   } catch (error) {
  //     next(error);
  //   }
  // },
};

module.exports = chatController;
