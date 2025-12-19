"use client";

import { useRouter, useSearchParams } from "next/navigation";

export const MovieFilterStatus = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("status") || "all";

  const handleClick = (value) => {
    const params = new URLSearchParams(searchParams);

    if (value === "all") params.delete("status");
    else params.set("status", value);

    params.set("page", "1");

    router.push(`?${params.toString()}`, { scroll: false });
  };

  const Button = ({ label, value, classes }) => {
    const isActive = current === value;

    return (
      <button
        onClick={() => handleClick(value)}
        className={`
          px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-200
          ${
            isActive
              ? `${classes.active}`
              : `${classes.default} hover:${classes.hover}`
          }
        `}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="flex justify-center gap-3 mb-4">
      <Button
        label="Tất cả"
        value="all"
        classes={{
          active: "bg-red-600 border-red-500 text-white shadow-md",
          default: "bg-gray-800 border-gray-700 text-gray-300",
          hover: "bg-gray-700 text-white",
        }}
      />

      <Button
        label="Đang chiếu"
        value="now"
        classes={{
          active: "bg-green-600 border-green-500 text-white shadow-md",
          default: "bg-gray-800 border-gray-700 text-gray-300",
          hover: "bg-green-600/40 text-green-300 border-green-500/50",
        }}
      />

      <Button
        label="Sắp chiếu"
        value="upcoming"
        classes={{
          active: "bg-yellow-500 border-yellow-400 text-black shadow-md",
          default: "bg-gray-800 border-gray-700 text-gray-300",
          hover: "bg-yellow-500/30 text-yellow-300 border-yellow-400/50",
        }}
      />
    </div>
  );
};
