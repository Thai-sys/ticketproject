"use client";

import { useState, useEffect } from "react";
import Dropdown from "./dropdown";
import { getMovies } from "@/actions/movie-action";
import { getAllGenres } from "@/actions/genre-action";
import { getCinemas } from "@/actions/cinema-action";

const FIXED_QUESTIONS = [
  { id: "Q1", question: "Giá vé ?", placeholders: [], action: null },
  { id: "Q2", question: "Phim đang được chiếu.", placeholders: [], action: null },
  { id: "Q3", question: "Thể loại [dropdownGenre].", placeholders: ["dropdownGenre"], action: "getAllGenres" },
  { id: "Q4", question: "Suất chiếu phim [moviename] ngày [date].", placeholders: ["moviename", "date"], action: "getMovies" },
  { id: "Q5", question: "Combo bắp nước?", placeholders: [], action: null },
  { id: "Q6", question: "Thông tin rạp [cinemaname].", placeholders: ["cinemaname"], action: "getCinemas" },
  { id: "Q7", question: "Thời lượng phim [moviename].", placeholders: ["moviename"], action: "getMovies" },
  { id: "Q8", question: "Đánh giá phim [moviename].", placeholders: ["moviename"], action: "getMovies" },
  { id: "Q9", question: "Tôi còn bao nhiêu điểm thành viên?", placeholders: [], action: null }
];

const getNext7Days = () => {
  const days = [];
  const weekdays = ["Chủ Nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const weekday = weekdays[d.getDay()];
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    days.push({ label: `${weekday} ${day}/${month}`, value: `${month}-${day}` });
  }
  return days;
};

const truncateLabel = (text) => {
  if (!text) return "";
  return text.length > 20 ? text.slice(0, 15) + "..." : text;
};

// Lấy tất cả movies bỏ phân trang
const fetchAllMovies = async () => {
  let all = [];
  let page = 1;
  const limit = 100;
  while (true) {
    const res = await getMovies({ page, limit });
    const data = res?.data || [];
    if (!data.length) break;
    all = all.concat(data);
    page++;
  }
  return all.map(m => ({ label: truncateLabel(m.title), value: m.title }));
};

// Lấy tất cả cinemas bỏ phân trang
const fetchAllCinemas = async () => {
  let all = [];
  let page = 1;
  const limit = 100;
  while (true) {
    const res = await getCinemas({ page, limit });
    const data = res?.data || [];
    if (!data.length) break;
    all = all.concat(data);
    page++;
  }
  return all.map(c => ({ label: truncateLabel(c.name), value: c.name }));
};

export default function QuestionModelDynamic({ type, onSendMessage }) {
  const [selectedValues, setSelectedValues] = useState({});
  const [options, setOptions] = useState({});

  useEffect(() => {
    const loadOptions = async () => {
      const allOptions = {};

      for (const q of FIXED_QUESTIONS) {
        for (const ph of q.placeholders) {
          const key = `${q.id}_${ph}`;
          if (allOptions[key]) continue;

          if (ph === "date") {
            allOptions[key] = getNext7Days();
          } else {
            let data = [];
            switch (q.action) {
              case "getMovies":
                data = await fetchAllMovies();
                break;
              case "getAllGenres":
                data = (await getAllGenres())?.data?.map(g => ({ label: truncateLabel(g.name), value: g.name })) || [];
                break;
              case "getCinemas":
                data = await fetchAllCinemas();
                break;
            }
            allOptions[key] = data;
          }
        }
      }
      setOptions(allOptions);
    };
    loadOptions();
  }, []);

  const handleSend = (q) => {
    // chỉ bắt buộc moviename nếu có
    const movieRequired = q.placeholders.includes("moviename");
    const movieFilled = movieRequired ? selectedValues[`${q.id}_moviename`]?.value : true;
    if (!movieFilled) return;

    let filledMessage = q.question;
    const dynamicData = {};

    q.placeholders.forEach(ph => {
      const key = `${q.id}_${ph}`;
      const value = selectedValues[key]?.value || "";

      filledMessage = filledMessage.replace(`[${ph}]`, value);

      switch (ph) {
        case "dropdownGenre": dynamicData.genres = value; break;
        case "moviename": dynamicData.movieName = value; break;
        case "date": dynamicData.date = value; break;
        case "cinemaname": dynamicData.cinemaName = value; break;
      }
    });

    if (onSendMessage) {
      onSendMessage({ id: q.id, message: filledMessage, ...dynamicData }, "dynamic");
    }
  };

  const renderQuestionText = (q) => {
    if (!q.placeholders.length) return q.question;
    return q.question.split(/(\[.*?\])/g).map(part => {
      const phName = part.replace(/\[|\]/g, "");
      if (q.placeholders.includes(phName)) {
        const key = `${q.id}_${phName}`;
        return (
          <Dropdown
            key={key}
            options={options[key] || []}
            value={selectedValues[key]}
            onSelect={val => setSelectedValues(prev => ({ ...prev, [key]: val }))}
          />
        );
      }
      return part;
    });
  };

  if (!type) return null;

  return (
    <div className="p-3 bg-gray-50 rounded-md mt-2 shadow-inner max-h-[9rem] overflow-y-auto">
      <div className="flex flex-col gap-2">
        {FIXED_QUESTIONS.map(q => {
          // chỉ check moviename bắt buộc
          const movieRequired = q.placeholders.includes("moviename");
          const allFilled = movieRequired ? selectedValues[`${q.id}_moviename`]?.value : true;

          return (
            <div
              key={q.id}
              className="flex items-center justify-between w-full p-2 bg-white border border-blue-200 rounded-xl text-blue-700
                         hover:bg-blue-50 hover:border-blue-400 transition shadow-sm text-left text-sm"
            >
              <div className="flex-1">{renderQuestionText(q)}</div>
              <button
                onClick={() => handleSend(q)}
                disabled={!allFilled}
                className={`ml-2 px-2 py-1 text-white rounded-xl transition text-sm ${allFilled ? "bg-blue-500 hover:bg-blue-600" : "bg-gray-300 cursor-not-allowed"}`}
              >
                ➤
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
