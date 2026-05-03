"use client";

import { useMemo, useState } from "react";
import { mockDb } from "@/lib/mock-db";
import { toMinutes } from "@/lib/time";

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  const startA = toMinutes(aStart);
  const endA = toMinutes(aEnd);
  const startB = toMinutes(bStart);
  const endB = toMinutes(bEnd);
  return startA < endB && startB < endA;
}

export default function AvailabilityPage() {
  const [date, setDate] = useState("2026-05-04");
  const [branchId, setBranchId] = useState<"A" | "B">("A");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("14:00");

  const availableEmployees = useMemo(() => {
    const busyEmployeeIds = new Set(
      mockDb.shifts
        .filter((s) => s.date === date && s.branchId === branchId)
        .filter((s) => overlaps(s.startTime, s.endTime, startTime, endTime))
        .map((s) => s.employeeId)
    );

    return mockDb.employees.filter((e) => e.active && !busyEmployeeIds.has(e.id));
  }, [date, branchId, startTime, endTime]);

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-bold text-slate-800">Disponibilidad de Personal</h1>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
          <label className="space-y-1">
            <span className="text-sm text-slate-600">Fecha</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm text-slate-600">Sede</span>
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value as "A" | "B")}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            >
              <option value="A">Sede A</option>
              <option value="B">Sede B</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-sm text-slate-600">Hora inicio</span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm text-slate-600">Hora fin</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-800">
              Empleados NO programados ({availableEmployees.length})
            </h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-4 py-2">Nombre</th>
                <th className="text-left px-4 py-2">Contrato</th>
                <th className="text-left px-4 py-2">Sede base</th>
              </tr>
            </thead>
            <tbody>
              {availableEmployees.map((e) => (
                <tr key={e.id} className="border-t border-slate-100">
                  <td className="px-4 py-2">{e.fullName}</td>
                  <td className="px-4 py-2">{e.contractType}</td>
                  <td className="px-4 py-2">{e.baseBranchId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}