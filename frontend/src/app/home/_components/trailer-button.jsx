"use client";

export const TrailerButton = ({ onClick, className, children }) => {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation(); // Ngăn click lan ra div cha
        if (onClick) onClick(e);
      }}
      className={`
        px-4 py-2
        bg-gradient-to-r from-orange-500 to-yellow-400
        text-white text-sm
        font-semibold rounded-lg shadow-lg
        flex items-center justify-center gap-2
        hover:scale-105 hover:shadow-2xl
        transition-transform duration-300
        ${className}
      `}
    >
      {/* Play icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        viewBox="0 0 24 24"
        className="w-4 h-4"
      >
        <path d="M4.5 3.5v17l15-8.5-15-8.5z" />
      </svg>
      {children}
    </button>
  );
};
