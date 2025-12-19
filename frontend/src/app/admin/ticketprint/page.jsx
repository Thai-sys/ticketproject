import QRTable from "./_components/ticket-table";

export default function TicketPrintPage() {
  return (
    <div className="p-6 space-y-6">
      <header className="border-b pb-4 mb-6">
        <h1 className="text-2xl font-bold">Quản lý In Vé</h1>
        <p className="text-gray-400 text-sm">
          Quét QR — Hoặc nhập Booking ID để in vé
        </p>
      </header>

      <QRTable />
    </div>
  );
}
