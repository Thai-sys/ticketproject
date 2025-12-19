"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getCinemas } from "@/actions/cinema-action";
import { getRooms } from "@/actions/room-action";
import { getSeats, deleteSeat } from "@/actions/seat-action";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export default function DeleteSeatForm({ onClose, onDeleted }) {
  const [cinemas, setCinemas] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [seats, setSeats] = useState({});

  const [cinemaName, setCinemaName] = useState("");
  const [roomName, setRoomName] = useState("");

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false); // state modal xác nhận

  //  Lấy tất cả rạp
  useEffect(() => {
    const fetchAllCinemas = async () => {
      try {
        setLoading(true);
        let allCinemas = [];
        let currentPage = 1;
        let hasMore = true;

        while (hasMore) {
          const res = await getCinemas({ page: currentPage, search: "" });
          const data = res?.data || [];
          allCinemas = [...allCinemas, ...data];
          if (data.length < 10) hasMore = false;
          else currentPage++;
        }

        const unique = Array.from(
          new Map(allCinemas.map((c) => [c.cinemaId, c])).values()
        );

        setCinemas(unique);
      } catch {
        toast.error("Không thể tải danh sách rạp!");
      } finally {
        setLoading(false);
      }
    };
    fetchAllCinemas();
  }, []);

  //  Lấy tất cả phòng của rạp
  useEffect(() => {
    if (!cinemaName) {
      setRooms([]);
      setRoomName("");
      return;
    }

    const fetchAllRooms = async () => {
      try {
        setLoading(true);
        let allRooms = [];
        let currentPage = 1;
        let hasMore = true;

        while (hasMore) {
          const res = await getRooms({ cinemaName, page: currentPage, search: "" });
          const data = res?.data || [];
          allRooms = [...allRooms, ...data];
          if (data.length < 10) hasMore = false;
          else currentPage++;
        }

        setRooms(allRooms);
      } catch {
        toast.error("Không thể tải danh sách phòng!");
      } finally {
        setLoading(false);
      }
    };
    fetchAllRooms();
  }, [cinemaName]);

  //  Khi chọn phòng => load ghế
 useEffect(() => {
  if (!cinemaName || !roomName) {
    setSeats({});
    return;
  }

  const fetchAllSeats = async () => {
    try {
      setLoading(true);
      let allSeats = {};
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const res = await getSeats({ cinemaName, roomName, page });
        const data = res?.data || {};

        // merge data từ page mới vào allSeats
        for (const [c, roomsObj] of Object.entries(data)) {
          allSeats[c] ??= {};
          for (const [r, seatsArr] of Object.entries(roomsObj)) {
            allSeats[c][r] = [...(allSeats[c][r] || []), ...seatsArr];
          }
        }

        // kiểm tra xem page này có < 10 ghế thì hết
        const seatsCount = Object.values(data).reduce(
          (acc, roomsObj) =>
            acc + Object.values(roomsObj).reduce((a, s) => a + s.length, 0),
          0
        );

        if (seatsCount < 10) hasMore = false;
        else page++;
      }

      setSeats(allSeats);
    } catch {
      toast.error("Không thể tải danh sách ghế!");
    } finally {
      setLoading(false);
    }
  };

  fetchAllSeats();
}, [cinemaName, roomName]);

  const handleSelect = (id) => {
    setSelectedSeats((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleDelete = async () => {
    if (selectedSeats.length === 0) {
      toast.warning("Vui lòng chọn ít nhất 1 ghế!");
      return;
    }
    setConfirmOpen(true); // mở modal xác nhận
  };

  const confirmDelete = async () => {
    setConfirmOpen(false);
    try {
      setLoading(true);
      for (const id of selectedSeats) {
        const res = await deleteSeat(id);

if (!res.success) {
  toast.warning(res.message);
} else {
  toast.success(res.message);
}
        
      }

      onDeleted?.();
      onClose?.();
    } catch {
      toast.error(res.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-semibold text-white">Xóa ghế</h2>

      {/* 🔹 Bộ lọc rạp + phòng */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select value={cinemaName} onValueChange={setCinemaName}>
          <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
            <SelectValue placeholder="Chọn rạp chiếu" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
            {cinemas.map((c) => (
              <SelectItem key={c.cinemaId} value={c.name}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={roomName}
          onValueChange={setRoomName}
          disabled={!cinemaName}
        >
          <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
            <SelectValue placeholder={cinemaName ? "Chọn phòng chiếu" : "Chọn rạp trước"} />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
            {rooms.map((r) => (
              <SelectItem key={r.roomId} value={r.name}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 🔹 Danh sách ghế */}
      <div className="max-h-80 overflow-y-auto border border-gray-700 rounded-xl p-4 bg-gray-800">
        {loading ? (
          <p className="text-center text-gray-400 py-6">Đang tải ghế...</p>
        ) : Object.keys(seats).length > 0 ? (
          <table className="min-w-full text-gray-200 text-sm">
            <thead className="text-left text-gray-400 border-b border-gray-700">
              <tr>
                <th className="py-2 px-2">Chọn</th>
                <th className="py-2 px-2">Hàng</th>
                <th className="py-2 px-2">Số ghế</th>
                <th className="py-2 px-2">Loại ghế</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(seats).map(([cinema, roomsObj]) =>
                Object.entries(roomsObj).map(([room, seatArray]) =>
                  seatArray.map((seat) => (
                    <tr key={seat.seatId} className="border-b border-gray-700 hover:bg-gray-700/40 transition">
                      <td className="py-2 px-2">
                        <input
                          type="checkbox"
                          checked={selectedSeats.includes(seat.seatId)}
                          onChange={() => handleSelect(seat.seatId)}
                        />
                      </td>
                      <td className="py-2 px-2">{seat.row}</td>
                      <td className="py-2 px-2">{seat.seatNumber}</td>
                      <td className="py-2 px-2">{seat.seatType}</td>
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        ) : (
          <p className="text-center text-gray-500 py-6">Không có ghế nào để hiển thị</p>
        )}
      </div>

      {/* 🔹 Nút hành động */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button
          type="button"
         
          disabled={loading || selectedSeats.length === 0}
          onClick={handleDelete}
        >
          {loading ? "Đang xóa..." : `Xóa (${selectedSeats.length}) ghế`}
        </Button>
      </div>

      {/*  Modal xác nhận */}
      {confirmOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-gray-800 p-6 rounded-xl space-y-4 text-white">
            <p>Bạn có chắc muốn xóa {selectedSeats.length} ghế đã chọn?</p>
            <div className="flex justify-end gap-3">
              <Button  onClick={confirmDelete}>Xác nhận</Button>
              <Button variant="outline" onClick={() => setConfirmOpen(false)}>Hủy</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
