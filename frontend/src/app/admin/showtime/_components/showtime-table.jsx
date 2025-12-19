"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Users, Clock, Calendar, MapPin, Film, Ticket } from "lucide-react";
import { NavPagination } from "@/components/nav-pagination";
import { SearchBar } from "@/components/search-bar";
import { FilterDate } from "./filter-date";
import { FilterCinema } from "./filter-cinema-name";
import { FilterRoom } from "./filter-room-name";
import { CreateShowtimeForm } from "./create-showtime-form";
import { DeleteShowtimeButton } from "./delete-button";
import { ShowtimeBookingInfo } from "./ShowtimeBookingInfo";

const truncateText = (text, max = 40) =>
  text?.length > max ? text.slice(0, max) + "..." : text || "—";

export default function ShowtimeTable({ showtimes = [], totalPage = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [creatingShowtime, setCreatingShowtime] = useState(false);
  const [detailShowtime, setDetailShowtime] = useState(null);

  const handleRefresh = () => {
    const params = new URLSearchParams(searchParams);
    router.replace(`/admin/showtime?${params.toString()}`);
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage);
    router.replace(`/admin/showtime?${params.toString()}`);
  };

  const calculateBookingProgress = (booked, available) => {
    const total = booked + available;
    return total === 0 ? 0 : Math.round((booked / total) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Hàng 1: Filters ngang */}
      <div className="flex flex-wrap items-center gap-3">
        <FilterDate />
        <FilterCinema />
        <FilterRoom />
      </div>

      {/* Hàng 2: Search + Add Button */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex-1 min-w-[220px] max-w-[400px]">
          <SearchBar
            placeholder="Tìm theo tên phim..."
            isPagination
            pageCursor="1"
            className="w-full"
          />
        </div>
        <div className="flex justify-end min-w-[150px]">
          <Button
            variant="green"
            onClick={() => setCreatingShowtime(true)}
            className="flex items-center gap-1 justify-center w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" /> Thêm suất chiếu
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-950/90 text-gray-200 uppercase text-xs">
            <tr>
               {/* <th className="px-6 py-3 text-left font-semibold w-[25%] ">
           ID
              </th> */}
              <th className="px-6 py-3 text-left font-semibold w-[25%] min-w-[150px]">
                Thông tin Phim
              </th>
              <th className="px-6 py-3 text-left font-semibold w-[20%] min-w-[50px]">
                Địa điểm
              </th>
              <th className="px-6 py-3 text-left font-semibold w-[15%] min-w-[120px]">
                Thời gian
              </th>
              <th className="px-6 py-3 text-left font-semibold w-[20%] min-w-[180px]">
                Trạng thái đặt vé
              </th>
              <th className="px-6 py-3 text-center font-semibold w-[10%] min-w-[180px]">
                Số lượng đặt
              </th>
              <th className="px-6 py-3 text-center font-semibold w-[10%] min-w-[120px]"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700 text-gray-200">
            {showtimes.length > 0 ? (
              showtimes.map((s) => {
                const booked = s.stats?.booked || 0;
                const available = s.stats?.available || 0;
                const progress = calculateBookingProgress(booked, available);
                const totalBookings = s.bookings?.length || 0;

                return (
                  <tr
                    key={s.showtimeId}
                    className="hover:bg-gray-700/50 transition duration-200"
                  >
                    {/* <td className="px-6 py-3 text-gray-400 font-mono text-sm">
    {s.showtimeId}
  </td> */}
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <Film className="w-4 h-4 text-indigo-400" />
          
                        <span
                          className="font-semibold text-white"
                          title={s.movie?.title}
                        >
                          {truncateText(s.movie?.title)}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-3">
                      <p className="text-sm font-medium text-gray-200 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-red-400" />
                        {s.room?.cinema?.name || "—"}
                      </p>
                      <p className="text-xs text-gray-500 ml-4">
                        Phòng: {s.room?.name || "—"}
                      </p>
                    </td>

                   <td className="px-6 py-3">
  <p className="text-sm font-medium text-white flex items-center gap-1">
    <Clock className="w-3 h-3 text-green-400" />
    {new Date(s.timeSlot?.startTime).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    })}
  </p>
  <p className="text-xs text-gray-400 ml-4 flex items-center gap-1">
    <Calendar className="w-3 h-3 text-gray-500" />
    {new Date(s.showDate).toLocaleDateString("vi-VN")}
  </p>
</td>


                    <td className="px-6 py-3">
                      <div className="text-sm font-semibold">
                        Vé đã bán:{" "}
                        <span className="text-yellow-400">{booked}</span> /{" "}
                        {booked + available}
                      </div>
                      <div className="w-full bg-gray-600 rounded-full h-2 mt-1">
                        <div
                          className={`h-2 rounded-full ${
                            progress >= 75
                              ? "bg-red-500"
                              : progress >= 50
                              ? "bg-orange-400"
                              : "bg-green-500"
                          }`}
                          style={{ width: `${progress}%` }}
                          title={`${progress}% đã được bán`}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Còn trống: {available} ghế
                      </p>
                    </td>

                    <td className="px-6 py-3 text-center">
                      <div className="text-lg font-bold text-blue-400 flex items-center justify-center gap-1">
                        <Ticket className="w-4 h-4" />
                        {totalBookings}
                      </div>
                      <p className="text-xs text-gray-500 italic">đơn đặt</p>
                    </td>

                    <td className="px-6 py-3 flex justify-center gap-2">
                      <Button
                        size="sm"
                        variant="blue"
                        className="flex items-center gap-1"
                        title="Xem chi tiết người đặt"
                        onClick={() => setDetailShowtime(s)}
                      >
                        <Users className="w-4 h-4" />
                      </Button>
                      <DeleteShowtimeButton
                        showtimeId={s.showtimeId}
                        onDeleted={handleRefresh}
                      />
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="text-center text-gray-500 py-10 italic"
                >
                  Không có suất chiếu nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {creatingShowtime && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-4xl">
            <CreateShowtimeForm
              onClose={() => setCreatingShowtime(false)}
              onSaved={() => {
                setCreatingShowtime(false);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}

      {detailShowtime && (
        <ShowtimeBookingInfo
          showtime={detailShowtime}
          onClose={() => setDetailShowtime(null)}
        />
      )}
    </div>
  );
}
