import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { getMesNombre, getSaldo } from "@/lib/utils";
import { RegistroMesConAlumno } from "@/types";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    backgroundColor: "#FFFFFF",
    padding: 0,
  },
  header: {
    backgroundColor: "#6D28D9",
    padding: 30,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  academiaName: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  academiaSubtitle: {
    fontSize: 10,
    color: "#DDD6FE",
    marginTop: 2,
  },
  reciboTag: {
    backgroundColor: "#EC4899",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  reciboTagText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1,
  },
  decorLine: {
    height: 4,
    backgroundColor: "#EC4899",
    marginTop: 0,
  },
  body: {
    padding: 30,
  },
  reciboInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    backgroundColor: "#F3F0FF",
    padding: 14,
    borderRadius: 8,
    borderLeft: "3px solid #8B5CF6",
  },
  reciboInfoItem: {
    flex: 1,
  },
  reciboInfoLabel: {
    fontSize: 9,
    color: "#7C3AED",
    fontFamily: "Helvetica-Bold",
    marginBottom: 3,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  reciboInfoValue: {
    fontSize: 11,
    color: "#1F2937",
    fontFamily: "Helvetica-Bold",
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#6D28D9",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  alumnoCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    border: "1px solid #E5E7EB",
  },
  alumnoName: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#1F2937",
    marginBottom: 10,
  },
  alumnoFields: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
  },
  alumnoField: {
    flex: 1,
    minWidth: "45%",
  },
  fieldLabel: {
    fontSize: 8,
    color: "#6B7280",
    fontFamily: "Helvetica-Bold",
    marginBottom: 2,
    textTransform: "uppercase",
  },
  fieldValue: {
    fontSize: 10,
    color: "#374151",
  },
  disciplinasRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  disciplinaTag: {
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  disciplinaTagText: {
    fontSize: 9,
    color: "#5B21B6",
    fontFamily: "Helvetica-Bold",
  },
  paymentTable: {
    marginBottom: 20,
    borderRadius: 8,
    overflow: "hidden",
    border: "1px solid #E5E7EB",
  },
  paymentTableHeader: {
    flexDirection: "row",
    backgroundColor: "#1F2937",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  paymentTableHeaderText: {
    flex: 1,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  paymentTableRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
  },
  paymentTableRowAlt: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#F9FAFB",
  },
  paymentTableCell: {
    flex: 1,
    fontSize: 11,
    color: "#374151",
    textAlign: "center",
  },
  statusPaid: {
    flex: 1,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#059669",
    textAlign: "center",
  },
  statusPartial: {
    flex: 1,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#D97706",
    textAlign: "center",
  },
  statusPending: {
    flex: 1,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#DC2626",
    textAlign: "center",
  },
  totalSection: {
    backgroundColor: "#1F2937",
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  totalLabel: {
    fontSize: 11,
    color: "#D1D5DB",
  },
  totalValue: {
    fontSize: 11,
    color: "#FFFFFF",
    fontFamily: "Helvetica-Bold",
  },
  totalSaldoLabel: {
    fontSize: 13,
    color: "#FFFFFF",
    fontFamily: "Helvetica-Bold",
  },
  totalSaldoValue: {
    fontSize: 16,
    color: "#EC4899",
    fontFamily: "Helvetica-Bold",
  },
  divider: {
    height: 1,
    backgroundColor: "#374151",
    marginVertical: 8,
  },
  footer: {
    borderTop: "2px solid #EDE9FE",
    paddingTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerText: {
    fontSize: 9,
    color: "#9CA3AF",
  },
  footerBrand: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#6D28D9",
  },
});

interface ReciboDocumentProps {
  registro: RegistroMesConAlumno;
  numeroRecibo: string;
}

function ReciboDocument({ registro, numeroRecibo }: ReciboDocumentProps) {
  const mesNombre = getMesNombre(registro.mes);
  const saldo = getSaldo(registro.monto, registro.abono);
  const fechaEmision = new Date().toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const getStatusStyle = () => {
    if (registro.estado === "Pagado") return styles.statusPaid;
    if (registro.estado === "Parcial") return styles.statusPartial;
    return styles.statusPending;
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.academiaName}>GEMA COMPANY</Text>
              <Text style={styles.academiaSubtitle}>Academia de Danza</Text>
            </View>
            <View style={styles.reciboTag}>
              <Text style={styles.reciboTagText}>RECIBO DE PAGO</Text>
            </View>
          </View>
        </View>

        <View style={styles.decorLine} />

        <View style={styles.body}>
          <View style={styles.reciboInfo}>
            <View style={styles.reciboInfoItem}>
              <Text style={styles.reciboInfoLabel}>N° Recibo</Text>
              <Text style={styles.reciboInfoValue}>{numeroRecibo}</Text>
            </View>
            <View style={styles.reciboInfoItem}>
              <Text style={styles.reciboInfoLabel}>Período</Text>
              <Text style={styles.reciboInfoValue}>
                {mesNombre} {registro.año}
              </Text>
            </View>
            <View style={styles.reciboInfoItem}>
              <Text style={styles.reciboInfoLabel}>Fecha de emisión</Text>
              <Text style={styles.reciboInfoValue}>{fechaEmision}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Datos del Alumno</Text>
          <View style={styles.alumnoCard}>
            <Text style={styles.alumnoName}>{registro.alumno.nombre}</Text>
            <View style={styles.alumnoFields}>
              {registro.alumno.email && (
                <View style={styles.alumnoField}>
                  <Text style={styles.fieldLabel}>Email</Text>
                  <Text style={styles.fieldValue}>{registro.alumno.email}</Text>
                </View>
              )}
              {registro.alumno.telefono && (
                <View style={styles.alumnoField}>
                  <Text style={styles.fieldLabel}>Teléfono</Text>
                  <Text style={styles.fieldValue}>
                    {registro.alumno.telefono}
                  </Text>
                </View>
              )}
            </View>
            {registro.alumno.disciplinas &&
              registro.alumno.disciplinas.length > 0 && (
                <View>
                  <Text style={{ ...styles.fieldLabel, marginTop: 10 }}>
                    Disciplinas
                  </Text>
                  <View style={styles.disciplinasRow}>
                    {registro.alumno.disciplinas.map((d) => (
                      <View key={d.id} style={styles.disciplinaTag}>
                        <Text style={styles.disciplinaTagText}>{d.nombre}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
          </View>

          <Text style={styles.sectionTitle}>Detalle de Pago</Text>
          <View style={styles.paymentTable}>
            <View style={styles.paymentTableHeader}>
              <Text style={styles.paymentTableHeaderText}>Concepto</Text>
              <Text style={styles.paymentTableHeaderText}>Monto Total</Text>
              <Text style={styles.paymentTableHeaderText}>Abonado</Text>
              <Text style={styles.paymentTableHeaderText}>Estado</Text>
            </View>
            <View style={styles.paymentTableRow}>
              <Text style={styles.paymentTableCell}>
                Cuota {mesNombre} {registro.año}
              </Text>
              <Text style={styles.paymentTableCell}>
                ${registro.monto.toLocaleString("es-AR")}
              </Text>
              <Text style={styles.paymentTableCell}>
                ${registro.abono.toLocaleString("es-AR")}
              </Text>
              <Text style={getStatusStyle()}>{registro.estado}</Text>
            </View>
          </View>

          <View style={styles.totalSection}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Monto total</Text>
              <Text style={styles.totalValue}>
                ${registro.monto.toLocaleString("es-AR")}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total abonado</Text>
              <Text style={styles.totalValue}>
                ${registro.abono.toLocaleString("es-AR")}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalSaldoLabel}>Saldo pendiente</Text>
              <Text style={styles.totalSaldoValue}>
                ${saldo.toLocaleString("es-AR")}
              </Text>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Documento generado automáticamente
            </Text>
            <Text style={styles.footerBrand}>Gema Company © 2025</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function generateReciboPDF(
  registro: RegistroMesConAlumno,
  numeroRecibo: string
): Promise<Buffer> {
  const buffer = await renderToBuffer(
    <ReciboDocument registro={registro} numeroRecibo={numeroRecibo} />
  );
  return Buffer.from(buffer);
}
