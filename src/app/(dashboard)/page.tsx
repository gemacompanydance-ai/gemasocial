import { createClient } from "@/lib/supabase/server";
import { formatCurrency, getMesNombre } from "@/lib/utils";
import {
  Users,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
} from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const now = new Date();
  const mesActual = now.getMonth() + 1;
  const añoActual = now.getFullYear();

  const [alumnosResult, registrosResult] = await Promise.all([
    supabase.from("alumnos").select("id", { count: "exact" }).eq("activo", true),
    supabase
      .from("registros_mes")
      .select("monto, abono, estado")
      .eq("mes", mesActual)
      .eq("año", añoActual),
  ]);

  const totalAlumnos = alumnosResult.count || 0;
  const registros = registrosResult.data || [];

  const montoTotal = registros.reduce((sum, r) => sum + (r.monto || 0), 0);
  const totalCobrado = registros.reduce((sum, r) => sum + (r.abono || 0), 0);
  const totalPendiente = montoTotal - totalCobrado;
  const pagados = registros.filter((r) => r.estado === "Pagado").length;
  const parciales = registros.filter((r) => r.estado === "Parcial").length;
  const pendientes = registros.filter((r) => r.estado === "Pendiente").length;

  const stats = [
    {
      label: "Alumnos Activos",
      value: totalAlumnos.toString(),
      icon: Users,
      color: "from-violet-500 to-violet-600",
      bg: "bg-violet-50",
      iconColor: "text-violet-600",
    },
    {
      label: "Monto Total del Mes",
      value: formatCurrency(montoTotal),
      icon: DollarSign,
      color: "from-blue-500 to-blue-600",
      bg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      label: "Total Cobrado",
      value: formatCurrency(totalCobrado),
      icon: TrendingUp,
      color: "from-green-500 to-green-600",
      bg: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      label: "Total Pendiente",
      value: formatCurrency(totalPendiente),
      icon: AlertCircle,
      color: "from-pink-500 to-pink-600",
      bg: "bg-pink-50",
      iconColor: "text-pink-600",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          {getMesNombre(mesActual)} {añoActual}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500 font-medium">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-50 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Pagados</h3>
          </div>
          <p className="text-4xl font-bold text-green-600">{pagados}</p>
          <p className="text-sm text-gray-500 mt-1">alumnos al día</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-yellow-50 rounded-xl">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Pago Parcial</h3>
          </div>
          <p className="text-4xl font-bold text-yellow-600">{parciales}</p>
          <p className="text-sm text-gray-500 mt-1">alumnos con abono</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-50 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Pendientes</h3>
          </div>
          <p className="text-4xl font-bold text-red-600">{pendientes}</p>
          <p className="text-sm text-gray-500 mt-1">alumnos sin pagar</p>
        </div>
      </div>

      {registros.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">
            Progreso de Cobro — {getMesNombre(mesActual)}
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Cobrado</span>
                <span className="font-medium text-gray-900">
                  {montoTotal > 0
                    ? Math.round((totalCobrado / montoTotal) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-violet-500 to-pink-500 h-3 rounded-full transition-all duration-500"
                  style={{
                    width: `${montoTotal > 0 ? Math.min((totalCobrado / montoTotal) * 100, 100) : 0}%`,
                  }}
                />
              </div>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>{formatCurrency(totalCobrado)} cobrados</span>
              <span>{formatCurrency(totalPendiente)} pendientes</span>
            </div>
          </div>
        </div>
      )}

      {registros.length === 0 && (
        <div className="bg-white rounded-2xl p-10 border border-gray-100 shadow-sm text-center">
          <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-violet-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Sin datos para este mes
          </h3>
          <p className="text-gray-500 text-sm">
            Ve a{" "}
            <a href="/mensual" className="text-violet-600 font-medium hover:underline">
              Vista Mensual
            </a>{" "}
            para agregar registros o copiar del mes anterior.
          </p>
        </div>
      )}
    </div>
  );
}
