"use client";

import { resetForgotPasswordOtp } from "@/actions/auth-action";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useAction } from "@/hooks/use-action";
import { authSchema } from "@/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

export const ForgotPasswordVerifyOtpForm = ({ token }) => {
  const router = useRouter();
  const { action, isPending } = useAction();
  const [submitCount, setSubmitCount] = useState(0);

  const MAX_SUBMIT_FORGOT_PASSWORD = 5;

  const onSubmit = (values) => {
    action(
      {
        fn: resetForgotPasswordOtp,
        onSuccess: () => {
          router.replace("/");
        },
        onError: () => {
          if (submitCount >= MAX_SUBMIT_FORGOT_PASSWORD) {
            router.replace("/");
          }
          setSubmitCount((prev) => prev + 1);
        },
      },
      token,
      values
    );
  };

  const form = useForm({
    resolver: zodResolver(authSchema.verifyForgotPasswordSchema),
    defaultValues: {
      otp: "",
      newPassword: "",
      newPasswordConfirmed: "",
    },
  });

  return (
  
      <div className="w-full max-w-md p-6 shadow-lg rounded-md border bg-white border-gray-200 text-black">
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold mb-2 text-black">Đổi mật khẩu</h1>
          <p className="text-gray-700">Nhập mã OTP để đổi mật khẩu mới</p>
        </div>

        {/* Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* OTP Input */}
            <FormField
              control={form.control}
              name="otp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">OTP</FormLabel>
                  <FormControl>
                    <div className="flex justify-center">
                      <InputOTP
                        maxLength={6}
                        value={field.value}
                        onChange={field.onChange}
                        disabled={isPending}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                          <InputOTPSlot index={4} />
                          <InputOTPSlot index={5} />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                  </FormControl>
                  <FormDescription className="flex justify-center text-gray-700">
                    Nhập mã OTP đã gửi qua email
                  </FormDescription>
                  <FormMessage className="text-red-600" />
                </FormItem>
              )}
            />

            {/* New Password */}
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">Mật khẩu mới</FormLabel>
                  <FormControl>
                    <Input
                      className="text-black placeholder-gray-400"
                      placeholder="Nhập mật khẩu mới"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isPending}
                      type="password"
                    />
                  </FormControl>
                  <FormMessage className="text-red-600" />
                </FormItem>
              )}
            />

            {/* Confirm New Password */}
            <FormField
              control={form.control}
              name="newPasswordConfirmed"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">Xác nhận mật khẩu mới</FormLabel>
                  <FormControl>
                    <Input
                      className="text-black placeholder-gray-400"
                      placeholder="Xác nhận mật khẩu mới"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isPending}
                      type="password"
                    />
                  </FormControl>
                  <FormMessage className="text-red-600" />
                </FormItem>
              )}
            />

            {/* Submit Button */}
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
