"use client";
import { login } from "@/actions/auth-action";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";
import { authSchema } from "@/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

export const LoginForm = () => {
  const router = useRouter();
  const { action, isPending } = useAction();

const onSubmit = (values) => {
  action(
    {
      fn: login,
      onSuccess: (res) => {
        // res chứa thông tin user, ví dụ { role: "ADMIN", ... }
        if (res?.user?.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/home");
        }
      },
    },
    values
  );
};


  const form = useForm({
    resolver: zodResolver(authSchema.loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  return (
    <Card className="bg-black/80 text-white border-red-700 shadow-lg shadow-red-900/40">
      <CardHeader>
        <CardTitle className="text-2xl text-red-500">Đăng nhập</CardTitle>
        <CardDescription className="text-gray-400">
          Nhập tài khoản và mật khẩu để đăng nhập vào hệ thống
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* --- Username --- */}
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tài khoản</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập username hoặc email"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isPending}
                      className="bg-gray-900 text-white border-gray-700 focus-visible:ring-red-600"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* --- Password --- */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center">
                    <FormLabel>Mật khẩu</FormLabel>
                    <button
                      type="button"
                      onClick={() => router.push("/forgotPassword")}
                      className="ml-auto text-sm text-red-400 hover:underline"
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Nhập mật khẩu"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isPending}
                      className="bg-gray-900 text-white border-gray-700 focus-visible:ring-red-600"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* --- Nút đăng nhập --- */}
            <div className="flex items-center justify-center gap-2 p-4 md:p-5 border-t border-red-700/50">
              <Button
                type="submit"
                disabled={isPending}
                className="bg-red-700 hover:bg-red-600 text-white font-semibold px-6"
              >
                Đăng nhập
              </Button>
            </div>
          </form>
        </Form>

        {/* --- Dòng đăng ký --- */}
        <div className="text-center mt-4 text-sm text-gray-400">
          Chưa có tài khoản?{" "}
          <button
            onClick={() => router.push("/register")}
            className="text-red-500 font-medium hover:underline"
          >
            Đăng ký ngay
          </button>
        </div>
      </CardContent>
    </Card>
  );
};
