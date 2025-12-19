"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import SeatTable from "./seat-table";

export default function ShowtimeClient({ isPermitted, showtimeData,showtimeId }) {
  const router = useRouter();

  useEffect(() => {
    if (!isPermitted) {
      toast.error("Bạn chưa đăng nhập", {
        description: "Vui lòng đăng nhập để tiếp tục đặt vé ",
      });

      const timer = setTimeout(() => {
        router.push("/login");
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isPermitted, router]);

  if (!isPermitted) {
    return null;
  }

  return (
    <div className="p-6 space-y-6">
      {showtimeData ? (
        <>
          <h1 className="text-2xl font-semibold text-white">
            {showtimeData.movieTitle}
          </h1>
       <SeatTable seatsData={showtimeData} showtimeId={showtimeId} />

        </>
      ) : (
        <p className="text-gray-400">Không tìm thấy dữ liệu ghế.</p>
      )}
    </div>
  );
}
