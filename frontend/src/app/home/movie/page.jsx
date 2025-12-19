"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getMovies } from "@/actions/movie-action";
import MovieTable from "./_components/movie-table";
import { NavPagination } from "@/components/nav-pagination";
import { MovieFilterStatus } from "./_components/filter-watched";
import { FilterGenre } from "./_components/filter-genre";

export default function MoviesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const currentPage = Number(searchParams.get("page")) || 1;
  const status = searchParams.get("status") || null;
  const genres = searchParams.get("genres") || null;

  const [movies, setMovies] = useState([]);
  const [totalPage, setTotalPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const res = await getMovies({ page: currentPage, status, genres });
      if (res?.data) {
        setMovies(res.data.data || res.data || []);
        setTotalPage(res.data.totalPage || res.totalPage || 1);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách phim:", err);
      setError("Không thể tải danh sách phim.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, [currentPage, status, genres]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-10 px-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">

        {/* Header */}
        <div className="text-center space-y-2">
          {/* <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400 drop-shadow-lg">
            Danh Sách Phim
          </h1> */}
      
        </div>

        {/* Bộ lọc */}
        <div className="sticky top-4 z-20 bg-gray-900/80 backdrop-blur-md border border-red-800/30 rounded-2xl shadow-lg p-4 flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Trạng thái phim */}
          <MovieFilterStatus />

          {/* Thể loại phim */}
          <div className="flex items-center gap-2">
            {/* <span className="text-gray-200 font-semibold">Thể loại:</span> */}
            <FilterGenre
              onSelectGenre={(value) => {
                const params = new URLSearchParams(searchParams);
                if (!value) {
                  params.delete("genres");
                } else {
                  params.set("genres", value);
                }
                router.push(`?${params.toString()}`, { scroll: false });
              }}
            />
          </div>
        </div>

        {/* Nội dung chính */}
        <div className="bg-gray-900/60 backdrop-blur-md border border-red-800/20 rounded-2xl shadow-[0_0_30px_-10px_rgba(255,0,0,0.4)] p-6 flex flex-col gap-6 min-h-[600px]">
          {/* Table / Loading */}
          {loading ? (
            <div className="flex flex-col gap-4 justify-center items-center min-h-[400px] opacity-60">
              <p className="text-gray-400 text-lg animate-pulse">Đang tải danh sách phim...</p>
              <div className="w-full space-y-2">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div key={idx} className="h-6 bg-gray-700 rounded animate-pulse" />
                ))}
              </div>
            </div>
          ) : error ? (
            <p className="text-red-500 text-center text-lg">{error}</p>
          ) : (
            <MovieTable movies={movies} />
          )}

          {/* Pagination */}
          {!loading && totalPage > 1 && (
            <div className="mt-4">
              <NavPagination totalPage={totalPage} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
