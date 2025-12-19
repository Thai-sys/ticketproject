"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Trash, Edit, Plus, Clock, Calendar, Star, Film, User, TrendingUp } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import EditMovieForm from "./edit-movie-form";
import { CreateMovieForm } from "./create-movie-form";
import { NavPagination } from "@/components/nav-pagination";
import { SearchBar } from "@/components/search-bar";
import FilterDate from "./filter-date";
import UploadImage from "./upload-image";
import { DeleteButton } from "./delete-button";
import { Badge } from "@/components/ui/badge"; 

// Hàm utility: Rút gọn văn bản
const truncateText = (text, maxLength = 25) => {
  if (!text) return "—";
  return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
};

// Hàm utility: Định dạng ngày
const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("vi-VN");
};

export default function MovieTable({ movies = [], totalPage = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("query") || "");
  const [date, setDate] = useState(searchParams.get("date") || "");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [editingMovie, setEditingMovie] = useState(null);
  const [creatingMovie, setCreatingMovie] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get("query") || "");
    setDate(searchParams.get("date") || "");
    setPage(Number(searchParams.get("page")) || 1);
  }, [searchParams]);

  const updateParams = (newParams) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      if (!value || value === "all") params.delete(key);
      else params.set(key, value);
    });
    router.replace(`/admin/movie?${params.toString()}`);
  };

  const handleRefresh = () => {
    updateParams({ page, query, date });
  };
  

  // Hàm lấy Tên ngày trong tuần 
  const getReleaseDay = (dateStr) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleDateString("vi-VN", { weekday: 'long' });
  };

  return (
    <div className="space-y-6">
      
      {/* Filters  */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-900/60 rounded-xl ">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full">
          <SearchBar
            placeholder="Tìm theo tên phim..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onSearch={() => updateParams({ query, page: 1 })}
            isPagination
            pageCursor="1"
            className="w-full sm:w-[300px]"
          />
          <FilterDate
            value={date}
            onChange={(v) => { setDate(v); updateParams({ date: v, page: 1 }); }}
          />
        </div>
        <Button
          variant="green"
          onClick={() => setCreatingMovie(true)}
          className="flex items-center gap-1 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Thêm phim
        </Button>
      </div>

      {/* Table - Redesign with new columns */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full table-auto divide-y divide-gray-700">
          <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs">
            <tr>
              <th className="px-6 py-3 text-left font-semibold min-w-[280px]">Phim & Chi tiết</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[180px]">Ngày phát hành</th> 
              <th className="px-6 py-3 text-left font-semibold min-w-[180px]">Đội ngũ sản xuất</th>
              <th className="px-6 py-3 text-center font-semibold w-[200px]"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700 text-gray-200">
            {movies.length > 0 ? (
              movies.map((movie) => (
               
                <tr key={movie.movieId} className="hover:bg-gray-700/50 transition duration-200">
                  
                  {/*  Chi tiết */}
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-4">
                      {/* Poster */}
                      {movie.poster ? (
                        <img
                          src={`http://localhost:5000/uploads/Poster/${movie.poster}`}
                          alt={movie.title}
                          className="w-14 h-20 object-cover rounded-md flex-shrink-0 border border-indigo-500/50"
                        />
                      ) : (
                        <div className="w-14 h-20 bg-gray-700 rounded-md flex-shrink-0 flex items-center justify-center text-gray-500">
                          <Film className="w-6 h-6" />
                        </div>
                      )}
                      
                      {/* Tên phim và Rating/Thời lượng */}
                      <div>
                        <p className="font-bold text-lg text-white mb-1">
                          {truncateText(movie.title, 30)}
                        </p>

                        <div className="flex items-center text-sm text-gray-400 gap-3 mt-1">
                          
                          
                          {/* Thời lượng */}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-red-400" />
                            {movie.duration ? `${movie.duration} phút` : "—"}
                          </span>
                        </div>
                        
                        {/* Genre */}
<p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
  <TrendingUp className="w-3 h-3 text-pink-400" />
  <span className="font-medium text-gray-400">Thể loại:</span> 
  {movie.genres && movie.genres.length > 0 
    ? movie.genres.map(g => g.genre?.name || g).join(", ")
    : "N/A"
  }
</p>

                      </div>
                    </div>
                  </td>

                  {/* Ngày phát hành*/}
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {/* Date */}
                      <p className="text-base font-semibold text-white flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-blue-400" />
                        {formatDate(movie.releaseDate)}
                      </p>
                      {/* Ngày trong tuần (Release Day) */}
                      {/* <p className="text-sm text-gray-400 italic ml-5">
                        {getReleaseDay(movie.releaseDate)}
                      </p> */}
                    </div>
                  </td>

                  {/* Đội ngũ sản xuất  */}
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-sm text-gray-300 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-green-400" />
                        <span className="font-medium text-white">Đạo diễn:</span> {truncateText(movie.directors, 15)}
                      </p>
                      <p className="text-sm text-gray-400 flex items-center gap-1">
                        <span className="font-medium text-gray-300">Diễn viên:</span> {truncateText(movie.actors, 15)}
                      </p>
                    </div>
                  </td>

                  {/* Cột Hành động */}
                  <td className="px-6 py-4">
  <div className="flex flex-row gap-2 justify-center">
    <Button size="sm" variant="yellow" onClick={() => setEditingMovie(movie)}>
      <Edit className="w-4 h-4 mr-1" /> Sửa
    </Button>
    <UploadImage movieId={movie.movieId} onUploaded={handleRefresh} />
    <DeleteButton movieId={movie.movieId} onDeleted={handleRefresh} />
  </div>
</td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-gray-500 py-10 italic">
                  Không có phim nào để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination  */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={(newPage) => updateParams({ page: newPage })}
          />
        </div>
      )}

      {/* Edit Modal  */}
      {editingMovie && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-xl shadow-xl w-full max-w-6xl">
            <EditMovieForm
              movie={editingMovie}
              onClose={() => setEditingMovie(null)}
              onSaved={() => { setEditingMovie(null); handleRefresh(); }} 
            />
          </div>
        </div>
      )}

      {/* Create Modal  */}
      {creatingMovie && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-xl shadow-xl w-full max-w-6xl">
            <CreateMovieForm
              onClose={() => setCreatingMovie(false)}
              onSaved={() => { setCreatingMovie(false); handleRefresh(); }}
            />
          </div>
        </div>
      )}
    </div>
  );
}