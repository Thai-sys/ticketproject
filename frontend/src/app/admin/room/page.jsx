import { getRooms } from "@/actions/room-action";
import RoomTable from "./_components/room-table";

export default async function RoomManagementPage({ searchParams }) {
  const params = await searchParams;

  const page = Number(params?.page) || 1;
  const search = params?.query || "";
  const cinemaName = params?.cinemaName || "";
const isActive =  params.isActive ;
  // Mặc định isActive = true nếu không có trong URL
  // const isActive =
  //   params?.isActive === "true"
  //     ? true
  //     : params?.isActive === "false"
  //     ? false
  //     : true;

  const res = await getRooms({ page, search, cinemaName, isActive });

  const rooms = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        <h1 className="text-2xl font-bold">Quản lý Phòng Chiếu</h1>
      </header>

      <RoomTable rooms={rooms} totalPage={totalPage} />
    </>
  );
}
