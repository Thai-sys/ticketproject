// ticket.schema.js

const { z } = require("zod");

const ticketSchema = {
  createTicket: z.object({
    // chấp nhận cả chuỗi '15' và số 15
    showtimeId: z.coerce.number({
      required_error: "showtimeId là bắt buộc",
      invalid_type_error: "showtimeId phải là số",
    }),
    userCouponId: z.coerce
      .number({
        invalid_type_error: "userCouponId phải là số",
      })
      .optional(),

    seats: z
      .array(
        z.number({
          invalid_type_error: "seatId phải là số",
        })
      )
      .nonempty("Cần chọn ít nhất 1 ghế"),

    combos: z
      .array(
        z.object({
          // CÓ THỂ DÙNG z.coerce.number() Ở ĐÂY NẾU cần
          comboId: z.number({
            required_error: "comboId là bắt buộc",
            invalid_type_error: "comboId phải là số",
          }),
          quantity: z
            .number({
              required_error: "Số lượng combo là bắt buộc",
              invalid_type_error: "Số lượng combo phải là số",
            })
            .min(1, "Số lượng combo tối thiểu là 1"),
        })
      )
      .optional(),

    loyaltyPointsToUsed: z
      .number({
        invalid_type_error: "loyaltyPointsToUsed phải là số nguyên",
      })
      .optional()
      .default(0),
  }),
};

module.exports = ticketSchema;
