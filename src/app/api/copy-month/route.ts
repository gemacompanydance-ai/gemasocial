import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const copySchema = z.object({
  fromMes: z.number().min(1).max(12),
  fromAño: z.number().min(2020),
  toMes: z.number().min(1).max(12),
  toAño: z.number().min(2020),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  const parsed = copySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { fromMes, fromAño, toMes, toAño } = parsed.data;

  const { data: registrosOrigen, error: fetchError } = await supabase
    .from("registros_mes")
    .select("alumno_id, monto")
    .eq("mes", fromMes)
    .eq("año", fromAño);

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!registrosOrigen || registrosOrigen.length === 0) {
    return NextResponse.json(
      { error: "No hay registros en el mes de origen" },
      { status: 404 }
    );
  }

  const nuevosRegistros = registrosOrigen.map((r) => ({
    alumno_id: r.alumno_id,
    mes: toMes,
    año: toAño,
    monto: r.monto,
    abono: 0,
  }));

  const { data, error } = await supabase
    .from("registros_mes")
    .upsert(nuevosRegistros, {
      onConflict: "alumno_id,mes,año",
      ignoreDuplicates: false,
    })
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    copiados: data?.length || 0,
    message: `Se copiaron ${data?.length || 0} registros al nuevo mes`,
  });
}
