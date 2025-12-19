"use client";

import { useRouter } from "next/navigation";
import { LoginForm } from "@/app/_components/login-form";
import { Button } from "@/components/ui/button";

export default function Home() {
  const router = useRouter();

  return (
    <div
      className="
        flex min-h-screen w-full flex-col items-center justify-center
        bg-gradient-to-b from-black via-red-950 to-black
        relative overflow-hidden
      "
    >
      {/* --- Hiệu ứng ánh sáng đỏ mờ --- */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,0,0,0.15),_transparent_70%)]" />

      {/* --- Nội dung đăng nhập --- */}
      <div className="relative z-10 mt-20 w-full max-w-sm backdrop-blur-md p-6 rounded-2xl shadow-xl border border-red-800/40">
        <LoginForm />

        {/* --- Nút quay về trang chủ --- */}
        <div className="mt-6 flex justify-center">
          <Button
            onClick={() => router.push("/home")}
            className="bg-transparent border border-red-600 text-red-400 hover:bg-red-700/30 hover:text-white rounded-lg transition"
          >
            ← Quay về trang chủ
          </Button>
        </div>
      </div>
    </div>
  );
}
