import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const alumnoUpdateSchema = z.object({
  nombre: z.string().min(2).optional(),
  email: z.string().email().nullable().optional(),
  telefono: z.string().nullable().optional(),
  telefono_secundario: z.string().nullable().optional(),
  activo: z.boolean().optional(),
  disciplina_ids: z.array(z.string()).optional(),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;
  const body = await request.json();

  const parsed = alumnoUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { disciplina_ids, ...alumnoData } = parsed.data;

  const updatePayload: Record<string, unknown> = {
    ...alumnoData,
    updated_at: new Date().toISOString(),
  };

  const { data: alumno, error } = await supabase
    .from("alumnos")
    .update(updatePayload)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (disciplina_ids !== undefined) {
    await supabase.from("alumno_disciplinas").delete().eq("alumno_id", id);

    if (disciplina_ids.length > 0) {
      const relaciones = disciplina_ids.map((did) => ({
        alumno_id: id,
        disciplina_id: did,
      }));
      const { error: relError } = await supabase
        .from("alumno_disciplinas")
        .insert(relaciones);

      if (relError) {
        return NextResponse.json({ error: relError.message }, { status: 500 });
      }
    }
  }

  return NextResponse.json(alumno);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const { error } = await supabase
    .from("alumnos")
    .update({ activo: false, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
