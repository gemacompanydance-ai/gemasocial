"use client";

import { useState, useCallback } from "react";
import { RegistroMesConAlumno } from "@/types";
import { formatCurrency, getEstadoColor } from "@/lib/utils";
import {
  Edit2,
  Check,
  X,
  Download,
  Send,
  Trash2,
  Plus,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";
import AddRegistroModal from "./AddRegistroModal";

interface RegistrosTableProps {
  registros: RegistroMesConAlumno[];
  mes: number;
  año: number;
  onRefresh: () => void;
}

interface EditingRow {
  id: string;
  monto: string;
  abono: string;
}

export default function RegistrosTable({
  registros,
  mes,
  año,
  onRefresh,
}: RegistrosTableProps) {
  const [editingRow, setEditingRow] = useState<EditingRow | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredRegistros = registros.filter((r) =>
    r.alumno?.nombre?.toLowerCase().includes(search.toLowerCase())
  );

  function startEdit(registro: RegistroMesConAlumno) {
    setEditingRow({
      id: registro.id,
      monto: registro.monto.toString(),
      abono: registro.abono.toString(),
    });
  }

  function cancelEdit() {
    setEditingRow(null);
  }

  async function saveEdit() {
    if (!editingRow) return;
    setSavingId(editingRow.id);
    try {
      const res = await fetch(`/api/registros/${editingRow.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monto: parseFloat(editingRow.monto) || 0,
          abono: parseFloat(editingRow.abono) || 0,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      toast.success("Registro actualizado");
      setEditingRow(null);
      onRefresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error al actualizar"
      );
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id: string, nombre: string) {
    if (!confirm(`¿Eliminar el registro de ${nombre}?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/registros/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar");
      toast.success("Registro eliminado");
      onRefresh();
    } catch {
      toast.error("Error al eliminar el registro");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDownload(registroId: string, nombre: string) {
    toast.loading("Generando PDF...", { id: "pdf" });
    try {
      const res = await fetch(
        `/api/recibos/generate?registroId=${registroId}`
      );
      if (!res.ok) throw new Error("Error generando PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `recibo-${nombre.replace(/\s+/g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF descargado", { id: "pdf" });
    } catch {
      toast.error("Error al generar el PDF", { id: "pdf" });
    }
  }

  const handleSend = useCallback(
    async (registroId: string, email: string | null) => {
      if (!email) {
        toast.error("El alumno no tiene email registrado");
        return;
      }
      setSendingId(registroId);
      toast.loading("Enviando recibo...", { id: "send" });
      try {
        const res = await fetch("/api/recibos/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ registroId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        toast.success(`Recibo enviado a ${email}`, { id: "send" });
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Error al enviar",
          { id: "send" }
        );
      } finally {
        setSendingId(null);
      }
    },
    []
  );

  if (registros.length === 0 && !search) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Plus className="w-8 h-8 text-violet-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Sin registros este mes
        </h3>
        <p className="text-gray-500 text-sm mb-6">
          Agrega alumnos o copia los datos del mes anterior.
        </p>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors text-sm font-medium shadow-md"
        >
          <Plus className="w-4 h-4" />
          Agregar registro
        </button>
        {showAddModal && (
          <AddRegistroModal
            mes={mes}
            año={año}
            onClose={() => setShowAddModal(false)}
            onSuccess={() => {
              setShowAddModal(false);
              onRefresh();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar alumno..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors text-sm font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Agregar
        </button>
      </div>

      <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Nombre
                </th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Gmail
                </th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Tel
                </th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Tel Secundario
                </th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Disciplina(s)
                </th>
                <th className="text-right px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Monto
                </th>
                <th className="text-right px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Abono
                </th>
                <th className="text-center px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Estado
                </th>
                <th className="text-center px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredRegistros.map((registro) => {
                const isEditing = editingRow?.id === registro.id;
                const isSaving = savingId === registro.id;
                const isSending = sendingId === registro.id;
                const isDeleting = deletingId === registro.id;
                return (
                  <tr
                    key={registro.id}
                    className={`hover:bg-violet-50/30 transition-colors ${isEditing ? "bg-violet-50/50" : ""}`}
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium text-gray-900">
                        {registro.alumno?.nombre || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-[160px]">
                      <span className="truncate block">
                        {registro.alumno?.email || (
                          <span className="text-gray-300 text-xs italic">
                            sin email
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {registro.alumno?.telefono || (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {registro.alumno?.telefono_secundario || (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 max-w-[200px]">
                      <div className="flex flex-wrap gap-1">
                        {registro.alumno?.disciplinas?.length ? (
                          registro.alumno.disciplinas.map((d) => (
                            <span
                              key={d.id}
                              className="inline-block px-2 py-0.5 bg-violet-100 text-violet-700 rounded-md text-xs font-medium"
                            >
                              {d.nombre}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editingRow.monto}
                          onChange={(e) =>
                            setEditingRow((prev) =>
                              prev ? { ...prev, monto: e.target.value } : null
                            )
                          }
                          className="w-24 px-2 py-1 border border-violet-300 rounded-lg text-right text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        />
                      ) : (
                        <span className="font-medium text-gray-900">
                          {formatCurrency(registro.monto)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editingRow.abono}
                          onChange={(e) =>
                            setEditingRow((prev) =>
                              prev ? { ...prev, abono: e.target.value } : null
                            )
                          }
                          className="w-24 px-2 py-1 border border-violet-300 rounded-lg text-right text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        />
                      ) : (
                        <span className="font-medium text-green-700">
                          {formatCurrency(registro.abono)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getEstadoColor(registro.estado)}`}
                      >
                        {registro.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        {isEditing ? (
                          <>
                            <button
                              onClick={saveEdit}
                              disabled={isSaving}
                              title="Guardar"
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              title="Cancelar"
                              className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEdit(registro)}
                              title="Editar montos"
                              className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                handleDownload(
                                  registro.id,
                                  registro.alumno?.nombre || "alumno"
                                )
                              }
                              title="Descargar PDF"
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                handleSend(
                                  registro.id,
                                  registro.alumno?.email || null
                                )
                              }
                              disabled={isSending}
                              title={
                                registro.alumno?.email
                                  ? "Enviar recibo por email"
                                  : "Sin email"
                              }
                              className={`p-1.5 rounded-lg transition-colors ${
                                registro.alumno?.email
                                  ? "text-pink-600 hover:bg-pink-50"
                                  : "text-gray-300 cursor-not-allowed"
                              }`}
                            >
                              <Send className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                handleDelete(
                                  registro.id,
                                  registro.alumno?.nombre || "este alumno"
                                )
                              }
                              disabled={isDeleting}
                              title="Eliminar registro"
                              className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredRegistros.length === 0 && search && (
          <div className="text-center py-10 text-gray-400 text-sm">
            No se encontraron resultados para &ldquo;{search}&rdquo;
          </div>
        )}
      </div>

      <div className="md:hidden space-y-3">
        {filteredRegistros.map((registro) => {
          const isEditing = editingRow?.id === registro.id;
          const isSaving = savingId === registro.id;
          const isSending = sendingId === registro.id;
          return (
            <div
              key={registro.id}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">
                    {registro.alumno?.nombre}
                  </p>
                  {registro.alumno?.email && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      {registro.alumno.email}
                    </p>
                  )}
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getEstadoColor(registro.estado)}`}
                >
                  {registro.estado}
                </span>
              </div>

              {registro.alumno?.disciplinas &&
                registro.alumno.disciplinas.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {registro.alumno.disciplinas.map((d) => (
                      <span
                        key={d.id}
                        className="px-2 py-0.5 bg-violet-100 text-violet-700 rounded-md text-xs font-medium"
                      >
                        {d.nombre}
                      </span>
                    ))}
                  </div>
                )}

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Monto</p>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editingRow.monto}
                      onChange={(e) =>
                        setEditingRow((prev) =>
                          prev ? { ...prev, monto: e.target.value } : null
                        )
                      }
                      className="w-full px-2 py-1.5 border border-violet-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    />
                  ) : (
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(registro.monto)}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Abono</p>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editingRow.abono}
                      onChange={(e) =>
                        setEditingRow((prev) =>
                          prev ? { ...prev, abono: e.target.value } : null
                        )
                      }
                      className="w-full px-2 py-1.5 border border-violet-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                    />
                  ) : (
                    <p className="font-semibold text-green-700">
                      {formatCurrency(registro.abono)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-gray-50">
                {isEditing ? (
                  <>
                    <button
                      onClick={saveEdit}
                      disabled={isSaving}
                      className="flex-1 py-2 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      Guardar
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="flex-1 py-2 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
                    >
                      Cancelar
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEdit(registro)}
                      className="flex-1 py-2 bg-violet-50 text-violet-700 rounded-xl text-sm font-medium hover:bg-violet-100 transition-colors flex items-center justify-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    <button
                      onClick={() =>
                        handleDownload(
                          registro.id,
                          registro.alumno?.nombre || "alumno"
                        )
                      }
                      className="p-2 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        handleSend(
                          registro.id,
                          registro.alumno?.email || null
                        )
                      }
                      disabled={isSending || !registro.alumno?.email}
                      className={`p-2 rounded-xl transition-colors ${
                        registro.alumno?.email
                          ? "bg-pink-50 text-pink-700 hover:bg-pink-100"
                          : "bg-gray-50 text-gray-300 cursor-not-allowed"
                      }`}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {filteredRegistros.length === 0 && search && (
          <div className="text-center py-8 text-gray-400 text-sm">
            Sin resultados para &ldquo;{search}&rdquo;
          </div>
        )}
      </div>

      {showAddModal && (
        <AddRegistroModal
          mes={mes}
          año={año}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            onRefresh();
          }}
        />
      )}
    </div>
  );
}
