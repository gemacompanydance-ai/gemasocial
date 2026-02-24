import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const registroSchema = z.object({
  alumno_id: z.string().uuid(),
  mes: z.number().min(1).max(12),
  año: z.number().min(2020),
  monto: z.number().min(0),
  abono: z.number().min(0),
});

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const mes = searchParams.get("mes");
  const año = searchParams.get("año");

  if (!mes || !año) {
    return NextResponse.json(
      { error: "Se requieren los parámetros mes y año" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("registros_mes")
    .select(
      `
      *,
      alumnos (
        id, nombre, email, telefono, telefono_secundario,
        alumno_disciplinas (
          disciplinas (id, nombre)
        )
      )
    `
    )
    .eq("mes", parseInt(mes))
    .eq("año", parseInt(año))
    .order("alumnos(nombre)");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const registros = data.map((r) => ({
    ...r,
    alumno: r.alumnos
      ? {
          ...r.alumnos,
          disciplinas:
            r.alumnos.alumno_disciplinas?.map(
              (ad: { disciplinas: { id: string; nombre: string } }) =>
                ad.disciplinas
            ) || [],
        }
      : null,
  }));

  return NextResponse.json(registros);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  const parsed = registroSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("registros_mes")
    .upsert(parsed.data, { onConflict: "alumno_id,mes,año" })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
