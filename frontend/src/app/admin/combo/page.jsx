import { getAllCombo } from "@/actions/combo-action";
import ComboTable from "./_components/combo-table";

export default async function ComboManagementPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const query = params?.query || "";

  const isActive =
  params?.isActive === "true"
    ? true
    : params?.isActive === "false"
    ? false
    : undefined;

const res = await getAllCombo({
  search: query,
  page,
  isActive,
});


  const combos = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        {/* <h1 className="text-3xl font-extrabold  flex items-center space-x-2">
          <span>Quản lý Combo</span>
        </h1> */}
                 <h1 className="text-2xl font-bold"> Quản lý Combo</h1>

      </header>

      <ComboTable combos={combos} totalPage={totalPage} />
    </>
  );
}

