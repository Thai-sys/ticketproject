"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { NavPagination } from "@/components/nav-pagination";
import { SearchBar } from "@/components/search-bar";

import { DeleteFAQButton } from "./delete-faq-button";
import { CreateFAQForm } from "./create-faq-form";
import EditFAQForm from "./edit-faq-form";

export default function FAQTable({ faqs = [], totalPage = 0, currentPage = 1, query = "", onPageChange }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [editingFAQ, setEditingFAQ] = useState(null);
  const [creatingFAQ, setCreatingFAQ] = useState(false);
  const [searchVal, setSearchVal] = useState(query);

  useEffect(() => {
    setSearchVal(query); 
  }, [query]);

  const handleRefresh = () => {
    router.replace(`/admin/support?page=${currentPage}&query=${encodeURIComponent(query)}`);
  };

  const handleSearch = (val) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("query", val);
    params.set("page", "1");
    router.replace(`/admin/support?${params.toString()}`);
  };

  const truncateText = (text, maxLength = 80) => {
    if (!text) return "—";
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  return (
    <div className="space-y-6">
      {/* Search & Add */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-2 p-4 bg-gray-900/60 rounded-xl">
        <SearchBar
          placeholder="Tìm theo câu hỏi..."
          value={searchVal}
          onChange={setSearchVal}
          onSearch={() => handleSearch(searchVal)}
          className="w-full sm:w-[350px]"
        />
        <Button
          variant="green"
          onClick={() => setCreatingFAQ(true)}
          className="flex items-center gap-1 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Thêm FAQ
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs">
            <tr>
              <th className="px-6 py-3 text-left font-semibold min-w-[250px]">Câu hỏi</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[400px]">Trả lời</th>
              <th className="px-6 py-3 text-center font-semibold w-[150px]"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700 text-gray-200">
            {faqs.length > 0 ? (
              faqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-gray-700/50 transition duration-200">
                  <td className="px-6 py-3 font-medium text-white">{truncateText(faq.question, 50)}</td>
                  <td className="px-6 py-3 text-gray-400 font-light">{truncateText(faq.answer)}</td>
                  <td className="px-6 py-3 flex justify-center gap-2 whitespace-nowrap">
                    <Button
                      size="sm"
                      variant="yellow"
                      onClick={() => setEditingFAQ(faq)}
                      className="flex items-center gap-1"
                    >
                      <Edit className="w-4 h-4 mr-1" /> Sửa
                    </Button>
                    <DeleteFAQButton faqId={faq.id} onDeleted={handleRefresh} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="text-center text-gray-500 py-10 italic">
                  Không có FAQ nào để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination totalPage={totalPage} currentPage={currentPage} onPageChange={onPageChange} />
        </div>
      )}

      {/* Create Modal */}
      {creatingFAQ && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-3xl">
            <CreateFAQForm
              onClose={() => setCreatingFAQ(false)}
              onSaved={() => {
                setCreatingFAQ(false);
                handleRefresh(); // reload dữ liệu
              }}
            />
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingFAQ && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-3xl">
            <EditFAQForm
              faq={editingFAQ}
              onClose={() => setEditingFAQ(null)}
              onSaved={() => {
                setEditingFAQ(null);
                handleRefresh(); 
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
