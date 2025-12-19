
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { SearchBar } from "@/components/search-bar";
import { NavPagination } from "@/components/nav-pagination";
import MovieDropdown from "@/app/_components/movie-dropdown";
import FilterDate from "./filter-date";
import FilterPaymentStatus from "./filter-payment-status";
import TicketRow from "./TicketRow"; 


export default function TicketTable({
  tickets = [],
  totalPage = 0,
  query: initialQuery = "",
  movieName: initialMovieName = "all",
  date: initialDate = "",
  paymentStatus: initialPaymentStatus = "all",
  page: initialPage = 1,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(initialQuery);
  const [movieName, setMovieName] = useState(initialMovieName);
  const [date, setDate] = useState(initialDate);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [page, setPage] = useState(initialPage);

  // Hàm cập nhật URL params (dùng useCallback để tối ưu)
  const updateParams = useCallback((newParams) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      // Logic xóa param nếu giá trị là 'all', '', hoặc null
      if (value === "all" || value === "" || value === null || value === initialPage) params.delete(key);
      else params.set(key, String(value));
    });
    // Đảm bảo trang luôn về 1 nếu thay đổi bất kỳ filter nào khác (trừ pagination)
    if (newParams.page === undefined) params.set("page", "1");
    else if (newParams.page === initialPage) params.delete("page"); // Xóa page=1 nếu đó là mặc định

    router.replace(`/admin/ticket?${params.toString()}`);
  }, [searchParams, router, initialPage]);


  // Effect để đồng bộ state với URL Search Params
  useEffect(() => {
    const currentQuery = searchParams.get("query") || "";
    const currentMovieName = searchParams.get("movieName") || "all";
    const currentDate = searchParams.get("date") || "";
    const currentPaymentStatus = searchParams.get("paymentStatus") || "SUCCESS"; // Đặt mặc định là SUCCESS
    const currentPage = Number(searchParams.get("page")) || 1;

    setQuery(currentQuery);
    setMovieName(currentMovieName);
    setDate(currentDate);
    setPaymentStatus(currentPaymentStatus);
    setPage(currentPage);

    // Xử lý mặc định paymentStatus = "SUCCESS"
    if (!searchParams.get("paymentStatus")) {
      updateParams({ paymentStatus: "SUCCESS", page: currentPage });
    }
  }, [searchParams, updateParams]);


  const handleSearch = () => updateParams({ query, page: 1 });
  const handleMovieChange = (v) => { setMovieName(v); updateParams({ movieName: v, page: 1 }); };
  const handleDateChange = (v) => { setDate(v); updateParams({ date: v, page: 1 }); };
  const handleStatusChange = (v) => { setPaymentStatus(v); updateParams({ paymentStatus: v, page: 1 }); };
  const handlePageChange = (newPage) => { setPage(newPage); updateParams({ page: newPage }); };

 
  const TableHeader = () => (
    <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs sticky top-0 z-10">
      <tr>
        <th className="px-6 py-3 text-left font-semibold min-w-[200px]">Phim & Suất chiếu</th>
        <th className="px-6 py-3 text-left font-semibold min-w-[200px]">Khách hàng & Booking ID</th>
        <th className="px-6 py-3 text-left font-semibold min-w-[150px]">Ghế & Combo</th>
        <th className="px-6 py-3 text-right font-semibold min-w-[120px]">Tổng giá vé</th>
        <th className="px-6 py-3 text-right font-semibold min-w-[120px]">Giảm giá</th>
        <th className="px-6 py-3 text-right font-bold text-green-400 min-w-[180px]">Tổng thanh toán</th>
        <th className="px-6 py-3 text-center font-semibold min-w-[120px] whitespace-nowrap">Trạng thái</th>
      </tr>
    </thead>
  );

  const TableBody = () => (
    <tbody className="divide-y divide-gray-700 text-gray-200">
      {tickets.length > 0 ? (
        tickets.map((t, index) => <TicketRow key={t.bookingId || index} ticket={t} />)
      ) : (
        <tr>
          <td colSpan={7} className="text-center text-gray-500 py-10 italic">
            Không có vé nào để hiển thị
          </td>
        </tr>
      )}
    </tbody>
  );

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        {/* Search Bar */}
        <div className="flex-shrink-0 w-full sm:w-[300px]">
          <SearchBar
            placeholder="Tìm kiếm theo email/tên khách hàng..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onSearch={handleSearch}
            isPagination
            pageCursor="1"
            className="w-full"
          />
        </div>
        {/* Dropdowns */}
        <div className="flex flex-wrap gap-3 items-center">
          <MovieDropdown
            value={movieName}
            placeholder="Lọc theo Phim..."
            onChange={handleMovieChange}
          />
          <FilterDate
            value={date}
            onChange={handleDateChange}
          />
          <FilterPaymentStatus
            value={paymentStatus}
            placeholder="Lọc theo Trạng thái..."
            onChange={handleStatusChange}
          />
        </div>
      </div>

      {/* Table Container */}
<div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full table-auto divide-y divide-gray-700">
          <TableHeader />
          <TableBody />
        </table>
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            currentPage={page}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}