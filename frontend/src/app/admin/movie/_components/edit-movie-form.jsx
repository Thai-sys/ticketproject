"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { updateMovie } from "@/actions/movie-action";
import { Label } from "@/components/ui/label";
import { FileText, Calendar, Clock, Film, Star, User, Users, Link } from "lucide-react";
import GenresDropdown from "./genres-dropdown";

export default function EditMovieForm({ movie = {}, onClose, onSaved }) {
  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      title: movie.title || "",
      description: movie.description || "",
      duration: movie.duration || 90,
      releaseDate: movie.releaseDate ? new Date(movie.releaseDate).toISOString().slice(0, 10) : "",
      age: movie.age || "",
      actors: Array.isArray(movie.actors) ? movie.actors.join(", ") : movie.actors || "",
      directors: Array.isArray(movie.directors) ? movie.directors.join(", ") : movie.directors || "",
      video: movie.video || "",
      genres: movie.genres ? movie.genres.map(g => g.genre?.name || g).join(", ") : "",
    },
  });

  const [loading, setLoading] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState(
    movie.genres ? movie.genres.map((g) => g.genre?.name || g) : []
  );

  const onSubmit = async (data) => {
    if (!movie.movieId) {
      toast.error("Không thể tạo mới. Chỉ được cập nhật phim hiện có.");
      return;
    }

    try {
      setLoading(true);

      const durationNum = data.duration ? Number(data.duration) : 0;
      if (isNaN(durationNum) || durationNum <= 0) {
        toast.error("Thời lượng phải là số lớn hơn 0");
        setLoading(false);
        return;
      }

      let releaseDateISO = undefined;
      if (data.releaseDate) {
        const dt = new Date(data.releaseDate);
        if (isNaN(dt.getTime())) {
          toast.error("Ngày phát hành không hợp lệ");
          setLoading(false);
          return;
        }
        releaseDateISO = dt.toISOString();
      }

      const genresArray = selectedGenres.length > 0 ? selectedGenres : [];

      const payload = {
        title: data.title || undefined,
        description: data.description || undefined,
        duration: durationNum,
        releaseDate: releaseDateISO || undefined,
        age: data.age || undefined,
        actors: data.actors || undefined,
        directors: data.directors || undefined,
        genres: genresArray,
        video: data.video || undefined,
      };

      const res = await updateMovie(movie.movieId, payload);
      if (!res.ok) {
        toast.error(res.message || "Có lỗi xảy ra!");
        return;
      }

      toast.success("Cập nhật phim thành công!");
      reset();
      onSaved?.();
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra khi cập nhật phim!");
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-4 md:p-6 bg-background rounded-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <FieldGroup label="Tên phim" icon={Film} required>
          <Input {...register("title", { required: true })} placeholder="Nhập tên phim..." />
          {errors.title && <p className="text-red-500 text-xs mt-1">Tên phim là bắt buộc.</p>}
        </FieldGroup>

        <FieldGroup label="Thời lượng (phút)" icon={Clock}>
          <Input type="number" {...register("duration", { valueAsNumber: true, min: 1 })} placeholder="" min="1" />
        </FieldGroup>

        <FieldGroup label="Ngày phát hành" icon={Calendar}>
          <Input type="date" {...register("releaseDate")} />
        </FieldGroup>

        <FieldGroup label="Độ tuổi" icon={Users}>
          <Input {...register("age")} placeholder="P, K, T13, C18,..." />
        </FieldGroup>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <FieldGroup label="Diễn viên" icon={User}>
          <Input {...register("actors")} placeholder="Nhập tên diễn viên" />
        </FieldGroup>

        <FieldGroup label="Đạo diễn" icon={User}>
          <Input {...register("directors")} placeholder="Nhập tên đạo diễn" />
        </FieldGroup>
      </div>

      <FieldGroup label="Thể loại" icon={Star}>
        <GenresDropdown
          selectedGenres={selectedGenres}
          setSelectedGenres={(newGenres) => {
            setSelectedGenres(newGenres);
            setValue("genres", newGenres.join(", "), { shouldDirty: true });
          }}
        />
        <Input type="hidden" {...register("genres")} />
      </FieldGroup>

      <FieldGroup label="Mô tả" icon={FileText}>
        <Textarea {...register("description")} rows={5} placeholder="Nhập mô tả chi tiết về nội dung phim..." />
      </FieldGroup>

      <FieldGroup label="Video Trailer URL" icon={Link}>
        <Input {...register("video")} placeholder="https://youtube.com/..." type="url" />
      </FieldGroup>

      <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
        <Button variant="outline" onClick={onClose} type="button" disabled={loading}>
          Hủy
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Đang lưu..." : "Cập nhật"}
        </Button>
      </div>
    </form>
  );
}
