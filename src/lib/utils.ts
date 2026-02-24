import { MESES } from "@/constants/disciplinas";
import { EstadoPago } from "@/types";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getMesNombre(mes: number): string {
  return MESES[mes - 1] || "";
}

export function calcularEstado(monto: number, abono: number): EstadoPago {
  if (abono >= monto && monto > 0) return "Pagado";
  if (abono > 0) return "Parcial";
  return "Pendiente";
}

export function getEstadoColor(estado: EstadoPago): string {
  switch (estado) {
    case "Pagado":
      return "bg-green-100 text-green-800";
    case "Parcial":
      return "bg-yellow-100 text-yellow-800";
    case "Pendiente":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function generateReciboNumber(
  mes: number,
  año: number,
  index: number
): string {
  const mesStr = String(mes).padStart(2, "0");
  const indexStr = String(index).padStart(4, "0");
  return `REC-${año}${mesStr}-${indexStr}`;
}

export function getSaldo(monto: number, abono: number): number {
  return Math.max(0, monto - abono);
}
