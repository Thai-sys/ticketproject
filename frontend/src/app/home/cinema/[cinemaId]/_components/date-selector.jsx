"use client";

import { useEffect, useState } from "react";

export default function DateSelector({ selectedDate, onDateChange }) {
  const [dates, setDates] = useState([]);

  useEffect(() => {
    const generateWeekDates = () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const arr = [];
      for (let i = 0; i <= 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        arr.push(d);
      }
      setDates(arr);
    };

    generateWeekDates();
  }, []);

  const formatDay = (date) => {
    const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    return days[date.getDay()];
  };

  const formatDate = (date) =>
    date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });

  return (
    <div className="flex space-x-2 overflow-x-auto pb-2">
      {dates.map((date) => {
        //  Fix: giữ ngày local, không dùng toISOString()
        const iso = date.toLocaleDateString("en-CA");
        const isSelected = selectedDate === iso;

        return (
          <button
            key={iso}
            onClick={() => onDateChange(iso)}
            className={`flex flex-col min-w-[60px]  items-center px-3 py-2 rounded-lg border transition
              ${
                isSelected
                  ? "bg-blue-600 border-blue-400 text-white"
                  : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
              }`}
          >
            <span className="text-sm font-medium">{formatDay(date)}</span>
            <span className="text-xs">{formatDate(date)}</span>
          </button>
        );
      })}
    </div>
  );
}

// "use client";

// import { useEffect, useState } from "react";

// export default function DateSelector({ selectedDate, onDateChange }) {
//   const [dates, setDates] = useState([]);

//   useEffect(() => {
//     const generateDates = () => {
//       const today = new Date();
//       today.setHours(0, 0, 0, 0);

//       const yesterday = new Date(today);
//       yesterday.setDate(today.getDate() - 1);

//       const arr = [];
//       // push ngày hôm qua trước
//       arr.push(yesterday);

//       // push hôm nay + 7 ngày sau
//       for (let i = 0; i <= 7; i++) {
//         const d = new Date(today);
//         d.setDate(today.getDate() + i);
//         arr.push(d);
//       }

//       setDates(arr);
//     };

//     generateDates();
//   }, []);

//   const formatDay = (date) => {
//     const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
//     return days[date.getDay()];
//   };

//   const formatDate = (date) =>
//     date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });

//   return (
//     <div className="flex space-x-2 overflow-x-auto pb-2">
//       {dates.map((date) => {
//         const iso = date.toLocaleDateString("en-CA");
//         const isSelected = selectedDate === iso;

//         return (
//           <button
//             key={iso}
//             onClick={() => onDateChange(iso)}
//             className={`flex flex-col min-w-[60px] items-center px-3 py-2 rounded-lg border transition
//               ${
//                 isSelected
//                   ? "bg-blue-600 border-blue-400 text-white"
//                   : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
//               }`}
//           >
//             <span className="text-sm font-medium">{formatDay(date)}</span>
//             <span className="text-xs">{formatDate(date)}</span>
//           </button>
//         );
//       })}
//     </div>
//   );
// }
