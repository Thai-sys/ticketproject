"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Film, Users, Calendar, Clock } from "lucide-react";
import { toast } from "sonner";
import { getMovies } from "@/actions/movie-action";
import { getRooms } from "@/actions/room-action";
import { getCinemas } from "@/actions/cinema-action";
import { createShowtime } from "@/actions/showtime-action";
import { AvailableTimeSlotSelect } from "./timeslot-dropdown";

export function CreateShowtimeForm({ onClose, onSaved }) {
  const { handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      movieId: "",
      cinemaId: "",
      roomId: "",
      showDate: "",
      timeSlotId: "",
    },
  });

  const [loading, setLoading] = useState(false);
  const [movies, setMovies] = useState([]);
  const [cinemas, setCinemas] = useState([]);
  const [rooms, setRooms] = useState([]);

  const movieId = watch("movieId");
  const cinemaId = watch("cinemaId");
  const roomId = watch("roomId");
  const showDate = watch("showDate");
  const timeSlotId = watch("timeSlotId");

  // --- Load movies, cinemas, rooms ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Movies
        const moviesRes = await getMovies({ page: 1 });
        setMovies(moviesRes.data || []);

        // Cinemas: gọi vòng lặp để lấy hết danh sách
        let allCinemas = [];
        let currentPage = 1;
        let hasMore = true;
        while (hasMore) {
          const res = await getCinemas({ page: currentPage });
          const data = res?.data || [];
          allCinemas = [...allCinemas, ...data];
          if (data.length < 10) hasMore = false;
          else currentPage++;
        }
        setCinemas(allCinemas);

        // Rooms
        let allRooms = [];
        currentPage = 1;
        hasMore = true;
        while (hasMore) {
          const res = await getRooms({ page: currentPage });
          const data = res?.data || [];
          allRooms = [...allRooms, ...data];
          if (data.length < 10) hasMore = false;
          else currentPage++;
        }
        setRooms(allRooms);
      } catch (err) {
        console.error(err);
        toast.error("Không thể tải danh sách phim, rạp hoặc phòng");
      }
    };
    fetchData();
  }, []);

  const filteredRooms = rooms.filter(r => !cinemaId || r.cinemaId === Number(cinemaId));

  const FieldGroup = ({ label, icon: Icon, children, required = false }) => (
    <div className="space-y-1">
      <Label className="flex items-center gap-1 text-sm font-medium">
        {Icon && <Icon className="w-4 h-4 text-muted-foreground" />}
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>
      {children}
    </div>
  );

  const onSubmit = async (data) => {
    if (!data.movieId || !data.cinemaId || !data.roomId || !data.showDate || !data.timeSlotId) {
      toast.error("Vui lòng điền đầy đủ thông tin!");
      return;
    }

    const [year, month, day] = data.showDate.split("-").map(Number);
    const showDateObj = new Date(year, month - 1, day);

    const payload = {
      movieId: Number(data.movieId),
      roomId: Number(data.roomId),
      timeSlotId: Number(data.timeSlotId),
      showDate: showDateObj,
    };

    setLoading(true);
    try {
      const res = await createShowtime(payload);
      if (!res.ok) {
        toast.error(res.message || "Tạo suất chiếu thất bại!");
        return;
      }
      toast.success("Tạo suất chiếu thành công!");
      onSaved?.();
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra khi tạo suất chiếu!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-4 md:p-6 bg-background rounded-lg">
      {/* Movie */}
      <FieldGroup label="Phim" icon={Film} required>
        <Select
          value={movieId}
          onValueChange={(val) => {
            setValue("movieId", val);
            setValue("cinemaId", "");
            setValue("roomId", "");
            setValue("timeSlotId", "");
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn phim..." />
          </SelectTrigger>
          <SelectContent>
            {movies.map(m => <SelectItem key={m.movieId} value={m.movieId.toString()}>{m.title}</SelectItem>)}
          </SelectContent>
        </Select>
      </FieldGroup>

      {/* Cinema */}
      <FieldGroup label="Rạp" icon={Users} required>
        <Select
          value={cinemaId}
          onValueChange={(val) => {
            setValue("cinemaId", val);
            setValue("roomId", "");
            setValue("timeSlotId", "");
          }}
          disabled={!movieId}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn rạp..." />
          </SelectTrigger>
          <SelectContent>
            {cinemas.map(c => <SelectItem key={c.cinemaId} value={c.cinemaId.toString()}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </FieldGroup>

      {/* Room */}
      <FieldGroup label="Phòng" icon={Users} required>
        <Select
          value={roomId}
          onValueChange={(val) => {
            setValue("roomId", val);
            setValue("timeSlotId", "");
          }}
          disabled={!cinemaId}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn phòng..." />
          </SelectTrigger>
          <SelectContent>
            {filteredRooms.map(r => <SelectItem key={r.roomId} value={r.roomId.toString()}>{r.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </FieldGroup>

      {/* Show Date */}
      <FieldGroup label="Ngày chiếu" icon={Calendar} required>
        <Input
          type="date"
          value={showDate}
          onChange={e => {
            setValue("showDate", e.target.value);
            setValue("timeSlotId", "");
          }}
          disabled={!roomId}
        />
      </FieldGroup>

      {/* Timeslot */}
      <FieldGroup label="Khung giờ" icon={Clock} required>
        <AvailableTimeSlotSelect
          movieId={movieId}
          roomId={roomId}
          showDate={showDate}
          value={timeSlotId}
          onChange={val => setValue("timeSlotId", val)}
        />
      </FieldGroup>

      <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
        <Button variant="outline" onClick={onClose} type="button" disabled={loading}>Hủy</Button>
        <Button type="submit" disabled={loading}>{loading ? "Đang tạo..." : "Tạo suất chiếu"}</Button>
      </div>
    </form>
  );
}
