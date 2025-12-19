import { getMovies } from "@/actions/movie-action";
import MovieTable from "./_components/movie-table";

export default async function MovieManagementPage({ searchParams }) {
  const params = await searchParams; // await trước khi dùng

  const page = Number(params?.page) || 1;
  const query = params?.query || "";
 const date = params?.date || "";
  // Gọi API với query từ searchParams
  const res = await getMovies({ page, search: query,date });
  const movies = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        {/* <h1 className="text-3xl font-extrabold  flex items-center space-x-2">
          <span>Quản lý Phim</span>
        </h1> */}
                 <h1 className="text-2xl font-bold"> Quản lý Phim</h1>

      </header>

      <MovieTable movies={movies} totalPage={totalPage} />
    </>
  );
}

