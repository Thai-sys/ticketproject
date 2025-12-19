"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Tag, Maximize, Edit } from "lucide-react";

import { NavPagination } from "@/components/nav-pagination";
import { FilterCinemaName } from "./filter-cinema-name";
import { FilterRoomName } from "./filter-room-name";
import { CreateSeatForm } from "./create-seat-form";
import DeleteSeatForm from "./delete-seat-form";
import EditSeatForm from "./edit-seat-form";
import SeatActiveButton from "./isActive-button";

const renderStatus = (isActive) => {
  return (
    <span
      className={`text-sm font-medium ${
        isActive ? "text-green-400" : "text-red-400"
      }`}
    >
      {isActive ? "Hoạt động" : "Ngưng hoạt động"}
    </span>
  );
};

export default function SeatTable({ seats = {}, totalPage = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Lấy params từ URL
  const page = Number(searchParams.get("page")) || 1;

  // State điều khiển modal
  const [creatingSeat, setCreatingSeat] = useState(false);
  const [deletingSeat, setDeletingSeat] = useState(false);
  const [editingSeat, setEditingSeat] = useState(null);

 
  const handleRefresh = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page);
    router.replace(`/admin/seat?${params.toString()}`);
  };

  const hasData =
    seats &&
    Object.keys(seats).length > 0 &&
    Object.values(seats).some((rooms) => rooms && Object.keys(rooms).length > 0);

  return (
    <div className="space-y-6">
      {/*  HEADER + FILTER  */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-900/60 rounded-xl">
        {/* Bộ lọc */}
        <div className="flex flex-wrap items-center gap-3">
          <FilterCinemaName />
          <FilterRoomName />
        </div>

        {/* Nút hành động */}
        <div className="flex items-center gap-3">
          <Button
            variant="green"
            onClick={() => setCreatingSeat(true)}
            className="flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Thêm ghế
          </Button>

          <Button
            variant="destructive"
            size="sm"
            disabled={!hasData}
            onClick={() => setDeletingSeat(true)}
            className="flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" /> Xóa ghế
          </Button>
        </div>
      </div>

      {/*  TABLE  */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        {!hasData ? (
          <div className="text-center text-gray-500 py-10 italic">
            Không có ghế nào để hiển thị
          </div>
        ) : (
          <table className="min-w-full table-auto divide-y divide-gray-700">
            <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs">
              <tr>
                <th className="px-6 py-3 text-left min-w-[200px]">Rạp chiếu</th>
                <th className="px-6 py-3 text-left min-w-[200px]">Phòng</th>
                <th className="px-6 py-3 text-center min-w-[100px]">Hàng</th>
                <th className="px-6 py-3 text-center min-w-[100px]">Số ghế</th>
                <th className="px-6 py-3 text-center min-w-[150px]">Loại</th>
                <th className="px-6 py-3 text-center min-w-[120px]">Trạng thái</th>
                <th className="px-6 py-3 text-center w-[140px]"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-700 text-gray-200">
              {Object.entries(seats).map(([cinema, rooms]) => (
                <React.Fragment key={cinema}>
                  {/*  Dòng tên rạp  */}
                  <tr className="bg-gray-900/60">
                    <td colSpan={7} className="px-6 py-3 font-bold text-lg text-indigo-400">
                      {cinema}
                    </td>
                  </tr>

                  {Object.entries(rooms).map(([room, seatList]) => (
                    <React.Fragment key={room}>
                      {/*  Dòng tên phòng  */}
                      <tr className="bg-gray-800/70">
                        <td></td>
                        <td
                          colSpan={6}
                          className="px-6 py-2 font-semibold text-yellow-400 flex items-center gap-2"
                        >
                          <Maximize className="w-4 h-4" />
                          {room}
                        </td>
                      </tr>

                      {/*  Danh sách ghế */}
                      {seatList.map((seat) => (
                        <tr
                          key={seat.seatId}
                          className="hover:bg-gray-700/50 transition"
                        >
                          <td className="px-6 py-3" />
                          <td className="px-6 py-3" />

                          <td className="px-6 py-3 text-center font-medium text-white">
                            {seat.row}
                          </td>
                          <td className="px-6 py-3 text-center font-medium text-white">
                            {seat.seatNumber}
                          </td>

                          {/* Loại ghế */}
                          <td className="px-6 py-3 text-center">
                            <span className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                              <Tag className="w-3 h-3" />
                              {seat.seatType}
                            </span>
                          </td>

                          {/* Trạng thái */}
                          <td className="px-6 py-3 text-center">
                            {renderStatus(seat.isActive)}
                          </td>

                          {/* Hành động */}
                          <td className="px-6 py-3">
                            <div className="flex justify-center gap-2">
                              <Button
                                size="sm"
                                variant="yellow"
                                onClick={() => setEditingSeat(seat)}
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Sửa
                              </Button>

                              <SeatActiveButton
                                seat={seat}
                                onUpdated={handleRefresh}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/*  PAGINATION  */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={(newPage) => {
              const params = new URLSearchParams(searchParams.toString());
              params.set("page", newPage);
              router.replace(`/admin/seat?${params.toString()}`);
            }}
          />
        </div>
      )}

      {/*  MODALS  */}
      {creatingSeat && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl max-w-3xl w-full">
            <CreateSeatForm
              onClose={() => setCreatingSeat(false)}
              onSaved={() => {
                setCreatingSeat(false);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}

      {deletingSeat && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl max-w-4xl w-full">
            <DeleteSeatForm
              seats={Object.values(seats).flatMap((r) =>
                Object.values(r).flat()
              )}
              onClose={() => setDeletingSeat(false)}
              onDeleted={() => {
                setDeletingSeat(false);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}

      {editingSeat && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <EditSeatForm
            seat={editingSeat}
            onClose={() => setEditingSeat(null)}
            onUpdated={() => {
              setEditingSeat(null);
              handleRefresh();
            }}
          />
        </div>
      )}
    </div>
  );
}
