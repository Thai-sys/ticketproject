"use client";

import { useState, useEffect } from "react";
import { List } from "lucide-react";
import { Button } from "@/components/ui/button";
import RequestListModal from "./request-list";
import { getCancelRequests } from "@/actions/ticket-action";

export default function RequestListButton({ initialPendingCount = 0 }) {
  const [open, setOpen] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [pendingCount, setPendingCount] = useState(initialPendingCount);

  const fetchRequests = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const res = await getCancelRequests({ page: pageNumber });
      setRequests(res.data || []);
      setTotalPage(res.totalPage || 1);
      setPage(pageNumber);

      if (res.totalPendingCount !== undefined) {
        setPendingCount(res.totalPendingCount);
      } else if (pageNumber === 1 && res.data) {
        setPendingCount(res.data.length);
      }
    } catch (error) {
      console.error(error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && requests.length === 0) fetchRequests(1); // fetch chi tiết khi mở modal
  }, [open]);

  const handlePageChange = (newPage) => fetchRequests(newPage);
  const handleUpdateAndRefresh = () => fetchRequests(1);

  return (
    <>
      <Button
        variant="blue"
        onClick={() => setOpen(true)}
        className="relative flex items-center space-x-2"
      >
        <List className="h-4 w-4" />
        <span>Yêu cầu hoàn vé</span>
        {pendingCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-600 text-white font-bold text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {pendingCount > 99 ? "99+" : pendingCount}
          </span>
        )}
      </Button>

      <RequestListModal
        open={open}
        onClose={() => setOpen(false)}
        requests={requests}
        loading={loading}
        totalPage={totalPage}
        currentPage={page}
        onPageChange={handlePageChange}
        onUpdateRequest={handleUpdateAndRefresh}
      />
    </>
  );
}
