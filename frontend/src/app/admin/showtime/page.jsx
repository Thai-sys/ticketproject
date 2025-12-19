import { getShowtimes } from "@/actions/showtime-action";
import ShowtimeTable from "./_components/showtime-table";

export default async function ShowtimeManagementPage({ searchParams }) {
  const params = await searchParams || {};
  const page = Number(params?.page) || 1;
  const query = params?.query || "";
  const cinemaName = params?.cinemaName || ""; 
  const roomName = params?.roomName || "";    
  const date = params?.date || "";

  const res = await getShowtimes({ page, title:query, cinemaName, roomName, date });
  // console.log(res)
  const showtimes = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        {/* <h1 className="text-3xl font-extrabold  flex items-center space-x-2">
          <span>Quản lý Suất chiếu</span>
        </h1> */}
                 <h1 className="text-2xl font-bold"> Quản lý Suất chiếu</h1>

      </header>

      <ShowtimeTable showtimes={showtimes} totalPage={totalPage} />
    </>
  );
}
