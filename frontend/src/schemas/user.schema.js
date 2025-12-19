import { z } from "zod";

export const userRoleEnum = [
  "ADMIN",
  
  "USER",

];


export const userRole = {
  ADMIN: "Admin",
  USER: "Người dùng",
};
export const userSchema = {
  userRegistrationSchema: z.object({
    fullName: z.string().min(1, "Vui lòng nhập họ tên"),
    phone: z
      .string()
      .min(9, "Số điện thoại phải có ít nhất 9 số")
      .max(15, "Số điện thoại không hợp lệ")
      .regex(/^[0-9]+$/, "Số điện thoại chỉ chứa số"),
    username: z.string().min(1, "Vui lòng nhập tên đăng nhập"),
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
    role: z.enum(userRoleEnum, {
      required_error: "Vui lòng chọn vai trò",
    }),
  }),
  editProfileSchema: z.object({
    username: z
      .string({
        required_error: "username là trường bắt buộc phải điền",
        invalid_type_error: "username bắt buộc phải là chuỗi ký tự",
      })
      .min(6, "Độ dài của username ít nhất 6 ký tự")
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
      .min(6, "Độ dài tối thiểu của họ tên người dùng là 6 ký tự")
      .nullish(),
  }),
  editUserSchema: z.object({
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
      .enum(userRoleEnum, {
        message: "Vai trò của người dùng không hợp lệ",
      })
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
};
