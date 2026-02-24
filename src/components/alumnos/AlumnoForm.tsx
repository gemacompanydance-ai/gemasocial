"use client";

import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { Alumno, Disciplina } from "@/types";
import toast from "react-hot-toast";

interface AlumnoFormProps {
  alumno?: Alumno;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AlumnoForm({ alumno, onClose, onSuccess }: AlumnoFormProps) {
  const [nombre, setNombre] = useState(alumno?.nombre || "");
  const [email, setEmail] = useState(alumno?.email || "");
  const [telefono, setTelefono] = useState(alumno?.telefono || "");
  const [telefonoSecundario, setTelefonoSecundario] = useState(
    alumno?.telefono_secundario || ""
  );
  const [disciplinaIds, setDisciplinaIds] = useState<string[]>(
    alumno?.disciplinas?.map((d) => d.id) || []
  );
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDisciplinas, setLoadingDisciplinas] = useState(true);

  useEffect(() => {
    fetch("/api/disciplinas")
      .then((r) => r.json())
      .then((data) => {
        setDisciplinas(data);
        setLoadingDisciplinas(false);
      })
      .catch(() => setLoadingDisciplinas(false));
  }, []);

  function toggleDisciplina(id: string) {
    setDisciplinaIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        nombre,
        email: email || null,
        telefono: telefono || null,
        telefono_secundario: telefonoSecundario || null,
        disciplina_ids: disciplinaIds,
      };

      const url = alumno ? `/api/alumnos/${alumno.id}` : "/api/alumnos";
      const method = alumno ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(alumno ? "Alumno actualizado" : "Alumno creado");
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg my-8 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 text-lg">
            {alumno ? "Editar Alumno" : "Nuevo Alumno"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre completo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              minLength={2}
              placeholder="Ej: María González"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email (Gmail)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alumno@gmail.com"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono
              </label>
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="+54 9 11 1234-5678"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tel. Secundario
              </label>
              <input
                type="tel"
                value={telefonoSecundario}
                onChange={(e) => setTelefonoSecundario(e.target.value)}
                placeholder="+54 9 11 8765-4321"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Disciplinas
            </label>
            {loadingDisciplinas ? (
              <div className="h-24 bg-gray-50 rounded-xl animate-pulse" />
            ) : (
              <div className="border border-gray-200 rounded-xl p-3 max-h-48 overflow-y-auto scrollbar-thin">
                <div className="grid grid-cols-2 gap-1.5">
                  {disciplinas.map((d) => {
                    const selected = disciplinaIds.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleDisciplina(d.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all text-left ${
                          selected
                            ? "bg-violet-600 text-white"
                            : "bg-gray-50 text-gray-700 hover:bg-violet-50 hover:text-violet-700"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-md border-2 flex-shrink-0 flex items-center justify-center ${
                            selected
                              ? "border-white bg-white/20"
                              : "border-gray-300"
                          }`}
                        >
                          {selected && <Check className="w-2.5 h-2.5 text-white" />}
                        </div>
                        {d.nombre}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {disciplinaIds.length > 0 && (
              <p className="text-xs text-violet-600 mt-1 font-medium">
                {disciplinaIds.length} disciplina
                {disciplinaIds.length !== 1 ? "s" : ""} seleccionada
                {disciplinaIds.length !== 1 ? "s" : ""}
              </p>
            )}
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
              {loading ? "Guardando..." : alumno ? "Actualizar" : "Crear Alumno"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
