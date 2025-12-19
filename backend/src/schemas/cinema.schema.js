// src/schemas/cinema.schema.js
const { z } = require("zod");

const cinemaSchema = {
  createCinemaSchema: z.object({
    name: z
      .string({
        required_error: "Tên rạp là trường bắt buộc phải điền",
        invalid_type_error: "Tên rạp phải là chuỗi ký tự",
      })
      .min(1, "Tên rạp không được để trống"),
    phone: z
      .string()
      .regex(/^[0-9]{9,11}$/, "Số điện thoại không hợp lệ")
      .optional(),
    address: z
      .string({
        required_error: "Địa chỉ là trường bắt buộc phải điền",
        invalid_type_error: "Địa chỉ phải là chuỗi ký tự",
      })
      .min(1, "Địa chỉ không được để trống"),
    isActive: z.boolean().optional(),
  }),

  updateCinemaSchema: z.object({
    name: z.string().min(1).optional(),
    phone: z
      .string()
      .regex(/^[0-9]{9,11}$/, "Số điện thoại không hợp lệ")
      .optional(),
    address: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
};

module.exports = cinemaSchema;
