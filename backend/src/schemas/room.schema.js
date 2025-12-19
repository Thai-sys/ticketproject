const { z } = require("zod");

const roomSchema = {
  createRoomSchema: z.object({
    name: z
      .string({
        required_error: "Tên phòng chiếu là trường bắt buộc phải điền",
        invalid_type_error: "Tên phòng chiếu phải là chuỗi ký tự",
      })
      .min(1, "Tên phòng chiếu không được để trống"),
    capacity: z
      .number({
        required_error: "Sức chứa là trường bắt buộc phải điền",
        invalid_type_error: "Sức chứa phải là số",
      })
      .int("Sức chứa phải là số nguyên")
      .positive("Sức chứa phải lớn hơn 0"),
  }),

  updateRoomSchema: z.object({
    name: z.string().min(1).optional(),
    capacity: z.number().int().positive().optional(),
    isActive: z.boolean().optional(),
  }),
};

module.exports = roomSchema;
