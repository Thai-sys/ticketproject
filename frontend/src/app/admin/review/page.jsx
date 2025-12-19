import { getAllReviews } from "@/actions/review-action";
import ReviewTable from "./_components/review-table";

export default async function ReviewManagementPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const query = params?.query || "";
  const title = params?.movieName || "";
  const rating = params?.rating || "";

  const res = await getAllReviews({ page, search: query, title, rating });
  const reviews = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        <h1 className="text-2xl font-bold">Quản lý Đánh giá & Bình luận</h1>
      </header>

      <ReviewTable reviews={reviews} totalPage={totalPage} />
    </>
  );
}

