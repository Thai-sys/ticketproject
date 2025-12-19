"use client";

import { useSearchParams, useRouter } from "next/navigation";

export default function FilterDate() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const date = searchParams.get("date") || "";
  const page = searchParams.get("page") || 1;
  const query = searchParams.get("query") || "";
  const movieName = searchParams.get("movieName") || "";
  const paymentStatus = searchParams.get("paymentStatus") || "";

  const handleChange = (e) => {
    const newDate = e.target.value;

    const params = new URLSearchParams();
    params.set("page", 1);
    if (query) params.set("query", query);
    if (movieName) params.set("movieName", movieName);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    if (newDate) params.set("date", newDate);

    router.replace(`/admin/ticket?${params.toString()}`);
  };

  const formattedDate = date ? new Date(date).toLocaleDateString("vi-VN") : "";

  return (
    <div className="flex items-center space-x-3">
      <label className="text-sm text-gray-400 whitespace-nowrap">Ngày chiếu:</label>
      <input
        type="date"
        value={date}
        onChange={handleChange}
        className="border border-gray-600 bg-gray-900 text-gray-200 px-3 py-2 rounded-md w-[180px]"
      />
      {/* {formattedDate && (
        <span className="text-sm text-gray-300 whitespace-nowrap">
          Đang lọc: {formattedDate}
        </span>
      )} */}
    </div>
  );
}
