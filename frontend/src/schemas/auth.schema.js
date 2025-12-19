import { z } from "zod";
import { userRoleEnum } from "./user.schema";

export const authSchema = {
  // ✅ Đăng ký tài khoản mới (theo controller)
  registerSchema: z.object({
    fullName: z
      .string({
        required_error: "Họ tên người dùng là trường bắt buộc phải điền",
        invalid_type_error: "Họ tên người dùng bắt buộc phải là chuỗi ký tự",
      })
      .min(3, "Họ tên phải có ít nhất 3 ký tự"),

    phone: z
      .string({
        required_error: "Số điện thoại là trường bắt buộc phải điền",
        invalid_type_error: "Số điện thoại bắt buộc phải là chuỗi ký tự",
      })
      .min(9, "Số điện thoại phải có ít nhất 9 số")
      .max(15, "Số điện thoại không hợp lệ")
      .regex(/^[0-9]+$/, "Số điện thoại chỉ được chứa số"),

    username: z
      .string({
        required_error: "Tên đăng nhập là trường bắt buộc phải điền",
        invalid_type_error: "Tên đăng nhập bắt buộc phải là chuỗi ký tự",
      })
      .min(4, "Tên đăng nhập phải có ít nhất 4 ký tự")
      .max(20, "Tên đăng nhập tối đa 20 ký tự"),

    email: z
      .string({
        required_error: "Email là trường bắt buộc phải điền",
        invalid_type_error: "Email bắt buộc phải là chuỗi ký tự",
      })
      .email("Địa chỉ email không hợp lệ"),

    password: z
      .string({
        required_error: "Mật khẩu là trường bắt buộc phải điền",
        invalid_type_error: "Mật khẩu bắt buộc phải là chuỗi ký tự",
      })
      .min(8, "Mật khẩu phải có ít nhất 8 ký tự"),

    role: z
      .enum(userRoleEnum, {
        required_error: "Vui lòng chọn vai trò",
        invalid_type_error: "Vai trò không hợp lệ",
      })
      .default("USER"),
  }),

  // ✅ Đăng nhập
  loginSchema: z.object({
    username: z
      .string({
        required_error: "Tài khoản là trường bắt buộc phải điền",
        invalid_type_error: "Tài khoản bắt buộc phải là chuỗi ký tự",
      })
      .min(4, "Tài khoản phải có ít nhất 4 ký tự"),
    password: z
      .string({
        required_error: "Mật khẩu là trường bắt buộc phải điền",
        invalid_type_error: "Mật khẩu bắt buộc phải là chuỗi ký tự",
      })
      .min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  }),

  // ✅ Lấy OTP quên mật khẩu
  getForgotPasswordOtpSchema: z.object({
    email: z
      .string({
        required_error: "Địa chỉ email là trường bắt buộc phải điền",
        invalid_type_error: "Địa chỉ email bắt buộc phải là chuỗi ký tự",
      })
      .email("Địa chỉ email không hợp lệ"),
  }),

  // ✅ Xác minh OTP quên mật khẩu
  verifyForgotPasswordSchema: z
    .object({
      otp: z
        .string({
          required_error: "Mã OTP là trường bắt buộc phải điền",
        })
        .refine((value) => value.length === 6, "Mã OTP gồm có 6 số"),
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
