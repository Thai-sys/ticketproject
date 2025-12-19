import { getCinemas } from "@/actions/cinema-action";
import CinemaTable from "./_components/cinema-table";

export default async function CinemaManagementPage({ searchParams }) {
  const params = await searchParams;

  const page = Number(params?.page) || 1;
  const query = params?.query || "";
 const isActive =
    params?.isActive ;
  // Mặc định isActive = true nếu không có trong URL
  // const isActive =
  //   params?.isActive === "true"
  //     ? true
  //     : params?.isActive === "false"
  //     ? false
  //     : true;

  const res = await getCinemas({ page, search: query, isActive });
  const cinemas = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        <h1 className="text-2xl font-bold">Quản lý Rạp chiếu</h1>
      </header>

      <CinemaTable cinemas={cinemas} totalPage={totalPage} />
    </>
  );
}
