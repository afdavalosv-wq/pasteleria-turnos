"use client";

import { useMemo, useState } from "react";
import { mockDb } from "@/lib/mock-db";

function clampEmployeeId(raw: string) {
  return mockDb.employees.some((e) => e.id === raw) ? raw : mockDb.employees[0]?.id ?? "e1";
}

export function PdfExportBar() {
  const [weekStart, setWeekStart] = useState("2026-05-04");
  const firstBranchId = mockDb.branches[0]?.id ?? "A";
  const [branchId, setBranchId] = useState(firstBranchId);
  const [employeeId, setEmployeeId] = useState(clampEmployeeId("e1"));

  const pdfBranchHref = `/api/reports/weekly-by-branch?branchId=${encodeURIComponent(branchId)}&weekStart=${encodeURIComponent(weekStart)}`;
  const pdfEmployeeHref = `/api/reports/weekly-by-employee?employeeId=${encodeURIComponent(
    employeeId
  )}&weekStart=${encodeURIComponent(weekStart)}`;

  const employeeSelectOptions = useMemo(() => mockDb.employees.slice().sort((a, b) => a.fullName.localeCompare(b.fullName)), []);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      <div>
        <h2 className="text-sm font-semibold text-slate-800">Exportar PDF semanal</h2>
        <p className="text-xs text-slate-500">Semana que inicia en lunes ({weekStart} es ejemplo con datos demo).</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Lunes Semana (YYYY-MM-DD)
          <input
            type="date"
            value={weekStart}
            onChange={(e) => setWeekStart(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-normal"
          />
        </label>

        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Sede (PDF sede)
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-normal"
          >
            {mockDb.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Empleado (PDF individual)
          <select
            value={employeeId}
            onChange={(e) => setEmployeeId(clampEmployeeId(e.target.value))}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-normal"
          >
            {employeeSelectOptions.map((e) => (
              <option key={e.id} value={e.id}>
                {e.fullName}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href={pdfBranchHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition"
        >
          Descargar PDF · sede
        </a>
        <a
          href={pdfEmployeeHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
        >
          Descargar PDF · empleado
        </a>
      </div>
    </div>
  );
}