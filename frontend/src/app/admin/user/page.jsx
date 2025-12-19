import { getUsers } from "@/actions/user-action";
import UserTable from "./_components/user-table";

export default async function UserManagementPage({ searchParams }) {
  //  await searchParams trước khi dùng
  const params = await searchParams;

  const page = Number(params?.page) || 1;
  const query = params?.query || "";
  const isActive =
    params?.isActive === "true"
      ? true
      : params?.isActive === "false"
      ? false
      : undefined;

  const res = await getUsers({ page, query, isActive });

  const users = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        {/* <h1 className="text-3xl font-extrabold  flex items-center space-x-2">
          <span>Quản lý Người dùng</span>
        </h1> */}
         <h1 className="text-2xl font-bold"> Quản lý Người dùng</h1>
      </header>

      <UserTable users={users} totalPage={totalPage} />
    </>
  );
}
