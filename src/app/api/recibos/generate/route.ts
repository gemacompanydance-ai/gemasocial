import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { generateReciboPDF } from "@/lib/pdf/generator";
import { generateReciboNumber } from "@/lib/utils";
import { RegistroMesConAlumno } from "@/types";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const registroId = searchParams.get("registroId");

  if (!registroId) {
    return NextResponse.json(
      { error: "Se requiere registroId" },
      { status: 400 }
    );
  }

  const { data: registro, error } = await supabase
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
    .eq("id", registroId)
    .single();

  if (error || !registro) {
    return NextResponse.json(
      { error: "Registro no encontrado" },
      { status: 404 }
    );
  }

  const registroFormateado: RegistroMesConAlumno = {
    ...registro,
    alumno: {
      ...registro.alumnos,
      disciplinas:
        registro.alumnos?.alumno_disciplinas?.map(
          (ad: { disciplinas: { id: string; nombre: string } }) => ad.disciplinas
        ) || [],
    },
  };

  const recibo = await supabase
    .from("recibos")
    .select("*")
    .eq("registro_mes_id", registroId)
    .single();

  let numeroRecibo: string;

  if (!recibo.data) {
    const { count } = await supabase
      .from("recibos")
      .select("*", { count: "exact", head: true });

    numeroRecibo = generateReciboNumber(
      registro.mes,
      registro.año,
      (count || 0) + 1
    );

    await supabase.from("recibos").insert({
      registro_mes_id: registroId,
      numero_recibo: numeroRecibo,
    });
  } else {
    numeroRecibo = recibo.data.numero_recibo;
  }

  const pdfBuffer = await generateReciboPDF(registroFormateado, numeroRecibo);

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${numeroRecibo}.pdf"`,
    },
  });
}
