import { getAllTimeSlots } from "@/actions/timeslot-action";
import TimeslotTable from "./_components/timeslot-table";

export default async function TimeslotManagementPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const query = params?.query || "";

  const res = await getAllTimeSlots({ page, search: query });

  const timeslots = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        {/* <h1 className="text-3xl font-extrabold flex items-center space-x-2">
          <span>Quản lý khung giờ chiếu</span>
        </h1> */}
                 <h1 className="text-2xl font-bold"> Quản lý Khung Giờ</h1>

      </header>

      <TimeslotTable timeslots={timeslots} totalPage={totalPage} />
    </>
  );
}
