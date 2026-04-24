import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BingoCellProps {
  text: string;
  isFree: boolean;
  status: 'none' | 'pending' | 'confirmed';
  onClick: () => void;
}

export const BingoCell: React.FC<BingoCellProps> = ({ text, isFree, status, onClick }) => {
  return (
    <button
      onClick={onClick}
      disabled={status === 'confirmed'}
      className={cn(
        "aspect-square p-3 flex items-center justify-center text-center text-sm sm:text-base font-medium rounded-xl border-2 transition-all duration-200",
        "shadow-sm hover:scale-[1.02] active:scale-[0.98]",
        {
          "bg-indigo-50 border-indigo-200 text-indigo-700 font-bold": isFree,
          "bg-white border-slate-200 text-slate-700 hover:border-indigo-300": status === 'none' && !isFree,
          "bg-amber-50 border-amber-300 text-amber-700 animate-pulse": status === 'pending',
          "bg-green-500 border-green-600 text-white shadow-green-200": status === 'confirmed',
        }
      )}
    >
      <span className="hyphens-auto break-words leading-tight">
        {isFree ? "🌟 ESPAÇO LIVRE" : text}
      </span>
    </button>
  );
};
