import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { generateReciboPDF } from "@/lib/pdf/generator";
import { sendReciboEmail } from "@/lib/email/resend";
import { generateReciboNumber, getSaldo } from "@/lib/utils";
import { RegistroMesConAlumno } from "@/types";
import { z } from "zod";

const sendSchema = z.object({
  registroId: z.string().uuid(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "registroId inválido" },
      { status: 400 }
    );
  }

  const { registroId } = parsed.data;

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

  if (!registro.alumnos?.email) {
    return NextResponse.json(
      { error: "El alumno no tiene email registrado" },
      { status: 400 }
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

  const { data: reciboExistente } = await supabase
    .from("recibos")
    .select("*")
    .eq("registro_mes_id", registroId)
    .single();

  let numeroRecibo: string;
  let reciboId: string;

  if (!reciboExistente) {
    const { count } = await supabase
      .from("recibos")
      .select("*", { count: "exact", head: true });

    numeroRecibo = generateReciboNumber(
      registro.mes,
      registro.año,
      (count || 0) + 1
    );

    const { data: nuevoRecibo } = await supabase
      .from("recibos")
      .insert({
        registro_mes_id: registroId,
        numero_recibo: numeroRecibo,
      })
      .select()
      .single();

    reciboId = nuevoRecibo?.id;
  } else {
    numeroRecibo = reciboExistente.numero_recibo;
    reciboId = reciboExistente.id;
  }

  const pdfBuffer = await generateReciboPDF(registroFormateado, numeroRecibo);

  const saldo = getSaldo(registro.monto, registro.abono);

  const emailResult = await sendReciboEmail({
    to: registro.alumnos.email,
    alumnoNombre: registro.alumnos.nombre,
    mes: registro.mes,
    año: registro.año,
    monto: registro.monto,
    abono: registro.abono,
    saldo,
    numeroRecibo,
    pdfBuffer,
  });

  if (emailResult.error) {
    return NextResponse.json(
      { error: "Error al enviar el email" },
      { status: 500 }
    );
  }

  await supabase
    .from("recibos")
    .update({
      enviado: true,
      fecha_envio: new Date().toISOString(),
    })
    .eq("id", reciboId);

  return NextResponse.json({
    success: true,
    message: `Recibo enviado a ${registro.alumnos.email}`,
    numeroRecibo,
  });
}
