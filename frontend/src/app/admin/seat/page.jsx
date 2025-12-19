import { getSeats } from "@/actions/seat-action";
import SeatTable from "./_components/seat-table";

export default async function SeatManagementPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const query = params?.query || "";
  const cinemaName = params?.cinemaName || "";
  const roomName = params?.roomName || "";

  // Gọi API
  const res = await getSeats({ page, search: query, cinemaName, roomName});
  // console.log(res)
  const seats = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        {/* <h1 className="text-3xl font-extrabold  flex items-center space-x-2">
          <span>Quản lý Ghế ngồi</span>
        </h1> */}
                 <h1 className="text-2xl font-bold"> Quản lý Ghế</h1>

      </header>

      <SeatTable seats={seats} totalPage={totalPage} />
    </>
  );
}
