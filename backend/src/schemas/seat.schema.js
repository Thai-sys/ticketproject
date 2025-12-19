const { z } = require("zod");
const { SeatType } = require("../generated/prisma");

const seatSchema = {
  addSeatSchema: z.object({
    seatType: z.nativeEnum(SeatType, {
      errorMap: () => ({ message: "Loại ghế không hợp lệ" }),
    }),
    row: z.string().optional(),
    seatNumber: z
      .number({
        required_error: "Số ghế là trường bắt buộc phải điền",
        invalid_type_error: "Số ghế phải là số",
      })
      .int("Số ghế phải là số nguyên")
      .positive("Số ghế phải lớn hơn 0"),
  }),
  updateSeatSchema: z.object({
    seatType: z
      .nativeEnum(SeatType, {
        errorMap: () => ({ message: "Loại ghế không hợp lệ" }),
      })
      .optional(),

    row: z.string().optional(),

    seatNumber: z
      .number({
        invalid_type_error: "Số ghế phải là số",
      })
      .int("Số ghế phải là số nguyên")
      .positive("Số ghế phải lớn hơn 0")
      .optional(),

    isActive: z
      .boolean({
        invalid_type_error: "isActive phải là true/false",
      })
      .optional(),
  }),

  activeSeatSchema: z.object({
    seatId: z
      .number({
        required_error: "seatId là trường bắt buộc phải điền",
        invalid_type_error: "seatId phải là số",
      })
      .int("seatId phải là số nguyên"),
    isActive: z.boolean({
      required_error: "isActive là trường bắt buộc phải điền",
      invalid_type_error: "isActive phải là true/false",
    }),
  }),

  deleteSeatSchema: z.object({
    seatId: z
      .number({
        required_error: "seatId là trường bắt buộc phải điền",
        invalid_type_error: "seatId phải là số",
      })
      .int("seatId phải là số nguyên"),
  }),
  addSeatPriceSchema: z.object({
    seatType: z.nativeEnum(SeatType, {
      errorMap: () => ({ message: "Loại ghế không hợp lệ" }),
    }),
    dayOfWeek: z
      .union([
        z.literal(0),
        z.literal(1),
        z.literal(2),
        z.literal(3),
        z.literal(4),
        z.literal(5),
        z.literal(6),
      ])
      .refine((val) => val >= 0 && val <= 6, {
        message: "Ngày trong tuần không hợp lệ",
      }),

    price: z
      .number({
        required_error: "Giá ghế là bắt buộc",
        invalid_type_error: "Giá ghế phải là số",
      })
      .positive("Giá ghế phải lớn hơn 0"),
  }),

  updateSeatPriceSchema: z.object({
    seatType: z.nativeEnum(SeatType, {
      errorMap: () => ({ message: "Loại ghế không hợp lệ" }),
    }),
    dayOfWeek: z
      .union([
        z.literal(0),
        z.literal(1),
        z.literal(2),
        z.literal(3),
        z.literal(4),
        z.literal(5),
        z.literal(6),
      ])
      .refine((val) => val >= 0 && val <= 6, {
        message: "Ngày trong tuần không hợp lệ",
      }),
    price: z
      .number({
        invalid_type_error: "Giá ghế phải là số",
      })
      .positive("Giá ghế phải lớn hơn 0")
      .optional(),
  }),
};

module.exports = seatSchema;
