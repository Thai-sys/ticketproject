"use client";

import { LoginForm } from "./_components/login-form";
import { Header } from "./_components/header";
import { Footer } from "./_components/footer";

export default function Home() {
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

      {/* --- Header cố định trên cùng --- */}
      {/* <Header /> */}

      {/* --- Nội dung đăng nhập --- */}
      <div className="relative z-10 mt-20 w-full max-w-sm backdrop-blur-md p-6 rounded-2xl shadow-xl border border-red-800/40">
        <LoginForm />
      </div>

      {/* --- Footer --- */}
      <div className="relative z-10 mt-10 w-full">
        {/* <Footer /> */}
      </div>
    </div>
  );
}
