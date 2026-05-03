import { mockDb } from "@/lib/mock-db";
import NewTurnoForm from "./new-turno-form";
import { PdfExportBar } from "./pdf-export-bar";

export default function ShiftsPage() {
  const mondayDate = "2026-05-04";

  const sedeAEmployees = new Set(
    mockDb.shifts
      .filter((s) => s.branchId === "A" && s.date === mondayDate)
      .map((s) => s.employeeId)
  );

  const totalSedeALunes = sedeAEmployees.size;
  const minRequired = 3;
  const underMinimum = totalSedeALunes < minRequired;

  return (
    <main className="min-h-[calc(100vh-56px)] p-4 md:p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-bold text-slate-800">Calendario de Turnos</h1>

        <PdfExportBar />

        <div
          className={`rounded-2xl border p-4 shadow-sm ${
            underMinimum ? "border-red-300 bg-red-50" : "border-emerald-300 bg-emerald-50"
          }`}
        >
          <p className="font-semibold text-slate-800">
            Validación Sede A - Lunes (<span>{mondayDate}</span>)
          </p>
          <p className={underMinimum ? "text-red-700" : "text-emerald-700"}>
            {underMinimum
              ? `⚠ Bajo mínimo: ${totalSedeALunes}/${minRequired}`
              : `OK: ${totalSedeALunes}/${minRequired}`}
          </p>
        </div>

        <NewTurnoForm />
      </div>
    </main>
  );
}