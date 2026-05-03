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

async function PdfBranchWeekly({
  branchName,
  weekStart,
  weekEndISO,
  rows,
}: {
  branchName: string;
  weekStart: string;
  weekEndISO: string;
  rows: Array<{
    date: string;
    employeeName: string;
    branchName: string;
    startTime: string;
    endTime: string;
    lunchStart: string;
    lunchEnd: string;
    net: number;
  }>;
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Horario Semanal por Sede</Text>
        <Text style={styles.sub}>
          Sede: {branchName} · Semana: {weekStart} → {weekEndISO}
        </Text>

        <View style={[styles.row, { marginBottom: 0 }]}>
          <Text style={styles.th}>Fecha</Text>
          <Text style={styles.th}>Empleado</Text>
          <Text style={styles.th}>Sede</Text>
          <Text style={styles.th}>Entrada</Text>
          <Text style={styles.th}>Salida</Text>
          <Text style={styles.th}>Almuerzo</Text>
          <Text style={styles.th}>Horas netas</Text>
        </View>

        {rows.length === 0 ? (
          <Text style={{ marginTop: 8 }}>Sin turnos en esta semana para esta sede.</Text>
        ) : (
          rows.map((r, idx) => (
            <View style={styles.row} key={`${r.date}-${r.employeeName}-${idx}`}>
              <Text style={styles.td}>{r.date}</Text>
              <Text style={styles.td}>{r.employeeName}</Text>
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
      </Page>
    </Document>
  );
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const branchId = searchParams.get("branchId");
    const weekStart = searchParams.get("weekStart");

    if (!branchId || !weekStart) {
      return NextResponse.json({ message: "Faltan branchId y weekStart" }, { status: 400 });
    }

    const branch = mockDb.branches.find((b) => b.id === branchId);
    if (!branch) {
      return NextResponse.json({ message: "Sede no encontrada" }, { status: 404 });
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
      .filter((s) => s.branchId === branchId && inWeek(s.date, ws))
      .map((s) => {
        const emp = mockDb.employees.find((e) => e.id === s.employeeId);
        const net = calcNetHours(s.startTime, s.endTime, s.lunchStart, s.lunchEnd);
        return {
          date: s.date,
          employeeName: emp?.fullName ?? s.employeeId,
          branchName: branch.name,
          startTime: s.startTime,
          endTime: s.endTime,
          lunchStart: s.lunchStart,
          lunchEnd: s.lunchEnd,
          net,
        };
      })
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));

    const pdf = (
      await renderToBuffer(
        await PdfBranchWeekly({
          branchName: branch.name,
          weekStart: ws,
          weekEndISO,
          rows,
        })
      )
    ) as Buffer;

    const filename = `horario-semanal-sede-${branch.id}-${weekStart}.pdf`;

    return new NextResponse(pdf as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Error PDF sede";
    return NextResponse.json({ message }, { status: 500 });
  }
}