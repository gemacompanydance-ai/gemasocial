import { Resend } from "resend";
import { getMesNombre } from "@/lib/utils";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendReciboEmailParams {
  to: string;
  alumnoNombre: string;
  mes: number;
  año: number;
  monto: number;
  abono: number;
  saldo: number;
  numeroRecibo: string;
  pdfBuffer: Buffer;
}

export async function sendReciboEmail({
  to,
  alumnoNombre,
  mes,
  año,
  monto,
  abono,
  saldo,
  numeroRecibo,
  pdfBuffer,
}: SendReciboEmailParams) {
  const mesNombre = getMesNombre(mes);
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "noreply@gemacompany.com";

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Recibo de Pago - Gema Company</title>
    </head>
    <body style="margin:0;padding:0;background-color:#F3F0FF;font-family:Arial,Helvetica,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F3F0FF;padding:20px 0;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
              <tr>
                <td style="background:linear-gradient(135deg,#6D28D9,#8B5CF6);padding:32px 40px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td>
                        <p style="margin:0;font-size:24px;font-weight:bold;color:#ffffff;letter-spacing:1px;">GEMA COMPANY</p>
                        <p style="margin:4px 0 0;font-size:12px;color:#DDD6FE;">Academia de Danza</p>
                      </td>
                      <td align="right">
                        <span style="background-color:#EC4899;color:#ffffff;padding:6px 14px;border-radius:20px;font-size:11px;font-weight:bold;letter-spacing:1px;">RECIBO</span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="height:4px;background-color:#EC4899;"></td>
              </tr>
              <tr>
                <td style="padding:32px 40px;">
                  <p style="margin:0 0 8px;font-size:14px;color:#6B7280;">Estimado/a,</p>
                  <p style="margin:0 0 24px;font-size:16px;color:#1F2937;font-weight:600;">${alumnoNombre}</p>

                  <p style="margin:0 0 20px;font-size:14px;color:#374151;line-height:1.6;">
                    Adjuntamos el recibo de pago correspondiente al período <strong>${mesNombre} ${año}</strong>.
                  </p>

                  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F9F5FF;border-radius:12px;padding:20px;margin-bottom:24px;border:1px solid #EDE9FE;">
                    <tr>
                      <td style="padding:6px 0;font-size:13px;color:#6B7280;">N° Recibo:</td>
                      <td align="right" style="padding:6px 0;font-size:13px;color:#1F2937;font-weight:600;">${numeroRecibo}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;font-size:13px;color:#6B7280;">Período:</td>
                      <td align="right" style="padding:6px 0;font-size:13px;color:#1F2937;font-weight:600;">${mesNombre} ${año}</td>
                    </tr>
                    <tr>
                      <td colspan="2" style="height:1px;background-color:#DDD6FE;padding:0;margin:8px 0;"></td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;font-size:13px;color:#6B7280;">Monto total:</td>
                      <td align="right" style="padding:6px 0;font-size:13px;color:#1F2937;font-weight:600;">$${monto.toLocaleString("es-AR")}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;font-size:13px;color:#6B7280;">Total abonado:</td>
                      <td align="right" style="padding:6px 0;font-size:13px;color:#059669;font-weight:600;">$${abono.toLocaleString("es-AR")}</td>
                    </tr>
                    <tr>
                      <td style="padding:8px 0 4px;font-size:14px;color:#1F2937;font-weight:700;">Saldo pendiente:</td>
                      <td align="right" style="padding:8px 0 4px;font-size:16px;color:#EC4899;font-weight:700;">$${saldo.toLocaleString("es-AR")}</td>
                    </tr>
                  </table>

                  <p style="margin:0 0 24px;font-size:13px;color:#6B7280;line-height:1.6;">
                    El recibo en formato PDF se encuentra adjunto a este correo.
                  </p>

                  <div style="border-top:1px solid #EDE9FE;padding-top:20px;margin-top:8px;">
                    <p style="margin:0;font-size:12px;color:#9CA3AF;text-align:center;">
                      © 2025 Gema Company · Academia de Danza<br>
                      Este es un correo automático, por favor no responder.
                    </p>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const result = await resend.emails.send({
    from: `Gema Company <${fromEmail}>`,
    to: [to],
    subject: `Recibo de Pago - ${mesNombre} ${año} | Gema Company`,
    html,
    attachments: [
      {
        filename: `${numeroRecibo}.pdf`,
        content: pdfBuffer,
      },
    ],
  });

  return result;
}
