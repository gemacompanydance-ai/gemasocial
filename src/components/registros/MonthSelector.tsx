"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { MESES } from "@/constants/disciplinas";

interface MonthSelectorProps {
  mes: number;
  año: number;
  onChange: (mes: number, año: number) => void;
}

export default function MonthSelector({ mes, año, onChange }: MonthSelectorProps) {
  function prev() {
    if (mes === 1) {
      onChange(12, año - 1);
    } else {
      onChange(mes - 1, año);
    }
  }

  function next() {
    if (mes === 12) {
      onChange(1, año + 1);
    } else {
      onChange(mes + 1, año);
    }
  }

  return (
    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
      <button
        onClick={prev}
        className="p-2 rounded-lg text-gray-500 hover:bg-violet-50 hover:text-violet-600 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-2 px-2 min-w-[160px] justify-center">
        <span className="font-semibold text-gray-900 text-sm">
          {MESES[mes - 1]}
        </span>
        <span className="text-gray-400 text-sm">{año}</span>
      </div>

      <button
        onClick={next}
        className="p-2 rounded-lg text-gray-500 hover:bg-violet-50 hover:text-violet-600 transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
