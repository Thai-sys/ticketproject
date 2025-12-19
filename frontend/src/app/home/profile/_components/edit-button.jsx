"use client";

import { useState } from "react";
import EditProfileForm from "./edit-profile-form";

export default function EditButton({ user, onSuccess }) {
  const [showEdit, setShowEdit] = useState(false);

  return (
    <>
      {/* Nút mở form */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={() => setShowEdit(true)}
          className="px-5 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
        >
          Chỉnh sửa thông tin
        </button>
      </div>

      {/* Modal form */}
      {showEdit && (
        <EditProfileForm
          user={user}
          onClose={() => setShowEdit(false)}
          onSuccess={onSuccess}
        />
      )}
    </>
  );
}
