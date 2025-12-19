const { z } = require("zod");

const showtimeSchema = {
  addShowtimeSchema: z.object({
    movieId: z.number({
      required_error: "movieId là bắt buộc",
      invalid_type_error: "movieId phải là số",
    }),
    roomId: z.number({
      required_error: "roomId là bắt buộc",
      invalid_type_error: "roomId phải là số",
    }),
    timeSlotId: z.number({
      required_error: "timeSlotId là bắt buộc",
      invalid_type_error: "timeSlotId phải là số",
    }),
    showDate: z
      .string({
        required_error: "showDate là bắt buộc",
      })
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "showDate phải là định dạng ngày hợp lệ",
      }),
  }),
  
};

module.exports = showtimeSchema;
