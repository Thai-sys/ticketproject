"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
} from "@/components/ui/form";
import { toast } from "sonner";
import { createMovie } from "@/actions/movie-action";

export default function CreateMovieButton({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      duration: 90,
      releaseDate: "",
      age: "",
      actors: "",
      directors: "",
      video: "",
      genres: "",
    },
  });

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const payload = {
        ...values,
        duration: Number(values.duration),
        genres:
          typeof values.genres === "string"
            ? values.genres.split(",").map((g) => g.trim())
            : values.genres,
      };

      const res = await createMovie(payload);
      if (!res.ok) {
        toast.error(res.message || "Có lỗi khi tạo phim!");
        return;
      }

      toast.success("Tạo phim thành công!");
      setOpen(false);
      form.reset();
      onCreated?.();
    } catch {
      toast.error("Có lỗi xảy ra!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        className="mb-4 bg-green-600 hover:bg-green-700"
        onClick={() => setOpen(true)}
      >
        Thêm phim mới
      </Button>

     
    </>
  );
}
