
"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getTicketsByUser } from "@/actions/ticket-action";
import { NavPagination } from "@/components/nav-pagination";
import TicketTable from "./_components/ticket-table";

export default function MyTicketsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Lấy page + watched
  const currentPage = Number(searchParams.get("page")) || 1;
  const watchedParam = searchParams.get("watched");

  const [tickets, setTickets] = useState([]);
  const [totalPage, setTotalPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // redirect mặc định watched = false nếu chưa có
  useEffect(() => {
    if (watchedParam === null) {
      const params = new URLSearchParams(searchParams);
      params.set("watched", "false"); // đặt mặc định là false
      router.replace(`?${params.toString()}`);
    }
  }, [watchedParam, searchParams, router]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await getTicketsByUser({ page: currentPage, watched: watchedParam });
      console.log(res)
      setTickets(res?.data || []);
      setTotalPage(res?.totalPage || 1);
    } catch (err) {
      console.error("Lỗi khi tải vé:", err);
      setError("Không thể tải vé của bạn.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (watchedParam !== null) fetchTickets();
  }, [currentPage, watchedParam]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black py-10 px-4">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        {/* Header */}
        <div className="text-center">
          {/* <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">
            Vé của tôi
          </h1> */}
          <p className="text-gray-400 mt-2">
            Các vé xem phim bạn đã đặt gần đây (trong 15 ngày kể từ ngày chiếu)
          </p>
        </div>

        {/* Nội dung chính */}
        <div className="relative bg-gray-900/70 backdrop-blur-md border border-red-800/30 shadow-[0_0_25px_-5px_rgba(255,0,0,0.3)] rounded-2xl p-6 transition-all duration-300 hover:shadow-red-800/50 min-h-[400px]">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-2xl z-10">
              <p className="text-gray-300 animate-pulse">Đang tải vé...</p>
            </div>
          )}

          {!error ? <TicketTable tickets={tickets} /> : <p className="text-red-500 text-center">{error}</p>}

          {!loading && totalPage > 1 && (
            <div className="mt-6">
              <NavPagination totalPage={totalPage} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
