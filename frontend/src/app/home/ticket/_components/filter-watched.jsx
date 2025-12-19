"use client";

import { useRouter, useSearchParams } from "next/navigation";

export const TicketFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("watched") || "all";

  const handleClick = (value) => {
    const params = new URLSearchParams(searchParams);
    if (value === "all") {
      params.delete("watched");
    } else {
      params.set("watched", value);
    }
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const Button = ({ label, value, color }) => {
    const isActive = current === value;
    return (
      <button
        onClick={() => handleClick(value)}
        className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors duration-150
          ${
            isActive
              ? `bg-${color}-600 border-${color}-500 text-white`
              : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
          }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="flex justify-center gap-3 mb-6">
      {/* <Button label="Tất cả" value="all" color="red" /> */}
      <Button label="Đã xem" value="true" color="green" />
      <Button label="Chưa xem" value="false" color="yellow" />
    </div>
  );
};
