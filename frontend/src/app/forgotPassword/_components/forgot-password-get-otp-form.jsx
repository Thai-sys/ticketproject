"use client";

import { createForgotPasswordOtp } from "@/actions/auth-action";
import { Button } from "@/components/ui/button";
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

export const ForgotPasswordGetOtpForm = () => {
  const router = useRouter();
  const { action, isPending } = useAction();

  const onSubmit = (values) => {
    action(
      {
        fn: createForgotPasswordOtp,
        onSuccess: (data) => {
          if (data?.token) {
            router.push(`/forgotPassword/verify?token=${data.token}`);
          }
        },
      },
      values
    );
  };

  const form = useForm({
    resolver: zodResolver(authSchema.getForgotPasswordOtpSchema),
    defaultValues: {
      email: "",
    },
  });

  return (
  
      <div className="w-full max-w-md p-6 shadow-lg rounded-md border bg-white border-gray-200 text-black">
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold mb-2 text-black">Quên mật khẩu</h1>
          <p className="text-gray-700">Nhập email để xác nhận đổi mật khẩu mới</p>
        </div>

        {/* Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">Email</FormLabel>
                  <FormControl>
                    <Input
                      className="text-black placeholder-gray-400"
                      placeholder="Nhập email của tài khoản"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage className="text-red-600" />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-center gap-2 p-4 border-t border-gray-200 rounded-b">
              <Button type="submit" disabled={isPending} variant="blue">
                Xác nhận
              </Button>
            </div>
          </form>
        </Form>
      </div>

  );
};
