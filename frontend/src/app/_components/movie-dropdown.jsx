"use client";

import { useState, useEffect } from "react";
import { getMovies } from "@/actions/movie-action";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function MovieDropdown({
  value = "all",
  onChange,
  placeholder = "Lọc theo phim...",
}) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAllMovies = async () => {
    setLoading(true);
    try {
      const firstPage = await getMovies({ page: 1 });
      if (!firstPage) return setMovies([]);

      let allMovies = firstPage.data || [];
      const totalPage = firstPage.totalPage || 1;

      for (let p = 2; p <= totalPage; p++) {
        const res = await getMovies({ page: p });
        if (res?.data) allMovies = [...allMovies, ...res.data];
      }

      setMovies(allMovies);
    } catch (err) {
      console.error("Lỗi khi tải phim:", err);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllMovies();
  }, []);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {loading ? (
          <div className="p-2 text-gray-500">Đang tải...</div>
        ) : (
          <>
            <SelectItem value="all">{placeholder}</SelectItem>
            {movies.map((movie) => (
              <SelectItem key={movie.movieId || movie._id} value={movie.title}>
                {movie.title}
              </SelectItem>
            ))}
          </>
        )}
      </SelectContent>
    </Select>
  );
}
