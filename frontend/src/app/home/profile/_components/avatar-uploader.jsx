"use client";

import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { uploadAvatar } from "@/actions/user-action";

export default function AvatarUploader({ avatar, refreshUser }) {
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("avatar", file);

    const res = await uploadAvatar(formData, "/home/profile");

    setLoading(false);

    if (res.ok) {        // ⭐ ĐÃ SỬA
      await refreshUser();  // ⭐ đảm bảo fetch lại user
    }
  };

  return (
    <div className="relative">
      <img
        src={
          avatar
            ? `http://localhost:5000/uploads/Avatar/${avatar}`
            : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
        }
        alt="Avatar"
        className="w-24 h-24 rounded-full object-cover border-4 border-indigo-100 shadow"
      />

      <button
        onClick={() => fileRef.current.click()}
        className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full shadow hover:bg-indigo-700 transition"
        disabled={loading}
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <Camera size={16} />
        )}
      </button>

      <input
        type="file"
        ref={fileRef}
        className="hidden"
        accept="image/*"
        onChange={handleUpload}
      />
    </div>
  );
}
