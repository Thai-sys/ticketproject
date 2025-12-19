const { z } = require("zod");
const { Role } = require("../generated/prisma");

const userSchema = {
  editProfileSchema: z.object({
    username: z
      .string({
        required_error: "username là trường bắt buộc phải điền",
        invalid_type_error: "username bắt buộc phải là chuỗi ký tự",
      })
      .min(1, "Độ dài của username ít nhất 1 ký tự")
      .max(20, "Độ dài của username tối đa 20 ký tự")
      .nullish(),
    email: z
      .string({
        required_error: "Địa chỉ email là trường bắt buộc phải điền",
        invalid_type_error: "Địa chỉ email bắt buộc phải là chuỗi ký tự",
      })
      .email({
        message: "Địa chỉ email không hợp lệ",
      })
      .nullish(),
    fullName: z
      .string({
        required_error: "Họ tên người dùng là trường bắt buộc phải điền",
        invalid_type_error: "Họ tên người dùng bắt buộc phải là chuỗi ký tự",
      })
      .min(1, "Độ dài tối thiểu của họ tên người dùng là 1 ký tự")
      .nullish(),
    bankAccount: z.string().max(20, "Số tài khoản quá dài").nullish(),

    bankName: z.string().max(30, "Tên ngân hàng quá dài").nullish(),
    phone: z
      .string({
        required_error: "Số điện thoại là trường bắt buộc",
        invalid_type_error: "Số điện thoại phải là chuỗi",
      })
      .min(6, "Số điện thoại tối thiểu 6 ký tự")
      .max(15, "Số điện thoại tối đa 15 ký tự")
      .nullish(),
  }),
  resetPasswordSchema: z
    .object({
      password: z
        .string({
          required_error: "Mật khẩu là trường bắt buộc phải điền",
          invalid_type_error: "Mật khẩu bắt buộc phải là chuỗi ký tự",
        })
        .min(6, "Độ dài tối thiểu của mật khẩu là 6 ký tự"),
      newPassword: z
        .string({
          required_error: "Mật khẩu mới là trường bắt buộc phải điền",
          invalid_type_error: "Mật khẩu mới bắt buộc phải là chuỗi ký tự",
        })
        .min(6, "Độ dài tối thiểu của mật khẩu mới là 6 ký tự"),
      newPasswordConfirmed: z.string({
        required_error: "Xác nhận mật khẩu mới là trường bắt buộc phải điền",
        invalid_type_error:
          "Xác nhận mật khẩu mới bắt buộc phải là chuỗi ký tự",
      }),
    })
    .superRefine(({ newPassword, newPasswordConfirmed }, ctx) => {
      if (newPassword !== newPasswordConfirmed) {
        ctx.addIssue({
          message: "Xác nhận mật khẩu mới không khớp với mật khẩu mới",
          path: ["newPasswordConfirmed"],
        });
      }
    }),

  editUserSchema: z.object({
    username: z
      .string({
        required_error: "username là trường bắt buộc phải điền",
        invalid_type_error: "username bắt buộc phải là chuỗi ký tự",
      })
      .min(1, "Độ dài của username ít nhất 1 ký tự")
      .max(20, "Độ dài của username tối đa 20 ký tự")
      .nullish(),
    fullName: z
      .string({
        required_error: "Họ tên người dùng là trường bắt buộc phải điền",
        invalid_type_error: "Họ tên người dùng bắt buộc phải là chuỗi ký tự",
      })
      .min(1, "Độ dài tối thiểu của họ tên người dùng là 1 ký tự")
      .nullish(),
    email: z
      .string({
        required_error: "Địa chỉ email là trường bắt buộc phải điền",
        invalid_type_error: "Địa chỉ email bắt buộc phải là chuỗi ký tự",
      })
      .email({
        message: "Địa chỉ email không hợp lệ",
      })
      .nullish(),

    role: z
      .nativeEnum(Role, {
        message: "Vai trò của người dùng không hợp lệ",
      })
      .nullish(),
    bankAccount: z.string().max(20, "Số tài khoản quá dài").nullish(),

    bankName: z.string().max(30, "Tên ngân hàng quá dài").nullish(),
  }),
  phone: z
    .string({
      required_error: "Số điện thoại là trường bắt buộc",
      invalid_type_error: "Số điện thoại phải là chuỗi",
    })
    .min(6, "Số điện thoại tối thiểu 6 ký tự")
    .max(15, "Số điện thoại tối đa 15 ký tự")
    .nullish(),
};
module.exports = userSchema;
