"use client";

import { useEffect, useState } from "react";
import { getMovies } from "@/actions/movie-action";
import { useRouter } from "next/navigation";
import Image from "next/image";

export const MovieSearchResults = ({ query, onClearSearch }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);

  useEffect(() => {
    const fetchMovies = async () => {
      if (!query || query.trim() === "") {
        setMovies([]);
        return;
      }

      setLoading(true);
      try {
        const res = await getMovies({ search: query, page });
        const data = res?.data?.data || res?.data || [];
        setMovies(data);
        setTotalPage(res?.data?.totalPage || 1);
      } catch (err) {
        console.error("Lỗi khi tìm kiếm phim:", err);
        setMovies([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [query, page]);

  if (!query || query.trim() === "") return null;

  return (
    <div className="absolute top-full left-0 mt-2 w-80 bg-gray-900 text-white rounded-lg shadow-lg border border-red-700/50 z-50">
      {loading ? (
        <div className="p-4 text-center text-gray-400">Đang tìm kiếm...</div>
      ) : movies.length === 0 ? (
        <div className="p-4 text-center text-gray-400">
          Không tìm thấy phim nào
        </div>
      ) : (
        <>
          <ul className="divide-y divide-red-800/40 max-h-80 overflow-y-auto">
            {movies.map((movie, index) => (
              <li
                key={movie._id || index}
                onClick={() => {
                  router.push(`/home/moviedetails/${movie.movieId}`);
                  // ✅ Xóa thanh search sau khi click
                  if (onClearSearch) onClearSearch();
                }}
                className="flex items-center gap-3 p-3 cursor-pointer hover:bg-red-700/30 transition"
              >
                <div className="relative w-12 h-16 flex-shrink-0">
                  <Image
                    src={
                      movie.poster
                        ? `http://localhost:5000/uploads/Poster/${movie.poster}`
                        : "/no-poster.png"
                    }
                    alt={movie.title}
                    fill
                    className="object-cover rounded"
                    unoptimized
                    priority={true}
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold">{movie.title}</h3>
                  <p className="text-xs text-gray-400 line-clamp-1">
                    {Array.isArray(movie.genres) && movie.genres.length > 0
                      ? movie.genres
                          .map((g) => g.genre?.name || g.name || "Không rõ")
                          .join(", ")
                      : "Chưa phân loại"}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {totalPage > 1 && (
            <div className="flex justify-between items-center p-3 text-xs text-gray-400">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="hover:text-red-400 disabled:opacity-30"
              >
                ◀ Trước
              </button>
              <span>
                Trang {page}/{totalPage}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPage))}
                disabled={page === totalPage}
                className="hover:text-red-400 disabled:opacity-30"
              >
                Sau ▶
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
