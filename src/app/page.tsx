import { mockDb } from "@/lib/mock-db";

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

function getDayOfWeek(dateISO: string) {
  // 0 domingo ... 6 sábado
  return new Date(`${dateISO}T00:00:00`).getDay();
}

export default function DashboardPage() {
  const today = getTodayISO();
  const dayOfWeek = getDayOfWeek(today);

  const branchesStatus = mockDb.branches.map((branch) => {
    const assignedUnique = new Set(
      mockDb.shifts
        .filter((s) => s.branchId === branch.id && s.date === today)
        .map((s) => s.employeeId)
    );

    const dowKey = String(dayOfWeek) as keyof typeof branch.minByDay;
const minimumRequired = Number(branch.minByDay[dowKey]) || 0;
    const assignedCount = assignedUnique.size;
    const isCovered = assignedCount >= minimumRequired;
    const missingCount = Math.max(0, minimumRequired - assignedCount);

    return {
      branchId: branch.id,
      branchName: branch.name,
      assignedCount,
      minimumRequired,
      isCovered,
      missingCount,
    };
  });

  const totalAssigned = branchesStatus.reduce((acc, b) => acc + b.assignedCount, 0);
  const uncovered = branchesStatus.filter((b) => !b.isCovered).length;
  const totalMissing = branchesStatus.reduce((acc, b) => acc + b.missingCount, 0);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-4 md:p-6 space-y-6">
        <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dashboard de Turnos</h1>
            <p className="text-sm text-slate-500">Estado de cobertura hoy: {today}</p>
          </div>
          <button className="rounded-xl bg-emerald-600 px-4 py-2 text-white font-medium hover:bg-emerald-700 transition">
            Nuevo turno
          </button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Kpi title="Personal programado hoy" value={String(totalAssigned)} />
          <Kpi title="Sedes con alerta" value={String(uncovered)} danger={uncovered > 0} />
          <Kpi title="Faltantes totales" value={String(totalMissing)} danger={totalMissing > 0} />
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branchesStatus.map((b) => (
            <article
              key={b.branchId}
              className={`rounded-2xl border p-5 shadow-sm ${
                b.isCovered ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
              }`}
            >
              <h2 className="text-lg font-semibold text-slate-800">{b.branchName}</h2>
              <p className="text-sm text-slate-600 mt-1">
                Programados: <span className="font-semibold">{b.assignedCount}</span> · Mínimo:{" "}
                <span className="font-semibold">{b.minimumRequired}</span>
              </p>
              <p className={`text-sm font-semibold mt-2 ${b.isCovered ? "text-emerald-700" : "text-red-700"}`}>
                {b.isCovered ? "Cobertura completa" : `⚠ Bajo mínimo: faltan ${b.missingCount}`}
              </p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}

function Kpi({
  title,
  value,
  danger = false,
}: {
  title: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className={`rounded-2xl border p-4 shadow-sm bg-white ${danger ? "border-red-200" : "border-slate-200"}`}>
      <p className="text-sm text-slate-500">{title}</p>
      <p className={`mt-1 text-2xl font-bold ${danger ? "text-red-600" : "text-slate-800"}`}>{value}</p>
    </div>
  );
}