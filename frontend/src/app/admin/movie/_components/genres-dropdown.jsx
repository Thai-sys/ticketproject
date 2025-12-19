"use client";

import { useEffect, useState, useRef } from "react";
import { getAllGenres } from "@/actions/genre-action";

export default function GenresDropdown({ selectedGenres, setSelectedGenres }) {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await getAllGenres();
      if (res?.data) setGenres(res.data.map(g => g.name));
      setLoading(false);
    }
    load();
  }, []);

  // Close dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleGenre = (name) => {
    if (selectedGenres.includes(name)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== name));
    } else {
      setSelectedGenres([...selectedGenres, name]);
    }
  };

  const addCustomGenre = () => {
    const genre = inputValue.trim();
    if (!genre) return;
    if (!selectedGenres.includes(genre)) {
      setSelectedGenres([...selectedGenres, genre]);
    }
    setInputValue("");
  };

  if (loading) return (
    <div className="px-3 py-2 bg-gray-800 text-gray-400 rounded-md text-sm">Đang tải...</div>
  );

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className="flex flex-wrap gap-2 items-center px-3 py-2 bg-gray-900 border border-gray-600 rounded-md cursor-text"
        onClick={() => setOpen(!open)}
      >
        {selectedGenres.map(name => (
          <span
            key={name}
            className="flex items-center gap-1 px-2 py-1 bg-blue-700 text-white rounded-md text-xs"
          >
            {name}
            <button
              type="button"
              className="ml-1 text-white hover:text-gray-200"
              onClick={(e) => {
                e.stopPropagation();
                toggleGenre(name);
              }}
            >
              ×
            </button>
          </span>
        ))}

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustomGenre();
            }
          }}
          placeholder="Nhập hoặc chọn thể loại..."
          className="flex-1 bg-transparent outline-none text-white text-sm"
        />
      </div>

      {open && (
        <div className="absolute z-10 mt-1 w-full bg-gray-900 border border-gray-600 rounded-md max-h-48 overflow-y-auto shadow-lg">
          {genres.map((name) => (
            <div
              key={name}
              className={`px-3 py-2 cursor-pointer hover:bg-gray-700 ${
                selectedGenres.includes(name) ? "bg-gray-700" : ""
              }`}
              onClick={() => toggleGenre(name)}
            >
              {name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
