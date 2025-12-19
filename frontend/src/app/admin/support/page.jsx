import { getStaticFAQs } from "@/actions/chat-action";
import FAQTable from "./_components/faq-table";

export default async function FAQPage({ searchParams }) {
// await searchParams nếu nó là promise (tuỳ context Next.js)
const params = await searchParams;

const page = Number(params?.page) || 1;
const query = params?.query || "";

// Fetch dữ liệu FAQs từ server
const res = await getStaticFAQs({ page, search: query });
const faqs = res?.data || [];
const totalPage = res?.totalPage || 0;

return (
<> <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4"> <h1 className="text-2xl font-bold">Quản lý câu hỏi</h1> </header>


  <FAQTable
    faqs={faqs}
    totalPage={totalPage}
    currentPage={page}
    query={query}
  />
</>


);
}
