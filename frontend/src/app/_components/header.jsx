"use client";

import { useRouter } from "next/navigation";
import { NotificationButton } from "@/app/home/_components/notification-button";
import { ProfileButton } from "@/app/home/_components/profile-button";
import { ModeToggle } from "@/components/mode-toggle";
import { useState } from "react";
import SearchBar from "@/app/home/_components/search-bar";
import { MovieSearchResults } from "@/app/home/_components/movie-search";

export const Header = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const navItems = [
    { label: "Trang chủ", href: "/home" },
    { label: "Phim", href: "/home/movie" },
    { label: "Lịch chiếu", href: "/home/cinema" },
    { label: "Tin Tức", href: "/promotions" },
    { label: "Vé của tôi", href: "/home/ticket" },
  ];

  const handleSearch = (query) => setSearchQuery(query);
  const clearSearch = () => setSearchQuery("");

  return (
    <header className="w-full h-16 bg-gradient-to-r from-black via-red-950 to-black fixed top-0 left-0 z-50 border-b border-red-800/40 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        {/* --- Logo --- */}
        <div
          onClick={() => router.push("/home")}
          className="text-2xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400 cursor-pointer hover:opacity-80 transition-opacity duration-200"
        >
          CTU<span className="text-white">Cinema</span>
        </div>

        {/* --- Navigation --- */}
        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className="text-gray-300 text-sm font-medium hover:text-red-400 transition-colors duration-150"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Search  */}
        <div className="flex items-center gap-3">
          {/* Ô tìm kiếm  */}
          <div className="hidden lg:block relative">
            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={handleSearch}
              placeholder="Tìm theo tên phim ..."
            />
            <MovieSearchResults query={searchQuery} onClearSearch={clearSearch} />
          </div>

          {/* Nút thông báo, dark mode, hồ sơ */}
          <NotificationButton />
          <ModeToggle />
          <ProfileButton />
        </div>
      </div>

      {/* Thanh tìm kiếm  */}
      <div className="lg:hidden px-4 pb-2 bg-black/80 border-t border-red-800/40">
        <SearchBar
          searchQuery={searchQuery}
          setSearchQuery={handleSearch}
          placeholder="Tìm phim..."
        />
        <MovieSearchResults query={searchQuery} onClearSearch={clearSearch} />
      </div>
    </header>
  );
};
