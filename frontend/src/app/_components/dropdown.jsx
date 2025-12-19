"use client";

import { useState } from "react";

export default function Dropdown({ options, value, onSelect }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        className="border-b border-dotted text-blue-600 px-1 text-sm inline-flex items-center justify-center max-w-[150px] truncate"
        title={value?.label || ""}
      >
        {value?.label || "▾"}
      </button>

      {open && options?.length > 0 && (
        <div className="absolute z-10 bg-white border rounded shadow mt-1 max-h-32 overflow-y-auto w-max text-sm -left-2">
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                onSelect(opt);
                setOpen(false);
              }}
              className="px-2 py-1 hover:bg-blue-100 cursor-pointer max-w-[200px] truncate"
              title={opt.label}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
