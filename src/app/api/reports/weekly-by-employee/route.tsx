import { NextRequest, NextResponse } from "next/server";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { mockDb } from "@/lib/mock-db";
import { netHours as calcNetHours } from "@/lib/time";

function inWeek(dateISO: string, weekStart: string): boolean {
  const start = new Date(`${weekStart}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const d = new Date(`${dateISO}T00:00:00`);
  return d >= start && d <= end;
}

const styles = StyleSheet.create({
  page: { padding: 28, fontSize: 10, color: "#0f172a" },
  h1: { fontSize: 16, marginBottom: 6, fontWeight: 700 },
  sub: { fontSize: 10, marginBottom: 12, color: "#475569" },
  row: { flexDirection: "row" },
  th: {
    flexGrow: 1,
    flexBasis: 0,
    padding: 6,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#f1f5f9",
    fontWeight: 700,
  },
  td: {
    flexGrow: 1,
    flexBasis: 0,
    padding: 6,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: "#e2e8f0",
  },
});

async function PdfEmployeeWeekly({
  employeeName,
  contractType,
  weekStart,
  weekEndISO,
  rows,
  totalHours,
}: {
  employeeName: string;
  contractType: string;
  weekStart: string;
  weekEndISO: string;
  rows: Array<{
    date: string;
    branchName: string;
    startTime: string;
    endTime: string;
    lunchStart: string;
    lunchEnd: string;
    net: number;
  }>;
  totalHours: number;
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Horario Semanal por Empleado</Text>
        <Text style={styles.sub}>
          {employeeName} · Contrato: {contractType} · Semana {weekStart} → {weekEndISO}
        </Text>

        <View style={[styles.row, { marginBottom: 0 }]}>
          <Text style={styles.th}>Fecha</Text>
          <Text style={styles.th}>Sede</Text>
          <Text style={styles.th}>Entrada</Text>
          <Text style={styles.th}>Salida</Text>
          <Text style={styles.th}>Almuerzo</Text>
          <Text style={styles.th}>Horas netas</Text>
        </View>

        {rows.length === 0 ? (
          <Text style={{ marginTop: 8 }}>Sin turnos en esta semana.</Text>
        ) : (
          rows.map((r, idx) => (
            <View style={styles.row} key={`${r.date}-${idx}`}>
              <Text style={styles.td}>{r.date}</Text>
              <Text style={styles.td}>{r.branchName}</Text>
              <Text style={styles.td}>{r.startTime}</Text>
              <Text style={styles.td}>{r.endTime}</Text>
              <Text style={styles.td}>
                {r.lunchStart}-{r.lunchEnd}
              </Text>
              <Text style={styles.td}>{r.net.toFixed(2)}</Text>
            </View>
          ))
        )}

        <Text style={{ marginTop: 12 }}>Total horas netas: {totalHours.toFixed(2)}</Text>
      </Page>
    </Document>
  );
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const employeeId = searchParams.get("employeeId");
    const weekStart = searchParams.get("weekStart");

    if (!employeeId || !weekStart) {
      return NextResponse.json({ message: "Faltan employeeId y weekStart" }, { status: 400 });
    }

    const employee = mockDb.employees.find((e) => e.id === employeeId);
    if (!employee) {
      return NextResponse.json({ message: "Empleado no encontrado" }, { status: 404 });
    }

    const ws = weekStart;

    const end = new Date(`${ws}T00:00:00`);
    end.setDate(end.getDate() + 6);

    const weekEndISO =
      `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}-${String(end.getDate()).padStart(
        2,
        "0"
      )}`;

    const rows = mockDb.shifts
      .filter((s) => s.employeeId === employeeId && inWeek(s.date, ws))
      .map((s) => {
        const branch = mockDb.branches.find((b) => b.id === s.branchId);
        const net = calcNetHours(s.startTime, s.endTime, s.lunchStart, s.lunchEnd);
        return {
          date: s.date,
          branchName: branch?.name ?? s.branchId,
          startTime: s.startTime,
          endTime: s.endTime,
          lunchStart: s.lunchStart,
          lunchEnd: s.lunchEnd,
          net,
        };
      })
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));

    const totalHours = rows.reduce((acc, r) => acc + r.net, 0);

    const pdf = (
      await renderToBuffer(
        await PdfEmployeeWeekly({
          employeeName: employee.fullName,
          contractType: employee.contractType,
          weekStart: ws,
          weekEndISO,
          rows,
          totalHours,
        })
      )
    ) as Buffer;

    const filename = `horario-semanal-${employee.id}-${weekStart}.pdf`;

    return new NextResponse(pdf as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Error PDF empleado";
    return NextResponse.json({ message }, { status: 500 });
  }
}