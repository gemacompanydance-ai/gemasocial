"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Alumno, Disciplina } from "@/types";
import toast from "react-hot-toast";

interface AddRegistroModalProps {
  mes: number;
  año: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddRegistroModal({
  mes,
  año,
  onClose,
  onSuccess,
}: AddRegistroModalProps) {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [alumnoId, setAlumnoId] = useState("");
  const [monto, setMonto] = useState("0");
  const [abono, setAbono] = useState("0");
  const [loading, setLoading] = useState(false);
  const [loadingAlumnos, setLoadingAlumnos] = useState(true);

  useEffect(() => {
    fetch("/api/alumnos")
      .then((r) => r.json())
      .then((data) => {
        setAlumnos(data);
        setLoadingAlumnos(false);
      })
      .catch(() => setLoadingAlumnos(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alumnoId) {
      toast.error("Selecciona un alumno");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/registros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alumno_id: alumnoId,
          mes,
          año,
          monto: parseFloat(monto) || 0,
          abono: parseFloat(abono) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Registro agregado");
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al agregar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-900 text-lg">
            Agregar Registro
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alumno
            </label>
            {loadingAlumnos ? (
              <div className="w-full h-10 bg-gray-100 rounded-xl animate-pulse" />
            ) : (
              <select
                value={alumnoId}
                onChange={(e) => setAlumnoId(e.target.value)}
                required
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
              >
                <option value="">Seleccionar alumno...</option>
                {alumnos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre}
                    {(a.disciplinas as Disciplina[])?.length
                      ? ` — ${(a.disciplinas as Disciplina[]).map((d) => d.nombre).join(", ")}`
                      : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monto
              </label>
              <input
                type="number"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                min="0"
                step="0.01"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Abono
              </label>
              <input
                type="number"
                value={abono}
                onChange={(e) => setAbono(e.target.value)}
                min="0"
                step="0.01"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors text-sm font-medium disabled:opacity-60"
            >
              {loading ? "Guardando..." : "Agregar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
