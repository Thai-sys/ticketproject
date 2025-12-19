const { z } = require("zod");

const chatSchema = {
  // Gửi tin nhắn
  sendMessage: z.object({
    message: z
      .string({
        required_error: "Nội dung tin nhắn là trường bắt buộc phải điền",
        invalid_type_error: "Tin nhắn phải là chuỗi ký tự",
      })
      .min(1, "Tin nhắn không được để trống")
      .max(500, "Tin nhắn không được vượt quá 500 ký tự"),
  }),


};

module.exports = chatSchema;
