"use client";

import Image from "next/image";

const fakeNews = [
  {
    id: 1,
    title: "Bom tấn Marvel sắp ra mắt trailer chính thức",
    description:
      "Trailer mới hé lộ những cảnh hành động hoành tráng và tuyến nhân vật mới.",
    img: "https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg", // ảnh lấy từ Pexels
    date: "19/11/2025",
  },
  {
    id: 2,
    title: "Top 10 phim kinh dị bạn không thể bỏ lỡ",
    description:
      "Danh sách các phim kinh dị đáng xem trong năm 2025, từ ma ám đến thriller tâm lý.",
    img: "https://images.pexels.com/photos/3685072/pexels-photo-3685072.jpeg",
    date: "18/11/2025",
  },
  {
    id: 3,
    title: "Phim hoạt hình 'Dragon Quest' đạt doanh thu kỷ lục",
    description:
      "Một trong những phim hoạt hình hiếm hoi đạt 200 triệu đô chỉ trong tuần đầu.",
    img: "https://images.pexels.com/photos/1562175/pexels-photo-1562175.jpeg",
    date: "17/11/2025",
  },
];

export const MovieNews = () => {
  return (
    <div className="w-full max-w-5xl mx-auto my-6">
      <h2 className="text-xl font-bold text-white mb-4">Tin tức </h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {fakeNews.map((news) => (
          <div
            key={news.id}
            className="min-w-[300px] bg-gray-900 rounded-xl overflow-hidden shadow-lg cursor-pointer hover:scale-105 transition-transform duration-300"
          >
            <div className="relative h-40 w-full">
              <Image
                src={news.img}
                alt={news.title}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="p-4">
              <h3 className="text-white font-semibold text-lg mb-2">{news.title}</h3>
              <p className="text-gray-300 text-sm line-clamp-3">{news.description}</p>
              <p className="text-gray-500 text-xs mt-2">{news.date}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
