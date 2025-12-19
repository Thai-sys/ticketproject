"use client";
import { useState, useEffect } from "react";
// import { Poster } from "@/app/home/_components/poster";
import { MovieShowCase } from "@/app/home/_components/movie-list";
import { MovieListByGenre } from "@/app/home/_components/movieListByGenre";
import { MovieNews } from "@/app/home/_components/fake-news"; 

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`relative transition-all duration-500 ease-in-out ${
        loading ? "opacity-50 blur-sm pointer-events-none" : "opacity-100 blur-0"
      }`}
      style={{ minHeight: "800px" }}
    >
      {/* Poster */}
      {/* <div className="w-full max-w-sm mb-6 mx-auto">
        <Poster />
      </div> */}

      {/* Showcase phim */}
      <div className="w-full mb-6">
        <MovieShowCase />
      </div>

      {/* Danh sách phim */}
      <div className="w-full max-w-5xl mx-auto">
        <section className="my-6">
          {/* <h2 className="text-xl font-bold text-white mb-4">Phim Hành Động</h2> */}
          <MovieListByGenre genre="Hành Động" limit={8} />
        </section>
      </div>

       <div className="w-full max-w-5xl mx-auto">
        <section className="my-6">
          {/* <h2 className="text-xl font-bold text-white mb-4">Phim Hành Động</h2> */}
          <MovieListByGenre genre="Hài" limit={8} />
        </section>
      </div>

      <div className="w-full max-w-5xl mx-auto">
        <section className="my-6">
          {/* <h2 className="text-xl font-bold text-white mb-4">Phim Hành Động</h2> */}
          <MovieListByGenre genre="Tâm Linh" limit={8} />
        </section>
      </div>

      {/* Tin tức phim giả */} 
      <MovieNews />
    
     
    </div>
  );
}
