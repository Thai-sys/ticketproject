"use client";

import { useEffect, useState, useRef } from "react";
import { getAllGenres } from "@/actions/genre-action";
import { ChevronDown } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

export function FilterGenre() {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const dropdownRef = useRef(null);

  const selectedGenre = searchParams.get("genres") || "all";

  useEffect(() => {
    const fetchGenres = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getAllGenres();
        if (res.success && Array.isArray(res.data)) setGenres(res.data);
        else if (res.success && Array.isArray(res.data.data)) setGenres(res.data.data);
        else setError(res.message || "Có lỗi khi tải danh sách thể loại");
      } catch {
        setError("Lỗi khi kết nối API thể loại");
      } finally {
        setLoading(false);
      }
    };
    fetchGenres();
  }, []);

  // close dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (value) => {
    const params = new URLSearchParams(searchParams);
    if (!value || value === "all") params.delete("genres");
    else params.set("genres", value);
    params.set("page", "1");
    router.push(`?${params.toString()}`, { scroll: false });
    setOpen(false);
  };

  if (loading)
    return (
      <div className="flex flex-col gap-2 w-44">
        {/* <span className="font-semibold text-gray-200">Thể loại:</span> */}
        <div className="h-10 w-full bg-gray-700 rounded animate-pulse" />
      </div>
    );

  if (error) return <p className="text-red-500 text-sm">{error}</p>;

  return (
    <div className="flex flex-col gap-1 w-44 relative" ref={dropdownRef}>
 
      {/* <label className="font-semibold text-gray-200">Thể loại:</label> */}

      {/* Button trigger */}
      <button
        className="bg-gray-800 border border-gray-700 text-gray-200 px-4 py-2 rounded-lg w-full flex justify-between items-center hover:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 transition shadow-sm"
        onClick={() => setOpen(!open)}
      >
        {selectedGenre === "all" ? "Tất cả" : selectedGenre}
        <ChevronDown className="text-gray-400" size={18} />
      </button>

      {/* Dropdown list */}
      {open && (
        <ul className="absolute mt-1 w-full max-h-60 overflow-y-auto bg-gray-900 border border-gray-700 rounded-lg shadow-lg z-50">
          <li
            className={`px-4 py-2 cursor-pointer hover:bg-red-600/50 hover:text-white transition ${
              selectedGenre === "all" ? "bg-red-700/50 text-white" : ""
            }`}
            onClick={() => handleSelect("all")}
          >
            Tất cả
          </li>
          {genres.map((g) => (
            <li
              key={g.genreId}
              className={`px-4 py-2 cursor-pointer hover:bg-red-600/50 hover:text-white transition ${
                selectedGenre === g.name ? "bg-red-700/50 text-white" : ""
              }`}
              onClick={() => handleSelect(g.name)}
            >
              {g.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
