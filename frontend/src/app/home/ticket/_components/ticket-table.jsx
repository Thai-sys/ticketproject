"use client";

import TicketCard from "./ticket-card";
import { TicketFilter } from "./filter-watched";

export default function TicketTable({ tickets }) {
  if (!tickets?.length)
    return (
      <div className="text-center py-10 space-y-3">
        <TicketFilter />
        <p className="text-gray-400">Không có vé.</p>
      </div>
    );

  return (
    <div className="p-4 space-y-6">
      <TicketFilter />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tickets.map((t) => (
          <TicketCard key={t.bookingId + "_" + t.showtime?.showtimeId} ticket={t} />
        ))}
      </div>
    </div>
  );
}
