"use client";

import { useState } from "react";
import { Copy, AlertTriangle, X, Check } from "lucide-react";
import { getMesNombre } from "@/lib/utils";
import toast from "react-hot-toast";

interface CopyMonthButtonProps {
  fromMes: number;
  fromAño: number;
  toMes: number;
  toAño: number;
  onSuccess: () => void;
}

export default function CopyMonthButton({
  fromMes,
  fromAño,
  toMes,
  toAño,
  onSuccess,
}: CopyMonthButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleCopy() {
    setLoading(true);
    try {
      const res = await fetch("/api/copy-month", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromMes, fromAño, toMes, toAño }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`${data.copiados} registros copiados correctamente`);
      setShowConfirm(false);
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al copiar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors text-sm font-medium"
      >
        <Copy className="w-4 h-4" />
        <span className="hidden sm:inline">Copiar mes anterior</span>
        <span className="sm:hidden">Copiar</span>
      </button>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-50 rounded-xl">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Confirmar copia</h3>
              </div>
              <button
                onClick={() => setShowConfirm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4 leading-relaxed">
              Se copiarán todos los registros de{" "}
              <strong>
                {getMesNombre(fromMes)} {fromAño}
              </strong>{" "}
              a{" "}
              <strong>
                {getMesNombre(toMes)} {toAño}
              </strong>
              .
            </p>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-6">
              <p className="text-xs text-blue-700 font-medium">
                ℹ️ Los montos se mantendrán igual, pero los abonos se
                reiniciarán a $0.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={loading}
                className="flex-1 py-2.5 px-4 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleCopy}
                disabled={loading}
                className="flex-1 py-2.5 px-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  "Copiando..."
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Confirmar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
