import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const alumnoSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido").nullable().optional(),
  telefono: z.string().nullable().optional(),
  telefono_secundario: z.string().nullable().optional(),
  disciplina_ids: z.array(z.string()).default([]),
});

export async function GET() {
  const supabase = await createClient();

  const { data: alumnos, error } = await supabase
    .from("alumnos")
    .select(
      `
      *,
      alumno_disciplinas (
        disciplina_id,
        disciplinas (id, nombre)
      )
    `
    )
    .eq("activo", true)
    .order("nombre");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const alumnosFormateados = alumnos.map((a) => ({
    ...a,
    disciplinas:
      a.alumno_disciplinas?.map(
        (ad: { disciplinas: { id: string; nombre: string } }) => ad.disciplinas
      ) || [],
  }));

  return NextResponse.json(alumnosFormateados);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  const parsed = alumnoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { disciplina_ids, ...alumnoData } = parsed.data;

  const { data: alumno, error } = await supabase
    .from("alumnos")
    .insert({
      nombre: alumnoData.nombre,
      email: alumnoData.email || null,
      telefono: alumnoData.telefono || null,
      telefono_secundario: alumnoData.telefono_secundario || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (disciplina_ids.length > 0) {
    const relaciones = disciplina_ids.map((id) => ({
      alumno_id: alumno.id,
      disciplina_id: id,
    }));
    const { error: relError } = await supabase
      .from("alumno_disciplinas")
      .insert(relaciones);

    if (relError) {
      return NextResponse.json({ error: relError.message }, { status: 500 });
    }
  }

  return NextResponse.json(alumno, { status: 201 });
}
