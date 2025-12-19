// coupon.schema.js
const { z } = require("zod");

const couponSchema = {
  createCouponSchema: z.object({
    code: z
      .string({ required_error: "Mã coupon là bắt buộc" })
      .min(3, "Mã coupon phải có tối thiểu 3 ký tự"),
    discountType: z.enum(["PERCENT", "AMOUNT"], {
      required_error: "Loại giảm giá là bắt buộc",
    }),
    value: z
      .number({
        required_error: "Giá trị giảm là bắt buộc",
        invalid_type_error: "Giá trị phải là số",
      })
      .min(1, "Giá trị phải lớn hơn 0"),
    minPrice: z.number().min(0).optional(),
    maxDiscount: z.number().min(0).optional(),
    startDate: z.string(), // yyyy-mm-dd OK, Prisma sẽ parse thành Date
    endDate: z.string(),
    target: z
      .string()
      .optional()
      .refine(
        (val) =>
          !val || val === "all" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        {
          message: "Target phải là 'all' hoặc email hợp lệ",
        }
      ),
  }),

  updateCouponSchema: z.object({
    code: z.string().min(3, "Mã coupon phải có tối thiểu 3 ký tự").optional(),
    discountType: z.enum(["PERCENT", "AMOUNT"]).optional(),
    value: z
      .number({
        invalid_type_error: "Giá trị phải là số",
      })
      .min(1, "Giá trị phải lớn hơn 0")
      .optional(),
    minPrice: z.number().min(0).optional(),
    maxDiscount: z.number().min(0).optional(),
    startDate: z.string().optional(), // yyyy-mm-dd
    endDate: z.string().optional(),
    // target: z
    //   .string()
    //   .optional()
    //   .refine(
    //     (val) =>
    //       !val || val === "all" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    //     {
    //       message: "Target phải là 'all' hoặc email hợp lệ",
    //     }
    //   ),
  }),
};

module.exports = couponSchema;
