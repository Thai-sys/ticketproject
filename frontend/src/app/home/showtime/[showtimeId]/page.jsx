
import ShowtimeClient from "./_components/showtime-client";
import { getSeatsByShowtime } from "@/actions/seat-action";
import { requireRole } from "@/lib/session";

export default async function ShowtimePage({ params }) {
 
  const awaitedParams = await params;
  const showtimeId = awaitedParams.showtimeId;

  const res = await getSeatsByShowtime(showtimeId);
  const showtimeData = res.ok ? res.data : null;

  const isPermitted = await requireRole("USER", "ADMIN");


  return (
    <ShowtimeClient
      isPermitted={isPermitted}
      showtimeData={showtimeData}
      showtimeId={showtimeId} // gửi  id
    />
  );
}

