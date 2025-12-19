const { z } = require("zod");

const comboSchema = {
  //  Schema thêm combo mới
  addComboSchema: z.object({
    name: z
      .string({
        required_error: "Tên combo là trường bắt buộc phải điền",
        invalid_type_error: "Tên combo phải là chuỗi ký tự",
      })
      .min(1, "Tên combo không được để trống"),

    price: z
      .number({
        required_error: "Giá combo là trường bắt buộc phải điền",
        invalid_type_error: "Giá combo phải là số",
      })
      .positive("Giá combo phải lớn hơn 0"),

    description: z.string().optional(),
  }),

  //  Schema cập nhật combo
  updateComboSchema: z.object({
    name: z
      .string({
        invalid_type_error: "Tên combo phải là chuỗi ký tự",
      })
      .min(1, "Tên combo không được để trống")
      .optional(),

    price: z
      .number({
        invalid_type_error: "Giá combo phải là số",
      })
      .positive("Giá combo phải lớn hơn 0")
      .optional(),

    description: z.string().optional(),
  }),


};

module.exports = comboSchema;

//   deleteComboSchema: z.object({
//     comboId: z
//       .string({
//         required_error: "comboId là trường bắt buộc phải điền",
//       })
//       .regex(/^\d+$/, "comboId phải là số"),
//   }),
