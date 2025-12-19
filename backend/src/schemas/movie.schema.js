const { z } = require("zod");

const movieSchema = {
  createMovieSchema: z.object({
    title: z
      .string({
        required_error: "Tiêu đề phim là bắt buộc",
        invalid_type_error: "Tiêu đề phim phải là chuỗi ký tự",
      })
      .min(1, "Tiêu đề phim không được để trống"),

    description: z
      .string({
        required_error: "Mô tả phim là bắt buộc",
        invalid_type_error: "Mô tả phim phải là chuỗi ký tự",
      })
      .min(1, "Mô tả không được để trống"),

    duration: z
      .number({
        required_error: "Thời lượng phim là bắt buộc",
        invalid_type_error: "Thời lượng phim phải là số",
      })
      .positive("Thời lượng phim phải > 0"),

    releaseDate: z
      .string()
      .datetime({ message: "Ngày phát hành không hợp lệ, cần format ISO" })
      .optional()
      .nullable(),

    age: z
      .string({
        required_error: "Giới hạn độ tuổi là bắt buộc",
      })
      .min(1, "Giới hạn độ tuổi không hợp lệ"),

    // genres: z
    //   .union([
    //     z.array(z.string()).nonempty("Phải có ít nhất 1 thể loại"),
    //     z.string(),
    //   ])
    //   .transform((val) => (Array.isArray(val) ? val.join(", ") : val))
    //   .optional(),
    genres: z.array(z.string()).optional(),
    actors: z
      .union([
        z.array(z.string().min(1, "Tên diễn viên không hợp lệ")),
        z.string(),
      ])
      .transform((val) => (Array.isArray(val) ? val.join(", ") : val))
      .optional(),

    directors: z
      .union([
        z.array(z.string().min(1, "Tên đạo diễn không hợp lệ")),
        z.string(),
      ])
      .transform((val) => (Array.isArray(val) ? val.join(", ") : val))
      .optional(),

    video: z.string().url("Đường dẫn video không hợp lệ").optional(),
  }),

  updateMovieSchema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    duration: z.number().positive("Thời lượng phải > 0").optional(),
    releaseDate: z
      .string()
      .datetime({ message: "Ngày phát hành không hợp lệ" })
      .optional(),
    age: z.string().optional(),

    genres: z.array(z.string()).optional(),

    actors: z
      .union([z.array(z.string()), z.string()])
      .transform((val) => (Array.isArray(val) ? val.join(", ") : val))
      .optional(),

    directors: z
      .union([z.array(z.string()), z.string()])
      .transform((val) => (Array.isArray(val) ? val.join(", ") : val))
      .optional(),

    video: z.string().url("Đường dẫn video không hợp lệ").optional(),
  }),
};

module.exports = movieSchema;
