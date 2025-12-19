"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { register } from "@/actions/auth-action";
import { useAction } from "@/hooks/use-action";
import { userSchema, userRole } from "@/schemas/user.schema";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function RegisterForm() {
  const router = useRouter();
  const { action, isPending } = useAction();
  const [errorMessage, setErrorMessage] = useState("");

  const onSubmit = async (values) => {
    setErrorMessage(""); // reset lỗi

    const res = await action(
      {
        fn: register,
        onSuccess: () => {
          router.push("/login"); // ✅ Đăng ký xong thì sang trang đăng nhập
        },
        onError: (error) => {

          setErrorMessage(error?.message || "Đăng ký thất bại. Vui lòng thử lại.");
        },
      },
      values
    );

    if (res?.error) {
      setErrorMessage(res.error.message || "Không thể đăng ký. Vui lòng thử lại.");
    }
  };

  const form = useForm({
    resolver: zodResolver(userSchema.userRegistrationSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      username: "",
      email: "",
      password: "",
      role: "USER",
    },
  });

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-black via-red-950 to-black p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card className="bg-black/80 text-white border border-red-700 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl text-red-500 font-bold">
              Đăng ký tài khoản
            </CardTitle>
            <CardDescription className="text-gray-400">
              Nhập đầy đủ thông tin để tạo tài khoản mới
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {[
                  { name: "fullName", label: "Họ tên", type: "text", autoComplete: "name" },
                  { name: "phone", label: "Số điện thoại", type: "tel", autoComplete: "tel" },
                  { name: "username", label: "Tên đăng nhập", type: "text", autoComplete: "username" },
                  { name: "email", label: "Email", type: "email", autoComplete: "email" },
                  { name: "password", label: "Mật khẩu", type: "password", autoComplete: "new-password" },
                ].map(({ name, label, type, autoComplete }) => (
                  <FormField
                    key={name}
                    control={form.control}
                    name={name}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{label}</FormLabel>
                        <FormControl>
                          <Input
                            type={type}
                            placeholder={`Nhập ${label.toLowerCase()}`}
                            autoComplete={autoComplete}
                            {...field}
                            disabled={isPending}
                            className="bg-gray-900 border border-red-800 text-white placeholder-gray-400"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}

                {/* --- Vai trò --- */}
                {/* Nếu bạn muốn người dùng chọn role */}
                {/* <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vai trò</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="w-full border border-red-700 rounded-md p-2 bg-gray-900 text-white"
                          disabled={isPending}
                        >
                          <option value="">-- Chọn vai trò --</option>
                          {Object.entries(userRole).map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                /> */}

                {/* --- Hiển thị lỗi nếu có --- */}
                {errorMessage && (
                  <p className="text-sm text-red-400 text-center">{errorMessage}</p>
                )}

                {/* --- Nút đăng ký --- */}
                <div className="flex items-center justify-center gap-2 p-4 md:p-5 border-t border-red-800 rounded-b">
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="bg-red-700 hover:bg-red-600 text-white w-full rounded-lg"
                  >
                    {isPending ? "Đang xử lý..." : "Đăng ký"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
