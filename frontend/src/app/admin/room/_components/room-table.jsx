"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

import { Edit, Plus, MapPin, Building, Maximize, Users } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { NavPagination } from "@/components/nav-pagination";
import { SearchBar } from "@/components/search-bar";

import EditRoomForm from "./edit-room-form";
import { CreateRoomForm } from "./create-room-form";
import { DeleteRoomButton } from "./delete-button";
import { FilterCinemaName } from "./filter-cinema-name";
import FilterStatus from "@/app/admin/_components/filter-status";
import IsActiveRoomButton from "./isActive-button";

const truncateText = (text, maxLength = 35) => {
  if (!text) return "—";
  return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
};

export default function RoomTable({ rooms = [], totalPage = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || ""; 
  const cinemaName = searchParams.get("cinemaName") || "";
  const page = Number(searchParams.get("page")) || 1;

  const [editingRoom, setEditingRoom] = useState(null);
  const [creatingRoom, setCreatingRoom] = useState(false);

  const handleRefresh = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page);
    router.replace(`/admin/room?${params.toString()}`);
  };

 

  return (
    <div className="space-y-6">
      
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-900/60 rounded-xl  ">
        <div className="flex flex-wrap items-center gap-3">
          <FilterCinemaName />
          <FilterStatus />
          <SearchBar
            placeholder="Tìm theo tên phòng..."
            isPagination
            pageCursor="1"
            className="w-full sm:w-[300px]"
          />
        </div>

        <Button
          variant="green"
          onClick={() => setCreatingRoom(true)}
          className="flex items-center gap-1 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Thêm phòng
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full table-auto divide-y divide-gray-700">
          <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs">
            <tr>
              <th className="px-6 py-3 text-left font-semibold min-w-[200px]">Phòng & Sức chứa</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[350px]">Rạp & Địa chỉ</th>
              <th className="px-6 py-3 text-center font-semibold min-w-[120px]">Trạng thái</th>
              <th className="px-6 py-3 text-center font-semibold w-[150px]"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700 text-gray-200">
            {rooms.length > 0 ? (
              rooms.map((room) => (
                <tr
                  key={room.roomId}
                  className="hover:bg-gray-700/50 transition duration-200"
                >
                  {/* Cột Tên phòng & Sức chứa */}
                  <td className="px-6 py-4">
                    <div className="flex flex-col space-y-1">
                      {/* Tên phòng */}
                      <p className="font-bold text-base text-white flex items-center gap-2" title={room.name}>
                        <Maximize className="w-4 h-4 text-indigo-400" />
                        {truncateText(room.name, 25)}
                      </p>
                      {/* Số ghế */}
                      <p className="text-sm text-gray-400 flex items-center gap-2 ml-6">
                        <Users className="w-3.5 h-3.5 text-orange-400" />
                        {room.capacity || 0} Ghế
                      </p>
                    </div>
                  </td>

                  {/* Cột Rạp & Địa chỉ */}
                  <td className="px-6 py-4">
                    <div className="flex flex-col space-y-1">
                      {/* Tên rạp */}
                      <p className="text-sm font-semibold text-gray-300 flex items-start gap-2" title={room.cinema?.name}>
                        <Building className="w-4 h-4 flex-shrink-0 text-yellow-400 mt-0.5" />
                        {truncateText(room.cinema?.name, 35)}
                      </p>
                      {/* Địa chỉ rạp */}
                      <p className="text-xs text-gray-400 flex items-start gap-2 ml-6" title={room.cinema?.address}>
                         <MapPin className="w-3 h-3 flex-shrink-0 text-red-400 mt-0.5" />
                        {truncateText(room.cinema?.address, 40)}
                      </p>
                    </div>
                  </td>

                  {/* Cột Trạng thái */}
                  <td className="px-6 py-4 text-center">
  <div
    className={`flex items-center justify-center gap-2 text-sm font-medium ${
      room.isActive ? "text-green-400" : "text-red-400"
    }`}
  >
    {room.isActive ? (
      <>
       
        Hoạt động
      </>
    ) : (
      <>
  
        Ngưng hoạt động
      </>
    )}
  </div>
</td>

                  
                  {/* Cột Hành động */}
                  <td className="px-6 py-4">
                    <div className="flex flex-row gap-2 items-center">
                      <Button
                        size="sm"
                        variant="yellow"
                        onClick={() => setEditingRoom(room)}
                        className="w-full justify-center"
                      >
                        <Edit className="w-4 h-4 mr-1" /> Sửa
                      </Button>

                      {/* Nếu phòng đang Hoạt động, hiển thị nút Ngưng hoạt động */}
                      {/* {room.isActive ? (
                        <IsActiveRoomButton
                          roomId={room.roomId}
                          isActive={room.isActive}
                          onUpdated={handleRefresh}
                          className="w-full justify-center"
                        />
                      ) : (
                        // Nếu phòng đang Ngưng hoạt động, hiển thị nút Xóa
                        <DeleteRoomButton
                          roomId={room.roomId}
                          onDeleted={handleRefresh}
                        />
                      )} */}
                      <IsActiveRoomButton
  roomId={room.roomId}
  isActive={room.isActive}
  onUpdated={handleRefresh}
  className="w-full justify-center"
/>

                    </div>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-center text-gray-500 py-10 italic"
                >
                  Không có phòng nào để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={(newPage) => {
                const params = new URLSearchParams(searchParams.toString());
                params.set("page", newPage);
                router.replace(`/admin/room?${params.toString()}`);
            }}
          />
        </div>
      )}

      {/* Modal edit + create */}
      {editingRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-4xl">
            <EditRoomForm
              room={editingRoom}
              onClose={() => setEditingRoom(null)}
              onSaved={() => {
                setEditingRoom(null);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}

      {creatingRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-4xl">
            <CreateRoomForm
              onClose={() => setCreatingRoom(false)}
              onSaved={() => {
                setCreatingRoom(false);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}