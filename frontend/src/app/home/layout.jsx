

// export default DashboardLayout;
import { Header } from "@/app/_components/header";
import { Footer } from "@/app/_components/footer";
import ChatWidget from "@/app/_components/chat-widget"; 
// import { Toaster } from "sonner";
export default function HomeLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen w-full items-center p-6 md:p-10 relative">
      {/* Header dùng chung */}
      <Header />

      {/* Nội dung từng trang con */}
      <main className="flex-1 w-full max-w-6xl py-6 pt-24 md:pt-12">
{children} 
        {/* <Toaster /> */}
      </main>

      {/* Footer dùng chung */}
      <Footer />

      {/*  Chat icon + ChatModel */}
      <ChatWidget />
    </div>
  );
}
