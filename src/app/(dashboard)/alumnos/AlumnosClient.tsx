"use client";

import { useState, useEffect, useCallback } from "react";
import { AlumnoConDisciplinas } from "@/types";
import AlumnoForm from "@/components/alumnos/AlumnoForm";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  User,
  Phone,
  Mail,
  Music,
} from "lucide-react";
import toast from "react-hot-toast";

export default function AlumnosClient() {
  const [alumnos, setAlumnos] = useState<AlumnoConDisciplinas[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingAlumno, setEditingAlumno] = useState<AlumnoConDisciplinas | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchAlumnos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/alumnos");
      const data = await res.json();
      setAlumnos(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Error al cargar alumnos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlumnos();
  }, [fetchAlumnos]);

  const filtered = alumnos.filter(
    (a) =>
      a.nombre.toLowerCase().includes(search.toLowerCase()) ||
      a.email?.toLowerCase().includes(search.toLowerCase()) ||
      a.disciplinas?.some((d) =>
        d.nombre.toLowerCase().includes(search.toLowerCase())
      )
  );

  async function handleDelete(id: string, nombre: string) {
    if (!confirm(`¿Desactivar al alumno ${nombre}?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/alumnos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar");
      toast.success(`${nombre} desactivado`);
      fetchAlumnos();
    } catch {
      toast.error("Error al desactivar el alumno");
    } finally {
      setDeletingId(null);
    }
  }

  function openEdit(alumno: AlumnoConDisciplinas) {
    setEditingAlumno(alumno);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingAlumno(undefined);
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alumnos</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {alumnos.length} alumno{alumnos.length !== 1 ? "s" : ""} activo
            {alumnos.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => {
            setEditingAlumno(undefined);
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors text-sm font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nuevo Alumno
        </button>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por nombre, email o disciplina..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-40 bg-white rounded-2xl border border-gray-100 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-violet-400" />
          </div>
          {search ? (
            <>
              <h3 className="font-semibold text-gray-900 mb-1">
                Sin resultados
              </h3>
              <p className="text-sm text-gray-500">
                No se encontraron alumnos para &ldquo;{search}&rdquo;
              </p>
            </>
          ) : (
            <>
              <h3 className="font-semibold text-gray-900 mb-1">
                Sin alumnos registrados
              </h3>
              <p className="text-sm text-gray-500 mb-5">
                Agrega el primer alumno de la academia.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors text-sm font-medium shadow-md"
              >
                <Plus className="w-4 h-4" />
                Agregar Alumno
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((alumno) => (
            <div
              key={alumno.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-sm">
                      {alumno.nombre.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">
                      {alumno.nombre}
                    </p>
                    <p className="text-xs text-gray-400">Alumno activo</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(alumno)}
                    className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(alumno.id, alumno.nombre)}
                    disabled={deletingId === alumno.id}
                    className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors disabled:opacity-50"
                    title="Desactivar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {alumno.email && (
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Mail className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{alumno.email}</span>
                  </div>
                )}
                {alumno.telefono && (
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <span>{alumno.telefono}</span>
                    {alumno.telefono_secundario && (
                      <span className="text-gray-400">
                        · {alumno.telefono_secundario}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {alumno.disciplinas && alumno.disciplinas.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-50">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Music className="w-3.5 h-3.5 text-violet-400" />
                    <span className="text-xs text-gray-500 font-medium">
                      Disciplinas
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {alumno.disciplinas.map((d) => (
                      <span
                        key={d.id}
                        className="inline-block px-2 py-0.5 bg-violet-100 text-violet-700 rounded-md text-xs font-medium"
                      >
                        {d.nombre}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <AlumnoForm
          alumno={editingAlumno}
          onClose={closeForm}
          onSuccess={() => {
            closeForm();
            fetchAlumnos();
          }}
        />
      )}
    </div>
  );
}
