"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function SearchBar({ searchQuery, setSearchQuery, placeholder }) {
  const [tempQuery, setTempQuery] = useState(searchQuery);

  //  Đồng bộ khi prop thay đổi
  useEffect(() => {
    if (searchQuery !== tempQuery) {
      setTempQuery(searchQuery);
    }
  }, [searchQuery]);

  //  Chỉ update cha khi giá trị thực sự khác
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (tempQuery !== searchQuery) {
        setSearchQuery(tempQuery);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [tempQuery]);

  return (
    <div className="flex justify-center mb-4 mt-4 w-full max-w-md">
  <div className="flex items-center w-full bg-gray-900 rounded-full border border-red-700/60 shadow-[0_0_10px_rgba(255,0,0,0.2)] px-4 py-2">
    <Search className="text-red-500 h-5 w-5 flex-shrink-0" />
    <input
      type="text"
      placeholder={placeholder}
      value={tempQuery}
      onChange={(e) => setTempQuery(e.target.value)}
      autoComplete="off"
      className="ml-3 w-full bg-transparent text-gray-100 placeholder:text-gray-400 focus:outline-none"
    />
  </div>
</div>

  );
}
