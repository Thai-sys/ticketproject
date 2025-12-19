import TicketTable from "./_components/ticket-table";
import RequestListButton from "./_components/request-list-button";
import { getTickets, getCancelRequests } from "@/actions/ticket-action";

export const metadata = {
  title: "Quản lý vé | Admin Dashboard",
};

export default async function TicketPage({ searchParams }) {
  const params = searchParams || {};
  const page = Number(params.page) || 1;
  const query = params.query || "";
  const movieName = params.movieName || "";
  const date = params.date || "";
  const paymentStatus = params.paymentStatus || "";

  const res = await getTickets({ page, query, movieName, date, paymentStatus });
  if (!res?.ok) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-400">
        Không thể tải danh sách vé
      </div>
    );
  }
  const { data: tickets, totalPage } = res || {};


  const pendingRes = await getCancelRequests({ page: 1 });
  const pendingCount = pendingRes?.data?.length || 0; // hoặc tổng số từ server nếu có

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Quản lý Vé</h1>

        {/* Truyền số lượng pending xuống button */}
        <RequestListButton initialPendingCount={pendingCount} />
      </div>

      <TicketTable tickets={tickets} totalPage={totalPage} />
    </div>
  );
}
