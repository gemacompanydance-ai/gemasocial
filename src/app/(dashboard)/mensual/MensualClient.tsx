"use client";

import { useState, useEffect, useCallback } from "react";
import { RegistroMesConAlumno } from "@/types";
import MonthSelector from "@/components/registros/MonthSelector";
import RegistrosTable from "@/components/registros/RegistrosTable";
import CopyMonthButton from "@/components/registros/CopyMonthButton";
import { formatCurrency, getMesNombre } from "@/lib/utils";
import { DollarSign, TrendingUp, Users, Clock } from "lucide-react";

export default function MensualClient() {
  const now = new Date();
  const [mes, setMes] = useState(now.getMonth() + 1);
  const [año, setAño] = useState(now.getFullYear());
  const [registros, setRegistros] = useState<RegistroMesConAlumno[]>([]);
  const [loading, setLoading] = useState(true);

  const prevMes = mes === 1 ? 12 : mes - 1;
  const prevAño = mes === 1 ? año - 1 : año;

  const fetchRegistros = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/registros?mes=${mes}&año=${año}`);
      const data = await res.json();
      setRegistros(Array.isArray(data) ? data : []);
    } catch {
      setRegistros([]);
    } finally {
      setLoading(false);
    }
  }, [mes, año]);

  useEffect(() => {
    fetchRegistros();
  }, [fetchRegistros]);

  function handleMonthChange(newMes: number, newAño: number) {
    setMes(newMes);
    setAño(newAño);
  }

  const montoTotal = registros.reduce((s, r) => s + (r.monto || 0), 0);
  const totalCobrado = registros.reduce((s, r) => s + (r.abono || 0), 0);
  const pagados = registros.filter((r) => r.estado === "Pagado").length;
  const pendientes = registros.filter((r) => r.estado === "Pendiente").length;

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vista Mensual</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Gestión de pagos — {getMesNombre(mes)} {año}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MonthSelector mes={mes} año={año} onChange={handleMonthChange} />
          <CopyMonthButton
            fromMes={prevMes}
            fromAño={prevAño}
            toMes={mes}
            toAño={año}
            onSuccess={fetchRegistros}
          />
        </div>
      </div>

      {!loading && registros.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: "Monto Total",
              value: formatCurrency(montoTotal),
              icon: DollarSign,
              color: "text-violet-600",
              bg: "bg-violet-50",
            },
            {
              label: "Total Cobrado",
              value: formatCurrency(totalCobrado),
              icon: TrendingUp,
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              label: "Pagados",
              value: `${pagados} alumnos`,
              icon: Users,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "Pendientes",
              value: `${pendientes} alumnos`,
              icon: Clock,
              color: "text-red-500",
              bg: "bg-red-50",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${stat.bg}`}>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500 truncate">
                      {stat.label}
                    </p>
                    <p className={`font-bold text-sm ${stat.color}`}>
                      {stat.value}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
          <RegistrosTable
            registros={registros}
            mes={mes}
            año={año}
            onRefresh={fetchRegistros}
          />
        </div>
      )}
    </div>
  );
}
