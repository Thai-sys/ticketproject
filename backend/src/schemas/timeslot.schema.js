const { z } = require("zod");

const timeSlotSchema = {
  createTimeSlotSchema: z.object({
    startTime: z
      .string({
        required_error: "startTime là trường bắt buộc phải điền",
        invalid_type_error: "startTime phải là chuỗi HH:mm",
      })
      .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
        message: "startTime phải có định dạng HH:mm (ví dụ: 09:30, 14:00)",
      }),
    duration: z
      .number({
        required_error: "duration là trường bắt buộc phải điền",
        invalid_type_error: "duration phải là số (phút)",
      })
      .int("duration phải là số nguyên")
      .positive("duration phải lớn hơn 0"),
  }),
  updateTimeSlotSchema: z.object({
   

    startTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
        message: "startTime phải có định dạng HH:mm (ví dụ: 09:30, 14:00)",
      })
      .optional(),

    duration: z
      .number()
      .int("duration phải là số nguyên")
      .positive("duration phải lớn hơn 0")
      .optional(),
  }),
  //   deleteTimeSlotSchema: z.object({
  //     timeSlotId: z
  //       .number({
  //         required_error: "timeSlotId là trường bắt buộc phải điền",
  //         invalid_type_error: "timeSlotId phải là số",
  //       })
  //       .int("timeSlotId phải là số nguyên")
  //       .positive("timeSlotId phải lớn hơn 0"),
  //   }),
};

module.exports = timeSlotSchema;
