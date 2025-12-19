"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function InputBooking({ onScan, loading }) {
  const [bookingId, setBookingId] = useState("");

  const handleSubmit = async () => {
    if (!bookingId.trim()) return;
    await onScan({ bookingId });
  };

  return (
    <div className="p-6 bg-gray-800 rounded-xl border border-gray-700 space-y-4">
      <h2 className="text-lg font-semibold">Nhập ID vé</h2>

      <div className="flex gap-3">
        <Input
          placeholder="Nhập mã booking..."
          value={bookingId}
          onChange={(e) => setBookingId(e.target.value)}
          className="bg-gray-900 border-gray-700"
        />

        <Button onClick={handleSubmit} disabled={loading}>
          Quét
        </Button>
      </div>
    </div>
  );
}
