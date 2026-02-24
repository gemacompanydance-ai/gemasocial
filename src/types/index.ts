export interface Disciplina {
  id: string;
  nombre: string;
  created_at: string;
}

export interface Alumno {
  id: string;
  nombre: string;
  email: string | null;
  telefono: string | null;
  telefono_secundario: string | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
  disciplinas?: Disciplina[];
}

export interface AlumnoConDisciplinas extends Alumno {
  disciplinas: Disciplina[];
}

export type EstadoPago = "Pagado" | "Parcial" | "Pendiente";

export interface RegistroMes {
  id: string;
  alumno_id: string;
  mes: number;
  año: number;
  monto: number;
  abono: number;
  estado: EstadoPago;
  creado_en: string;
  actualizado_en: string;
  alumno?: AlumnoConDisciplinas;
}

export interface RegistroMesConAlumno extends RegistroMes {
  alumno: AlumnoConDisciplinas;
}

export interface Recibo {
  id: string;
  registro_mes_id: string;
  numero_recibo: string;
  enviado: boolean;
  fecha_envio: string | null;
  created_at: string;
}

export interface AlumnoDisciplina {
  id: string;
  alumno_id: string;
  disciplina_id: string;
}

export interface DashboardStats {
  totalAlumnos: number;
  montoTotal: number;
  totalCobrado: number;
  totalPendiente: number;
  pagados: number;
  parciales: number;
  pendientes: number;
}
